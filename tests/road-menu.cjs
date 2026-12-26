// Synthetic record fixtures exercise boundary values without changing a real slot.
// The campaign's verified solution records are replayed separately by journey.cjs.
const {chromium}=require('playwright'),assert=require('node:assert/strict')
const {pathToFileURL}=require('node:url')
;(async()=>{
 const browser=await chromium.launch({executablePath:process.env.CHROMIUM_PATH,args:['--no-sandbox']})
 try{
  const page=await browser.newPage({offline:true,isMobile:true,hasTouch:true,viewport:{width:844,height:390}})
  const errors=[]
  page.on('pageerror',e=>errors.push(e.message))
  page.setDefaultTimeout(9000)
  const cmd=name=>page.locator('[data-act="'+name+'"]').first()
  const tap=name=>cmd(name).tap()
  await page.goto(pathToFileURL('dist/Smug-Cats.html').href)
  await tap('map')
  await page.waitForFunction(()=>roadTexture?.naturalWidth)
  assert.equal(await page.locator('.stop').count(),13)
  await tap('map:1');await tap('start:0');await tap('begin')
  await page.keyboard.press('Enter');await tap('retry')
  assert.equal(await page.evaluate(()=>document.activeElement.dataset.act),'cancelReset')
  const tick=await page.evaluate(()=>G.sim.tick)
  await page.waitForTimeout(140)
  assert.equal(await page.evaluate(()=>G.sim.tick),tick)
  await tap('cancelReset')
  assert.equal(await page.evaluate(()=>G.moves.length),1)
  await page.keyboard.press('r');await tap('confirmRetry')
  assert.deepEqual(await page.evaluate(()=>[G.sim.status,G.moves.length]),['ready',0])
  await tap('pause');await tap('retry');await page.keyboard.press('Escape')
  assert.equal(await page.evaluate(()=>G.scene),'pause')
  await tap('home');await tap('saves')
  const original=await page.evaluate(()=>profile.export())
  await tap('reset');await tap('cancelReset')
  assert.equal(await page.evaluate(()=>profile.export()),original)
  await tap('reset');await tap('confirmErase')
  assert.equal(await page.evaluate(()=>data.tutorials.length),0)
  for(const [ch,goal] of [[4,24],[7,54],[10,90],[13,132]]){
   const n=(ch-1)*6
   const below=await page.evaluate(({n,ch,goal})=>{
    data.records={}
    let extra=goal-1-n
    for(const l of hunts.slice(0,n)){
     const moons=1+Math.min(2,extra)
     extra-=moons-1
     data.records[l.id]={moons,score:0,moves:[],time:0,remaining:0}
    }
    home()
    const act=ui.querySelector('.launchGame').dataset.act
    enter(hunts[n])
    const rejected=G.scene==='home'
    worldMap()
    return [rejected,act,total(),missingMoons(ch),available(hunts[n-1]),available(hunts[n])]
   },{n,ch,goal})
   assert.deepEqual(below,[true,'map',goal-1,1,true,false])
   assert(await cmd('map:'+ch).isDisabled())
   await tap('map:'+(ch-1))
   assert(await cmd('map:'+ch).isDisabled())
   const opened=await page.evaluate(({n,ch})=>{
    data.tutorials.push(hunts[n].id)
    const saved=available(hunts[n])
    data.tutorials.pop()
    data.records[hunts[n-1].id].moons++
    home()
    return [saved,available(hunts[n]),total(),ui.querySelector('.launchGame').dataset.act]
   },{n,ch})
   assert.deepEqual(opened,[true,true,goal,'start:'+n])
   await tap('map');await tap('map:'+ch);await tap('start:'+n)
   assert.equal(await page.evaluate(()=>G.level.chapter),ch)
   assert.equal(await page.evaluate(()=>total()),goal)
  }
  console.log('PASS restart, cancel, keyboard, erase, four moon gate boundaries, direct admission and existing visits')
  for(const [width,height] of [[568,320],[844,390],[915,412],[1024,768],[1280,720]]){
   await page.setViewportSize({width,height})
   await page.evaluate(()=>new Promise(done=>requestAnimationFrame(()=>requestAnimationFrame(()=>done()))))
   const failures=await page.evaluate(()=>{
    const bad=[]
    for(const l of hunts)data.records[l.id]={moons:3,score:0,moves:[],time:0,remaining:0}
    worldMap()
    const check=()=>{
     for(const b of ui.querySelectorAll('.journey button')){
      const r=b.getBoundingClientRect()
      if(r.x<0||r.y<0||r.right>innerWidth+1||r.bottom>innerHeight+1||!b.contains(document.elementFromPoint(r.x+r.width/2,r.y+r.height/2)))bad.push(b.dataset.act)
     }
    }
    check()
    for(let ch=1;ch<=13;ch++){
     selectStage(ch)
     check()
     for(const cv of ui.querySelectorAll('[data-fort]')){
      const c=cv.getContext('2d'),pixels=new Uint32Array(c.getImageData(0,0,cv.width,cv.height).data.buffer)
      if(!pixels.some(v=>v))bad.push('empty '+cv.dataset.fort)
     }
     for(const el of ui.querySelectorAll('.caption,.roadTitle,.roadTitle h1')){
      if(el.scrollHeight>el.clientHeight+2||el.scrollWidth>el.clientWidth+2)bad.push('overflow '+el.textContent)
     }
    }
    return bad
   })
   assert.deepEqual(failures,[],width+' × '+height+' failures '+JSON.stringify(failures))
  }
  assert.deepEqual(errors,[])
  console.log('PASS 13 chapter seals, 78 non-empty fortress previews and button hit areas at five landscape viewport sizes')
 }finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1})
