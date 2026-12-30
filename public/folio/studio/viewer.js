import * as THREE from './three.module.min.js';
import {GLTFLoader} from './GLTFLoader.js';
import {MeshoptDecoder} from './meshopt_decoder.module.js';
import {RoomEnvironment} from './RoomEnvironment.js';

// One renderer, one resident model, and a visibility-scoped rotation.
export function create(panel,fallback,motion){
  const canvas=document.createElement('canvas');
  const context=canvas.getContext('webgl2',{alpha:true,antialias:true,powerPreference:'low-power'});
  if(!context)throw Error('WebGL unavailable');
  const renderer=new THREE.WebGLRenderer({canvas,context,alpha:true,antialias:true});
  renderer.toneMapping=THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure=1.09;
  const scene=new THREE.Scene(),camera=new THREE.OrthographicCamera(-1,1,1,-1,.1,20);
  camera.position.z=5;
  const studio=new RoomEnvironment(),env=new THREE.PMREMGenerator(renderer);
  scene.environment=env.fromScene(studio,.035).texture;
  scene.environmentIntensity=.68;
  studio.dispose();env.dispose();
  function light(color,level,x,y,z){
    const key=new THREE.DirectionalLight(color,level);
    key.position.set(x,y,z);
    scene.add(key);
  }
  light(0xffeedc,1.75,-3,5,4);
  light(0xccddff,1.5,2.8,1,-2);
  light(0xffe7df,.48,2,-2,3);
  const group=new THREE.Group();
  scene.add(group);
  const loader=new GLTFLoader().setMeshoptDecoder(MeshoptDecoder);
  let model,request,frame,drag,heading=0,pitch=0;
  canvas.tabIndex=0;
  canvas.setAttribute('role','group');
  canvas.setAttribute('aria-roledescription','Rotatable 3D model');
  canvas.setAttribute('aria-describedby','model-tip');
  canvas.setAttribute('aria-keyshortcuts','ArrowLeft ArrowRight ArrowUp ArrowDown Home Space');
  panel.append(canvas);
  function resize(){
    const w=panel.clientWidth,h=panel.clientHeight;
    if(!w||!h)return;
    const aspect=w/h;
    camera.left=-aspect;camera.right=aspect;
    camera.updateProjectionMatrix();
    renderer.setPixelRatio(Math.min(devicePixelRatio,1.65,910/w));
    renderer.setSize(w,h,false);
    schedule();
  }
  const reduced=matchMedia('(prefers-reduced-motion:reduce)');
  let visible=false,paused=false,lost=false,clock=0,wake=0,limit=0;
  let home=null;
  const live=()=>model&&visible&&!document.hidden&&!lost;
  const auto=()=>live()&&!reduced.matches&&!paused&&!drag;
  function draw(){
    group.rotation.set(pitch,heading,0,'XYZ');
    renderer.render(scene,camera);
  }
  function schedule(){if(live()&&!frame)frame=requestAnimationFrame(step)}
  function step(now){
    frame=0;
    if(!live())return;
    if(auto()&&!wake){
      const dt=Math.max(0,now-clock);
      if(clock&&dt<39){schedule();return}
      clock=now;
      if(home){
        const t=Math.min(1,Math.max(0,(now-home.start)/1450));
        const k=1-t*t*t*(10+t*(-15+6*t));
        pitch=home.pitch*k;heading=home.heading*k;
        if(t===1)home=null;
      }else heading=(heading+Math.min(dt,90)*Math.PI/30000)%(2*Math.PI);
      schedule();
    }
    draw();
  }
  function stop(){
    clearTimeout(wake);wake=0;
    cancelAnimationFrame(frame);frame=0;
    home=null;clock=0;
  }
  let manual=false;
  function idle(){
    stop();
    if(!auto())return;
    if(!manual){clock=performance.now();schedule();return}
    wake=setTimeout(()=>{
      wake=0;
      if(!auto())return;
      home={start:performance.now(),pitch,heading:Math.atan2(Math.sin(heading),Math.cos(heading))};
      manual=false;
      schedule();
    },4500);
  }
  function sync(){
    if(home)manual=true;
    idle();schedule();
  }
  new IntersectionObserver(entries=>{
    visible=entries.at(-1).isIntersecting;
    sync();
  }).observe(panel);
  document.addEventListener('visibilitychange',sync);
  reduced.addEventListener?.('change',sync);
  canvas.addEventListener('webglcontextlost',()=>{lost=true;stop();fallback()});
  function turn(x,y){
    heading=x;pitch=THREE.MathUtils.clamp(y,-limit,limit);
    manual=true;idle();schedule();
  }
  canvas.addEventListener('pointerdown',e=>{
    if(e.button!==0||!e.isPrimary)return;
    stop();manual=true;
    drag={x:e.clientX,y:e.clientY,a:heading,b:pitch,id:e.pointerId,ratio:Math.PI*1.5/canvas.clientWidth};
    if(canvas.hasPointerCapture(e.pointerId)||e.isTrusted)canvas.setPointerCapture(e.pointerId);
  });
  canvas.addEventListener('pointermove',e=>{
    if(e.pointerId===drag?.id)turn(drag.a+(e.clientX-drag.x)*drag.ratio,drag.b+(e.clientY-drag.y)*drag.ratio);
  });
  for(const type of ['pointerup','lostpointercapture','pointercancel'])canvas.addEventListener(type,e=>{
    if(e.pointerId!==drag?.id)return;
    drag=null;idle();schedule();
  });
  function toggleMotion(){
    if(reduced.matches)return;
    paused=!paused;
    motion.textContent=paused?'Resume rotation':'Pause rotation';
    sync();
  }
  motion.addEventListener('click',toggleMotion);
  canvas.addEventListener('keydown',e=>{
    const d=Math.PI/12;
    switch(e.key){
      case ' ':if(!e.repeat)toggleMotion();break;
      case 'Home':turn(0,0);break;
      case 'ArrowRight':turn(heading+d,pitch);break;
      case 'ArrowLeft':turn(heading-d,pitch);break;
      case 'ArrowUp':turn(heading,pitch-d);break;
      case 'ArrowDown':turn(heading,pitch+d);break;
      default:return;
    }
    e.preventDefault();
  });

  function dispose(object){
    object.traverse(mesh=>{
      if(!mesh.isMesh)return;
      mesh.geometry.dispose();
      for(const texture of new Set(Object.values(mesh.material).filter(t=>t?.isTexture))){
        texture.dispose();texture.image?.close?.();
      }
      mesh.material.dispose();
    });
    object.removeFromParent();
  }
  async function show(id,label){
    request?.abort();
    stop();manual=false;
    limit=id==='alveolar-acinus'?Math.PI/3:Math.PI/4;
    drag=null;
    const controller=request=new AbortController();
    if(model){dispose(model);model=null}
    const response=await fetch(new URL('./'+id+'.glb',import.meta.url),{signal:controller.signal});
    if(!response.ok)throw Error('Model unavailable');
    const data=await loader.parseAsync(await response.arrayBuffer(),'');
    if(controller.signal.aborted){dispose(data.scene);return}
    model=data.scene;
    const box=new THREE.Box3().setFromObject(model);
    const extent=box.getSize(new THREE.Vector3());
    model.position.sub(box.getCenter(new THREE.Vector3()));
    group.scale.setScalar(1.68/Math.max(extent.x,extent.y,extent.z));
    group.add(model);
    canvas.setAttribute('aria-label',label+'. Home returns to front. Space pauses or resumes automatic rotation.');
    pitch=heading=0;
    resize();
    draw();idle();
    if(context.isContextLost())throw Error('Unavailable renderer');
  }
  if(window.ResizeObserver)new ResizeObserver(resize).observe(panel);
  else window.addEventListener('resize',resize,{passive:true});
  return {show};
}
