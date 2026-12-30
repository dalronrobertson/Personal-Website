import {strict as assert} from 'node:assert';
import {createHash} from 'node:crypto';
import {readFileSync} from 'node:fs';
import test from 'node:test';
import {runInNewContext} from 'node:vm';

const file=name=>readFileSync(new URL('../public/'+name,import.meta.url));
function page(path) {
  const source = readFileSync(new URL('../src/app/'+path,import.meta.url), 'utf8');
  return JSON.parse(source.split('const content = ')[1].split(';\n')[0]);
}
const hash=bytes=>createHash('sha256').update(bytes).digest('hex');

test('I-2 uses the original self-contained model and matched GLB frames',()=>{
  const bytes=file('folio/i2.glb');
  assert.equal(hash(bytes),'e8acfd157ca3f65c19911427a71fa90308c4fa0125c817c9642a57cb93991c43');
  for(const [name,w,h,sha] of [
    ['rest',920,736,'97d2c89538da09848d4027f45e9de0d59ce55746bb3b1104104b3114d408a67e'],
    ['press',120,120,'079c62b321693df65bc2db688c954abc2f2f14d7cd09bc247a97a12372061640']
  ]){
    const frame=file('folio/i2-'+name+'.png');
    assert.equal(hash(frame),sha);
    assert.deepEqual([frame.readUInt32BE(16),frame.readUInt32BE(20)],[w,h]);
  }
  assert.equal(bytes.readUInt32LE(8),bytes.length);
  const gltf=JSON.parse(bytes.subarray(20,20+bytes.readUInt32LE(12)));
  const node=name=>gltf.nodes.find(n=>n.name===name);
  assert.equal(node('Shutter').extras.press_mm,1.05);
  assert.deepEqual(node('PrintAnchor').extras.film_mm,[88,107]);
  assert.deepEqual(node('PrintAnchor').extras.image_mm,[79,77]);
  assert.ok([...gltf.buffers,...(gltf.images??[])].every(b=>!b.uri));
});

test('Home and journal share a camera with the same six local photos and hidden tray',()=>{
  const section=p=>page(p).split('<section class="djr-cam"')[1].split('</section>')[0];
  const journal=section('life/page.jsx');
  assert.equal(journal,section('page.jsx'));
  assert.match(journal,/class="djr-cam-stack" hidden/);
  assert.match(journal,/aria-label="Loading camera" disabled/);
  assert.doesNotMatch(journal+file('folio/camera.js'),/i2-proof/);
  assert.match(file('folio/editorial.css').toString(),/aspect-ratio:5\/4/);
  assert.equal((journal.match(/<figure/g)||[]).length,6);
  assert.doesNotMatch(journal,/https?:\/\//);
  for(const [,src] of journal.matchAll(/<img [^>]*src="\/([^"]+)"/g))assert.ok(file(src).length);
});

test('Reduced motion and data saver skip animation, preserve focus controls and cycle photos',async()=>{
  const el=()=>({
    dataset:{}, addEventListener(event,handler){this[event]=handler},
    setAttribute(key,value){this[key]=value},removeAttribute(key){delete this[key]}
  });
  const prints=Array.from({length:6},(_,n)=>({...el(),querySelector:()=>({alt:'Chicago '+n}),
    animate(){assert.fail('must not animate in reduced motion')}}));
  const parts=new Map();
  function get(selector){
    if(!parts.has(selector))parts.set(selector,el());
    return parts.get(selector);
  }
  const root=get('.djr-cam'),tray=get('.djr-cam-stack'),trigger=get('.djr-cam-trigger');
  root.querySelector=get;
  tray.hidden=true;
  const panel=get('.djr-cam-body');
  let mounts=0,release;
  const gate=new Promise(resolve=>{release=resolve});
  class TestImage{
    constructor(w,h){this.style={};this.naturalWidth=w;this.naturalHeight=h}
    decode(){return gate}
  }
  panel.style={setProperty(){}};
  panel.replaceChildren=(rest,key)=>{
    assert.equal(rest.src,'/folio/i2-rest.png');
    assert.equal(key.src,'/folio/i2-press.png');
    mounts++;
  };
  get('.djr-cam-deck').querySelectorAll=()=>prints;
  runInNewContext(file('folio/camera.js').toString(),{
    document:{querySelector:get},window:el(),navigator:{connection:{saveData:true}},
    innerWidth:390,matchMedia:()=>({matches:true}),Image:TestImage,
    setTimeout,clearTimeout,requestAnimationFrame:cb=>cb(0)
  });
  trigger.click();
  assert.equal(mounts,0);
  assert.equal(trigger.disabled,true);
  assert.equal(tray.hidden,true);
  release();
  await new Promise(resolve=>setImmediate(resolve));
  assert.equal(trigger.disabled,false);
  assert.equal(mounts,1);
  assert.equal(tray.hidden,true);
  for(let i=0;i<7;i++){
    trigger.click();
    assert.equal(tray.hidden,false);
    assert.equal(tray.inert,false);
    assert.equal(trigger['aria-disabled'],undefined);
    assert.equal(prints.filter(p=>p['aria-hidden']==='false').length,1);
    assert.equal(prints[i%6].dataset.seat,'center');
    assert.equal(get('.djr-cam-status').textContent,'Photo '+(i%6+1)+' of 6. Chicago '+i%6+'.');
  }
  assert.equal(mounts,1);
  for(const [key,expected] of [['ArrowLeft',5],['ArrowRight',0],['End',5],['Home',0]]){
    root.keydown({key,preventDefault(){}});
    assert.equal(prints[expected].dataset.seat,'center');
  }
});
