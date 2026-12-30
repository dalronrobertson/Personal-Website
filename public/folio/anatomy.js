// Each mark represents one measurement pair. The complete static figure is
// already in the document. Only the entrance and replay need JavaScript.
(() => {
  const chart=document.querySelector('.work-figure');
  if(!chart)return;
  const svg=chart.querySelector('svg');
  const reduced=matchMedia('(prefers-reduced-motion:reduce)');
  if(!svg.animate||!window.IntersectionObserver)return;
  let turns=[];
  function cancel(){turns.forEach(a=>a.cancel());turns=[]}
  function draw(){
    cancel();
    if(reduced.matches)return;
    turns=Array.from(svg.querySelectorAll('circle'),(dot,i)=>{
      const x=i%17,y=Math.floor(i/17);
      const delay=1.3*(43*Math.hypot(x,(y-1.5)*2.05)+(i>=131?165:0));
      return dot.animate([
        {opacity:.14,transform:'translateY(2px) scale(.59)'},
        {opacity:1,transform:'translateY(0) scale(1.07)',offset:.72},
        {opacity:1,transform:'translateY(0) scale(1)'}
      ],{delay,duration:780,easing:'cubic-bezier(.24,.62,.29,1)',fill:'backwards'});
    });
  }
  // Enter at 32% visibility. Crossing that line again is harmless until
  // the entire card has left the viewport, even during a quick reversal.
  const threshold=.32;
  let played=false;
  const enter=new IntersectionObserver(entries=>{
    if(reduced.matches)return;
    for(const entry of entries){
      if(!entry.isIntersecting){
        cancel();
        played=false;
        chart.dataset.waiting='';
      }else if(!played && entry.intersectionRatio>=threshold){
        played=true;
        delete chart.dataset.waiting;
        draw();
      }
    }
  },{threshold:[0,threshold]});
  function sync(){
    enter.disconnect();
    cancel();
    played=false;
    chart.toggleAttribute('data-waiting',!reduced.matches);
    if(!reduced.matches)enter.observe(chart);
  }
  reduced.addEventListener?.('change',sync);
  sync();
})();

// Load one published model near the viewport. A direct link to Studio and
// its published preview remain usable without WebGL, scripting or a model.
(() => {
  const gallery=document.querySelector('.atlas');
  if(!gallery)return;
  const q=s=>gallery.querySelector(s);
  const panel=q('.atlas-window'), list=q('.model-select'), poster=q('.model-link');
  const start=q('.start-model'), tip=q('#model-tip');
  const image=q('img'), inspect=q('.inspect'), motion=q('.model-motion');
  const reduced=matchMedia('(prefers-reduced-motion:reduce)');
  const syncMotion=()=>{motion.hidden=reduced.matches||!panel.hasAttribute('data-rendered')};
  reduced.addEventListener?.('change',syncMotion);
  const options={
    'lungs':['Lungs','Lungs with the trachea and right and left lobes'],
    'bronchial-tree':['Bronchial tree','Anatomical model of the trachea dividing into two branching bronchi'],
    'alveolar-acinus':['Alveoli','Clusters of alveoli and a cutaway showing the air spaces']
  };
  let active='bronchial-tree',viewer,loading,sequence=0,started=false;
  function fallback(){
    delete panel.dataset.rendered;
    syncMotion();
    tip.textContent='Still preview. Open the model in NaS 3D Studio.';
    panel.removeAttribute('aria-busy');
  }
  async function load(explicit=false){
    started=true;
    start.hidden=true;
    const token=++sequence;
    panel.setAttribute('aria-busy','true');
    delete panel.dataset.rendered;
    syncMotion();
    tip.textContent='Loading '+options[active][0].toLowerCase()+' in 3D…';
    try {
      loading??=import('./studio/viewer.js?v=15').then(m=>m.create(panel,fallback,motion));
      viewer=await loading;
      if(token!==sequence)return;
      await viewer.show(active,options[active][1]);
      if(token!==sequence)return;
      panel.dataset.rendered='';
      panel.removeAttribute('aria-busy');
      tip.textContent='Drag or use arrow keys to rotate.';
      syncMotion();
      if(explicit)panel.querySelector('canvas').focus({preventScroll:true});
    }catch{
      if(token===sequence){fallback();if(explicit)poster.focus({preventScroll:true})}
    }
  }
  list.hidden=false;
  start.addEventListener('click',e=>load(e.detail===0));
  for(const button of list.children)button.addEventListener('click',()=>{
    const id=button.dataset.model;
    if(id===active&&panel.hasAttribute('data-rendered'))return;
    active=id;
    const [name,alt]=options[id];
    for(const el of list.children)el.setAttribute('aria-pressed',String(el===button));
    image.alt=alt;
    image.src='/folio/'+id+'.webp';
    poster.href=inspect.href='https://nasresearch.bio/institute/3d-studio?model='+id;
    poster.setAttribute('aria-label','Rotate the '+name.toLowerCase()+' in NaS 3D Studio');
    inspect.textContent=name+' in NaS 3D Studio';
    load();
  });
  if(!navigator.connection?.saveData&&window.IntersectionObserver){
    const watch=new IntersectionObserver(entries=>{
      if(entries.some(e=>e.isIntersecting)){
        watch.disconnect();
        if(!started)load();
      }
    },{rootMargin:'360px 0px'});
    watch.observe(panel);
  }else start.hidden=false;
})();
