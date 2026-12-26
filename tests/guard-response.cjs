const assert=require('node:assert/strict')
require('./solve.cjs')
require('../src/hunts.js')
require('../src/keeps.js')

// A surviving balcony guard must telegraph a fresh response even if its old
// timer was about to fire. Use a fixture without walls to see the fired bolt.
function survivor(chapter,ai,boss=false){
 const guard={mat:'enemy',tier:4,r:26,x:850,y:470,static:true,hp:100,ai,boss,target:true}
 const s=new Sim({...hunts[0],chapter,squad:[0,0],phases:[{objects:[guard]}]})
 const o=s.items[0]
 assert(s.launch(0,89,.25))
 s.damage(o,80,'direct')
 while(s.status==='flight')s.step()
 assert.equal(o.hp,75)
 o.state='alert';o.timer=1
 assert(s.launch(0,13,1))
 assert.equal(o.state,'idle')
 while(o.state==='idle'&&s.status==='flight')s.step()
 assert.equal(o.state,'alert')
 const volley=s.volley(o)
 for(let i=0;i<22;i++){
  assert.equal(o.state,'alert')
  assert(!s.items.some(b=>b.mat==='shot'))
  s.step()
 }
 assert.equal(o.state,'active')
 assert.equal(s.items.filter(b=>b.mat==='shot').length,volley.length)
 return {s,o}
}
{
 const {s,o}=survivor(1,'shield')
 assert(o.shield)
 s.damage(o,70,'debris')
 assert.equal(o.hp,75)
 assert(!o.shield)
 s.damage(o,70,'direct')
 assert.equal(o.hp,50)
 assert.equal(o.state,'stagger')
 for(let i=0;i<40;i++)s.damage(o,70,'ultimate')
 assert.equal(o.hp,25)
 while(s.status==='flight')s.step()
 assert.equal(s.events.filter(e=>e.type==='cast').length,1)
}
for(const [chapter,ai,count] of [[4,'wind',1],[11,'frost',1],[12,'shield',3],[13,'summon',1]]){
 const {s,o}=survivor(chapter,ai,true)
 assert.equal(s.volley(o).length,count)
 assert.equal(new Set(s.volley(o)).size,count)
}
console.log('Wounded guard warnings, shield, stagger and boss volleys passed')
