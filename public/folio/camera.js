// The six photographs are local. A real camera, upload or remote API is never needed.
(() => {
  const camera=document.querySelector('.djr-cam');
  if(!camera)return;
  const q=s=>camera.querySelector(s);
  const stage=q('.djr-cam-stage'), fire=q('.djr-cam-trigger'), port=q('.djr-cam-port');
  const tray=q('.djr-cam-stack'), deck=q('.djr-cam-deck'), live=q('.djr-cam-status');
  const prints=Array.from(deck.querySelectorAll('figure'));
  const prev=q('.photo-prev'), next=q('.photo-next');
  const reduced=matchMedia('(prefers-reduced-motion:reduce)');
  const size=prints.length;
  const mod=i=>(i+size)%size;
  let active=-1, drag, finish;
  const mark=n=>String(n).padStart(2,'0');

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
    if(finish||drag)return;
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

    // A single blank piece of film moves through the angled roller. While
    // clipped to that slot its height increases; its border never stretches.
    flight=print.cloneNode(true);
    flight.className='film';
    flight.removeAttribute('data-seat');
    flight.setAttribute('aria-hidden','true');
    stage.append(flight);
    const base=stage.getBoundingClientRect(), slot=port.getBoundingClientRect();
    const bed=deck.getBoundingClientRect();
    const width=flight.offsetWidth, height=flight.offsetHeight;
    const startX=slot.left+slot.width/2-base.left,startY=slot.top-base.top;
    const endX=bed.left+bed.width/2-base.left,endY=bed.top-base.top;
    const scale=slot.width/width;
    const pitch=Math.atan(.114);
    const rad=pitch*180/Math.PI;
    const pose=(x,y,angle,s)=>'translate3d('+(x-width/2)+'px,'+y+'px,0) rotate('+angle+'deg) scale('+s+')';
    const feed=(amount,offset)=>{
      const lift=height*scale*(1-amount);
      return {transform:pose(startX+lift*Math.sin(pitch),startY-lift*Math.cos(pitch),rad,scale),
        clipPath:'inset('+(100-100*amount)+'% 0 0 0)',offset};
    };
    const at=(transform,offset)=>({transform,clipPath:'inset(0% 0 0 0)',offset});
    frames.push(flight.animate([
      feed(0,0),feed(.04,.055),feed(.86,.44),feed(1,.53),
      at(pose(startX+(endX-startX)*.40,startY+(endY-startY)*.55,3.8,scale+(1-scale)*.6),.70),
      at(pose(endX,endY,-1.2,1),1)
    ],{duration:1500,easing:'cubic-bezier(.32,.12,.23,.99)',fill:'both'}));
    const photo=flight.querySelector('img');
    const run=()=>{
      if(finish!==done)return;
      const anim=photo.animate([{opacity:0},{opacity:.14,offset:.19},{opacity:.79,offset:.66},{opacity:1}],
        {delay:Math.max(0,810-(frames[0].currentTime||0)),duration:1770,easing:'ease-in-out',fill:'both'});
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
  fire.hidden=false;
  camera.dataset.ready='';
})();
