const {chromium}=require('playwright'),assert=require('node:assert/strict')
;(async()=>{
 const browser=await chromium.launch({executablePath:process.env.CHROMIUM_PATH||'/tmp/chromium',args:['--no-sandbox']})
 try{
 const p=await browser.newPage({offline:true,hasTouch:true,viewport:{width:844,height:390}})
 const faults=[]
 p.on('pageerror',e=>faults.push(e.message))
 await p.goto('file://'+process.cwd()+'/dist/Smug-Cats.html')
 const click=key=>p.locator('[data-act="'+key+'"]').first().tap()
 await click('heroes')
 for(let i=0;i<13;i++){
  await click('heroes:'+i);await click('preview')
  const taps=i===12?3:[7,9].includes(i)?2:1
  for(let k=0;k<taps;k++){
   await p.waitForFunction(()=>G.lesson.wait>0,null,{timeout:5000})
   assert.equal(await p.evaluate(()=>G.lesson.pressed),k)
   await click('demoTap')
   assert.equal(await p.evaluate(()=>G.lesson.pressed),k+1)
  }
 }
 await click('preview')
 assert.deepEqual(await p.evaluate(()=>[G.lesson.i,G.lesson.pressed]),[12,0])
 await click('home');await click('start:0');await click('begin')
 assert.deepEqual(await p.locator('[data-threshold]').allTextContents(),await p.evaluate(()=>G.level.medals.map(v=>v.toLocaleString('en-US'))))
 const rect=await p.locator('#stage').boundingBox()
 const tap=(x,y)=>p.touchscreen.tap(rect.x+rect.width*x/1280,rect.y+rect.height*y/720)
 await tap(117,565)
 assert.equal(await p.evaluate(()=>G.selected),1)
 await click('pause');await click('prepare');await click('timing')
 assert.equal(await p.evaluate(()=>G.lesson.i),1)
 await click('begin')
 await p.evaluate(()=>{G.angle=4;G.power=1});await p.keyboard.press('Enter');await p.waitForFunction(()=>document.querySelector('#timingCue')?.style.display==='',null,{polling:'raf',timeout:5000})
 await tap(580,466);assert.equal(await p.evaluate(()=>G.moves[0].actions.length),1)
 await click('retry');await click('confirmRetry');await click('pause');await click('home')
 await click('modes');await click('classic');await click('old:0')
 assert.equal(await p.evaluate(()=>G.level.id),'01-01')
 assert.deepEqual(faults,[])
 console.log('13 tutorials, 17 timing prompts, live casting, meter, touch swap and Classic road passed')
 }finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1})
