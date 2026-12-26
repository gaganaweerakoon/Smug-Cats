// Render isolated fixtures for art review. No campaign outcomes or save changes.
// Optional argument writes the plate as a PNG.
const fs=require('node:fs'),assert=require('node:assert/strict'),{chromium}=require('playwright')
const {pathToFileURL}=require('node:url'),path=require('node:path')
;(async()=>{
 const browser=await chromium.launch({executablePath:process.env.CHROMIUM_PATH,args:['--no-sandbox']})
 try{
  const p=await browser.newPage({offline:true}),errors=[]
  p.on('pageerror',e=>errors.push(e.message))
  await p.goto(pathToFileURL(path.resolve('dist/Smug-Cats.html')).href)
  await p.waitForSelector('[data-act="start:0"]')
  const {profiles,plate}=await p.evaluate(()=>{
   const cv=document.createElement('canvas'),review=document.createElement('canvas')
   cv.width=1280;cv.height=720;review.width=1140;review.height=1280
   const ctx=cv.getContext('2d'),out=review.getContext('2d')
   const mats=['bamboo','wood','reinforced','paper','clay','glass','ice','glacier','stone','granite','iron','steel','mirror','seal','crystal','flesh','barrel']
   const profiles=[]
   out.fillStyle='#142436';out.fillRect(0,0,review.width,review.height)
   out.font='19px sans-serif';out.fillStyle='#ffeac9'
   const opt={motion:true,flash:true,dt:.06,time:.2,head:drawHead}
   const sim=new Sim(hunts[0]),arena=new Arena()
   function paint(){
    ctx.fillStyle='#1c3248';ctx.fillRect(0,0,1280,720)
    arena.draw(ctx,sim,opt)
   }
   for(const [i,mat] of mats.entries()){
    const x=570*(i%2),y=Math.floor(i/2)*120
    out.fillText(mat,x+10,y+65)
    const o={mat,x:650,y:330,w:108,h:29,r:0,angle:0,hp:64,maxHp:100,kind:'block'}
    sim.items=[o];paint()
    out.drawImage(cv,580,274,140,112,x+122,y,140,112)
    o.hp=12;paint()
    out.drawImage(cv,580,274,140,112,x+262,y,140,112)
    sim.items=[]
    arena.event({type:'break',mat,x:650,y:330})
    profiles.push(arena.bits.map(b=>[b.kind,b.gravity]).join('/'))
    paint();paint();paint()
    out.drawImage(cv,580,274,140,112,x+402,y,140,112)
    for(let j=0;j<12;j++)paint()
    if(arena.bits.length||arena.fx.length||arena.pool.length!==11)throw Error('Chip pool '+mat)
   }
   const actor={x:650,y:330,kind:'boss',mat:'enemy',index:0,tier:4,r:32,boss:true,maxHp:100,hp:100}
   for(const [j,hp] of [100,75,50,25,0].entries()){
    actor.hp=hp;sim.items=hp?[actor]:[]
    if(j)arena.event({...actor,type:hp?'wound':'break',armorBreak:hp===50})
    paint();paint()
    out.drawImage(cv,560,240,180,180,j*225+19,1088,180,180)
    for(let k=0;k<12;k++)paint()
   }
   for(const low of [true,false]){
    opt.low=low;paint()
    for(let i=0;i<100;i++){
     arena.event({type:'break',mat:'wood',x:650,y:330})
     arena.event({...actor,type:'break'})
    }
    if(arena.bits.length!==(low?42:128)||arena.fx.length>(low?12:28))throw Error('Particle budget')
    for(let j=0;j<12;j++)paint()
    if(arena.bits.length||arena.fx.length)throw Error('Unexpired particles')
   }
   opt.motion=false;paint()
   arena.event({type:'break',mat:'glass',x:650,y:330})
   if(arena.bits.length)throw Error('Reduced motion generated debris')
   return {profiles,plate:review.toDataURL()}
  })
  assert.equal(new Set(profiles).size,17)
  assert.deepEqual(errors,[])
  if(process.argv[2])fs.writeFileSync(process.argv[2],Buffer.from(plate.split(',')[1],'base64'))
  console.log('17 fragment profiles, armor states, pool reuse, density limits and reduced motion passed')
 }finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1})
