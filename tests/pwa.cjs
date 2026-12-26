// Ephemeral loopback fixture for real service-worker and History API tests.
const {chromium}=require('playwright'),http=require('node:http'),fs=require('node:fs')
const assert=require('node:assert/strict'),path=require('node:path')
const root=path.resolve('dist/site')
const files=fs.readdirSync(root,{recursive:true}).filter(f=>fs.statSync(path.join(root,f)).isFile())
const types={'.html':'text/html','.webmanifest':'application/manifest+json','.js':'text/javascript','.png':'image/png','.webp':'image/webp','.jpg':'image/jpeg','.mp3':'audio/mpeg','.woff2':'font/woff2'}
let fail=true
const server=http.createServer((req,res)=>{
 const file=req.url==='/'?'index.html':req.url.slice(1)
 if(!files.includes(file)||fail&&file==='assets/bg13.webp'){res.writeHead(404).end();return}
 res.writeHead(200,{'Content-Type':types[path.extname(file)]})
 fs.createReadStream(path.join(root,file)).pipe(res)
})
;(async()=>{
 await new Promise(resolve=>server.listen(0,'127.0.0.1',resolve))
 const b=await chromium.launch({executablePath:process.env.CHROMIUM_PATH,args:['--no-sandbox']})
 try{
  const p=await b.newPage({viewport:{width:568,height:320},isMobile:true,hasTouch:true})
  const errors=[]
  p.setDefaultTimeout(12000)
  p.on('pageerror',e=>errors.push(e.message))
  const tap=a=>p.locator('[data-act="'+a+'"]').first().tap()
  const scene=s=>p.waitForFunction(s=>G.scene===s&&!G.loading,s)
  const url='http://127.0.0.1:'+server.address().port+'/'
  await p.goto(url);await tap('options')
  const manifest=await p.evaluate(()=>fetch(document.querySelector('link[rel=manifest]').href).then(r=>r.json()))
  assert.equal(manifest.orientation,'landscape')
  assert(await p.evaluate(()=>window.screen instanceof Screen))
  if(await p.evaluate(()=>document.fullscreenEnabled)){
   await tap('fullscreen');await p.waitForFunction(()=>!!document.fullscreenElement)
   await tap('fullscreen');await p.waitForFunction(()=>!document.fullscreenElement)
  }
  await p.locator('[data-opt=haptics]').check()
  await tap('offline')
  await p.waitForFunction(()=>$('toast').textContent.includes('unavailable'))
  assert.deepEqual(await p.evaluate(()=>caches.keys()),[])
  fail=false
  await tap('offline')
  await p.waitForFunction(()=>$('toast').textContent.includes('Saved for offline'))
  await p.waitForFunction(()=>navigator.serviceWorker.controller)
  const count=await p.evaluate(async()=>{const db=await caches.open((await caches.keys())[0]);return (await db.keys()).length})
  assert.equal(count,files.length-1)
  await p.context().setOffline(true)
  await p.reload();await p.locator('.launchGame').waitFor()
  assert(await p.evaluate(()=>pref.haptics))
  await tap('start:0');await tap('begin');await scene('play')
  await p.keyboard.press('Enter')
  await p.evaluate(()=>history.back());await scene('pause')
  await tap('retry');await p.evaluate(()=>history.back());await scene('pause')
  assert.equal(await p.evaluate(()=>G.moves.length),1)
  await tap('home');await scene('home')
  await tap('modes');await tap('duels');await p.waitForFunction(()=>ui.querySelectorAll('[data-head=boss]').length===16)
  assert(await p.evaluate(async()=>{await loadDemons(foes.keys());return (await fetch('assets/theme3.mp3')).ok}))
  assert.deepEqual(errors,[])
  console.log('PASS landscape manifest, interrupted download recovery, '+count+' cached game files, offline reload, settings, Back, launch, cancel, duels and music')
 }finally{await b.close()}
})().catch(err=>{console.error(err);process.exitCode=1}).finally(()=>server.close())
