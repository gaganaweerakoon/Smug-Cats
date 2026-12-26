const {chromium}=require('playwright'),assert=require('node:assert/strict')
const {pathToFileURL}=require('node:url'),path=require('node:path')
;(async()=>{
 const b=await chromium.launch({executablePath:process.env.CHROMIUM_PATH||'/tmp/chromium',args:['--no-sandbox']})
 try{
  const p=await b.newPage({offline:true,viewport:{width:844,height:390},hasTouch:true}),errors=[]
  p.on('pageerror',e=>errors.push(e.message))
  await p.goto(pathToFileURL(path.resolve('dist/Smug-Cats.html')).href)
  const tap=k=>p.locator('[data-act="'+k+'"]').first().tap()
  await tap('heroes')
  await p.waitForFunction(()=>G.lesson.sim.status==='flight')
  await tap('showcase')
  const tick=await p.evaluate(()=>G.lesson.sim.tick)
  await p.waitForTimeout(200)
  assert.equal(await p.evaluate(()=>G.lesson.sim.tick),tick)
  await tap('showcase')
  await p.waitForFunction(()=>G.lesson.silent&&G.lesson.sim.turn)
  const checks=await p.evaluate(()=>{
   const before=JSON.stringify(data),results=[]
   for(let i=0;i<13;i++){
    collection(i)
    const a=G.lesson
    const clipped=[...ui.querySelectorAll('button')].some(b=>{
     const r=b.getBoundingClientRect()
     return r.left<0||r.right>innerWidth||r.top<0||r.bottom>innerHeight
    })
    // Advance only the demo clock. Launch, contacts and damage are real.
    for(let k=0;k<100&&a.sim.status!=='won';k++){a.last-=70;demoFrame()}
    if(clipped||a.sim.status!=='won'||a.pressed!==a.taps.length)throw Error('Showcase '+i)
    results.push(a.pressed)
   }
   if(before!==JSON.stringify(data))throw Error('Showcase changed the save')
   return results
  })
  assert.equal(checks.length,13)
  assert.equal(checks.reduce((s,v)=>s+v,0),17)
  await tap('preview')
  await p.waitForFunction(()=>G.lesson.wait>0)
  await tap('demoTap')
  assert.equal(await p.evaluate(()=>G.lesson.pressed),1)
  await tap('showcase')
  assert.equal(await p.evaluate(()=>G.lesson.auto),true)
  await tap('home')
  assert.deepEqual(errors,[])
  console.log('Heroes autoplay, pause, silent loop, 13 simulated wins, 17 casts, save isolation and touch replay passed')
 }finally{await b.close()}
})().catch(e=>{console.error(e);process.exitCode=1})
