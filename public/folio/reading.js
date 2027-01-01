// A blocking, first-head script keeps the saved palette in place on first paint.
(() => {
  const root = document.documentElement;
  const key = 'djr-palette';
  const system = matchMedia('(prefers-color-scheme: dark)');
  const reduced = matchMedia('(prefers-reduced-motion: reduce)');
  let pinned = false, busy = false, touched = false, reverse;
  try {
    const saved = localStorage.getItem(key);
    if (saved === 'light' || saved === 'dark') {
      root.dataset.theme = saved;
      pinned = true;
    }
  } catch {}
  const current = () => root.dataset.theme || (system.matches ? 'dark' : 'light');
  const other = () => current() === 'dark' ? 'light' : 'dark';
  const toggle = () => document.querySelector('[data-theme-switch]');
  function reflect() {
    const color = getComputedStyle(root).getPropertyValue('--paper').trim();
    for (const m of document.querySelectorAll('meta[name="theme-color"]')) m.content = color;
    toggle()?.setAttribute('aria-label', 'Switch to ' + other() + ' mode');
  }


  // Each scene has its own legible ink. One root animation drives the edge,
  // both sky gradients, paper tints and pinpoint lights continuously. The same
  // stops are read in reverse at dawn. No chained fades or snapshot handoff.
  const stops=[
    [0,    '#fffdf7','#fffdf7','#4f4970','#865573',0,   0],
    [.14,  '#ffd77d','#fff0c7','#51446b','#804762',.01,35],
    [.275, '#ffb567','#ffdd93','#4b436d','#7e4567',.03,72],
    [.41,  '#f3948c','#ffc581','#413e69','#764468',.07,95],
    [.53,  '#ea969c','#ffb289','#373e70','#674468',.17,100],
    [.65,  '#e59da8','#f7ada4','#283b69','#4c406b',.36,92],
    [.79,  '#dfa4b5','#ffbda3','#192b50','#262a50',.67,62],
    [.90,  '#dda3b2','#ffc2a5','#151e2f','#191d30',.86,29],
    [1,    '#dda3b2','#ffc2a5','#141517','#141517',1,   0]
  ];

// The first lights are distributed over the whole viewport on phones.
  document.addEventListener('DOMContentLoaded',()=>{
    const stars=document.createElement('div');
    stars.className='starfield';
    stars.setAttribute('aria-hidden','true');
    let seed=25885;
    const pick=()=>((seed=seed*16807%2147483647)/2147483647);
    for(let i=0;i<40;i++){
      const point=document.createElement('i');
      const shade=['#fae2ba','#d8e7ff','#fcf8ed','#b9d2f5','#ffdfbf'][i%5];
      point.style.cssText='left:'+((i*17%65+pick())/65*100).toFixed(2)+'%;top:'+((i*27%65+pick())/65*100).toFixed(2)+'%;color:'+shade+
        ';--delay:-'+(pick()*9).toFixed(2)+'s;--period:'+(4.2+pick()*5).toFixed(2)+'s;--size:'+(1.2+pick()*1.24).toFixed(2)+'px';
      stars.append(point);
    }
    document.body.append(stars);
  });

  function mirror() {
    const layer=document.createElement('div');
    layer.className='previous-view';
    layer.dataset.surface=current();
    layer.inert=true;
    layer.setAttribute('aria-hidden','true');
    const style=getComputedStyle(root);
    for(const name of ['paper','body','text','sub','rule','soft','plate','accent','underline',
      'show-moon','show-sun','illustration','ink-filter','night-lights']) {
      layer.style.setProperty('--'+name,style.getPropertyValue('--'+name));
    }
    const wrap=document.createElement('div');
    const rect=document.body.getBoundingClientRect();
    Object.assign(wrap.style,{top:rect.top+'px',left:rect.left+'px',width:rect.width+'px'});
    for(const node of document.body.children){
      if(!node.matches('.mast,#site-content,footer'))continue;
      const copy=node.cloneNode(true);
      copy.querySelector('#writing')?.classList.add('writing-mirror');
      copy.querySelectorAll('script,style,link,iframe,dialog').forEach(n=>n.remove());
      copy.querySelectorAll('[id]').forEach(n=>n.removeAttribute('id'));
      copy.removeAttribute('id');
      const animated=node.querySelectorAll('.composed-book,.djr-reveal,.volume-art');
      copy.querySelectorAll('.composed-book,.djr-reveal,.volume-art').forEach((dup,i)=>{
        const existing=getComputedStyle(animated[i]);
        dup.style.setProperty('animation','none','important');
        dup.style.transform=existing.transform;
        dup.style.opacity=existing.opacity;
        dup.style.translate=existing.translate;
      });
      wrap.append(copy);
    }
    layer.append(wrap);
    const pinpoints=document.querySelector('body > .starfield');
    if(pinpoints && current()==='dark'){
      const copy=pinpoints.cloneNode(true);
      // Keep each light at the same phase while the outgoing surface fades.
      const age=(pinpoints.firstElementChild?.getAnimations?.()[0]?.currentTime||0)/1000;
      for (const point of copy.children)point.style.setProperty('--delay',(parseFloat(point.style.getPropertyValue('--delay'))-age)+'s');
      layer.append(copy);
    }
    document.body.append(layer);
    const deck=wrap.querySelector('.djr-cam-deck');
    if(deck)deck.scrollLeft=document.querySelector('.djr-cam-deck').scrollLeft;
    return layer;
  }

  async function change(next,remember){
    if(busy)return;
    busy=true;
    const old=current(),btn=toggle();
    let layer,animation,returning=false;
    const destination=()=>returning?old:next;
    function save(){
      pinned=true;
      try{localStorage.setItem(key,destination())}catch{}
    }
    function apply(){
      root.dataset.theme=destination();
      if(remember)save();
      reflect();
    }
    function finish(){
      if(!animation)return;
      animation.playbackRate=returning?-1:1;
      animation.finish();
    }
    function align(){
      if(!layer)return;
      const rect=document.body.getBoundingClientRect();
      Object.assign(layer.firstElementChild.style,{top:rect.top+'px',left:rect.left+'px',width:rect.width+'px'});
    }
    try {
      if(!btn || old===next || reduced.matches || document.hidden ||
        !window.CSS?.registerProperty || !root.animate || !CSS.supports('mask-image','radial-gradient(black,transparent)')){
        apply();return;
      }
      const r=btn.getBoundingClientRect(),x=r.left+r.width/2,y=r.top+r.height/2;
      const far=Math.hypot(Math.max(innerWidth-x,x),Math.max(innerHeight-y,y));
      const edge=Math.min(46,Math.max(21,innerWidth*.033));
      layer=mirror();
      root.style.setProperty('--cx',x+'px');
      root.style.setProperty('--cy',y+'px');
      root.style.setProperty('--edge',edge+'px');
      root.dataset.switching='';
      apply();
      const forward=next==='dark';
      const frames=(forward?stops:[...stops].reverse()).map(([point,sun,gold,blue,rose,lights,tone])=>{
        const t=forward?point:1-point;
        const radius=(1-Math.cos(Math.PI*t))/2;
        return {offset:t,'--djr-reach':(radius*(far+2*edge+4)-edge-2)+'px','--sunny':sun,'--honey':gold,
          '--blue-hour':blue,'--twilight':rose,'--pinlights':String(lights),'--tonal':tone+'%',
          '--djr-phase':forward?radius:1-radius};
      });
      animation=root.animate(frames,{duration:2040,easing:'linear',fill:'both',id:'djr-solar'});
      // Reuse the identical pair of surfaces, even during rapid taps. The
      // saved preference and accessible action always follow the last intent.
      reverse=()=>{
        returning=!returning;
        remember=true;
        save();
        btn.setAttribute('aria-label','Switch to '+(returning?next:old)+' mode');
        animation.updatePlaybackRate(returning?-1:1);
      };
      reduced.addEventListener?.('change',finish);
      window.addEventListener('resize',align,{passive:true});
      window.addEventListener('scroll',align,{passive:true});
      await animation.finished;
      if(returning)apply();
    }catch{apply()}
    finally{
      reduced.removeEventListener?.('change',finish);
      window.removeEventListener('resize',align);
      window.removeEventListener('scroll',align);
      animation?.cancel();
      layer?.remove();
      delete root.dataset.switching;
      for(const name of ['--cx','--cy','--edge'])root.style.removeProperty(name);
      reverse=undefined;
      busy=false;
    }
  }
  document.addEventListener('click', e => {
    if (!e.target.closest('[data-theme-switch]')) return;
    touched = true;
    if(busy){reverse?.();return}
    change(other(),true);
  });
  document.addEventListener('DOMContentLoaded',reflect);
  system.addEventListener?.('change', () => { if (!pinned && !busy) reflect(); });

})();

