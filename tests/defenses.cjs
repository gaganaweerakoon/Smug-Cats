const assert=require('node:assert/strict'),{replay}=require('./solve.cjs'),fs=require('fs'),records=require('../docs/solutions.json')
const report=[]
for(const l of levels.filter(l=>l.boss)){
 const s=replay(l,records[l.id].moves)
 assert.equal(s.status,'won')
 const casts=s.events.filter(e=>e.type==='cast')
 assert(casts.length>0)
 for(let j=0;j<l.phases.length;j++){
  const sim=new Sim(l)
  for(let k=0;k<j;k++){
   const m=records[l.id].moves
   while(sim.phase===k+1){
    const shot=m[l.squad.length-sim.squad.length]
    require('./solve.cjs').play(sim,shot)
   }
  }
  assert.equal(sim.phase,j+1)
  const initial=sim.fields()
  assert(initial.every(f=>!f.active))
  if(initial.length){
   const active=new Set()
   assert(sim.launch(sim.squad[0],85,.85))
   while(sim.status==='flight'&&sim.tick<120){
    sim.step()
    for(let f of sim.fields())if(f.active)active.add(f.type)
   }
   for(let f of initial)assert(active.has(f.type),f.type)
  }
  const fresh=new Sim(l)
  assert(fresh.phase===1&&fresh.time===0&&fresh.squad.length===l.squad.length)
  report.push({id:l.id,phase:j+1,fields:initial.map(f=>f.type),encounterCasts:casts.length})
 }
}
assert.equal(report.length,40)
console.log('Verified',report.length,'boss phases and',report.flatMap(r=>r.fields).length,'hazard zones')
fs.writeFileSync('docs/evidence/defenses.json',JSON.stringify(report,null,2))
