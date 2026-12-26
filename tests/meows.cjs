// Measure the isolated elemental motifs and the mixed game effects in Chromium.
const assert=require('node:assert/strict'),{chromium}=require('playwright')
const path=require('node:path'),{pathToFileURL}=require('node:url')
async function check(browser,mobile){
 const ctx=await browser.newContext({offline:true,hasTouch:mobile,isMobile:mobile,
  viewport:mobile?{width:844,height:390}:{width:1280,height:720}})
 const p=await ctx.newPage(),errors=[]
 p.on('pageerror',e=>errors.push(e.message))
 await p.addInitScript(()=>{
  const outputs=new WeakMap(),connect=AudioNode.prototype.connect
  window.probe={notes:[],buses:[]}
  AudioNode.prototype.connect=function(node,...args){
   if(this instanceof AnalyserNode&&node===this.context.destination&&!probe.fx)probe.fx=this
   if(this instanceof GainNode&&node instanceof WaveShaperNode)probe.buses.push(this)
   outputs.set(this,node)
   return connect.call(this,node,...args)
  }
  const start=OscillatorNode.prototype.start
  OscillatorNode.prototype.start=function(time){
   const out=outputs.get(outputs.get(this))
   if(out===probe.buses[1]){
    if(!probe.element){
     probe.element=this.context.createAnalyser()
     probe.element.fftSize=16384
     out.connect(probe.element)
    }
    probe.notes.push(this.frequency.value)
   }
   return start.call(this,time)
  }
 })
 const click=act=>p.locator('[data-act="'+act+'"]').first()[mobile?'tap':'click']()
 await p.goto(pathToFileURL(path.resolve(process.argv[2]||'dist/Smug-Cats.html')).href)
 await click('options')
 await p.waitForFunction(()=>probe.fx?.context.state==='running')
 const report=await p.evaluate(async()=>{
  const delay=ms=>new Promise(resolve=>setTimeout(resolve,ms))
  // Capture short strikes even when a busy renderer delays the next sample.
  probe.fx.fftSize=16384
  const peaks=[],mixed=[],samples=new Float32Array(probe.fx.fftSize)
  function peak(meter,tail=false){
   meter.getFloatTimeDomainData(samples)
   let value=0
   for(let i=tail?samples.length-1024:0;i<samples.length;i++)value=Math.max(value,Math.abs(samples[i]))
   return value
  }
  for(const settings of [{mute:true},{sfx:0}]){
   sound.tune(0,{...pref,...settings})
   sound.effect({type:'launch',index:1})
  }
  if(probe.notes.length)throw Error('Muted launch scheduled a motif')
  sound.tune(0,pref)
  const motifs=[]
  async function measure(seconds,label){
   const meter=probe.element,t=meter.context.currentTime,deadline=performance.now()+4500
   let level=0,mix=0
   do{
    await delay(16)
    if(performance.now()>deadline)throw Error('Audio clock stalled on '+label)
    level=Math.max(level,peak(meter))
    mix=Math.max(mix,peak(probe.fx))
   }while(meter.context.currentTime-t<seconds)
   if(level<.01||mix<.01||peak(meter,true)>.001)throw Error('Missing or stuck sound on '+label+' '+JSON.stringify({level,mix,tail:peak(meter,true)}))
   peaks.push(level);mixed.push(mix)
  }
  for(let i=0;i<heroes.length;i++){
   const sim=new Sim({...hunts[0],squad:[i]})
   if(!sim.launch(i,25,1))throw Error('Failed to launch '+i)
   sound.effect({type:'pick',index:i})
   const preview=probe.notes.splice(0)
   await measure(.45,'selection '+i)
   sound.effect(sim.events.find(event=>event.type==='launch'))
   const motif=probe.notes.splice(0)
   if(motif.length!==3||preview.join()!==motif.slice(0,2).join())throw Error('Invalid launch motif '+i)
   motifs.push(motif)
   const hit={type:'impact',index:i,power:.9,mat:'wood'}
   sound.effect(hit)
   if(probe.notes.length)throw Error('Early hit masked launch')
   await measure(.84,'launch '+i)
   sound.effect({...hit,power:.4})
   if(probe.notes.length)throw Error('Weak hit scheduled a motif')
   sound.effect(hit);sound.effect(hit)
   if(probe.notes.splice(0).join()!==motif.slice().reverse().join())throw Error('Expected one reversed motif '+i)
   await measure(.37,'impact '+i)
  }
  return {motifs,minimumEffectPeak:Math.min(...peaks),maximumMixPeak:Math.max(...mixed)}
 })
 assert.equal(report.motifs.length,13)
 assert.equal(new Set(report.motifs.map(p=>p.join(','))).size,13)
 assert(report.maximumMixPeak<1)
 // Confirm a player input uses the same event path as the simulation probes.
 await click('home');await click('start:0');await click('begin')
 await p.evaluate(()=>probe.notes.length=0)
 if(mobile){
  const rect=await p.locator('#world').boundingBox(),cdp=await ctx.newCDPSession(p)
  const touch=(type,x,y)=>cdp.send('Input.dispatchTouchEvent',{type,
   touchPoints:x===undefined?[]:[{x:rect.x+x*rect.width/1280,y:rect.y+y*rect.height/720}]})
  await touch('touchStart',190,455);await touch('touchMove',51,510);await touch('touchEnd')
 }else await p.keyboard.press('Enter')
 await p.waitForFunction(()=>G.sim.status==='flight'&&probe.notes.length===3,null,{timeout:4000})
 assert.deepEqual(errors,[])
 await ctx.close()
 return {mobile,...report}
}
;(async()=>{
 const browser=await chromium.launch({executablePath:process.env.CHROMIUM_PATH,args:['--no-sandbox']})
 try{
  for(const mobile of [false,true])console.log(JSON.stringify(await check(browser,mobile)))
 }finally{await browser.close()}
})().catch(err=>{console.error(err);process.exitCode=1})
