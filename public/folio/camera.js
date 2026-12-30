// The six photographs are local. A real camera, upload or remote API is never needed.
(() => {
  const camera=document.querySelector('.djr-cam');
  if(!camera)return;
  const q=s=>camera.querySelector(s);
  const stage=q('.djr-cam-stage'), fire=q('.djr-cam-trigger');
  const tray=q('.djr-cam-stack'), deck=q('.djr-cam-deck'), live=q('.djr-cam-status');
  const prints=Array.from(deck.querySelectorAll('figure'));
  const prev=q('.photo-prev'), next=q('.photo-next');
  const reduced=matchMedia('(prefers-reduced-motion:reduce)');
  const size=prints.length;
  const mod=i=>(i+size)%size;
  let active=-1, drag, finish;
  const mark=n=>String(n).padStart(2,'0');

  const panel=q('.djr-cam-body');
  const instruction=q('.djr-cam-instruction');
  let device,loading=false;
  // Exported together by createI2() at 920 × 736 from the original GLB.
  // Projection units are canvas widths. The patch sits at pixel (228,387).
  const projection={
    left:[.3526095328959351,.7023065672266882],
    right:[.8357988856768195,.6652848784800351],
    lead:[.012693444387620767,.018198213348672776]
  };

  async function frame(name,w,h,retry){
    const image=new Image(w,h);
    image.alt='';
    image.draggable=false;
    image.src='/folio/i2-'+name+'.png'+(retry?'?retry='+Date.now():'');
    await image.decode();
    if(image.naturalWidth!==w||image.naturalHeight!==h)throw new Error('Invalid I-2 frame');
    return image;
  }
  async function prerendered(retry){
    const [rest,key]=await Promise.all([frame('rest',920,736,retry),frame('press',120,120,retry)]);
    key.className='i2-shutter';
    Object.assign(key.style,{left:'24.7826%',top:'52.5815%',width:'13.0435%',height:'16.3043%'});
    return {projection,mount(){
      panel.style.setProperty('--key-x','31.3749127571%');
      panel.style.setProperty('--key-y','60.7147501882%');
      panel.replaceChildren(rest,key);
    }};
  }
  async function timed(task,ms){
    let timer;
    try{
      return await Promise.race([task,new Promise((_,reject)=>{
        timer=setTimeout(()=>reject(new Error('Camera unavailable')),ms);
      })]);
    }finally{clearTimeout(timer)}
  }
  async function load(retry=false){
    if(loading||device)return;
    loading=true;
    if(retry){
      // Keep a keyboard user's focus on Retry while the request completes.
      fire.setAttribute('aria-disabled','true');
      live.textContent='Loading camera.';
    }else fire.disabled=true;
    fire.setAttribute('aria-label','Loading camera');
    instruction.textContent='Loading camera…';
    try{
      let prepared;
      try{
        prepared=await timed(prerendered(retry),15000);
      }catch{
        // Render offscreen only if a frame cannot be decoded. Never replace
        // a visible pose, even when a timed-out request eventually resolves.
        if(navigator.connection?.saveData)throw new Error('Data saver');
        prepared=await timed(import('/folio/instant-i2.js?v=i2-14')
          .then(({createI2})=>createI2(panel)),30000);
      }
      prepared.mount();
      await new Promise(resolve=>requestAnimationFrame(resolve));
      device=prepared;
      camera.dataset.ready='';
      instruction.textContent='Press the shutter';
      if(retry)live.textContent='Camera ready. Press the shutter.';
      fire.setAttribute('aria-label','Press the shutter on the Polaroid I-2 to develop a Chicago photograph');
    }catch{
      instruction.textContent='Retry camera';
      fire.setAttribute('aria-label','Retry camera');
      live.textContent='Camera unavailable. Select Retry camera to try again.';
    }finally{
      loading=false;
      fire.removeAttribute('aria-disabled');
      fire.disabled=false;
    }
  }

  function select(i) {
    active=mod(i);
    prints.forEach((p,n)=>{
      const d=mod(n-active);
      p.dataset.seat=d===0?'center':d===1?'right':d===size-1?'left':'away';
      p.setAttribute('aria-hidden',String(d!==0));
    });
    q('.djr-cam-index').textContent=mark(active+1)+' / '+mark(size);
    const photo=prints[active].querySelector('img');
    live.textContent='Photo '+(active+1)+' of '+size+'. '+photo.alt+'.';
  }

  function shoot(){
    if(loading||finish||drag)return;
    if(!device){load(true);return}
    const dest=mod(active+1),print=prints[dest];
    const img=print.querySelector('img');
    img.loading='eager';
    tray.hidden=false;
    tray.inert=true;
    camera.dataset.exposing='';
    for (const p of prints) p.dataset.seat=p===print?'center':'away';
    fire.setAttribute('aria-disabled','true');
    live.textContent='Developing a photograph.';
    const frames=[];
    let flight;
    const done=()=>{
      if(finish!==done)return;
      finish=null;
      select(dest);
      flight?.remove();
      for(const a of frames)a.cancel();
      delete camera.dataset.exposing;
      camera.dataset.printed='';
      fire.removeAttribute('aria-disabled');
      fire.setAttribute('aria-label','Press the shutter for the next photograph');
      tray.inert=false;
    };
    finish=done;
    if(reduced.matches||!print.animate){done();return}

    panel.querySelector('.i2-shutter').animate(
      [{opacity:0},{opacity:1,offset:.27},{opacity:1,offset:.54},{opacity:0}],
      {duration:225,easing:'ease-in-out'});
    // A single blank piece of film moves through the angled roller. While
    // clipped to that slot its height increases; its border never stretches.
    flight=print.cloneNode(true);
    flight.className='film';
    flight.removeAttribute('data-seat');
    flight.setAttribute('aria-hidden','true');
    stage.append(flight);
    const base=stage.getBoundingClientRect(), frame=panel.getBoundingClientRect();
    const bed=deck.getBoundingClientRect();
    const width=flight.offsetWidth,height=flight.offsetHeight;
    const {left,right,lead}=device.projection;
    const startX=frame.left-base.left+frame.width*(left[0]+right[0])/2;
    const startY=frame.top-base.top+frame.width*(left[1]+right[1])/2;
    const endX=bed.left+bed.width/2-base.left, endY=bed.top-base.top;
    const dx=right[0]-left[0],dy=right[1]-left[1];
    const pitch=Math.atan2(dy,dx), scale=Math.hypot(dx,dy)*frame.width/width;
    const pose=(x,y,a,sx,sy=sx,k=0)=>'translate3d('+(x-width/2)+'px,'+y+'px,0) rotate('+a+'rad) skewX('+k+'rad) scale('+sx+','+sy+')';
    // The blank leading edge starts in the plane of the camera. As paper clears
    // the roller, gravity straightens it. The clip stays on the projected slot.
    const bend=Math.atan2(lead[0],lead[1])+pitch;
    const feed=(amount,offset)=>{
      const k=bend*.7*Math.pow(1-amount,3), sy=scale*(.35+.65*amount);
      const lift=height*sy*(1-amount), drift=lift*Math.tan(k);
      return {transform:pose(startX+lift*Math.sin(pitch)-drift*Math.cos(pitch),
        startY-lift*Math.cos(pitch)-drift*Math.sin(pitch),pitch,scale,sy,k),
        clipPath:'inset('+(100-100*amount)+'% 0 0 0)',offset};
    };
    const at=(transform,offset)=>({transform,clipPath:'inset(0% 0 0 0)',offset});
    const steps=[feed(0,0),feed(0,.09)];
    for(let j=1;j<=24;j++){
      const t=j/24;
      steps.push(feed(t*(1+.45*t*(1-t)),.09+t*.57));
    }
    const settle=pose(endX,endY,-1.2*Math.PI/180,1);
    steps.push(at(pose(endX,endY+4,-.032,1),.89),at(settle,1));
    frames.push(flight.animate(steps,{duration:1610,easing:'linear',fill:'both'}));
    const photo=flight.querySelector('img');
    const run=()=>{
      if(finish!==done)return;
      const anim=photo.animate([{opacity:0},{opacity:.14,offset:.19},{opacity:.79,offset:.66},{opacity:1}],
        {delay:Math.max(0,1090-(frames[0].currentTime||0)),duration:1660,easing:'ease-in-out',fill:'both'});
      frames.push(anim);anim.onfinish=done;
    };
    if(photo.complete&&photo.naturalWidth)run();
    else photo.decode().then(run,done);
    if(bed.bottom>window.innerHeight-60)tray.scrollIntoView({block:'nearest',behavior:'smooth'});
  }

  function go(delta){if(!finish&&active>=0)select(active+delta)}
  fire.addEventListener('click',shoot);
  prev.addEventListener('click',()=>go(-1));
  next.addEventListener('click',()=>go(1));
  camera.addEventListener('keydown',e=>{
    if(finish||active<0)return;
    const move={ArrowRight:1,ArrowLeft:-1,Home:-active,End:size-1-active};
    if(Object.hasOwn(move,e.key)){e.preventDefault();go(move[e.key])}
  });
  deck.addEventListener('pointerdown',e=>{
    if(finish||!e.isPrimary||e.button!==0)return;
    drag={id:e.pointerId,x:e.clientX,y:e.clientY};
    deck.setPointerCapture(e.pointerId);
  });
  deck.addEventListener('pointercancel',()=>drag=null);
  deck.addEventListener('pointerup',e=>{
    if(drag?.id!==e.pointerId)return;
    const x=drag.x-e.clientX, y=drag.y-e.clientY;
    drag=null;
    if(Math.abs(x)>Math.max(25,Math.abs(y)))go(Math.sign(x));
    else if(Math.abs(x)<5&&Math.abs(y)<5){
      const r=deck.getBoundingClientRect(),rel=(e.clientX-r.left)/r.width;
      if(rel<.32||rel>.68)go(rel<.32?-1:1);
    }
  });
  let width=innerWidth;
  window.addEventListener('resize',()=>{if(innerWidth!==width){width=innerWidth;finish?.()}},{passive:true});
  reduced.addEventListener?.('change',()=>{if(reduced.matches)finish?.()});
  if('IntersectionObserver' in window){
    const observer=new IntersectionObserver(entries=>{
      if(entries.some(entry=>entry.isIntersecting)){observer.disconnect();load()}
    },{rootMargin:'720px 0px'});
    observer.observe(camera);
  }else load();
})();
