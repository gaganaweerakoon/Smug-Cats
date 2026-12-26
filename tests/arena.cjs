/* World renderer QA using the simulation and offline Chromium.
   Portrait approval is a separate gate. By default we pass neutral sizing tokens. */
const fs=require('node:fs'),path=require('node:path'),assert=require('node:assert/strict')
const {chromium}=require('playwright')
process.chdir(path.join(__dirname,'..'))
;(async()=>{
const executablePath=process.env.CHROMIUM_PATH || (process.platform==='linux'? await (await import('@sparticuz/chromium')).default.executablePath():undefined)
const browser=await chromium.launch({executablePath,args:['--no-sandbox']})
try{
 const p=await browser.newPage({offline:true,viewport:{width:1280,height:720}})
 const faults=[]
 p.on('pageerror',e=>faults.push(e.message));p.on('request',r=>{if(r.url().startsWith('http'))faults.push(r.url())})
 const portraits=process.env.ARENA_PORTRAITS==='1'
 for(const file of ['node_modules/planck/dist/planck.min.js','src/ratings.js','src/levels.js','src/cast.js','src/sim.js','src/signatures.js','src/arena.js'])await p.addScriptTag({path:file})
 if(portraits){await p.addScriptTag({path:'src/heads.js'});await p.evaluate(files=>{globalThis.demonFiles=files},require('../tools/sprites.cjs')());await p.addScriptTag({path:'src/demons.js'});await p.evaluate(()=>demonsReady.then(()=>true))}
 await p.evaluate(async photos=>{
   globalThis.art={}
   for(const key in photos){const im=art[key]=new Image();im.src='data:image/jpeg;base64,'+photos[key];await im.decode()}
   const canvas=document.body.appendChild(document.createElement('canvas'))
   document.body.style.margin=0
   canvas.width=1280;canvas.height=720
   const c=canvas.getContext('2d',{willReadFrequently:true})
   const bg=globalThis.scene=new Image()
   const calls=globalThis.calls=new Set()
   const head=(ctx,kind,i,x,y,r,t,a)=>{
     if(![i,x,y,r,t,a].every(Number.isFinite)||i<0||i>(kind==='hero'?12:15))throw Error('head '+[kind,i,x,y,r,t,a])
     calls.add(kind+':'+i)
     if(globalThis.drawHead)return drawHead(ctx,kind,i,x,y,r,t,a)
     ctx.save();ctx.translate(x,y);ctx.beginPath();ctx.arc(0,0,r,0,Math.PI*2);ctx.fillStyle=kind==='hero'?'#e87535':'#7d748c';ctx.fill();ctx.lineWidth=2;ctx.strokeStyle='#fff9e9';ctx.stroke();ctx.restore()
   }
   globalThis.paint=(scene,sim,a={},dt=1/60)=>{
     for(const e of sim.events.splice(0))scene.event(e)
     if(bg.naturalWidth)c.drawImage(bg,0,0,1280,720)
     else c.clearRect(0,0,1280,720)
     const transform=c.getTransform().toString()
     scene.draw(c,sim,{dt,time:sim.time/60,motion:true,flash:true,selected:sim.squad[0]||0,head,...a})
     if(transform!==c.getTransform().toString()||c.globalAlpha!==1)throw Error('State leak')
   }
   globalThis.ctx=c
 },portraits?Object.fromEntries(['hero','demon'].map(k=>[k,fs.readFileSync('assets/'+k+'.jpg').toString('base64')])):{})
 const output=process.argv[2]
 if(output)fs.mkdirSync(output,{recursive:true})
 const image=async key=>{if(output)await p.screenshot({path:path.join(output,key+'.jpg'),quality:90})}
 const overview=await p.evaluate(()=>{
   const materials=new Set(),shapes=new Set(),seen=[]
   for(const level of [...levels,...trials,...extras]){
     const sim=new Sim(level),scene=new Arena()
     for(let phase=1;phase<=level.phases.length;phase++){
       if(phase>1){sim.phase=phase;sim.load()}
       for(const item of sim.items){materials.add(item.mat);shapes.add(item.kind)}
       paint(scene,sim,{pull:.9,cradle:[99,sim.sling[1]+46]})
       paint(scene,sim,{low:true,contrast:true,motion:false,flash:false})
       seen.push(level.id+'-'+phase)
     }
   }
   return {states:seen.length,materials:[...materials],shapes:[...shapes],calls:[...calls]}
 })
 const backgrounds={}
 for(const n of [0,6,15,16,27,34,52,68,86,111,115,134,149,164,189,207]){
   const chapter=Math.floor(n/16)+1,file='assets/bg'+chapter+'.webp'
   const src=fs.existsSync(file)?'data:image/webp;base64,'+fs.readFileSync(file).toString('base64'):null
   await p.evaluate(async([n,src])=>{
     if(src){scene.src=src;await scene.decode()}
     const sim=new Sim(levels[n])
     paint(new Arena(),sim,n%2?{pull:1,cradle:[90,sim.sling[1]+35]}:{})
   },[n,src]);backgrounds[chapter]=!!src;await image('stage'+n)
 }
 const abilities=[]
 for(let i=0;i<13;i++){
  abilities.push(await p.evaluate(i=>{
   const sim=new Sim(practice(i,'wood',0)),a=new Arena()
   paint(a,sim)
   if(!sim.launch(i,24,1))throw Error('launch failure')
   for(let n=0;n<24;n++){sim.step();paint(a,sim,{cosmetic:true})}
   const ok=sim.activate(766,397)
   if(!ok)throw Error('activation '+i)
   for(let n=0;n<6;n++){sim.step();paint(a,sim)}
   return [sim.hero?.index??i,ok]
  },i))
  await image('skill'+i)
 }
 const perf=await p.evaluate(records=>{
   const complete=[],counts={},timings=[]
   for(const l of [levels[0],levels[15],levels[111],levels[207],trials[7],trials[11]]){
     const sol=records[l.id]
     if(!sol)continue
     const sim=new Sim(l),arena=new Arena()
     paint(arena,sim)
     for(const m of sol.moves){
       if(!sim.launch(m.hero,m.angle,m.power))throw Error('Replay launch '+l.id)
       while(sim.status==='flight'){
         for(const [at,x,y] of m.taps)if(at===sim.tick&&!sim.activate(x,y))throw Error('Replay cast '+l.id)
         sim.step()
         for(const event of sim.events)counts[event.type]=(counts[event.type]||0)+1
         const t=performance.now()
         paint(arena,sim)
         ctx.getImageData(640,400,1,1)
         timings.push(performance.now()-t)
         if(arena.bits.length>190||arena.fx.length>31||arena.trail.length>24)throw Error('effect limit')
       }
     }
     if(sim.status!=='won'||sim.score!==sol.score||sim.time!==sol.ticks)throw Error('outcome '+l.id)
     complete.push(l.id)
     for(let j=0;j<12;j++)paint(arena,sim,{},.1)
     if(arena.bits.length||arena.fx.length||arena.trail.length)throw Error('expired FX')
   }
   timings.sort((a,b)=>a-b)
   return {complete,counts,totalFrames:timings.length,medianMs:timings[Math.floor(timings.length*.5)],p95Ms:timings[Math.floor(timings.length*.95)]}
 },require('../docs/solutions.json'))
 assert.equal(abilities.length,13);assert.equal(faults.length,0);assert.equal(perf.complete.length,6)
 const report={browser:browser.version(),portraits,overview,abilities,backgrounds,perf,faults}
 console.log(JSON.stringify(report,null,2))
 fs.writeFileSync('docs/arena-results.json',JSON.stringify(report,null,2)+'\n')
}finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1})
