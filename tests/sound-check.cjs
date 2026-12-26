// Run against the offline build, or point at dist/site/index.html to test
// the separately cached assets using an intercepted, network-free origin.
const {chromium}=require('playwright'),assert=require('node:assert/strict')
const path=require('node:path'),{pathToFileURL}=require('node:url')
const file=path.resolve(process.argv[2]||'dist/Smug-Cats.html')
const site=path.basename(file)==='index.html'

async function listen(browser,mobile){
 const ctx=await browser.newContext({offline:true,isMobile:mobile,hasTouch:mobile,
  viewport:mobile?{width:844,height:390}:{width:1280,height:720}})
 const p=await ctx.newPage(),faults=[],tracks=[]
 p.on('pageerror',e=>faults.push(e.message))
 p.on('console',m=>{if(m.type()==='warning'&&/score|audio/i.test(m.text()))faults.push(m.text())})
 if(site)await p.route('https://game.test/**',route=>{
  const dest=path.resolve(path.dirname(file),'.'+new URL(route.request().url()).pathname)
  if(!dest.startsWith(path.dirname(file)+path.sep))return route.abort()
  if(dest.endsWith('.mp3'))tracks.push(path.basename(dest))
  return route.fulfill({path:dest})
 })
 // Observe the game's real output meters and scheduled sources. No substitute AudioContext.
 await p.addInitScript(()=>{
  window.probe={meters:[],loops:0,voices:0,transitions:[]}
  const meter=AudioContext.prototype.createAnalyser,start=AudioBufferSourceNode.prototype.start
  const oscillator=OscillatorNode.prototype.start
  AudioContext.prototype.createAnalyser=function(){
   const m=meter.call(this)
   probe.context=this;probe.meters.push(m);return m
  }
  AudioBufferSourceNode.prototype.start=function(...args){
   if(this.loop&&this.buffer.duration>3)probe.loops++
   return start.apply(this,args)
  }
  OscillatorNode.prototype.start=function(...args){probe.voices++;return oscillator.apply(this,args)}
  probe.levels=()=>probe.meters.map(m=>{
   const samples=new Float32Array(m.fftSize)
   m.getFloatTimeDomainData(samples)
   return Math.max(...samples)
  })
  for(const event of ['blur','focus','visibilitychange'])
   addEventListener(event,()=>probe.transitions.push(event+' '+document.visibilityState))
 })
 const click=async act=>p.locator('[data-act="'+act+'"]').first()[mobile?'tap':'click']()
 await p.goto(site?'https://game.test/index.html':pathToFileURL(file).href)
 await p.locator('[data-act=options]').waitFor()
 assert.equal(await p.evaluate(()=>probe.meters.length),3)
 await click('options')
 await p.waitForFunction(()=>probe.context?.state==='running'&&probe.levels()[1]>.00001)
 await click('testSound')
 await p.waitForFunction(()=>/Music playing.*Effects playing.*Ambience playing/.test(document.querySelector('#toast').textContent))
 const levels=await p.evaluate(()=>probe.levels())
 const slider=(name,value)=>p.locator('[data-opt='+name+']').evaluate((el,v)=>{
  el.value=v;el.dispatchEvent(new Event('change',{bubbles:true}))
 },value)
 for(const [i,key] of ['sfx','music','ambience'].entries()){
  await slider(key,0)
  await p.waitForFunction(i=>probe.levels()[i]===0,i)
  await click('testSound')
  await p.waitForFunction(i=>probe.levels().every((peak,k)=>k===i?peak===0:peak>.00001),i)
  await slider(key,.45)
 }
 await p.locator('[data-opt=mute]').check()
 await p.waitForFunction(()=>probe.levels().every(peak=>peak===0))
 await p.locator('[data-opt=mute]').uncheck()
 for(let n=1;n<4;n++){
  await p.evaluate(i=>sound.tune(i,pref),n)
  await p.waitForFunction(i=>probe.loops===i+1,n)
  await p.waitForTimeout(450)
  await p.waitForFunction(()=>probe.levels()[1]>.00001)
 }
 // Recover an interrupted context across a second tab. Headless Shell keeps
 // every tab focused. Report when a synthetic focus event was necessary.
 const cdp=await ctx.newCDPSession(p)
 await cdp.send('Emulation.setFocusEmulationEnabled',{enabled:false})
 await p.evaluate(()=>probe.transitions.length=0)
 const other=await ctx.newPage()
 await other.bringToFront()
 await p.evaluate(()=>probe.context.suspend())
 await p.bringToFront()
 const transitions=await p.evaluate(()=>probe.transitions)
 const synthetic=!transitions.some(t=>t.startsWith('focus')||t==='visibilitychange visible')
 if(synthetic)await p.evaluate(()=>window.dispatchEvent(new Event('focus')))
 await p.waitForFunction(()=>probe.context.state==='running'&&probe.levels()[1]>.00001)
 await other.close()
 const events=[]
 for(const type of ['launch','ability'])for(let index=0;index<13;index++)events.push({type,index})
 for(const type of ['impact','break'])for(const mat of ['bamboo','glass','wood','reinforced','ice','glacier','stone','granite','iron','steel','barrel'])events.push({type,mat})
 events.push({type:'wound',armorBreak:true},{type:'break',mat:'enemy',tier:4,boss:true})
 const minPeak=await p.evaluate(async events=>{
  let min=1
  for(const event of events){
   const before=probe.voices
   sound.effect(event)
   const t=performance.now()
   let peak=0
   do{
    await new Promise(resolve=>setTimeout(resolve,16))
    peak=Math.max(peak,probe.levels()[0])
   }while(performance.now()-t<160)
   if(probe.voices<=before||peak<.00001)throw Error('Missing effect '+JSON.stringify(event))
   min=Math.min(min,peak)
  }
  return min
 },events)
 if(site){
  // Data Saver fetches the title music at launch, then the first arena track.
  await p.addInitScript(()=>Object.defineProperty(navigator,'connection',{value:{saveData:true}}))
  tracks.length=0
  await p.reload()
  await p.locator('[data-act="start:0"]').first().waitFor()
  await p.waitForFunction(()=>probe.loops===1)
  await click('start:0')
  await p.waitForFunction(()=>probe.loops>=2&&probe.levels()[1]>.00001)
  assert.deepEqual(tracks,['theme0.mp3','theme2.mp3'])
 }
 assert.deepEqual(faults,[])
 await ctx.close()
 return {input:mobile?'touch emulation':'mouse',levels,tracks:4,cues:events.length,minPeak,transitions,synthetic,firstFlightDownloads:tracks}
}

;(async()=>{
 const browser=await chromium.launch({executablePath:process.env.CHROMIUM_PATH,args:['--no-sandbox']})
 try{
  const runs=[]
  for(const mobile of [false,true])runs.push(await listen(browser,mobile))
  console.log(JSON.stringify({browser:browser.version(),site,runs},null,2))
 }finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1})
