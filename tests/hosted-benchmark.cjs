// Cold split builds served by in-process Playwright routes. No HTTP cache,
// bandwidth model or deployment latency. Compare the same browser and machine.
const fs=require('node:fs'),path=require('node:path'),assert=require('node:assert/strict')
const {chromium}=require('playwright')
const dirs=process.argv.slice(2)
if(!dirs.length)dirs.push('dist/site')
async function measure(browser,dir){
 const p=await browser.newPage({viewport:{width:844,height:390},isMobile:true,hasTouch:true})
 try{
  const requests=[],errors=[]
  p.on('pageerror',e=>errors.push(e.message))
  await p.addInitScript(()=>{
   window.portraitNotice=false
   const status=new MutationObserver(()=>{
    const note=document.getElementById('assetNote')
    if(note&&!note.hidden)window.portraitNotice=true
   })
   status.observe(document,{attributes:true,attributeFilter:['hidden'],subtree:true})
   window.addEventListener('pointerdown',e=>{
    if(!e.target.closest('[data-act="begin"]'))return
    const tap=performance.now()
    function check(){
     if(G.scene==='play'&&!G.loading&&G.sim.status==='ready'){
      if(!window.arenaTime){
       window.arenaTime=performance.now()
       window.afterTap=window.arenaTime-tap
      }
      if(sky(0).ready){window.paintedTime=performance.now();return}
     }
     requestAnimationFrame(check)
    }
    requestAnimationFrame(check)
   },true)
   const observer=new MutationObserver(()=>{
    if(document.querySelector('.launchGame')){window.menuTime=performance.now();observer.disconnect()}
   })
   observer.observe(document,{childList:true,subtree:true})
  })
  await p.route('**/*',route=>{
   const url=new URL(route.request().url())
   if(url.origin!=='https://game.test')return route.abort()
   const file=path.resolve(dir,'.'+url.pathname)
   if(!file.startsWith(path.resolve(dir)+path.sep))return route.abort()
   requests.push({path:url.pathname,bytes:fs.statSync(file).size})
   return route.fulfill({path:file})
  })
  await p.goto('https://game.test/index.html')
  await p.waitForFunction(()=>window.menuTime)
  await p.evaluate(()=>document.fonts.ready.then(()=>true))
  const menuMs=await p.evaluate(()=>window.menuTime)
  const startupBytes=requests.reduce((n,f)=>n+f.bytes,0)
  const files=requests.map(f=>f.path)
  const readyMs=await p.evaluate(()=>performance.getEntriesByName('smug-ready')[0]?.startTime??window.menuTime)
  assert.equal(files.length,new Set(files).size,'Duplicate startup request')
  await p.locator('[data-act="start:0"]').first().tap()
  await p.locator('[data-act="begin"]').first().tap()
  await p.waitForFunction(()=>window.paintedTime)
  const {arenaMs,tapMs,paintedMs,portraitNotice}=await p.evaluate(()=>({
   arenaMs:window.arenaTime,tapMs:window.afterTap,paintedMs:window.paintedTime,portraitNotice:window.portraitNotice
  }))
  assert.deepEqual(errors,[])
  return {menuMs,readyMs,arenaMs,tapMs,paintedMs,portraitNotice,files,startupBytes}
 }finally{await p.close()}
}
;(async()=>{
 const browser=await chromium.launch({executablePath:process.env.CHROMIUM_PATH,args:['--no-sandbox']})
 try{
  const results=dirs.map(()=>({browser:browser.version(),runs:[]}))
  for(let n=0;n<5;n++)for(let j=0;j<dirs.length;j++){
   const i=n%2?dirs.length-1-j:j
   results[i].runs.push(await measure(browser,dirs[i]))
  }
  for(const r of results)r.medians=Object.fromEntries(['menuMs','readyMs','arenaMs','tapMs','paintedMs','startupBytes'].map(k=>[k,r.runs.map(s=>s[k]).sort((a,b)=>a-b)[2]]))
  console.log(JSON.stringify(results,null,2))
 }finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1})
