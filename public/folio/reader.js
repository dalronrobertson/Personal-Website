// One spread, two independent faces per sheet. No sliced text or cloned layers.
(() => {
  'use strict';
  const dialog = document.querySelector('.reader');
  if (!dialog?.showModal) return;
  const get = s => dialog.querySelector(s);
  const stage = get('.book-stage'), binding = get('.binding'), block = get('.leaves');
  const name = get('#reader-name'), prev = get('.prev'), next = get('.next');
  const label = get('.progress'), help = get('#turn-tips');
  const mobile = matchMedia('(max-width:43rem)');
  const reduced = matchMedia('(prefers-reduced-motion:reduce)');
  const covers=new WeakMap();
  const paper=element('div','reading-light');
  paper.setAttribute('aria-hidden','true');
  dialog.prepend(paper);
  const controls=get('.page-controls');
  let book, opener, single, index, layers, samples, gesture, finish, request = 0;
  function element(tag, cls, text) {
    const el = document.createElement(tag);
    el.className = cls;
    if (text) el.textContent = text;
    return el;
  }
  function face(cls,...content) {
    const el = element('section','page '+cls);
    el.append(...content,element('span','page-shade'));
    return el;
  }
  function add(front, back) {
    front.classList.add('front');
    if (back) back.classList.add('back');
    layers.push({front,back});
    block.append(front);
    if (back) block.append(back);
  }
  function build(position) {
    index=position;
    single=mobile.matches;
    layers=[];
    const item=book.closest('li');
    const [title,subtitle]=name.textContent.split(': ');
    const by='Dalron J. Robertson';
    const badge=text=>element('span','page-label',text);
    const head=text=>element('h3','',text);
    const section=item.querySelector('.static-excerpt h4').textContent;
    const art=covers.get(book);
    art.alt=name.textContent;
    art.draggable=false;
    block.replaceChildren(element('div','case-back'));
    binding.style.setProperty('--ratio',String(Number(art.getAttribute('width'))/Number(art.getAttribute('height'))));
    binding.dataset.volume=book.dataset.volume;
    const inside=face('title',badge('By'),head(by));
    add(face('jacket',art,element('i','board-rim'),element('i','board-foot')),single?null:inside);
    const titlePage=face('title',badge(item.querySelector('.category').textContent),
      head(title),element('em','',subtitle),element('span','imprint',by));
    samples=Array.from(item.querySelectorAll('.excerpt-page'),(group,i)=>{
      const body=element('div','sample-print');
      const header=element('header','');
      header.append(element('span','',section), element('span','',String(i+1)));
      body.append(header,group.cloneNode(true));
      if(i===3) body.append(element('span','end-sample','End of excerpt'));
      const page=face('sample-face',body);
      page.setAttribute('role','group');
      page.setAttribute('aria-label','Excerpt page '+(i+1)+' of 4');
      return page;
    });
    if(single){
      add(titlePage);
      for(const page of samples)add(page);
    }else{
      add(titlePage,samples[0]);
      add(samples[1],samples[2]);
      add(samples[3]);
    }
    rest();
  }
  function fit(){
    if(!dialog.open) return;
    // Only measure on mount, font load and resize. No layout reads during a turn.
    const height=Math.ceil(Math.max(...samples.map(p=>p.firstChild.offsetHeight)))+2;
    binding.style.setProperty('--print-height',height+'px');
  }
  function paint(current, on, interactive){
    if(!current) return;
    current.toggleAttribute('data-show',on);
    current.inert=!interactive;
    current.toggleAttribute('data-active',interactive);
  }
  function show(other=-10){
    for(const [i,leaf] of layers.entries()){
      paint(leaf.front,i===index||i===other,i===index);
      paint(leaf.back,i+1===index||i+1===other,i+1===index);
    }
  }
  function rest(){
    binding.classList.toggle('closed',index===0);
    binding.classList.toggle('reading',index>=2 && index<(single?6:4));
    show();
    const start=single?index-2:2*(index-2);
    label.textContent=index===0?'Cover':index===1?'Title page':'Excerpt '+(start+1)+(single?'':'–'+(start+2))+' of 4';
    prev.setAttribute('aria-disabled',String(index===0));
    next.setAttribute('aria-disabled',String(index===layers.length-1));
    stage.setAttribute('aria-busy','false');
    stage.setAttribute('aria-label',label.textContent+' · '+name.textContent);
    help.textContent=index===0?'Press Enter or tap the cover to open.':'Tap either edge, swipe, or use the arrow keys to turn a page.';
  }
  // Capture the actual position and pose before the dialog locks scrolling.
  // The same high-resolution jacket travels from that pose to the hinge.
  function originOf(item){
    const source=item.querySelector('.volume-art'), rect=source.getBoundingClientRect();
    const css=getComputedStyle(source);
    const pose=new DOMMatrix(css.transform==='none'?undefined:css.transform);
    const width=parseFloat(css.width),height=parseFloat(css.height);
    const depth=getComputedStyle(source.parentElement).perspective;
    const distance=parseFloat(depth)||1100;
    pose.m41=pose.m42=0;
    // Match the center of the projected outline, not its unrotated box.
    const corners=[];
    for(const x of [-width/2,width/2])for(const y of [-height/2,height/2]){
      const point=pose.transformPoint({x,y});
      const ratio=1-point.z/distance;
      corners.push([point.x/ratio,point.y/ratio]);
    }
    function midpoint(axis){
      const values=corners.map(v=>v[axis]);
      return (Math.min(...values)+Math.max(...values))/2;
    }
    const x=rect.x+rect.width/2-midpoint(0), y=rect.y+rect.height/2-midpoint(1);
    return {source,x,y,width,pose:pose.toString(),depth};
  }
  // Hold the entire front in view before opening, and again after closing.
  function portrait(){
    return 'translate3d(0,0,0) perspective(2400px) rotateY(-23deg) rotateX(13deg) rotateZ(-3deg) scale(.86)';
  }
  function turn(delta,origin){
    if(!dialog.open || finish) return;
    const target=index+delta;
    if(target<0 || target>=layers.length) return;
    if(block.contains(document.activeElement)) stage.focus({preventScroll:true});
    const hinge=Math.min(target,index);
    const moving=layers[hinge], jacket=hinge===0;
    const animations=[];
    const commit=()=>{
      reverseOpening=null;
      finish=null;
      index=target;
      stage.classList.remove('in-motion');
      if(origin){
        origin.source.removeAttribute('data-lifted');
        controls.inert=false;
        delete dialog.dataset.opening;
      }
      rest();
      for(const sheet of [moving.front,moving.back]) if(sheet) sheet.removeAttribute('data-moving');
      for(const a of animations) a.cancel();
      if(dialog.open && dialog.scrollTop>0) dialog.scrollTop=0;
      if(pending){pending=false;queueMicrotask(dismiss)}
    };
    if(reduced.matches || !block.animate){commit();return}
    finish=commit;
    show(target);
    stage.setAttribute('aria-busy','true');
    stage.classList.add('in-motion');
    const approach=origin?1450:0;
    const duration=jacket?(origin?1390:970):740;
    const depth=single?'5200px':'5500px';
    const ease=jacket?'cubic-bezier(.46,0,.31,1)':'cubic-bezier(.34,.08,.21,1)';
    function play(el,frames,opts={}){
      const a=el.animate(frames,{duration,delay:approach,easing:ease,fill:'both',
        direction:delta>0?'normal':'reverse',...opts});
      animations.push(a);
    }
    // Only very small screens need extra height for the longest paragraph.
    // The cover keeps its true proportions as the paper opens behind it.
    const board=jacket?moving.front.offsetHeight:0;
    const spread=jacket?stage.offsetHeight:0;
    if(origin){
      const r=block.getBoundingClientRect(),scale=origin.width/r.width;
      const dx=origin.x-r.x-r.width/2,dy=origin.y-r.y-r.height/2;
      const lens=origin.depth==='none'?'1100px':origin.depth;
      const start='translate3d('+dx+'px,'+dy+'px,0) perspective('+lens+') '+origin.pose+' scale('+scale+')';
      const center='translate3d(0,0,0) perspective(16000px) rotateY(0deg) scale(1)';
      const flight='cubic-bezier(.24,.61,.2,1)';
      origin.source.setAttribute('data-lifted','');
      dialog.dataset.opening='';
      controls.inert=true;
      play(block,[
        {transform:start,easing:flight},
        {transform:portrait(),offset:960/(duration+approach),easing:'ease-in-out'},
        {transform:center,offset:approach/(duration+approach),easing:ease},
        {transform:single?center:'translate3d(50%,0,0)'}
      ],{duration:approach+duration,delay:0,easing:'linear'});
      play(paper,[{opacity:0},{opacity:1}],{delay:0,duration:approach-240,easing:'cubic-bezier(.36,0,.38,1)'});
      play(get('.reader-bar'),[{opacity:0},{opacity:1}],{delay:200,duration:780});
      play(controls,[{opacity:0},{opacity:1}],{delay:approach+duration-340,duration:340});
    }
    // Rotate the opaque surfaces about the same physical line. The page back
    // is already laid out at its destination, so its glyphs never get mirrored.
    for(const [side,sheet] of [moving.front,moving.back].entries()){
      if(!sheet)continue;
      sheet.setAttribute('data-moving','');
      const frames=[];
      for(let i=0;i<=12;i++){
        const t=i/12, flex=jacket?0:Math.sin(Math.PI*t);
        const a=side*180-(single?95:180)*t;
        const curve=flex*(side?1:-1);
        frames.push({offset:t,transform:'perspective('+depth+') rotateY('+a+'deg) skewY('+(curve*3.2)+'deg) scale3d('+(1-flex*.045)+','+(1+flex*.04)+',1)'});
      }
      play(sheet,frames);
      if(jacket&&!side)play(sheet.lastChild,[{opacity:0},{opacity:.42,offset:.42},{opacity:0}]);
      if(!jacket)play(sheet.lastChild,[{opacity:0},{opacity:.56,offset:.49},{opacity:0}]);
    }
    // Moving shadow falls onto the paper exposed beneath the stiff board.
    if(jacket){
      if(spread>board+1)play(block,[{height:board+'px'},{height:spread+'px'}]);
      play(layers[1].front.lastChild,[
        {opacity:.83,transform:'scaleX(1)'},{opacity:.46,transform:'scaleX(.52)',offset:.42},
        {opacity:0,transform:'scaleX(.018)'}]);
    }
    if(jacket&&!single&&!origin)play(block,[{transform:'translateX(0)'},{transform:'translateX(50%)'}]);
    // An interrupted lift rewinds the same cover, hinge and light tracks.
    if(origin)reverseOpening=()=>{
      closing=true;
      const elapsed=animations[0].currentTime||0;
      const rewind=()=>{
        commit();
        dialog.close();
      };
      if(elapsed<32){rewind();return}
      finish=rewind;
      animations[0].onfinish=()=>{if(finish===rewind)rewind()};
      for(const a of animations){
        a.effect.updateTiming({endDelay:Math.max(0,approach+duration-a.effect.getComputedTiming().endTime)});
        a.currentTime=elapsed;
        a.reverse();
      }
    };
    // CSS constrains the narrow view to the exposed side of the spine.
    animations[0].onfinish=()=>{if(finish===commit)commit()};
  }
  let reverseOpening=null, savedY=0, closing=false, pending=false;
  function dismiss(){
    if(!dialog.open||closing)return;
    if(reverseOpening){reverseOpening();return}
    if(finish){
      pending=true;
      // Finish an in-flight turn before folding the spread.
      return;
    }
    closing=true;
    gesture=null;
    if(reduced.matches||!block.animate||!window.DOMMatrix){dialog.close();return}
    const origin=originOf(book.closest('li'));
    const r=stage.getBoundingClientRect();
    const scale=origin.width/block.offsetWidth;
    const lens=origin.depth==='none'?'1100px':origin.depth;
    const end='translate3d('+(origin.x-r.x-r.width/2)+'px,'+(origin.y-r.y-r.height/2)+'px,0) perspective('+lens+') '+origin.pose+' scale('+scale+')';
    const center='translate3d(0,0,0) perspective(16000px) rotateY(0deg) scale(1)';
    const fold=index?1290:0, travel=1390;
    const board=layers[0].front;
    const anim=[];
    function play(el,frames,duration,delay=0){
      const a=el.animate(frames,{duration,delay,fill:'both',easing:'cubic-bezier(.42,0,.22,1)'});
      anim.push(a);return a;
    }
    origin.source.setAttribute('data-lifted','');
    dialog.dataset.opening='';
    stage.setAttribute('aria-busy','true');
    controls.inert=true;
    stage.classList.add('in-motion');
    if(index){
      paint(board,true,false);
      board.setAttribute('data-moving','');
      const left=layers[index-1].back;
      const depth=single?'5200px':'5500px';
      const rot=a=>'perspective('+depth+') rotateY('+a+'deg)';
      if(left){
        left.setAttribute('data-moving','');
        play(left,[{transform:rot(0)},{transform:rot(180)}],fold);
      }
      play(board,[{transform:rot(single?-95:-180)},{transform:rot(0)}],fold);
      play(layers[index].front.lastChild,[{opacity:0},{opacity:.64}],fold);
      play(block,[{height:block.offsetHeight+'px'},{height:board.offsetHeight+'px'}],fold);
      play(layers[index].front,[{visibility:'hidden'},{visibility:'hidden'}],travel,fold).effect.updateTiming({fill:'forwards'});
    }
    play(controls,[{opacity:1},{opacity:0}],250);
    play(get('.reader-bar'),[{opacity:1},{opacity:0}],310);
    play(paper,[{opacity:1},{opacity:0}],travel+fold*.28,fold*.72);
    const trip=block.animate([
      {transform:single||!index?center:'translate3d(50%,0,0)',easing:'cubic-bezier(.42,0,.22,1)'},
      {transform:center,offset:fold/(fold+travel),easing:'ease-in-out'},
      {transform:portrait(),offset:(fold+480)/(fold+travel),easing:'cubic-bezier(.44,0,.52,1)'},
      {transform:end}
    ],{duration:fold+travel,fill:'both'});
    finish=()=>{
      finish=null;
      origin.source.removeAttribute('data-lifted');
      delete dialog.dataset.opening;
      controls.inert=false;
      stage.classList.remove('in-motion');
      trip.cancel();
      anim.forEach(a=>a.cancel());
      dialog.close();
    };
    trip.onfinish=finish;
  }
  function open(btn,trigger,keyboard) {
    const token=++request;
    const item=btn.closest('li');
    const art=covers.get(btn);
    const launch=()=>{
      if(token!==request||dialog.open||closing)return;
      const origin=!reduced.matches&&block.animate&&window.DOMMatrix?originOf(item):null;
      savedY=scrollY;opener=trigger;book=btn;
      name.textContent=item.querySelector('h3').textContent;
      stage.toggleAttribute('data-keys',keyboard);
      build(0);
      dialog.showModal();
      dialog.scrollTop=0;
      fit();
      stage.focus({preventScroll:true});
      turn(1,origin);
    };
    if(art.complete && art.naturalWidth)launch();
    else {
      trigger.setAttribute('aria-busy','true');
      art.fetchPriority='high';
      art.decode().then(launch,()=>{
          if(token!==request||dialog.open||closing)return;
          const fallback=item.querySelector('.static-excerpt');
          fallback.hidden=false;fallback.open=true;fallback.querySelector('summary').focus();
        })
        .finally(()=>trigger.removeAttribute('aria-busy'));
    }
  }
  for (const btn of document.querySelectorAll('.open-reader')){
    const item=btn.closest('li'),cover=item.querySelector('.cover').closest('a');
    // Retain the exact decoded image for every subsequent opening.
    const art=cover.querySelector('img').cloneNode();
    art.decoding='sync';
    art.loading='eager';
    covers.set(btn,art);
    art.decode?.().catch(()=>{});
    item.querySelector('.static-excerpt').hidden=true;
    btn.hidden=false;
    cover.setAttribute('aria-haspopup','dialog');
    for(const el of [btn,cover])el.addEventListener('click',e=>{
      e.preventDefault();
      open(btn,el,e.detail===0);
    });
  }
  prev.addEventListener('click',()=>turn(-1));
  next.addEventListener('click',()=>turn(1));
  get('.shut').addEventListener('click',dismiss);
  dialog.addEventListener('cancel',e=>{e.preventDefault();dismiss()});
  dialog.addEventListener('close',()=>{
    closing=pending=false;finish?.();request++;
    gesture=null;
    block.replaceChildren();
    binding.style.removeProperty('--print-height');
    layers=[];samples=[];
    opener?.focus({preventScroll:true});
    window.scrollTo({top:savedY,behavior:"instant"});
  });
  dialog.addEventListener('click',e=>{if(e.target===dialog)dismiss()});
  dialog.addEventListener('pointerdown',()=>stage.removeAttribute('data-keys'));
  dialog.addEventListener('keydown',e=>{
    stage.setAttribute('data-keys','');
    if(e.key==='ArrowRight'||e.key==='ArrowLeft'){
      e.preventDefault();turn(e.key==='ArrowRight'?1:-1);
    }else if(e.target===stage&&(e.key==='Enter'||e.key===' ')){
      e.preventDefault();turn(index===layers.length-1?-1:1);
    }
  });
  stage.addEventListener('pointerdown',e=>{
    if(!e.isPrimary||e.button!==0||e.target.closest('a,button')||finish)return;
    gesture={id:e.pointerId,x:e.clientX,y:e.clientY};
    stage.setPointerCapture(e.pointerId);
  });
  stage.addEventListener('pointercancel',()=>gesture=null);
  stage.addEventListener('pointerup',e=>{
    if(gesture?.id!==e.pointerId)return;
    const dx=gesture.x-e.clientX,dy=gesture.y-e.clientY;
    gesture=null;
    if(Math.abs(dy)>Math.max(18,Math.abs(dx)))return;
    const r=stage.getBoundingClientRect();
    const left=e.clientX<r.left+r.width*(single ? .36 : .5);
    turn(Math.abs(dx)>25?Math.sign(dx):index===0?1:left||index===layers.length-1?-1:1);
  });
  mobile.addEventListener?.('change',()=>{
    if(!dialog.open || single===mobile.matches)return;
    finish?.();
    if(!dialog.open)return;
    const position=single?[0,1,2,2,3,3][index]:[0,1,2,4][index];
    build(position);fit();
    stage.focus({preventScroll:true});
  });
  let viewWidth=innerWidth;
  window.addEventListener('resize',()=>{
    if(innerWidth!==viewWidth){viewWidth=innerWidth;finish?.();fit()}
    else if(!finish)fit();
  },{passive:true});
  document.fonts?.addEventListener?.('loadingdone',fit);
  reduced.addEventListener?.('change',()=>{if(reduced.matches)finish?.()});
})();
