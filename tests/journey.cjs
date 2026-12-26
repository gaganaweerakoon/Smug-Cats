// Offline UI journey. Synthetic DOM clicks & number fields, virtual RAF clock.
// The client handles every launch, tick, transition and save. No model writes.
const {chromium}=require('playwright'),fs=require('fs'),path=require('path'),assert=require('node:assert/strict')
const records={...require('../docs/solutions.json'),...require('../docs/hunts.json')},out='docs/evidence/'
;(async()=>{
 const browser=await chromium.launch({executablePath:process.env.CHROMIUM_PATH,args:['--no-sandbox']})
 const faults=[],log=[],start=Date.now()
 try{
 const p=await browser.newPage({offline:true,viewport:{width:1280,height:720}})
 p.on('pageerror',e=>{faults.push(e.message);console.error(e)})
 p.on('request',r=>{if(/^https?:/.test(r.url()))faults.push(r.url())})
 await p.addInitScript(()=>{
  let pending=[],t=100
  window.requestAnimationFrame=f=>pending.push(f)
  window.frameStep=()=>{t+=80;const list=pending;pending=[];for(let f of list)f(t)}
  window.clickAction=key=>{
   const b=document.querySelector('[data-act="'+key+'"]')
   if(!b||b.disabled)throw Error('Missing '+key+' in '+G.scene+' '+G.level?.id)
   b.click()
  }
 })
 await p.goto(require('url').pathToFileURL(path.resolve(process.argv[2]||'dist/Smug-Cats.html')).href)
 const ready=()=>p.waitForFunction(()=>document.querySelector('[data-act="map"]')!=null,null,{polling:30})
 await ready()
 const click=k=>p.evaluate(k=>{clickAction(k);frameStep()},k)
 const shot=async name=>p.screenshot({path:out+name+'.jpg',quality:89})
 assert.deepEqual(await p.evaluate(()=>[frontier(),heroes.filter((_,i)=>unlocked(i)).length,available(hunts[1]),available(trials[1]),available(extras[0])]),[0,2,false,true,false])
 await click('options')
 await p.evaluate(()=>{for(const k of ['mute','low'])document.querySelector('[data-opt="'+k+'"]').click()})
 await click('home')
 const play=async(id,key,progress,series=false)=>{
  const r=records[id]
  const result=await p.evaluate(({id,key,r,progress})=>{
   if(key)clickAction(key)
   frameStep()
   if(G.scene==='intro'){clickAction('begin');frameStep()}
   if(G.level.id!==id)throw Error(G.level.id+' instead of '+id)
   const phases=[],enemies=new Set(),casting=new Set()
   for(let m of r.moves){
    if(G.selected!==m.hero){
     if(!document.querySelector('[data-act="choose:'+m.hero+'"]'))clickAction('more')
     clickAction('choose:'+m.hero)
    }
    if(!phases.includes(G.sim.phase))phases.push(G.sim.phase)
    for(let o of G.sim.items)if(o.boss)enemies.add(o.spawnX)
    clickAction('pause');clickAction('plan')
    const [tick,tx,ty]=m.taps[0]||[]
    for(const [field,val] of Object.entries({angle:m.angle,strength:m.power*100,tick,tx,ty}))if(val!=null){
     const el=document.getElementById(field);el.value=String(val);el.dispatchEvent(new Event('input',{bubbles:true}))
    }
    clickAction('fire')
    let count=0
    do{frameStep();if(++count>360)throw Error('Stall '+id)}while(G.sim.status==='flight'||G.finish>0)
    if(m.taps.length)casting.add(m.hero)
   }
   if(G.scene!=='results'||!G.won||G.sim.time!==r.ticks||G.sim.score!==r.score||G.sim.squad.length!==r.remaining||G.moons!==3||frontier()!==progress||profile.warning||phases.length!==G.level.phases.length)
    throw Error(JSON.stringify([id,G.scene,G.won,G.sim.time,r.ticks,G.sim.score,r.score,frontier(),profile.warning,phases]))
   if(G.level.id==='A07-06'&&G.level.phases[2].objects.filter(o=>o.boss).length!==2)throw Error('Twin fight')
   const count=heroes.filter((_,i)=>unlocked(i)).length
   if(count!==joins.filter(v=>v<=progress).length)throw Error('Unlock mismatch')
   return {id,phases:phases.length,ticks:G.sim.time,score:G.sim.score,remaining:G.sim.squad.length,roster:count,casts:[...casting]}
  },{id,key,r,progress})
  if(!series)log.push(result)
  if(log.length%8===0||log.length===1)console.log(log.length,id,Date.now()-start)
 }
 for(let n=0;n<(+process.env.LIMIT||78);n++){
  const id='A'+String(Math.floor(n/6)+1).padStart(2,0)+'-'+String(n%6+1).padStart(2,0)
  await play(id,'start:'+n,n+1)
  if(n===0||n===5||n===77){await p.waitForTimeout(730);await shot('result-'+id)}
  if([4,16,111,199].includes(n)){await p.reload();await ready();assert.equal(await p.evaluate(()=>frontier()),n+1)}
 }
 if(process.env.LIMIT){assert.deepEqual(faults,[]);console.log(log);return}
 await click('ending');await shot('ending');await click('credits');await click('home')
 for(let i=0;i<13;i++){
  await click('modes');await click('trials');await click('trials:'+i);await play('trial-'+i,'trial:'+i,78);await click('home')
 }
 for(let i=0;i<2;i++){
  await click('modes');await click('duels');await play('extra-'+i,'duel:'+(14+i),78);await click('home')
 }
 await click('heroes');await click('stars:0');await click('home')
 await click('modes');await click('rush')
 for(let n=1;n<=13;n++)await play('A'+String(n).padStart(2,'0')+'-06',n===1?'run:1':'nextRun',78,true)
 await click('home');await click('modes');await click('endless');await click('run:0')
 for(let n=0;n<18;n++){
  if(n)await click('nextRun')
  await play(await p.evaluate(()=>G.level.id),null,78,true)
 }
 await click('home')
 await p.reload();await ready()
 const challenges=await p.evaluate(()=>({...data.challenges,charm:data.cosmetics[0],badges:data.rewards}))
 assert.equal(challenges.rushCount,13);assert.equal(challenges.endlessCount,18);assert(challenges.charm)
 const final=await p.evaluate(()=>[frontier(),total(),Object.keys(data.records).length])
 assert.deepEqual(final,[78,234,93]);assert.deepEqual(faults,[])
 console.log('Offline journey passed',final)
 fs.writeFileSync(out+'hunt-journey.json',JSON.stringify({engine:browser.version(),durationMs:Date.now()-start,clock:'virtual RAF +80ms per paint',final,challenges,faults,log},null,2))
 }finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1})
