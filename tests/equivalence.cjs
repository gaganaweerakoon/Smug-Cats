const {chromium}=require('playwright'),fs=require('fs'),path=require('path'),assert=require('node:assert/strict')
;(async()=>{
 const b=await chromium.launch({executablePath:process.env.CHROMIUM_PATH,args:['--no-sandbox']})
 try{
 const errors=[],p=await b.newPage({offline:true,viewport:{width:1280,height:720}})
 p.on('pageerror',e=>errors.push(e.message))
 await p.goto(require('url').pathToFileURL(path.resolve('dist/Smug-Cats.html')).href)
 await p.waitForSelector('[data-act="map"]')
 const summary=await p.evaluate(records=>{
  const canvas=document.createElement('canvas');canvas.width=1280;canvas.height=720
  const c=canvas.getContext('2d')
  let ticks=0,painted=0
  const inputs=new Set()
  for(const level of [...levels,...trials,...extras]){
   const bare=new Sim(level),full=new Sim(level),scene=new Arena()
   const render=()=>{
    for(const e of full.events.splice(0))scene.event(e)
    scene.draw(c,full,{head:drawHead,time:full.time/60,dt:1/15,selected:full.squad[0],cradle:full.sling,motion:true,low:false,flash:true})
    painted++
   }
   render()
   for(const m of records[level.id].moves){
    if(!full.launch(m.hero,m.angle,m.power)||!bare.launch(m.hero,m.angle,m.power))throw Error('Launch '+level.id)
    while(full.status==='flight'){
     for(const [at,x,y] of m.taps)if(at===full.tick){
      inputs.add(m.hero);if(!bare.activate(x,y)||!full.activate(x,y))throw Error('Cast '+level.id)
     }
     full.step();bare.step();ticks++
     if(full.time%4===0||full.status!=='flight')render()
     if(full.status!==bare.status||full.score!==bare.score||full.phase!==bare.phase||full.items.length!==bare.items.length||full.items.some((o,j)=>{
      const a=bare.items[j];return a.x!==o.x||a.y!==o.y||a.hp!==o.hp||a.vx!==o.vx||a.vy!==o.vy||a.state!==o.state
     }))throw Error('Divergence '+level.id+' '+full.time)
    }
   }
   if(full.status!=='won'||full.score!==records[level.id].score)throw Error(level.id)
  }
  return {encounters:Object.keys(records).length,ticks,painted,activeHeroes:inputs.size}
 },require('../docs/solutions.json'))
 assert.equal(summary.activeHeroes,13);assert.deepEqual(errors,[])
 console.log(summary)
 fs.writeFileSync('docs/evidence/equivalence.json',JSON.stringify(summary,null,2))
 }finally{await b.close()}
})()
