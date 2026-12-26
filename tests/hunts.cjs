const {play,replay}=require('./solve.cjs')
require('../src/hunt-ratings.js')
require('../src/hunts.js')
require('../src/keeps.js')
const fs=require('node:fs'),assert=require('node:assert/strict')
const file=process.env.RUNS||__dirname+'/../docs/hunts.json'
const runs=fs.existsSync(file)?JSON.parse(fs.readFileSync(file)):{}
function search(l,seed,count){
 let s=new Sim(l),moves=[],wave
 const rng=()=>((seed=seed*16807%2147483647)/2147483647)
 while(s.status==='ready'){
  let best=-Infinity,winner,input
  const marks=s.items.filter(o=>o.target)
  for(let i=0;i<count;i++){
   const a=new Sim(l)
   // Start the current wave with the same queued heads and tick counters.
   // Completed waves have no surviving bodies or contacts. Always verify
   // the chosen inputs with a full unbroken replay before storing a record.
   if(wave){
    Object.assign(a,wave)
    a.squad=[...wave.squad]
    a.load()
   }
   for(let j=wave?.turn||0;j<moves.length;j++)play(a,moves[j])
   const pick=list=>list[Math.floor(list.length*rng())]
   const hero=!moves.length&&i===0?s.squad[0]:i===0&&s.squad.includes(1)?1:i===1&&s.squad.includes(3)?3:i===2?s.squad[0]:pick(s.squad),target=i<2?marks[0]:pick(marks)
   let x=target.x,y=target.y
   if(i>=4){x+=Math.round((rng()-.5)*52);y+=Math.round((rng()-.5)*78)}
   const power=i<4?1:Math.round(76+rng()*24)/100,u=power*1000,X=x-s.sling[0],Y=s.sling[1]-y+4
   const a0=Math.atan((u*u+(i>4&&i%5===1?1:-1)*Math.sqrt(Math.max(0,u**4-680*(680*X*X+2*Y*u*u))))/(680*X))
   const at=Math.max(3,Math.round(60*X/u/Math.cos(a0)-[13,7,18,15,17,23,16,22,14,17,3,12,13][hero]+(i>=3?(rng()-.5)*16:0)))
   const m={hero,angle:Math.round(a0*1800/Math.PI)/10,power,taps:i%7===6?[]:[[at,Math.round(x),Math.round(y)]]}
   play(a,m,true)
   const left=a.items.filter(o=>o.target)
   const rating=(a.status==='won'?1e6:a.status==='lost'?-1e6:0)+100000*(a.phase-s.phase)-10000*left.length+a.score-left.reduce((v,o)=>v+o.hp*65,0)
   if(rating>best){best=rating;winner=a;input=m}
   if(a.status==='won'||a.phase>s.phase||marks.length-left.length>1)break
  }
  if(winner.phase>s.phase){
   const {phase,squad,time,score,turn,serial,items}=winner
   wave={phase,squad,time,score,turn,serial:serial-items.length}
  }
  moves.push(input);s=winner
 }
 if(s.status==='won'){
  const check=replay(l,moves)
  assert.equal(check.status,'won')
  return {moves,score:check.score,remaining:check.squad.length,ticks:check.time}
 }
}
const [mode,start,end,attempts=1,samples=15]=process.argv.slice(2)
const selected=hunts.slice(+start||0,+end||hunts.length)
for(const l of selected){
 if(mode==='search'){
  for(let i=0;i<attempts;i++){
   const r=search(l,l.seed+(i+Number(process.env.OFFSET||0))*5137,+samples)
   if(r&&r.score>(runs[l.id]?.score||0))runs[l.id]=r
  }
  const r=runs[l.id]
  console.log(l.id,l.name,l.phases.map(p=>p.objects.filter(o=>o.tier).length),r?.score,r?.remaining,r?.moves.map(m=>[m.hero,m.angle,m.power,...m.taps.flat()]))
  fs.writeFileSync(file,JSON.stringify(runs,null,1)+'\n')
 }else{
  const r=runs[l.id],s=replay(l,r.moves)
  assert.equal(s.status,'won',l.id);assert.equal(s.score,r.score,l.id);assert.equal(s.time,r.ticks);assert.equal(s.squad.length,r.remaining)
  assert(s.score>=l.medals[2],l.id);assert(l.medals[0]<l.medals[1]&&l.medals[1]<l.medals[2])
  assert(l.squad.every(i=>joins[i]<=hunts.indexOf(l)))
 }
}
if(mode!=='search')console.log(selected.length,'hunt replays verified')
