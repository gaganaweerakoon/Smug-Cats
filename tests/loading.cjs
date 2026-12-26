// Exercise the published layout with local response bodies and a real clock.
const {chromium}=require('playwright')
const assert=require('node:assert/strict')
const fs=require('node:fs')
;(async()=>{
 const browser=await chromium.launch({executablePath:process.env.CHROMIUM_PATH,args:['--no-sandbox']})
 try{
  const p=await browser.newPage({viewport:{width:1280,height:720},hasTouch:true,isMobile:true,serviceWorkers:'block'})
  const errors=[],requested=[]
  p.on('pageerror',e=>errors.push(e.message))
  await p.route('**/*',async route=>{
   const u=new URL(route.request().url()),file='dist/site'+u.pathname
   if(u.origin!=='https://moon.invalid'||!fs.existsSync(file)){
    errors.push(u.href)
    return route.abort()
   }
   requested.push(u.pathname)
   await route.fulfill({path:file})
  })
  await p.addInitScript(()=>{
   const stats=window.loadingStats={mounts:0,values:[],start:null,end:null}
   new MutationObserver(changes=>{
    for(const change of changes){
     for(const el of change.addedNodes){
      if(el.id==='loading'){
       stats.mounts++
       stats.start??=performance.now()
      }
     }
     for(const el of change.removedNodes){
      if(el.id==='loading')stats.end??=performance.now()
     }
    }
    const value=document.querySelector('#loadTrack')?.getAttribute('aria-valuenow')
    if(value!=null&&stats.values.at(-1)!==Number(value))stats.values.push(Number(value))
   }).observe(document,{subtree:true,childList:true,attributes:true,attributeFilter:['aria-valuenow']})
  })
  await p.goto('https://moon.invalid/index.html',{waitUntil:'commit'})
  await p.waitForFunction(()=>{
   const bar=document.querySelector('#loadTrack'),pct=document.querySelector('#loadPct')
   const value=Number(bar?.getAttribute('aria-valuenow'))
   if(value<51||value>90||!pct||parseInt(pct.textContent,10)!==Math.round(value))return false
   const rect=document.querySelector('#loading').getBoundingClientRect()
   if(rect.width<innerWidth-1||rect.height<innerHeight-1)return false
   return [0,1,3].every(i=>{
    const c=document.querySelector('canvas#loadHero'+i)
    if(!c||!c.clientWidth||!c.clientHeight)return false
    const pixels=c.getContext('2d').getImageData(0,0,c.width,c.height).data
    for(let n=3;n<pixels.length;n+=4)if(pixels[n]>128)return true
    return false
   })
  },null,{timeout:15000})
  await p.screenshot({path:process.argv[2]||'dist/loading.png'})
  const tap=name=>p.locator('[data-act="'+name+'"]').first().tap()
  await p.locator('#loading').waitFor({state:'detached'})
  const warmed=await p.evaluate(()=>[...pack.bg,pack.thumbs,...pack.tracks,...heroFiles,...Object.values(demonFiles)].filter(url=>url.startsWith('blob:')).length)
  console.log('Compressed files ready for on-demand decoding',warmed)
  assert.equal(requested.length,new Set(requested).size,'Duplicate file download')
  assert(warmed>0)
  await tap('modes')
  await tap('home')
  await p.locator('.launchGame').first().waitFor()
  const {mounts,start,end,values}=await p.evaluate(()=>window.loadingStats)
  assert.equal(mounts,1,'Startup curtain must mount only once')
  assert(start!==null&&end!==null&&end-start>=3000,'Loading lasted '+(end-start)+' ms')
  assert.equal(values.at(-1),100)
  assert(values.length>2&&values.every((v,i)=>v>=0&&v<=100&&(!i||v>values[i-1])),JSON.stringify(values))
  assert.deepEqual(errors,[])
  console.log('PASS fullscreen loading, three painted heroes, progress and return home',{duration:end-start,updates:values.length})
 }finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1})
