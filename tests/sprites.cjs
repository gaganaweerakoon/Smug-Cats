// Verify the actual built page with no network and no saved portrait overrides.
const { chromium }=require('playwright'),fs=require('fs'),assert=require('node:assert/strict')
const {pathToFileURL}=require('url'),path=require('path')
const names='kamanue rui mukago wakuraba rokuro enmu daki gyokko hantengu akaza doma kokushibo muzan gyutaro kaigaku nakime'.split(' ')
async function check(){
 const browser=await chromium.launch({executablePath:process.env.CHROMIUM_PATH||undefined,args:['--no-sandbox']})
 try{
 const p=await browser.newPage({offline:true,viewport:{width:1280,height:720},hasTouch:true})
 const errors=[]
 p.setDefaultTimeout(12000)
 p.on('pageerror',e=>{console.error(e);errors.push(e.message)})
 p.on('request',r=>{if(/^https?:/.test(r.url()))errors.push(r.url())})
 await p.addInitScript(()=>{
   window.seenHeads=[]
   const orig=CanvasRenderingContext2D.prototype.drawImage
   CanvasRenderingContext2D.prototype.drawImage=function(img,...args){
    if(img instanceof HTMLImageElement&&/^data:image\/(png|webp);/.test(img.src)){
     const file=Object.keys(demonFiles).find(f=>demonFiles[f]===img.src)
     const m=this.getTransform(), [x,y,w,h]=args
     if(seenHeads.length<3000)seenHeads.push({file,canvas:this.canvas.id||this.canvas.getAttribute('aria-label'),positive:m.a>0&&m.d>0,ratio:Math.abs(w/h-img.naturalWidth/img.naturalHeight)<1e-6})
    }
    return orig.apply(this,[img,...args])
   }
 })
 await p.goto(pathToFileURL(path.resolve('dist/Smug-Cats.html')).href+'#authoring')
 const click=async cmd=>p.locator('[data-act="'+cmd+'"]').first().click()
 const shot=async n=>{if(process.env.EVIDENCE)await p.screenshot({path:path.join(process.env.EVIDENCE,n+'.jpg'),quality:88})}
 await p.waitForSelector('[data-act="map"]')
 await shot('menu');await click('modes');await click('duels');await shot('duels')
 const selected=await p.evaluate(()=>seenHeads.splice(0))
 for(const n of names)assert(selected.some(a=>a.file===n+'.png'&&a.canvas?.toLowerCase()===n&&a.ratio&&a.positive),n+' selection')
 await click('map');await click('map:1');await shot('stages');await click('home');await click('modes');await click('duels')
 for(let i=0;i<16;i++){
  await p.evaluate(()=>seenHeads.length=0)
  await click('duel:'+i)
  await p.evaluate(async()=>{
   // Render every real phase, including the twin fight, without altering any fixture.
   for(const phase of G.level.phases){
    const s=new Sim({...G.level,phases:[phase]})
    s.phase=G.level.phases.indexOf(phase)+1
    const a=new Arena()
    a.draw(ctx,s,{time:0,dt:0,head:drawHead,selected:s.squad[0],cradle:s.sling})
   }
   await new Promise(r=>requestAnimationFrame(()=>requestAnimationFrame(r)))
  })
  const rows=await p.evaluate(()=>seenHeads.filter(x=>x.canvas==='world'))
  assert(rows.some(a=>a.file===names[i]+'.png'&&a.ratio&&a.positive),names[i]+' arena')
  if([0,6,12,14,15].includes(i))await shot(names[i])
  await click('pause');await click('home');await click('modes');await click('duels')
 }
 await click('home');await click('start:0')
 await p.mouse.move(190,455);await p.mouse.down();await p.mouse.move(51,510,{steps:5});await shot('aim');await p.mouse.up()
 await p.waitForFunction(()=>G.sim.time>1);await p.touchscreen.tap(965,390)
 await p.waitForFunction(()=>G.sim.status!=='flight')
 await p.keyboard.press('r')
 await p.evaluate(()=>enter(levels[0]))
 await p.keyboard.press('ArrowUp');await p.keyboard.press('Enter')
 await p.waitForFunction(()=>G.sim.time>1)
 await p.setViewportSize({width:800,height:360});await p.evaluate(()=>duels());await shot('mobile')
 assert.deepEqual(errors,[])
 console.log(browser.version(),'16/16 named sprites matched on selection and world canvases, positive transforms and original ratios. Mouse launch, touch tap, keyboard launch. Offline, no page errors.')
 }finally{await browser.close()}
}
check().catch(e=>{console.error(e);process.exitCode=1})
