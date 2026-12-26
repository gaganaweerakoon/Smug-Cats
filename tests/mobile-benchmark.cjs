// Interleave builds on one browser to reduce variation from changing host load.
// Each sample uses a fresh profile. No game clock hooks or supplied solutions.
const {chromium}=require('playwright'),{pathToFileURL}=require('node:url')
const path=require('node:path'),fs=require('node:fs'),{createHash}=require('node:crypto')
const files=process.argv.slice(2)
if(!files.length)files.push('dist/Smug-Cats.html')
;(async()=>{
 const browser=await chromium.launch({executablePath:process.env.CHROMIUM_PATH,args:['--no-sandbox','--enable-precise-memory-info']})
 try{
  const report=files.map(file=>({browser:browser.version(),bytes:fs.statSync(file).size,
   sha256:createHash('sha256').update(fs.readFileSync(file)).digest('hex'),runs:[]}))
  for(let n=0;n<5;n++)for(let j=0;j<files.length;j++){
   const i=n%2?files.length-1-j:j
   const p=await browser.newPage({viewport:{width:844,height:390},isMobile:true,hasTouch:true,offline:true})
   const tap=a=>p.locator('[data-act="'+a+'"]').first().tap()
   await p.addInitScript(()=>{
    const observer=new MutationObserver(()=>{
     if(document.querySelector('.launchGame')){window.startTime=performance.now();observer.disconnect()}
    })
    observer.observe(document,{childList:true,subtree:true})
   })
   await p.goto(pathToFileURL(path.resolve(files[i])).href)
   await p.waitForFunction(()=>window.startTime)
   await tap('heroes');await tap('home');await tap('start:0');await tap('begin')
   await p.keyboard.press('Enter')
   const sample=await p.evaluate(async()=>{
    let start=performance.now(),last=start,times=[]
    while(last-start<3000){
     const t=await new Promise(r=>requestAnimationFrame(r))
     if(t>last)times.push(t-last)
     last=t
    }
    times.sort((a,b)=>a-b)
    return {menuMs:window.startTime,readyMs:performance.getEntriesByName('smug-ready')[0]?.startTime??window.startTime,rafPerSecond:times.length*1000/(last-start),
     p95Ms:times[Math.floor(times.length*.95)],maxMs:times.at(-1),heapBytes:performance.memory.usedJSHeapSize}
   })
   report[i].runs.push(sample)
   await p.close()
  }
  for(const item of report)item.medians=Object.fromEntries(Object.keys(item.runs[0]).map(k=>
   [k,item.runs.map(x=>x[k]).sort((a,b)=>a-b)[2]]))
  console.log(JSON.stringify(report,null,2))
 }finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1})
