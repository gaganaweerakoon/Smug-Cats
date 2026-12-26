const {play,replay}=require('./solve.cjs')
const assert=require('node:assert/strict')
require('../src/hunt-ratings.js')
require('../src/hunts.js')
require('../src/keeps.js')
const records=require('../docs/hunts.json')
const report=[],pct=(a,b)=>Math.round(100*a/b)
for(const level of hunts.slice(0,Number(process.env.LIMIT)||78)){
 const l={id:level.id,phases:[]}
 for(const phase of level.phases){
  const test={...level,phases:[phase]},targets=phase.objects.filter(o=>o.target)
  const supports=phase.objects.filter(o=>o.pins)
  for(const o of targets){
   assert(!o.static&&!o.move&&!o.rope&&o.tier&&o.mat==='enemy')
   assert.equal(o.reward,[0,400,800,1200,2000][o.tier])
   assert(phase.objects.some(b=>b.pins&&b.w>=80&&Math.abs(b.x-o.x)<1&&b.y===o.y+o.r-67),'missing roof '+level.id)
  }
  const shot=(angle,power)=>{
   const s=new Sim(test)
   play(s,{hero:s.squad[0],angle,power,taps:[]})
   assert(s.items.every(o=>Number.isFinite(o.x+o.y+o.angle+o.vx+o.vy)),l.id)
   return s
  }
  const miss=shot(89,.24)
  const drift=Math.max(...miss.items.filter(o=>!o.motor&&!o.move).map(o=>Math.hypot(o.x-o.spawnX,o.y-o.spawnY)))
  assert.equal(miss.score,0,l.id)
  assert.equal(miss.items.length,phase.objects.length,l.id)
  assert(miss.items.every(o=>!o.tier||o.hp===100),l.id)
  assert(drift<8,l.id+' drifted '+drift)
  const trials=[3,8,13,18,23,28,36,55].map(a=>shot(a,1))
  const fractions=trials.map(s=>pct(s.items.filter(o=>o.pins).length,supports.length))
  for(const s of trials){
   assert(!s.events.some(e=>e.type==='break'&&e.tier>1),l.id)
   assert.equal(s.status,'ready',l.id)
   assert.equal(s.score,s.events.filter(e=>e.type==='points').reduce((a,e)=>a+e.points,0))
  }
  assert(Math.min(...fractions)>=45,l.id+' frame remaining '+fractions)
  l.phases.push({drift:+drift.toFixed(2),guards:targets.length,frameRemainingPct:fractions})
 }
 const r=records[l.id],s=replay(level,r.moves)
 const rewards=s.events.filter(e=>e.type==='points')
 assert(rewards.every(e=>e.mat==='enemy'))
 assert.equal(s.score,rewards.reduce((n,e)=>n+e.points,0)+1500*s.squad.length,l.id)
 assert.equal(s.score,level.medals[2])
 assert.equal(s.status,'won')
 l.score=s.score;l.shots=r.moves.length;l.blasts=s.events.filter(e=>e.type==='blast').length
 l.casts=s.events.filter(e=>e.type==='ability').map(e=>e.index)
 report.push(l)
}
console.log(JSON.stringify(report,null,1))
