// Native I-2, in metres. Import the same local Three modules as Work.
import * as T from './studio/three.module.min.js';
import {GLTFLoader} from './studio/GLTFLoader.js';
import {RoomEnvironment} from './studio/RoomEnvironment.js';

export async function createI2(panel) {
  const asset = await new GLTFLoader().loadAsync(new URL('./i2.glb',import.meta.url).href);
  const body = asset.scene, key = body.getObjectByName('Shutter'), slot = body.getObjectByName('PrintAnchor');
  const [filmWidth,filmHeight] = slot.userData.film_mm;
  const travel = key.userData.press_mm * .001, rest = key.position.z;
  if (filmWidth !== 88 || filmHeight !== 107 || !travel) throw new Error('Unrecognized I-2 rig');
  const canvas = document.createElement('canvas');
  const context = canvas.getContext('webgl2', { alpha:true, antialias:true, powerPreference:'low-power' });
  if (!context) throw new Error('WebGL2 unavailable');
  const renderer = new T.WebGLRenderer({canvas,context,alpha:true,antialias:true});
  const pixels = 920; // Match the transparent master, including the shutter patch.
  renderer.setSize(pixels,Math.round(pixels*.8),false);
  renderer.toneMapping=T.ACESFilmicToneMapping;
  renderer.toneMappingExposure=.9;
  renderer.setClearColor(0x000000,0);
  const scene = new T.Scene();
  scene.add(body);
  const room = new RoomEnvironment(), generator = new T.PMREMGenerator(renderer);
  const lightmap = generator.fromScene(room,.028);
  scene.environment = lightmap.texture;
  scene.environmentIntensity=.68;
  generator.dispose();
  room.dispose();
  const light=(color,intensity,x,y,z)=>{
    const source=new T.DirectionalLight(color,intensity);
    source.position.set(x,y,z);
    scene.add(source);
  };
  light(0xfff3e7,2.3,-3,5,4);
  light(0xdde9ff,2.7,3,2,-2);
  light(0xc8d4ff,.83,2,-1,3);
  const camera = new T.OrthographicCamera(-.1,.1,.08,-.08,.01,2);
  const center = new T.Vector3(0,.043,0);
  camera.position.set(-.218,.34,.943).add(center);
  camera.lookAt(center);
  camera.updateMatrixWorld();
  body.updateMatrixWorld(true);
  // Fit the actual silhouette, not the diagonal of a bounding box.
  const bounds=new T.Box3(), v=new T.Vector3();
  body.traverse(mesh=>{
    if (!mesh.isMesh) return;
    const positions=mesh.geometry.getAttribute('position');
    for(let i=0;i<positions.count;i++) bounds.expandByPoint(v.fromBufferAttribute(positions,i)
      .applyMatrix4(mesh.matrixWorld).applyMatrix4(camera.matrixWorldInverse));
  });
  const size=bounds.getSize(new T.Vector3()), mid=bounds.getCenter(new T.Vector3());
  const w=Math.max(size.x,size.y/.8)*1.095;
  camera.left=mid.x-w/2;camera.right=mid.x+w/2;
  camera.top=mid.y+w*.4;camera.bottom=mid.y-w*.4;
  camera.updateProjectionMatrix();
  // Screen-coordinates normalized to canvas width. Positive Z feeds out of the roller.
  const project=(x,z=0)=>{
    const p=slot.localToWorld(new T.Vector3(x,0,z)).project(camera);
    return [(1+p.x)/2,(1-p.y)*.4];
  };
  const left=project(-filmWidth/2000),right=project(filmWidth/2000),middle=project(0),lead=project(0,.01);
  const button=key.getWorldPosition(new T.Vector3()).project(camera);
  const projection={left,right,lead:[lead[0]-middle[0],lead[1]-middle[1]]};
  const output=document.createElement('canvas'), keyframe=document.createElement('canvas');
  output.width=canvas.width;output.height=canvas.height;
  const x=Math.floor(((button.x+1)/2-.065)*canvas.width);
  const y=Math.floor(((1-button.y)/2)*canvas.height-.065*canvas.width);
  const side=Math.ceil(.13*canvas.width);
  keyframe.width=keyframe.height=side;
  // Render the authored 1.05 mm press from the rig itself. Keep the small
  // moving patch and full resting view, then release the GPU resources.
  try {
    await renderer.compileAsync(scene,camera);
    key.position.z=rest-travel;
    renderer.setScissor(x,canvas.height-y-side,side,side);
    renderer.setScissorTest(true);
    renderer.render(scene,camera);
    keyframe.getContext('2d').drawImage(canvas,x,y,side,side,0,0,side,side);
    key.position.z=rest;
    renderer.setScissorTest(false);
    renderer.render(scene,camera);
    output.getContext('2d').drawImage(canvas,0,0);
    if(context.isContextLost())throw new Error('Context lost');
  } finally {
    lightmap.dispose();
    body.traverse(mesh=>{
      mesh.geometry?.dispose();
      mesh.material?.dispose();
    });
    renderer.dispose();
    renderer.forceContextLoss();
  }
  output.setAttribute('aria-hidden','true');
  keyframe.className='i2-shutter';
  keyframe.setAttribute('aria-hidden','true');
  Object.assign(keyframe.style,{
    width:side/output.width*100+'%',height:side/output.height*100+'%',
    left:x/output.width*100+'%',top:y/output.height*100+'%'
  });
  function mount(){
    panel.style.setProperty('--key-x',(button.x+1)*50+'%');
    panel.style.setProperty('--key-y',(1-button.y)*50+'%');
    panel.replaceChildren(output,keyframe);
  }
  return {mount,projection};
}
