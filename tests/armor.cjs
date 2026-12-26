const assert=require('node:assert/strict')
require('./solve.cjs')
require('../src/hunts.js')
require('../src/keeps.js')
const records=require('../docs/hunts.json')
function fixture(tier){
 const objects=[{mat:'enemy',x:500,y:455,r:22,hp:100,tier,target:true,static:true}]
 return new Sim({...hunts[0],squad:[0,0,0,0],phases:[{objects}]})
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
