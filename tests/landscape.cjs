// Real layouts, real game state. Victory and defeat run the production client
// at fixed steps, with deliberate misses or the verified opening solution.
const {chromium}=require('playwright'),assert=require('node:assert/strict')
const {pathToFileURL}=require('node:url'),fs=require('node:fs')
const sizes=[[568,320],[800,360],[844,390],[915,412],[1024,768],[1280,720],[1920,1080]]
;(async()=>{
 const browser=await chromium.launch({executablePath:process.env.CHROMIUM_PATH,args:['--no-sandbox']})
 const errors=[],reports=[]
 try{
  const p=await browser.newPage({hasTouch:true,isMobile:true,offline:true,viewport:{width:844,height:390}})
  p.on('pageerror',e=>errors.push(e.message))
  await p.goto(pathToFileURL('dist/Smug-Cats.html').href)
  await p.locator('.launchGame').waitFor()
  const out=process.argv[2]
  if(out)fs.mkdirSync(out,{recursive:true})
  if(out)await p.exposeFunction('capture',name=>p.screenshot({path:out+'/'+name+'.jpg',quality:90}).then(()=>true))
  for(const [width,height] of sizes){
   await p.setViewportSize({width,height})
   await p.evaluate(()=>new Promise(r=>requestAnimationFrame(()=>requestAnimationFrame(r))))
   const report=await p.evaluate(async({moves,photos})=>{
    const faults=[],screens=[]
    let targets=0,min=Number.MAX_VALUE,smallest
    async function check(name=G.scene){
     screens.push(name)
     const bounds=b=>b.getBoundingClientRect()
     for(const b of ui.querySelectorAll('button:not(:disabled),input:not([hidden]),select')){
      const r=bounds(b),key=b.dataset.act||b.dataset.opt||b.id
      if(r.left<-1||r.right>innerWidth+1||r.top<-1||r.bottom>innerHeight+1||!b.contains(document.elementFromPoint(r.x+r.width/2,r.y+r.height/2)))faults.push([name,key,'bounds or center'])
      targets++
      const hit=b.closest('label')||b
      const size=Math.min(bounds(hit).width,bounds(hit).height)
      if(size<min){min=size;smallest=[name,key]}
     }
     for(const b of ui.querySelectorAll('.instruction,.technique,.rank,.caption,.courtBody,.roadTitle h1,.choice,.transport')){
      if(b.scrollHeight>b.clientHeight+3||b.scrollWidth>b.clientWidth+3)faults.push([name,b.className,'overflow',b.scrollHeight-b.clientHeight,b.scrollWidth-b.clientWidth])
     }
     if(photos&&['defeat','victory','timing','eraseSlot','restart','locked'].includes(name)){
      await new Promise(r=>requestAnimationFrame(()=>requestAnimationFrame(r)))
      await window.capture(name)
     }
    }
    function fight(win){
     enter(hunts[0])
     let n=0
     while(G.sim.status==='ready'){
      const m=win?moves[n++]:{hero:G.selected,angle:89,power:.2,taps:[]}
      if(!launch(m.hero,m.angle,m.power))throw Error('launch')
      G.timed=m.taps[0]
      for(let j=0;j<500&&G.sim.status==='flight';j++)simulation(.05)
      if(G.sim.status==='flight')throw Error('timeout')
     }
     while(G.finish)simulation(.05)
     if(G.won!==win||win&&G.moons!==3)throw Error('unexpected result')
    }
    home();await check();worldMap();await check();selectStage(1);await check()
    collection(0);await check();collection(12);await check('locked');collection(0,true);await check()
    modes();await check();challenge('daily');await check();playground();await check();duels();await check()
    honors();await check();options();await check();saves();await check();askReset(true);await check();cancelReset()
    enter(hunts[0]);intro(true);await check();prepare();await check();lessonScreen(0);await check()
    begin();await check();pause();await check();askReset(false);await check();cancelReset()
    planner();await check();fight(false);await check('defeat');fight(true);await check('victory')
    ending();await check()
    return {width:innerWidth,height:innerHeight,targets,min:+min.toFixed(1),smallest,screens,faults}
   },{moves:require('../docs/hunts.json')['A01-01'].moves,photos:!!out&&width===844})
   reports.push(report);errors.push(...report.faults.map(e=>[width,...e]))
  }
  console.log(JSON.stringify(reports,null,1))
  assert.deepEqual(errors,[])
 }finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1})