// Measure gallery tiles only when their rendered size changes. New batches
// join the same row-major keyboard order as the original album controls.
document.addEventListener('DOMContentLoaded', () => {
  const gallery=document.querySelector('.photo-masonry');
  if(!gallery || !window.ResizeObserver) return;
  const query=matchMedia('(min-width:641px)');
  const layout=()=>{
    gallery.classList.toggle('measured',query.matches);
    const tiles=Array.from(gallery.children);
    const heights=tiles.map(tile=>{
      const s=getComputedStyle(tile);
      return Math.ceil(tile.getBoundingClientRect().height + parseFloat(s.marginTop) + parseFloat(s.marginBottom));
    });
    tiles.forEach((tile,i)=>{
      const span=query.matches?'span '+Math.max(1,heights[i]):'';
      if(tile.style.gridRowEnd!==span) tile.style.gridRowEnd=span;
    });
  };
  const resize=new ResizeObserver(layout);
  const sync=()=>{resize.disconnect();for(const tile of gallery.children)resize.observe(tile);layout();};
  new MutationObserver(sync).observe(gallery,{childList:true});
  query.addEventListener?.('change',layout);
  sync();
});

// Older engines can sample the same keyframes through a paused animation.
// No autoplay, scroll interception, timers or continuous rendering loop.
(() => {
  function start() {
    const link = document.querySelector('.home .home-writing > .book-composition');
    if (!link) return;
    const motion = matchMedia('screen and (prefers-reduced-motion:no-preference)');
    let frame = 0, last = '', watching = false;
    const resize = window.ResizeObserver ? new ResizeObserver(schedule) : null;
    const visibility = window.IntersectionObserver ? new IntersectionObserver(entries => {
      watch(motion.matches && entries[entries.length - 1].isIntersecting);
    }, {rootMargin:'120px 0px'}) : null;

    function draw() {
      frame = 0;
      const {top, height} = link.getBoundingClientRect();
      const screen = document.documentElement.clientHeight;
      if (!height || !screen) return;
      const progress = Math.min(1, Math.max(0, (screen - top) / (screen + height)));
      // All three covers rest for this central section. Skip identical updates.
      const offset = (progress >= .49 && progress <= .51 ? -.5 : -progress).toFixed(5) + 's';
      if (last === offset) return;
      link.style.setProperty('--djr-book-offset',offset);
      last = offset;
    }

    function schedule() {
      if (watching && !frame) frame = requestAnimationFrame(draw);
    }

    function watch(active) {
      if (active === watching) return;
      watching = active;
      if (active) {
        window.addEventListener('scroll',schedule,{passive:true});
        window.addEventListener('resize',schedule,{passive:true});
        window.addEventListener('pageshow',schedule);
        resize?.observe(link);
        resize?.observe(document.body);
        schedule();
      } else {
        window.removeEventListener('scroll',schedule);
        window.removeEventListener('resize',schedule);
        window.removeEventListener('pageshow',schedule);
        resize?.disconnect();
        cancelAnimationFrame(frame);
        frame = 0;
      }
    }

    function sync() {
      visibility?.disconnect();
      watch(false);
      const native = getComputedStyle(link).getPropertyValue('--djr-native-books').trim();
      if (!motion.matches || native) {
        delete link.dataset.djrScrub;
        link.style.removeProperty('--djr-book-offset');
        last = '';
        return;
      }
      draw();
      link.dataset.djrScrub = '';
      if (visibility) visibility.observe(link);
      else watch(true);
    }
    motion.addEventListener?.('change',sync);
    sync();
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded',start,{once:true});
  else start();
})();

// A local scroll action, independent of history and route hashes.
document.addEventListener('DOMContentLoaded',()=>{
  const button=document.createElement('button');
  button.type='button';
  button.className='return-top';
  button.textContent='Back to top';
  const mount=()=>{
    if(!button.isConnected)document.querySelector('footer')?.append(button);
  };
  if(document.querySelector('.photo-masonry')||location.pathname.startsWith('/creative-studio/')){
    new MutationObserver(mount).observe(document.body,{childList:true,subtree:true});
    window.addEventListener('load',mount,{once:true});
  }else mount();
  let frame=0;
  const cancel=()=>{cancelAnimationFrame(frame);frame=0};
  for(const event of ['wheel','touchstart','pointerdown','keydown'])
    window.addEventListener(event,()=>{if(frame)cancel()},{passive:true,capture:true});
  button.addEventListener('click',()=>{
    cancel();
    const y=scrollY, start=performance.now();
    const duration=Math.min(1850,950+y*.12);
    const reduce=matchMedia('(prefers-reduced-motion: reduce)');
    function step(now){
      const t=reduce.matches||!y?1:Math.min(1,Math.max(0,(now-start)/duration));
      window.scrollTo({top:y*(1-t*t*(3-2*t)),behavior:'instant'});
      if(t<1)frame=requestAnimationFrame(step);
      else{
        frame=0;
        document.querySelector('.mast .initials')?.focus({preventScroll:true});
      }
    }
    step(start);
  });
});

document.addEventListener('DOMContentLoaded',()=>{
  for (const link of document.querySelectorAll('.mast nav a')) {
    if(link.pathname===location.pathname)link.setAttribute('aria-current','page');
  }
});

// Keep the copyright current on cached pages after the UTC year changes.
function refreshCopyrightYear() {
  const year = document.querySelector("[data-copyright-year]");
  if (year) year.textContent = new Date().getUTCFullYear();
}

document.addEventListener("DOMContentLoaded", refreshCopyrightYear);
window.addEventListener("pageshow", refreshCopyrightYear);
