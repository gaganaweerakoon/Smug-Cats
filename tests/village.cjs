// Capture the actual offline client on a controlled animation clock.
// All six stages unlock in order via the normal menu and planner.
const {chromium}=require('playwright'),assert=require('node:assert/strict')
const runs=require('../docs/hunts.json'),path=require('node:path')
;(async()=>{
 const b=await chromium.launch({executablePath:process.env.CHROMIUM_PATH,args:['--no-sandbox']})
 const p=await b.newPage({offline:true,viewport:{width:1280,height:720},hasTouch:true})
 const faults=[]
 p.on('pageerror',e=>faults.push(e.message))
 try{
  await p.addInitScript(()=>{
   let pending=[],t=100
   window.requestAnimationFrame=f=>pending.push(f)
   window.paint=(count=1)=>{for(let n=0;n<count;n++){t+=1000/60;const q=pending;pending=[];for(const f of q)f(t)}}
   window.act=k=>{let el=document.querySelector('[data-act="'+k+'"]');if(!el||el.disabled)throw Error(k);el.click();paint()}
  })
  await p.goto('file://'+path.resolve('dist/Smug-Cats.html'))
  await p.waitForFunction(()=>!!document.querySelector('.home'),null,{polling:40})
  for(let i=0;i<6;i++){
   const id='A01-0'+(i+1)
   const shot=suffix=>p.screenshot({path:path.resolve(process.env.SHOTS||'dist/village',id+'-'+suffix+'.jpg'),quality:93})
   await p.evaluate(async i=>{act('start:'+i);if(G.scene==='intro')act('begin');await sky(0).decode();paint(22)},i)
   await shot('start')
   for(const [j,m] of runs[id].moves.entries()){
    await p.evaluate(m=>{
     if(G.selected!==m.hero)act('choose:'+m.hero)
     act('pause');act('plan')
     const [tick,tx,ty]=m.taps[0]||[]
     for(const [id,v] of Object.entries({angle:m.angle,strength:m.power*100,tick,tx,ty}))if(v!=null)document.getElementById(id).value=v
     act('fire')
    },m)
    if(j===0||i===5&&j===1){
     const times=[(m.taps[0]?.[0]||30)+5,...(i===5?[46,60,75,90]:[43,51,61,74,90,109])]
     for(let t of [...new Set(times)].sort((a,b)=>a-b)){
      const ok=await p.evaluate(t=>{while(G.sim.status==='flight'&&G.sim.tick<t)paint();return G.sim.status==='flight'},t)
      if(!ok)break
      await shot(j+'-'+t)
     }
    }
    await p.evaluate(()=>{for(let n=0;n<600&&(G.sim.status==='flight'||G.finish);n++)paint()})
   }
   assert.deepEqual(await p.evaluate(()=>[G.won,G.moons,frontier(),G.sim.score]),[true,3,i+1,runs[id].score])
   console.log(id,'passed')
   await p.evaluate(()=>act('home'))
  }
  assert.deepEqual(faults,[])
 }finally{await b.close()}
})().catch(e=>{console.error(e);process.exitCode=1})
