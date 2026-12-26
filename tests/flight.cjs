// Exercise the actual launch, coaching and time accumulator without drawing.
const fs=require('node:fs'),vm=require('node:vm'),assert=require('node:assert/strict')
const db=new Map(),storage={getItem:k=>db.get(k)??null,setItem:(k,v)=>db.set(k,v)}
function client(slot=1){
 storage.setItem('smug.slot',String(slot))
 const ctx=vm.createContext({localStorage:storage,planck:require('planck'),location:{hash:''},matchMedia:()=>({matches:false}),
  document:{getElementById:()=>({getContext:()=>({})})},sound:{effect(){}}})
 for(const name of ['profile','levels','hunts','keeps','sim','coach','play']){
  vm.runInContext(fs.readFileSync(__dirname+'/../src/'+name+'.js','utf8'),ctx)
 }
 return vm.runInContext(`
  function updateDock(){updatePrompt(G.sim)}
  function hud(){updateDock()}
  function shoot(i=0,angle=4){
   const sim=new Sim({...hunts[0],squad:[i,i]})
   Object.assign(G,{sim,scene:'play',arena:{event(){}},replay:null,moves:[],step:0,freeze:0,finish:0,elapsed:0})
   launch(i,angle,1)
   return sim
  }
  ;({shoot,G,simulation,activate,updatePrompt,pref,startCoaching,data,familiarCat})`,ctx)
}
const one=client()
one.G.replay=[]
one.startCoaching(3)
assert(!one.familiarCat(3))
for(let i=0;i<13;i++){
 const s=one.shoot(i)
 assert(one.G.coaching)
 const h=s.hero
 const sample=x=>one.updatePrompt({status:'flight',hero:{index:i,x,y:300,uses:h.uses},items:[{x:860,y:340,target:true},{x:855,y:320,kind:'block'}],swarm:[]})
 sample(840);assert(one.G.prompt?.now,'first prompt for '+i)
 sample(100);sample(840);assert(!one.G.prompt,'no second prompt for '+i)
 one.shoot(i);assert(!one.G.coaching)
}
const two=client()
for(let i=0;i<13;i++)assert(two.familiarCat(i))
const fresh=client(2)
assert(!fresh.familiarCat(1))
const shot=fresh.shoot(1)
for(let n=0;n<50;n++)fresh.simulation(1/60)
assert(fresh.G.prompt?.now)
assert(Math.abs(shot.tick-35)<=1)
assert(fresh.activate(890,578));assert(!fresh.G.prompt)
const retry=fresh.shoot(1)
for(let n=0;n<50;n++)fresh.simulation(1/60)
assert.equal(retry.tick,shot.tick);assert(!fresh.G.prompt)
assert(fresh.activate(890,578))
for(const slow of [false,true]){
 two.pref.slow=slow
 const s=two.shoot(0,55)
 for(let j=0;j<60;j++)two.simulation(1/60)
 assert(Math.abs(s.tick-(slow?30:42))<=1)
}
two.data.tutorials=[];two.data.records={'A01-01':{moves:[{i:2}]}}
assert(two.familiarCat(2));assert(!two.familiarCat(0))
console.log('13 single cue windows, retries, prior records, reload, replay exclusion, slots, steady speeds and unprompted casting passed')
