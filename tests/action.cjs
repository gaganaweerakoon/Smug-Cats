// Capture actual packaged scenes. Only the frame clock and a standard controller
// are synthetic. Navigation and launches go through the game's normal controls.
const {chromium}=require('playwright'),path=require('path'),assert=require('node:assert/strict')
const records=require('../docs/solutions.json')
;(async()=>{
 const b=await chromium.launch({executablePath:process.env.CHROMIUM_PATH,args:['--no-sandbox']})
 try{
 const p=await b.newPage({offline:true,viewport:{width:1280,height:720}})
 const errors=[]
 p.on('pageerror',e=>errors.push(e.message))
 await p.addInitScript(()=>{
  let frames=[],time=100
  window.requestAnimationFrame=fn=>frames.push(fn)
  window.advance=(n=1)=>{for(let i=0;i<n;i++){time+=1000/60;const q=frames;frames=[];for(let f of q)f(time)}}
  const buttons=Array.from({length:17},()=>({pressed:false}))
  Object.defineProperty(navigator,'getGamepads',{value:()=>[{buttons}]})
  window.press=j=>{buttons[j].pressed=true;advance();buttons[j].pressed=false;advance()}
  window.act=key=>{const e=document.querySelector('[data-act="'+key+'"]');if(!e||e.disabled)throw Error(key);e.click();advance()}
 })
 await p.goto(require('url').pathToFileURL(path.resolve('dist/Smug-Cats.html')).href+'#authoring')
 await p.waitForFunction(()=>document.querySelector('.dev'),null,{polling:30})
 assert(await p.evaluate(()=>{advance();press(0);press(12);const a=G.angle;press(0);press(2);press(9);return a===26&&G.scene==='pause'&&G.moves[0].actions.length===1}))
 await p.evaluate(()=>act('home'))
 for(const id of ['04-01','09-01','12-07','06-01']){
  const shot=records[id].moves[0]
  await p.evaluate(async({id,m})=>{
   const [ch,n]=id.split('-').map(Number)
   act('modes');act('classic')
   for(let chapter=2;chapter<=ch;chapter++)act('classic:'+chapter)
   act('old:'+((ch-1)*16+n-1))
   await sky(ch-1).decode();advance(3)
   if(G.selected!==m.hero)act('choose:'+m.hero)
   act('pause');act('plan')
   const [tick,tx,ty]=m.taps[0]
   for(const [k,v] of Object.entries({angle:m.angle,strength:m.power*100,tick,tx,ty}))document.getElementById(k).value=v
   act('fire');advance(tick+6)
  },{id,m:shot})
  await p.screenshot({path:'docs/evidence/cast-'+id+'.jpg',quality:94})
  if(id==='04-01'){
   await p.evaluate(()=>advance(18))
   await p.screenshot({path:'docs/evidence/fire-impact.jpg',quality:94})
  }
  await p.evaluate(()=>{advance(330);if(G.scene==='play')act('pause');act('home')})
 }
 assert.deepEqual(errors,[])
 console.log('Standard gamepad mapping and four cast captures passed.')
 }finally{await b.close()}
})()
