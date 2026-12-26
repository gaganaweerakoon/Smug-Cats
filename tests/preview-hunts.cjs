const {chromium}=require('playwright')
const assert=require('node:assert/strict')
;(async()=>{
 const b=await chromium.launch({executablePath:process.env.CHROMIUM_PATH||'/tmp/chromium',args:['--no-sandbox']})
 try{
 const p=await b.newPage({viewport:{width:1280,height:720},offline:true,hasTouch:true})
 p.on('pageerror',e=>console.log('ERROR',e.message,e.stack.slice(0,240)))
 p.setDefaultTimeout(12000)
 await p.goto('file://'+process.cwd()+'/dist/Smug-Cats.html')
 const act=async k=>p.locator('[data-act="'+k+'"]').first().tap()
 const pic=async n=>{await p.waitForTimeout(180);await p.screenshot({path:'dist/hunt-'+n+'.jpg',quality:89})}
 await act('start:0');await p.waitForTimeout(1400);await pic('intro');await act('demoTap');await act('begin');await pic('arena')
 await p.touchscreen.tap(117,562);console.log(await p.evaluate(()=>G.selected))
 await p.mouse.move(190,455);await p.mouse.down();await p.mouse.move(65,500);await p.mouse.up()
 await p.waitForTimeout(455);await pic('flight')
 await p.touchscreen.tap(585,485)
 console.log(await p.evaluate(()=>G.moves))
 await p.evaluate(()=>collection(3));await pic('roster')
 await p.evaluate(()=>selectStage(1));await pic('map1')
 await p.evaluate(()=>worldMap());await pic('road')
 await p.goto('file://'+process.cwd()+'/dist/Smug-Cats.html#authoring');await p.reload()
 await p.waitForSelector('.home')
 await p.evaluate(()=>enter(hunts[77]));await pic('bossqueue')
 // The current HUD puts level information above the arena. Check the
 // queue against its actual container and hit-test each visible control.
 const gap=await p.evaluate(()=>{
  const queue=document.querySelector('.hud .queue')
  const box=queue.getBoundingClientRect()
  const hud=queue.parentElement.getBoundingClientRect()
  for(const button of queue.querySelectorAll('button')){
   const r=button.getBoundingClientRect()
   if(!button.contains(document.elementFromPoint(r.x+r.width/2,r.y+r.height/2)))
    throw Error('Unreachable queue control '+button.dataset.act)
  }
  return Math.min(box.left-hud.left,hud.right-box.right,box.top-hud.top,hud.bottom-box.bottom)
 })
 assert(gap>=0,'Final encounter queue extends outside the HUD')
 console.log('Minimum queue margin',gap)
 }finally{await b.close()}
})()
