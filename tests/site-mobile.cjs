// Feed the hosted assets directly through an isolated Playwright route.
// No server or network access. Simulate a failed PNG request before retry.
const {chromium}=require('playwright'),fs=require('node:fs'), assert=require('node:assert/strict')
;(async()=>{
 const browser=await chromium.launch({executablePath:process.env.CHROMIUM_PATH,args:['--no-sandbox']})
 try{
 const p=await browser.newPage({hasTouch:true,isMobile:true,viewport:{width:844,height:390}})
 const errors=[],requests=[]
 let fail=true
 p.on('pageerror',e=>{errors.push(e.message);console.log(e.message)})
 p.setDefaultTimeout(12000)
 await p.route('**/*',async route=>{
  const u=new URL(route.request().url())
  if(u.origin!=='https://moon.invalid')return route.abort()
  const file='dist/site'+u.pathname
  if(!fs.existsSync(file)){errors.push(file);return route.abort()}
  if(fail&&file.endsWith('kamanue.png')){fail=false;return route.abort()}
  requests.push([file,fs.statSync(file).size])
  await route.fulfill({path:file})
 })
 const ready=async()=>p.locator('#loading').waitFor({state:'detached'})
 const act=async name=>p.locator('[data-act="'+name+'"]').first().tap()
 await p.goto('https://moon.invalid/index.html');await ready()
 console.log('Before first input',requests.reduce((n,[f,size])=>n+size,0),'bytes',requests.length,'files')
 assert(!requests.some(([f])=>f.endsWith('.png')||f.endsWith('.mp3')))
 await act('start:0')
 await p.locator('#loading button[data-act="retry"]').tap()
 await ready();await act('begin');await ready()
 assert.equal(await p.evaluate(()=>G.sim.status),'ready')
 assert(requests.filter(([f])=>f.endsWith('.png')).length<16)
 const area=await p.locator('[data-act="choose:1"]').boundingBox()
 assert(area.width>=44&&area.height>=44,'Queue control is under 44 CSS pixels')
 await act('choose:1')
 assert.equal(await p.evaluate(()=>G.selected),1)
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
 await act('retry');await act('pause');await act('home');await ready()
 await act('heroes');await ready()
 await act('home');await ready()
 await act('options');await ready()
 await act('home');await ready()
 await act('modes');await ready();await act('duels');await ready()
 assert.equal(requests.filter(([f])=>f.endsWith('.png')).length,16)
 assert.deepEqual(errors,[])
 console.log('Hosted loading, failure recovery, touch launch and cast, swap, pause, reset, roster and duels passed')
 }finally{await browser.close()}
})()
