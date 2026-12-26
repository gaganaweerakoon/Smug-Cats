const assert=require('node:assert/strict')
require('./solve.cjs')
require('../src/hunts.js')
require('../src/keeps.js')

// Pins are integer references into one phase's original object array.
// A supported body must bear on a lower surface with a path to ground.
let phases=0,parts=0
for(const l of hunts)for(const {objects} of l.phases){
 phases++
 for(const [i,o] of objects.entries()){
  if(!o.pins)continue
  parts++
  if(o.static){
   assert.equal(o.y+o.h/2,600,l.id)
   assert.equal(o.pins.length,0,l.id)
   continue
  }
  assert.equal(o.pins.length,o.w>o.h?2:1,l.id)
  for(const k of o.pins){
   assert(k>=0&&k<i,l.id)
   const b=objects[k]
   assert(b.pins||b.static&&b.y+b.h/2===600,l.id)
   assert.equal(o.y+o.h/2,b.y-b.h/2,l.id)
   assert(Math.abs(o.x-b.x)<(o.w+b.w)/2,l.id)
  }
 }
}

// Isolate the change of support from any power or projectile collision.
// The guard drops to the granite below and the outer roofs stay level.
{
 const s=new Sim(hunts[2])
 const deck=s.items.find(o=>o.mat==='ice'&&o.w===178)
 const guard=s.items.find(o=>o.tier&&o.x===deck.x&&o.y<deck.y)
 const outer=s.items.filter(o=>o.pins?.length===2&&Math.abs(o.x-deck.x)>175)
 assert.equal(outer.length,2)
 assert(s.launch(0,89,.25))
 s.damage(deck,40,'direct')
 while(s.status==='flight')s.step()
 assert(deck.dead)
 assert(!guard.dead&&guard.y-guard.spawnY>60)
 assert(outer.every(o=>!o.dead&&Math.abs(o.y-o.spawnY)<1))
}

// Regeneration belongs to the carriage walls, never to armored guards.
{
 const s=new Sim(hunts[30])
 const wall=s.items.find(o=>o.mat==='flesh'),source=s.items.find(o=>o.mat==='crystal')
 assert(s.launch(s.squad[0],89,.25))
 s.damage(wall,30,'direct')
 const damaged=wall.hp
 s.step()
 assert(wall.hp>damaged)
 s.damage(source,100,'direct')
 s.step()
 assert(source.dead)
 const stopped=wall.hp
 for(let n=0;n<12;n++)s.step()
 assert.equal(wall.hp,stopped)
}
console.log(phases,'phase layouts,',parts,'supported members, local bridge collapse and crystal interruption passed')
