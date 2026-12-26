// Local portrait overrides. Keep the original painter available and untouched.
(() => {
'use strict';
const paint=globalThis.drawHead, EDGE=768, SPAN=3.08;
const embedded=new Map(),local=new Map(),keyRE=/^(?:hero(?:[0-9]|1[0-2])|boss(?:[0-9]|1[0-5]))$/;
const active=key=>local.get(key)||embedded.get(key);
const changed=()=>window.dispatchEvent(new Event('portraitschange'));
function stamp(c,img,x,y,r,angle=0){
  const w=r*SPAN;c.save();c.translate(x,y);c.rotate(angle);
  c.imageSmoothingEnabled=true;c.imageSmoothingQuality=r>72?'high':'medium';
  c.drawImage(img,-w/2,-w/2,w,w);c.restore();
}
globalThis.drawHead=function(c,kind,index,x,y,r,time=0,angle=0){
  const replacement=active((kind==='hero'?'hero':'boss')+index);
  if(!replacement)return paint(c,kind,index,x,y,r,time,angle);
  if(r>0)stamp(c,replacement,x,y,r,angle);
};
function canvas(){
  const a=document.createElement('canvas');a.width=a.height=EDGE;return a;
}
function frame(image,scale=1){
  const a=canvas(),c=a.getContext('2d'),w=image.naturalWidth||image.width,h=image.naturalHeight||image.height;
  const factor=EDGE*scale/Math.max(w,h);
  c.imageSmoothingQuality='high';c.drawImage(image,(EDGE-w*factor)/2,(EDGE-h*factor)/2,w*factor,h*factor);return a;
}
function blobFor(a){return new Promise((resolve,reject)=>a.toBlob(blob=>blob?resolve(blob):reject(Error('Could not encode the artwork.')),'image/png'))}
async function decode(blob){
  if(!(blob instanceof Blob)||blob.size>6*1024*1024)throw Error('Choose a PNG under 6 MB.');
  const header=new DataView(await blob.slice(0,24).arrayBuffer());
  if(header.byteLength<24||header.getUint32(0)!==0x89504e47||header.getUint32(4)!==0x0d0a1a0a||header.getUint32(12)!==0x49484452)throw Error('Choose a PNG with a transparent background.');
  if(Math.max(header.getUint32(16),header.getUint32(20))>2048)throw Error('Use an image up to 2048 pixels on each side.');
  const url=URL.createObjectURL(blob);
  try{
    const image=new Image();image.src=url;await image.decode();
    const a=frame(image);
    const f=EDGE/Math.max(image.naturalWidth,image.naturalHeight);
    const w=Math.floor(image.naturalWidth*f),h=Math.floor(image.naturalHeight*f);
    if(Math.min(w,h)<64)throw Error('Use a roughly square, centered head.');
    const pixels=a.getContext('2d').getImageData(Math.ceil((EDGE-w)/2),Math.ceil((EDGE-h)/2),w,h).data;
    let visible=0,clear=0;
    for(let i=3;i<pixels.length;i+=4){if(pixels[i]>90)visible++;if(pixels[i]<25)clear++}
    if(visible<250||clear<1000)throw Error('Keep the head visible and the surrounding pixels transparent.');
    return a;
  }finally{URL.revokeObjectURL(url)}
}
let db=null,storageWarning='',loaded=false;
function openDB(){
  return new Promise((resolve,reject)=>{
    const req=indexedDB.open('smug-cats.portraits',1);
    req.onupgradeneeded=()=>req.result.createObjectStore('heads');
    req.onsuccess=()=>resolve(req.result);req.onerror=req.onblocked=()=>reject(Error('Storage blocked'));
  });
}
function write(key,blob){
  return new Promise((resolve,reject)=>{
    const tx=db.transaction('heads','readwrite');
    const store=tx.objectStore('heads');
    if(blob)store.put(blob,key);else store.delete(key);
    tx.oncomplete=resolve;tx.onabort=tx.onerror=()=>reject(Error('Storage full or blocked'));
  });
}
const ready=(async()=>{
  for(const [key,value] of Object.entries(globalThis.replacements||{})){
    if(!keyRE.test(key)||typeof value!=='string'||value.length>8400000||!value.startsWith('data:image/png;base64,'))continue;
    try{
      const bytes=Uint8Array.from(atob(value.split(',')[1]),ch=>ch.charCodeAt(0));
      embedded.set(key,await decode(new Blob([bytes],{type:'image/png'})));
    }catch{storageWarning='A bundled portrait could not load. The original is available.'}
  }
  try{
    db=await openDB();db.onversionchange=()=>{db.close();db=null};
    const rows=await new Promise((resolve,reject)=>{
      const values=[],tx=db.transaction('heads','readonly'),cursor=tx.objectStore('heads').openCursor();
      cursor.onsuccess=()=>{const row=cursor.result;if(row){if(keyRE.test(row.key))values.push([row.key,row.value]);row.continue()}};
      tx.oncomplete=()=>resolve(values);tx.onerror=tx.onabort=reject;
    });
    for(const [key,blob] of rows){
      try{local.set(key,await decode(blob))}catch{storageWarning='A saved image was unreadable. Choose it again to replace it.'}
    }
  }catch{db=null;storageWarning='Private storage is unavailable. Portrait edits will last for this tab only.'}
  loaded=true;if(local.size||embedded.size)changed();
})();
globalThis.portraitsReady=ready;
let dialog,ui,kind='hero',index=0,draft=null,busy=false;
const key=()=>kind+index;
const names=()=>kind==='hero'?heroes.map(h=>h[0]):foes;
const labels=()=>names()[index];
function redraw(message=''){
  if(!ui)return;
  for(const k of ['hero','boss'])ui[k].setAttribute('aria-pressed',String(kind===k));
  ui.person.replaceChildren(...names().map((name,i)=>new Option(name,i)));ui.person.value=index;
  const override=active(key()),src=draft?frame(draft,+ui.size.value):override;
  const c=ui.preview.getContext('2d');c.clearRect(0,0,EDGE,EDGE);
  if(src)c.drawImage(src,0,0);else paint(c,kind,index,EDGE/2,EDGE/2,EDGE/SPAN,0,0);
  if(draft){
    c.beginPath();c.strokeStyle='#ffd783';c.lineWidth=4;c.setLineDash([15,12]);c.arc(EDGE/2,EDGE/2,EDGE/SPAN,0,Math.PI*2);c.stroke();c.setLineDash([]);
  }
  ui.preview.setAttribute('aria-label',labels()+' portrait');
  ui.state.textContent=draft?'Preview':local.has(key())?'Local PNG':embedded.has(key())?'Bundled PNG':'Original';
  ui.fileName.textContent=key()+'.png';ui.sizeOut.textContent=Math.round(+ui.size.value*100)+'%';
  ui.adjust.hidden=ui.apply.hidden=ui.cancel.hidden=!draft;
  ui.choose.hidden=ui.download.hidden=ui.revert.hidden=!!draft;
  for(const el of ui.body.querySelectorAll('button,select,input'))el.disabled=busy||!loaded;
  ui.close.disabled=false;
  ui.revert.disabled=busy||!local.has(key());ui.status.textContent=message||(!loaded?'Loading portraits…':storageWarning);
  for(const el of [ui.person,ui.hero,ui.boss,ui.prev,ui.next])el.disabled=busy||!!draft;
}
function select(k,i){kind=k;index=(i+names().length)%names().length;draft=null;ui.size.value=1;redraw()}
async function apply(remove){
  const id=key();busy=true;redraw('Saving…');
  try{
    const next=remove?null:frame(draft,+ui.size.value);
    if(db)await write(id,next?await blobFor(next):null);
    if(next)local.set(id,next);else local.delete(id);
    draft=null;busy=false;changed();
    redraw(!db?'Changed for this tab only.':remove?'Local portrait removed.':'Saved in this browser for all profiles.');
    ui.choose.focus();
  }catch{busy=false;redraw('Storage blocked the edit. Your previous portrait is safe.')}
}
function createStudio(){
  dialog=document.createElement('dialog');dialog.id='cat-studio';dialog.setAttribute('aria-label','Portrait workshop');
  dialog.style.cssText='position:fixed;inset:0;margin:auto;padding:0;border:1px solid #b68a54;background:#19172d;color:#fff5d8;width:min(735px,96vw);height:fit-content;max-width:96vw;max-height:96dvh;overflow:auto;border-radius:20px;box-shadow:0 24px 100px #000a;z-index:2147483647;touch-action:manipulation';
  const veil=document.createElement('style');
  veil.textContent='#cat-studio::backdrop{background:#070619b8;backdrop-filter:blur(3px)}';
  document.head.append(veil);
  document.body.append(dialog);
  const host=document.createElement('div');dialog.append(host);const root=host.attachShadow({mode:'open'});
  root.innerHTML=`<style>
    *{box-sizing:border-box} [hidden]{display:none!important}
    article{padding:20px 24px 22px;font:16px/1.35 sans,system-ui;color:#fff1d1;background:radial-gradient(ellipse at 18% 18%,#383055 0%,#211d37 54%,#191728 100%);user-select:none}
    header,.row,nav{display:flex;align-items:center;gap:9px}header{justify-content:space-between;margin-bottom:15px}
    h1{font:700 30px/1 serifA,Georgia,serif;color:#ffdfa0;margin:0}small{font-size:13px;color:#cebddd}
    .split{display:grid;grid-template-columns:minmax(0,1fr) 1.15fr;gap:22px;align-items:center}
    figure{margin:0;min-width:0;background:radial-gradient(circle at center,#665174,#272143 68%,#1b1833 69%);position:relative;border:1px solid #84637b;border-radius:50%}
    figure:after{content:'';position:absolute;inset:6px;border-radius:50%;border:1px dashed #ecbd7959;pointer-events:none}
    canvas{display:block;width:100%;aspect-ratio:1;max-height:100%}
    button,select,input{font:inherit;color:inherit;min-height:43px;cursor:pointer;border-radius:10px;accent-color:#ffce7e}
    button,select{background:#383151;border:1px solid #766588;padding:7px 12px;font-weight:700}
    select{min-width:0;flex:1}button:hover{filter:brightness(1.2)}button:disabled,select:disabled{opacity:.44;cursor:default}
    button[aria-pressed=true]{background:#f7cb83;border-color:#ffe6b3;color:#25182b}
    nav button{flex:1}nav{margin-bottom:10px}
    :focus-visible{outline:3px solid #fff3bc;outline-offset:2px}
    #choose,#apply{background:#a72f43;border-color:#e68378;flex:1;color:#fff8e8}
    #revert{font-size:14px}#prev,#next,#close{font-size:21px;line-height:1;min-width:43px}
    #state{color:#ffce7e}.source{justify-content:space-between;margin-top:12px}
    #adjust{display:flex;align-items:center;gap:10px}input[type=range]{flex:1;min-width:0}
    #status{font-size:14px;color:#ffdc9f;min-height:1.35em;margin-top:9px}
    p{font-size:14px;color:#e4d9eb;margin:10px 0 14px}.actions{flex-wrap:wrap}code{font-size:14px}
    @media(max-height:470px) and (orientation:landscape){
      article{padding:9px 16px}header{margin-bottom:4px}h1{font-size:23px}
      .split{grid-template-columns:min(37vw,66dvh) minmax(0,1fr);gap:15px;justify-content:center}
      nav{margin-bottom:5px}.source{margin-top:5px}p{margin:5px 0 8px;font-size:13px}
      button,select{padding:5px 8px;min-height:40px;font-size:15px}#status{margin-top:5px}
    }
    @media(max-width:580px) and (orientation:portrait){article{padding:14px}.split{grid-template-columns:1fr;gap:10px}figure{width:min(60vw,32dvh);margin:auto}h1{font-size:25px}}
  </style>
  <article id="body">
    <header><h1>Portrait workshop</h1><button id="close" aria-label="Close workshop">×</button></header>
    <div class="split">
      <figure><canvas id="preview" width="768" height="768"></canvas></figure>
      <section>
        <nav><button id="hero">Heroes</button><button id="boss">Demons</button></nav>
        <div class="row"><button id="prev" aria-label="Previous portrait">‹</button><select aria-label="Character" id="person"></select><button id="next" aria-label="Next portrait">›</button></div>
        <div class="row source"><span id="state"></span><code id="fileName"></code></div>
        <p>Save a PNG to edit, then choose your version. Keep the head centered on a transparent background. Files stay on this device.</p>
        <label id="adjust" hidden>Scale <input id="size" type="range" min=".5" max="1.6" step=".01" value="1"><output id="sizeOut"></output></label>
        <div class="row actions">
          <button id="choose">Choose PNG</button><button id="download">Save PNG</button><button id="revert">Revert</button>
          <button id="apply" hidden>Use portrait</button><button id="cancel" hidden>Cancel</button>
        </div>
        <input hidden type="file" accept="image/png,.png" id="file">
        <div role="status" id="status"></div>
      </section>
    </div>
  </article>`;
  ui=Object.fromEntries(Array.from(root.querySelectorAll('[id]'),el=>[el.id,el]));
  dialog.addEventListener('keydown',e=>e.stopPropagation());
  dialog.addEventListener('keyup',e=>e.stopPropagation());
  for(const type of ['pointerdown','pointerup','pointermove','click'])dialog.addEventListener(type,e=>e.stopPropagation());
  ui.close.onclick=()=>dialog.close();
  dialog.onclose=()=>{draft=null;ui.size.value=1};
  ui.hero.onclick=()=>select('hero',0);ui.boss.onclick=()=>select('boss',0);
  ui.next.onclick=()=>select(kind,index+1);ui.prev.onclick=()=>select(kind,index-1);
  ui.person.onchange=()=>select(kind,+ui.person.value);
  ui.choose.onclick=()=>ui.file.click();
  ui.file.onchange=async()=>{
    const image=ui.file.files[0];ui.file.value='';if(!image)return;
    busy=true;redraw('Reading PNG…');
    try{
      const decoded=await decode(image);busy=false;if(!dialog.open)return;
      draft=decoded;ui.size.value=1;redraw('Fit the face inside the gold guide.');ui.size.focus();
    }catch(e){busy=false;redraw(e.message||'Could not read the PNG.')}
  };
  ui.size.oninput=()=>redraw('Fit the face inside the gold guide.');
  ui.cancel.onclick=()=>{draft=null;redraw();ui.choose.focus()};
  ui.revert.onclick=()=>apply(true);ui.apply.onclick=()=>apply(false);
  ui.download.onclick=async()=>{
    try{
      const link=document.createElement('a');link.download=key()+'.png';
      link.href=URL.createObjectURL(await blobFor(ui.preview));link.click();
      setTimeout(()=>URL.revokeObjectURL(link.href),3000);
    }catch{redraw('Could not create a PNG. Try opening the game locally.')}
  };
}
globalThis.openStudio=function(){
  if(!dialog)createStudio();
  if(dialog.open)return;
  dialog.showModal();redraw();ui.close.focus();
  ready.then(()=>{if(dialog.open)redraw()});
};
})();
