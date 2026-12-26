// Measure both the isolated two-formant meow and the mixed game effects in Chromium.
const assert=require('node:assert/strict'),{chromium}=require('playwright')
const path=require('node:path'),{pathToFileURL}=require('node:url')
async function check(browser,mobile){
 const ctx=await browser.newContext({offline:true,hasTouch:mobile,isMobile:mobile,
  viewport:mobile?{width:844,height:390}:{width:1280,height:720}})
 const p=await ctx.newPage(),errors=[]
 p.on('pageerror',e=>errors.push(e.message))
 await p.addInitScript(()=>{
  // A noise hit has one filter. The voice has two feeding the same gain.
  const seen=new WeakSet(),connect=AudioNode.prototype.connect
  window.probe={voices:[],pitches:[]}
  AudioNode.prototype.connect=function(node,...args){
   if(this instanceof AnalyserNode&&node===this.context.destination&&!probe.fx)probe.fx=this
   if(this instanceof BiquadFilterNode&&this.type==='bandpass'&&node instanceof GainNode){
    if(seen.has(node)){
     const meter=this.context.createAnalyser()
     node.connect(meter)
     probe.voices.push(meter)
    }
    seen.add(node)
   }
   return connect.call(this,node,...args)
  }
  const schedule=AudioParam.prototype.setValueCurveAtTime
  AudioParam.prototype.setValueCurveAtTime=function(curve,start,len){
   if(curve.length===96)probe.pitches.push([curve[0],Math.round(Math.max(...curve)),curve.at(-1),len])
   return schedule.call(this,curve,start,len)
  }
 })
 const click=act=>p.locator('[data-act="'+act+'"]').first()[mobile?'tap':'click']()
 await p.goto(pathToFileURL(path.resolve(process.argv[2]||'dist/Smug-Cats.html')).href)
 await click('options')
 await p.waitForFunction(()=>probe.fx?.context.state==='running')
 const report=await p.evaluate(async()=>{
  const delay=ms=>new Promise(resolve=>setTimeout(resolve,ms))
  const peaks=[],mixed=[],samples=new Float32Array(probe.fx.fftSize)
  function peak(meter){
   meter.getFloatTimeDomainData(samples)
   return Math.max(...samples)
  }
  for(const settings of [{mute:true},{sfx:0}]){
   sound.tune(0,{...pref,...settings})
   sound.effect({type:'launch',index:1})
  }
  sound.tune(0,pref)
  sound.effect({type:'pick',index:2})
  if(probe.voices.length)throw Error('Muted launch or reserve selection produced a meow')
  await delay(360)
  for(let i=0;i<heroes.length;i++){
   const sim=new Sim({...hunts[0],squad:[i]})
   if(!sim.launch(i,25,1))throw Error('Failed to launch '+i)
   sound.effect(sim.events.find(event=>event.type==='launch'))
   if(probe.voices.length!==i+1)throw Error('Expected one meow on launch '+i)
   const meter=probe.voices[i],t=meter.context.currentTime,deadline=performance.now()+4500
   let level=0,mix=0
   do{
    await delay(16)
    if(performance.now()>deadline)throw Error("Audio clock stalled on launch "+i)
    level=Math.max(level,peak(meter))
    mix=Math.max(mix,peak(probe.fx))
   }while(meter.context.currentTime-t<.81)
   if(level<.01||mix<.01||peak(meter)>.001)throw Error('Missing or stuck sound on launch '+i)
   peaks.push(level);mixed.push(mix)
  }
  return {pitches:probe.pitches,minimumVoicePeak:Math.min(...peaks),maximumMixPeak:Math.max(...mixed)}
 })
 assert.equal(report.pitches.length,13)
 assert.equal(new Set(report.pitches.map(p=>p.join(','))).size,13)
 for(const [start,top,tail] of report.pitches)assert(top>start&&top>tail)
 assert(report.maximumMixPeak<1)
 // Confirm a player input uses the same event path as the simulation probes.
 await click('home');await click('start:0');await click('begin')
 if(mobile){
  const rect=await p.locator('#world').boundingBox(),cdp=await ctx.newCDPSession(p)
  const touch=(type,x,y)=>cdp.send('Input.dispatchTouchEvent',{type,
   touchPoints:x===undefined?[]:[{x:rect.x+x*rect.width/1280,y:rect.y+y*rect.height/720}]})
  await touch('touchStart',190,455);await touch('touchMove',51,510);await touch('touchEnd')
 }else await p.keyboard.press('Enter')
 await p.waitForFunction(()=>G.sim.status==='flight'&&probe.voices.length===14,null,{timeout:4000})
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
