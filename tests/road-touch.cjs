// Real-time, offline landscape touch sweep. Authoring selects each arena.
// All subsequent controls receive browser touch events. No virtual clock.
const {chromium}=require('playwright')
const fs=require('node:fs'),assert=require('node:assert/strict')
const {pathToFileURL}=require('node:url'),path=require('node:path')
const {createHash}=require('node:crypto')
const file=path.resolve(process.argv[2]||'dist/Smug-Cats.html')
const viewport={width:844,height:390},deviceScaleFactor=2
function timing(samples){
 const values=[...samples].sort((a,b)=>a-b)
 const at=p=>+values[Math.ceil(p*values.length)-1].toFixed(1)
 return {intervals:values.length,medianMs:at(.5),p95Ms:at(.95),maxMs:at(1),over50ms:values.filter(v=>v>50).length}
}
;(async()=>{
 const hash=createHash('sha256').update(fs.readFileSync(file)).digest('hex')
 const browser=await chromium.launch({executablePath:process.env.CHROMIUM_PATH,args:['--no-sandbox']})
 const faults=[],log=[],frames=[],started=Date.now()
 let current='startup'
 try{
  const p=await browser.newPage({offline:true,isMobile:true,hasTouch:true,viewport,deviceScaleFactor})
  p.setDefaultTimeout(12000)
  p.on('pageerror',e=>faults.push([current,e.message]))
  p.on('request',r=>{if(/^https?:/.test(r.url()))faults.push([current,r.url()])})
  p.on('console',m=>{if(m.type()==='warning'&&/score|audio/i.test(m.text()))faults.push([current,m.text()])})
  await p.addInitScript(()=>{
   // Observe the three existing Web Audio analysers without changing routing.
   const meters=[],buffer=new Float32Array(2048),create=AudioContext.prototype.createAnalyser
   AudioContext.prototype.createAnalyser=function(){
    const meter=create.call(this)
    meters.push(meter)
    return meter
   }
   const probe=window.touchProbe={
    start(){this.active=true;this.frames=[];this.peaks=[0,0,0];this.last=null},
    point(selector){
     const r=document.querySelector(selector).getBoundingClientRect()
     return [r.x+r.width/2,r.y+r.height/2]
    },
    state(){
     const s=G.sim
     return [G.scene,G.level.id,s.phase,s.time,s.status,s.score,G.selected,s.squad,G.moves,
      s.items.map(o=>[o.x,o.y,o.mat,o.tier,o.hp])]
    }
   }
   function sample(now){
    if(probe.active){
     if(probe.last!==null)probe.frames.push(now-probe.last)
     probe.last=now
     for(const [i,m] of meters.entries()){
      m.getFloatTimeDomainData(buffer)
      let peak=probe.peaks[i]
      for(let j=0;j<buffer.length;j++)peak=Math.max(peak,Math.abs(buffer[j]))
      probe.peaks[i]=peak
     }
    }
    requestAnimationFrame(sample)
   }
   requestAnimationFrame(sample)
  })
  await p.goto(pathToFileURL(file).href+'#authoring')
  await p.locator('.dev').waitFor()
  const ids=await p.evaluate(()=>hunts.map(l=>l.id))
  assert.equal(ids.length,78)
  let rect
  const coordinates=([x,y])=>[rect.x+x*rect.width/1280,rect.y+y*rect.height/720]
  const cdp=await p.context().newCDPSession(p)
  const drag=(type,points)=>cdp.send('Input.dispatchTouchEvent',{type,touchPoints:points.map(coordinates).map(([x,y],id)=>({x,y,id}))})
  const tap=point=>p.touchscreen.tap(...point)
  const uses=Array(13).fill(0)
  const limit=Number(process.env.LIMIT)||78
  for(let n=0;n<Math.min(ids.length,limit);n++){
   current=ids[n]
   const row={id:current}
   log.push(row)
   try{
    const {state,hero,button,sling}=await p.evaluate(({n,uses})=>{
     enter(hunts[n])
     const choices=[...document.querySelectorAll('.queue [data-act^="choose:"]:enabled')].map(el=>Number(el.dataset.act.split(':')[1]))
     const hero=choices.filter(i=>i!==G.selected).sort((a,b)=>uses[a]-uses[b])[0]
     return {state:touchProbe.state(),hero,button:touchProbe.point('[data-act="choose:'+hero+'"]'),sling:G.sim.sling}
    },{n,uses})
    assert.deepEqual(state.slice(0,6),['play',current,1,0,'ready',0])
    rect=await p.locator('#stage').boundingBox()
    Object.assign(row,{lead:state[6],swap:hero,items:state[9].length})
    await tap(button)
    assert.equal(await p.evaluate(()=>G.selected),hero)
    assert.notEqual(hero,row.lead)
    await drag('touchStart',[sling])
    await drag('touchMove',[[sling[0]-145,sling[1]+23]])
    assert(await p.evaluate(()=>{touchProbe.start();return G.drag&&G.aiming&&G.power>.95}))
    await drag('touchEnd',[])
    await p.waitForFunction(()=>G.sim.tick>=19)
    assert(await p.evaluate(i=>G.sim.status==='flight'&&G.moves[0].i===i&&!G.moves[0].actions.length,hero))
    await tap(coordinates([883,535]))
    await p.waitForFunction(()=>G.sim.tick>=48||G.sim.status!=='flight')
    const shot=await p.evaluate(()=>{
     touchProbe.active=false
     const {peaks,frames}=touchProbe
     return {frames,peaks:peaks.map(v=>+v.toPrecision(4)),tick:G.sim.tick,
      actions:G.moves[0].actions,score:G.sim.score,breaks:G.breaking,lowDetail:!!G.light,
      restart:touchProbe.point('[data-act="retry"]'),time:performance.now()}
    })
    Object.assign(row,{castTick:shot.actions[0]?.[0],endTick:shot.tick,score:shot.score,breaks:shot.breaks,
      lowDetail:shot.lowDetail,audioPeaks:shot.peaks})
    assert.equal(shot.actions.length,1,'ability activation')
    assert(shot.peaks.every(v=>v>.00001),'silent audio channel')
    assert(shot.frames.length>0,'no animation intervals')
    frames.push(...shot.frames)
    row.frame=timing(shot.frames)
    await tap(shot.restart)
    await tap(await p.evaluate(()=>touchProbe.point('[data-act="confirmRetry"]')))
    const reset=await p.evaluate(()=>({state:touchProbe.state(),time:performance.now()}))
    assert.deepEqual(reset.state,state,'retry did not restore level')
    row.retryMs=+(reset.time-shot.time).toFixed(1)
    uses[hero]++
   }catch(error){
    faults.push([current,error.message.slice(0,280)])
    console.error(current,error.message.slice(0,280))
    if(faults.length>5)break
   }
   if((n+1)%6===0)console.log(current,Date.now()-started,'ms',faults.length,'errors')
  }
  const report={browser:browser.version(),htmlSha256:hash,viewport,deviceScaleFactor,
   method:'Headless Chromium on Linux. Emulated touch. Isolated authoring arena selection, then queue tap, pull, launch, targeted tap, retry and full initial state comparison. First wave only.',
   timing:'Real RAF intervals from pull release through approximately tick 48. Retry includes touch dispatch and automation round trip. Shared host workload, no hardware FPS claim.',
   audio:'Peak absolute samples on effects, music and ambience buses during each flight. No physical speaker measurement.',
   elapsedMs:Date.now()-started,total:log.length,completed:uses.reduce((a,b)=>a+b),castsByHero:uses,
   frame:frames.length?timing(frames):null,faults,log}
  if(limit===78)fs.writeFileSync('docs/evidence/road-touch.json',JSON.stringify(report,null,1)+'\n')
  console.log({...report,log:undefined})
  assert.deepEqual(faults,[])
  assert.equal(report.completed,limit)
  if(limit===78)assert(uses.every(n=>n>0),'missing cast')
 }finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1})
