// Verify the responsive title and its boundary with the fixed 16:9 arena.
const {chromium}=require('playwright'),assert=require('node:assert/strict')
const {pathToFileURL}=require('node:url')
;(async()=>{
 const browser=await chromium.launch({executablePath:process.env.CHROMIUM_PATH,args:['--no-sandbox']})
 try{
  const page=await browser.newPage({offline:true,isMobile:true,hasTouch:true,viewport:{width:390,height:844}})
  const faults=[]
  page.on('pageerror',e=>faults.push(e.message))
  page.setDefaultTimeout(12000)
  const control=k=>page.locator('[data-act="'+k+'"]').first()
  const tap=k=>control(k).tap()
  const scene=k=>page.waitForFunction(k=>G.scene===k,k)
  await page.goto(pathToFileURL('dist/Smug-Cats.html').href)
  await page.locator('#rotate').waitFor()
  // The initial scene is already named home while portraits decode.
  // Wait for the actual menu to mount behind the rotation overlay.
  await page.locator('.home').waitFor({state:'attached'})
  await scene('home')
  assert(!await page.locator('.home').isVisible())
  assert(await page.evaluate(()=>document.querySelector('#stage').inert))
  for(const [width,height] of [[1280,720],[1024,768],[568,320],[740,360],[932,430],[844,390]]){
   await page.setViewportSize({width,height})
   await page.waitForFunction(()=>!document.querySelector('#stage').inert)
   await page.evaluate(()=>new Promise(done=>requestAnimationFrame(()=>requestAnimationFrame(()=>done()))))
   const hits=await page.locator('.home button').evaluateAll(buttons=>buttons.map(b=>{
    const r=b.getBoundingClientRect()
    return r.x>=-1&&r.y>=-1&&r.right<=innerWidth+1&&r.bottom<=innerHeight+1&&
     b.contains(document.elementFromPoint(r.x+r.width/2,r.y+r.height/2))?b.dataset.act:null
   }))
   assert.equal(hits.length,9)
   assert(!hits.includes(null),'Unreachable title control at '+width+' × '+height)
   assert.equal(await page.locator('#rotate').isVisible(),false)
  }
  for(const expected of ['Enable sound','Mute sound']){
   await tap('sound')
   await page.locator('.utilities [aria-label="'+expected+'"] svg').waitFor()
  }
  for(const key of ['saves','options','map','heroes','modes','practice','badges']){
   await tap(key);await scene(key)
   const stageWidth=await page.locator('#stage').evaluate(el=>el.offsetWidth)
   assert.equal(stageWidth,key==='map'?Math.round(720*844/390):1280)
   await tap('home');await page.locator('.wideTitle .home').waitFor()
  }
  await tap('start:0');await tap('begin');await scene('play')
  await page.keyboard.press('Enter')
  await page.waitForFunction(()=>G.sim.status==='flight')
  await page.setViewportSize({width:390,height:844})
  await scene('pause');await page.locator('#rotate').waitFor()
  const step=await page.evaluate(()=>G.step)
  await page.keyboard.press('Escape')
  await page.waitForTimeout(240)
  assert.deepEqual(await page.evaluate(()=>[G.step,G.scene,G.sim.status]),[step,'pause','flight'])
  await page.setViewportSize({width:844,height:390})
  await tap('resume');await page.waitForFunction(s=>G.step>s,step)
  await tap('pause');await tap('home');await page.locator('.wideTitle .home').waitFor()
  await page.reload();await page.locator('.wideTitle .home').waitFor()
  assert.equal(await page.evaluate(()=>pref.mute),false)
  assert.deepEqual(faults,[])
  console.log('PASS six landscape sizes, all nine touch controls, portrait gate and mid-shot rotation, pause, home and saved mute')
 }finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1})
