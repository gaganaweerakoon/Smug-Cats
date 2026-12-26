const assert=require('node:assert/strict')
require('./solve.cjs')
require('../src/hunts.js')
require('../src/keeps.js')
const records=require('../docs/hunts.json')
function fixture(tier,hero=0){
 const objects=[{mat:'enemy',x:500,y:455,r:22,hp:100,tier,target:true,static:true}]
 return new Sim({...hunts[0],squad:[hero,hero,hero,hero],phases:[{objects}]})
}
function direct(s){
 assert(s.launch(0,6,1))
 while(s.status==='flight')s.step()
}
for(const [tier,count] of [[1,1],[2,2],[3,3],[4,4]]){
 const s=fixture(tier)
 for(let n=1;n<=count;n++){
  direct(s)
  assert.equal(s.status,n===count?'won':'ready','normal hits on tier '+tier)
 }
 const u=fixture(tier),enemy=u.items[0]
 assert(u.launch(0,6,1))
 for(let j=0;j<15;j++)u.damage(enemy,75,'ultimate')
 assert.equal(enemy.hp,[0,0,0,34,50][tier])
 if(tier>1){
  const d=fixture(tier),target=d.items[0]
  assert(d.launch(0,70,.1))
  for(let j=0;j<20;j++)d.collide({mat:'wood'},target,340,25)
  assert.equal(target.hp,75)
  assert.equal(!!target.blueEye,tier===2)
  d.damage(target,80,'direct')
  assert.equal(target.hp,[0,0,50,66,75][tier])
 }
}
const hits=new Set()
for(const l of hunts.slice(0,6)){
 const s=new Sim(l)
 let score=0
 for(const m of records[l.id].moves){
  const before=new Map(s.items.filter(o=>o.tier).map(o=>[o.id,o.hp]))
  assert(s.launch(m.hero,m.angle,m.power))
  while(s.status==='flight'){
   for(const [tick,x,y] of m.taps)if(s.tick===tick)assert(s.activate(x,y))
   s.step()
   for(const e of s.events.splice(0)){
    if(e.type==='points'){
     assert(e.points>0&&Number.isInteger(e.points))
     score+=e.points
    }
    if(e.type==='wound'){
     hits.add(e.kind)
     if(l.phases[0].objects[e.object-1].tier>2&&before.get(e.object)===100)assert(e.hp>0,'one-shot on '+l.id)
     if(l.stage===2&&e.kind==='debris'&&before.get(e.object)===100){
      assert.equal(e.hp,75)
      assert(s.items.find(o=>o.id===e.object).blueEye)
     }
    }
   }
  }
 }
 assert.equal(s.status,'won')
 assert.equal(score+s.squad.length*l.spare,s.score)
}
assert.deepEqual([...hits].sort(),['debris','direct','ultimate'])
console.log('Armor tiers, turn caps, eye activation, hit awards and spare bonuses passed')

// A severed roof must actually fall, and the neighbouring pile must stay put.
{
 const s=new Sim(hunts[0]),roof=s.items.find(o=>o.pins?.length===2)
 const far=s.items.find(o=>o.pins?.length===2&&o.x>1000)
 assert(s.launch(0,89,.25))
 for(const k of roof.pins)s.damage(s.items[k],1000,'direct')
 while(s.status==='flight')s.step()
 assert(roof.dead||roof.y>roof.spawnY+18)
 assert(!far.dead&&Math.abs(far.y-far.spawnY)<2)
 assert(!s.events.some(e=>e.type==='points'&&e.mat!=='enemy'))
}
// Removing only the deck cannot leave either of its upper posts in the air.
{
 const s=new Sim(hunts[0]),deck=s.items.find(o=>o.x===1080&&o.pins?.length===2)
 const poles=s.items.filter(o=>o.pins?.includes(s.items.indexOf(deck)))
 assert.equal(poles.length,2)
 assert(s.launch(0,89,.25))
 s.damage(deck,2000,'ultimate')
 while(s.status==='flight')s.step()
 assert(poles.every(o=>o.dead||o.y>o.spawnY+6||Math.abs(o.angle)>.1))
}
// A barrel beside a fuse may set it off. A second bay is out of range.
{
 const s=fixture(4)
 const barrels=[710,765,975].map(x=>s.add({x,y:582,w:30,h:36,mat:'barrel'}))
 assert(s.launch(0,89,.3))
 s.damage(barrels[0],200,'direct')
 while(s.status==='flight')s.step()
 assert.equal(s.events.filter(e=>e.type==='blast').length,2)
 assert(!barrels[2].dead&&barrels[2].hp===barrels[2].maxHp)
 assert.equal(s.score,0)
}
// The same impact must distinguish materials and reward a matched power.
for(const [mat,hero,other] of [['iron',2,1],['glacier',1,0],['steel',7,3],['reinforced',3,4],['granite',10,2]]){
 function hit(index){
  const s=fixture(4,index),o=s.add({x:800,y:550,w:20,h:100,static:true,mat})
  assert(s.launch(index,8,1))
  s.damage(o,25,'ultimate')
  return o.maxHp-o.hp
 }
 assert(hit(hero)>hit(other),mat)
}
for(const tier of [3,4]){
 const s=fixture(tier),guard=s.items[0]
 guard.helmet=true
 assert(s.launch(0,89,.3))
 s.damage(guard,70,'ultimate')
 assert(!guard.helmet)
 assert.equal(s.events.filter(e=>e.armorBreak).length,1)
 while(s.status==='flight')s.step()
 if(tier===3)direct(s)
 else{
  assert(s.launch(0,89,.3))
  s.damage(guard,70,'ultimate')
  s.step()
 }
 assert.equal(s.status,'won')
}
console.log('Local support loss, barrel isolation, material counters and helmet breaks passed')
