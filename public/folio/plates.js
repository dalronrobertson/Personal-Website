// Keep the study link usable when an illustration cannot load.
for(const img of document.querySelectorAll('.home .study .plate img')){
  function fallback(){
    const frame=img.parentElement;
    if(!frame)return;
    frame.classList.add('missing');
    frame.textContent=img.alt;
  }
  img.addEventListener('error',fallback,{once:true});
  if(img.complete&&!img.naturalWidth)fallback();
}
