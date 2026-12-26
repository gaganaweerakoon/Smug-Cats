const {play}=require('./solve.cjs')
require('../src/hunt-ratings.js')
require('../src/hunts.js')
require('../src/keeps.js')
const assert=require('assert/strict')
const report=[]
for(const l of hunts){
 for(const p of l.phases){
  const s=new Sim({...l,phases:[p]})
  play(s,{hero:s.squad[0],angle:89,power:.2,taps:[]})
  assert.equal(s.status,'ready',l.id)
  assert.equal(s.items.filter(o=>o.target).length,p.objects.filter(o=>o.target).length,l.id)
  assert(p.objects.some(o=>o.tier),l.id)
  assert.equal(s.score,0,l.id)
 }
 const s=new Sim(l)
 while(s.status==='ready')play(s,{hero:s.squad[0],angle:25,power:.94,taps:[]})
 report.push({id:l.id,auto:s.status,swarm:l.phases.map(p=>p.objects.filter(o=>o.tier).length)})
}
console.log('Idle stability verified. Repeated default shots won',report.filter(r=>r.auto==='won').map(r=>r.id),'of',report.length)
