// Feed the hosted assets directly through an isolated Playwright route.
// No server or network access. Simulate a failed PNG request before retry.
const {chromium}=require('playwright'),fs=require('node:fs'), assert=require('node:assert/strict')
;(async()=>{
 const browser=await chromium.launch({executablePath:process.env.CHROMIUM_PATH,args:['--no-sandbox']})
 try{
 const p=await browser.newPage({hasTouch:true,isMobile:true,viewport:{width:844,height:390}})
 const errors=[],requests=[]
 let fail=true,releaseSky,releaseRoster
 const firstSky=new Promise(done=>releaseSky=done)
 const roster=new Promise(done=>releaseRoster=done)
 p.on('pageerror',e=>{errors.push(e.message);console.log(e.message)})
 p.setDefaultTimeout(12000)
 await p.route('**/*',async route=>{
  const u=new URL(route.request().url())
  if(u.origin!=='https://moon.invalid')return route.abort()
  const file='dist/site'+u.pathname
  if(!fs.existsSync(file)){errors.push(file);return route.abort()}
  if(fail&&file.endsWith('kamanue.png')){fail=false;return route.abort()}
  requests.push([file,fs.statSync(file).size])
  if(file.endsWith('/bg1.webp'))await firstSky
  if(file.endsWith('/nakime.png'))await roster
  await route.fulfill({path:file})
 })
 const ready=async()=>p.waitForFunction(()=>!document.getElementById('loading')&&!G.loading)
 const act=async name=>p.locator('[data-act="'+name+'"]').first().tap()
 await p.goto('https://moon.invalid/index.html');await ready()
 console.log('Before first input',requests.reduce((n,[f,size])=>n+size,0),'bytes',requests.length,'files')
 assert(!requests.some(([f])=>f.endsWith('.png')||f.endsWith('.mp3')))
 // Record even a one-frame return to the full startup curtain.
 await p.evaluate(()=>{
  window.curtains=0
  new MutationObserver(changes=>{
   for(const change of changes)for(const el of change.addedNodes)if(el.id==='loading')curtains++
  }).observe(document.getElementById('stage'),{childList:true})
 })
 await act('start:0')
 await p.locator('#assetNote button[data-act="retry"]').tap()
 await ready();await act('begin');await ready()
 // Keep the first chapter painting pending until the actual controls work.
 assert.equal(await p.evaluate(()=>G.sim.status),'ready')
 assert(await p.evaluate(()=>!sky(0).ready&&!!G.currentSky?.naturalWidth))
 assert(requests.filter(([f])=>f.endsWith('.png')).length<16)
 const area=await p.locator('[data-act="choose:1"]').boundingBox()
 assert(area.width>=44&&area.height>=44,'Queue control is under 44 CSS pixels')
 await act('choose:1')
 assert.equal(await p.evaluate(()=>G.selected),1)
 releaseSky()
 await p.waitForFunction(()=>G.currentSky===sky(0)&&G.currentSky.ready)
 const game=await p.locator('#world').boundingBox()
 const convert=([x,y])=>[game.x+x*game.width/1280,game.y+y*game.height/720]
 const cd=await p.context().newCDPSession(p)
 const touch=(type,points)=>cd.send('Input.dispatchTouchEvent',{type,touchPoints:points.map(convert).map(([x,y],id)=>({x,y,id}))})
 await touch('touchStart',[[190,455]])
 await touch('touchMove',[[49,521]])
 await touch('touchEnd',[])
 await p.waitForFunction(()=>G.sim.status==='flight')
 assert.equal(await p.evaluate(()=>G.moves[0].actions.length),0)
 await p.touchscreen.tap(...convert([940,440]))
 assert.equal(await p.evaluate(()=>G.moves[0].actions.length),1)
 await act('retry');await act('confirmRetry');await act('pause');await act('home');await ready()
 await act('heroes');await ready()
 await act('home');await ready()
 await act('options');await ready()
 await act('home');await ready()
 await act('modes');await ready();await act('duels');await ready()
 // A slow portrait must not trap the player. Navigate away, then return
 // after the pending work completes. Verify the cached roster really paints.
 await act('home');await ready()
 releaseRoster()
 await act('modes');await act('duels');await ready()
 await p.waitForFunction(()=>{
  const faces=[...document.querySelectorAll('[data-head="boss"]')]
  return faces.length===16&&faces.every(c=>c.getContext('2d').getImageData(c.width/2,c.height/2,1,1).data[3]>0)
 })
 assert.equal(requests.filter(([f])=>f.endsWith('.png')).length,16)
 assert.equal(await p.evaluate(()=>curtains),0)
 assert.equal(await p.evaluate(()=>paintings.size<=3&&paintings.has(11)),true)
 assert.deepEqual(errors,[])
 console.log('Hosted warm navigation, delayed scenes, failure recovery, touch launch and cast, swap, pause, reset, roster and duels passed')
 }finally{await browser.close()}
})()
