// Runtime integration tests. All arena actions use public input, no body manipulation.
'use strict';
const assert=require('node:assert/strict');
globalThis.planck=require('planck');
require('../src/sim');
require('../src/levels');
const suite=[];
function test(name,fn){fn();suite.push(name);console.log('PASS',name)}
const watch={mat:'seal',r:24,x:1200,y:200,static:true,target:true};
const fixture=(objects=[],squad=[0,0],extra={})=>new Sim({
  chapter:1,squad,phases:[{objects:[...objects,watch]}],...extra
});
const block=(mat='wood',x=570,y=504,w=28,h=135,extra={})=>({mat,x,y,w,h,static:true,...extra});
function step(s,n=1){for(let i=0;i<n;i++)s.step()}
function settle(s){let n=0;while(s.status==='flight'){s.step();assert(++n<226)}}
function hit(s,id=0,a=0,p=1,t=0,x,y){
  assert(s.launch(id,a,p));
  if(t){step(s,t);assert(s.activate(x,y));}
  settle(s);
}
function snapshot(s){
  return JSON.stringify([s.score,s.phase,s.time,s.status,s.squad,s.items.map(o=>[o.id,o.mat,o.x,o.y,o.vx,o.vy,o.hp,o.active,o.uses])]);
}
test('Ready state is frozen, invalid inputs consume nothing, fixed order enforced',()=>{
  const s=fixture([], [3,4],{fixed:true});
  const initial=snapshot(s);step(s,250);
  assert(!s.activate());assert(!s.launch(4,0,1));assert(!s.launch(3,0,0));assert(!s.launch(3,NaN,1));
  assert.equal(snapshot(s),initial);assert(s.launch(3,0,1));assert(!s.launch(4,0,1));
});
test('Pullback, gravity and semi-implicit preview match physical centers',()=>{
  for(const a of [-15,0,30,48,71])for(const p of [.22,.79,1]){
    const s=fixture(),path=s.preview(0,a,p);
    s.launch(0,a,p);
    assert(Math.abs(Math.hypot(s.hero.vx,s.hero.vy)-1000*p)<1e-8);
    for(const pt of path.slice(0,16)){
      step(s,4);
      assert(Math.abs(s.hero.vy-(680*s.time/60-p*1000*Math.sin(a*Math.PI/180)))<1e-6);
      assert(Math.hypot(s.hero.x-pt.x,s.hero.y-pt.y)<1e-6);
    }
  }
});
test('Render scheduling at 30, 60 and 144 Hz produces identical tick states',()=>{
  function run(hz){
    const s=fixture([block()]);s.launch(0,0,1);
    for(let frame=1;frame<=hz;frame++)while(s.time<Math.floor(frame*60/hz)&&s.status==='flight')s.step();
    return snapshot(s);
  }
  assert.equal(run(30),run(60));assert.equal(run(60),run(144));
});
test('Thunder at 1820 px/s cannot tunnel through a four-pixel solid wall',()=>{
  const s=fixture([block('ground',555,400,4,400)],[2]);
  s.launch(2,0,1);step(s,12);s.activate(800,s.hero.y);
  while(s.status==='flight'){s.step();assert(!s.hero||s.hero.x<555)}
  assert(s.events.some(e=>e.type==='impact'));
});
test('Material strength resists identical strikes differently',()=>{
  for(const m of ['paper','bamboo','glass','wood','clay','ice','iron','stone','reinforced','mirror','seal','flesh','crystal','barrel']){
    const s=fixture([block(m)]);hit(s);
    const survivor=s.items.find(o=>o.mat===m&&!o.target);
    if(m==='iron'){assert(survivor);assert(survivor.hp<survivor.maxHp);}
    else if(['bamboo','paper','glass','wood','ice'].includes(m))assert(!survivor);
    else assert(!survivor||survivor.hp<survivor.maxHp);
  }
});
test('Rest contacts preserve stacked timber when a shot stays away',()=>{
  const s=fixture([block('wood',775,551,26,98,{static:false}),block('wood',836,551,26,98,{static:false}),block('wood',806,493,104,18,{static:false})]);
  hit(s,0,89,.24);
  for(const o of s.items.filter(o=>o.mat==='wood'))assert.equal(o.hp,o.maxHp);
  assert.equal(s.items.length,4);
});
test('Support loss causes genuine roof motion',()=>{
  const s=fixture([block('bamboo',570,525,34,150,{static:false}),block('wood',590,438,148,24,{static:false})]);
  hit(s);
  assert(!s.items.some(o=>o.mat==='bamboo'));
  const roof=s.items.find(o=>o.mat==='wood');
  assert(!roof||roof.y>500);
});
test('Severing a loaded rope drops its weight and releases the joint',()=>{
  const s=fixture([block('stone',550,565,46,46,{static:false,rope:[550,130]})],[3,0]);
  assert.equal(s.world.getJointCount(),1);
  hit(s,3,11,1,10);
  assert(s.events.some(e=>e.type==='cut'));assert.equal(s.world.getJointCount(),0);
  const stone=s.items.find(o=>o.mat==='stone');assert(!stone||stone.y>566);
});
test('A barrel cascade is bounded and each barrel explodes exactly once',()=>{
  const s=fixture(Array.from({length:7},(_,i)=>block('barrel',480+i*72,492,40,70)));
  hit(s);
  assert.equal(s.events.filter(e=>e.type==='blast').length,7);
  assert.equal(s.status,'ready');assert(!s.hero);
});
test('Stuck, escaped and depleted projectiles cannot block restart',()=>{
  const s=fixture([block('ground',346,478,90,257)]);
  hit(s,0,-47,.16);assert.equal(s.status,'ready');
  hit(s,0,86,.84);assert.equal(s.status,'lost');assert(!s.hero);
  const z=fixture([], [2]);hit(z,2,34,1,9,1200,55);assert(!z.hero);assert.equal(z.status,'lost');
});
test('Paired portals transfer a projectile and suppress immediate recursion',()=>{
  const s=fixture([block('portal',402,474,60,60,{r:30}),block('portal',932,212,60,60,{r:30})]);
  s.launch(0,0,1);step(s,15);
  assert(s.hero.x>930);assert.equal(s.events.filter(e=>e.type==='chain').length,1);
});
for(let id=0;id<13;id++){
  test('Hero '+id+' activation, outcome, input budget, cleanup, reset and arena edges',()=>{
    const props=[block('wood',604,504,27,150,{static:false,rope:[604,115]}),block('crystal',696,530,32,98),block('iron',822,485,50,160)];
    const fresh=()=>fixture(props,[id,id]);
    const a=fresh(),b=fresh(),clean=snapshot(a);
    assert(!a.activate());
    for(const s of [a,b]){s.launch(id,0,1);step(s,16)}
    assert(a.activate(604,504));assert.equal(snapshot(fresh()),clean);
    if(id===5)assert.equal(a.items.filter(o=>o.mat==='needle').length,7);
    if(id===7)assert.equal(a.items.filter(o=>o.mat==='charge').length,3);
    if(id===8)assert(a.hero.joint&&a.hero.link);
    if(id===9)assert(a.hero.ghost);
    if(id===10)assert(a.hero.body.getMass()>8);
    if(![7,9].includes(id))assert(!a.activate(600,455));
    step(a,6);step(b,6);
    if([7,9,12].includes(id))assert(a.activate(890,310));
    if(id===12){step(a,6);assert(a.activate(890,530))}
    assert(!a.activate(660,488));
    settle(a);settle(b);
    assert.equal(a.events.filter(e=>e.type==='ability').length,id===12?3:1);
    assert(!a.items.some(o=>o.shot));assert(!a.activate());
    // Compare trajectories or actual physical damage, excluding the activation flag.
    const run=use=>{
      const s=fresh();s.launch(id,0,1);step(s,16);if(use)s.activate(604,504);
      const frames=[];
      while(s.status==='flight'){s.step();frames.push(s.items.map(o=>[o.mat,o.x,o.y,o.hp]));}
      return JSON.stringify(frames);
    };
    assert.notEqual(run(true)===run(false),true);
    a.launch(id,86,1);step(a,10);a.activate(-300,-200);settle(a);assert(!a.hero);
  });
}
test('No valid ribbon anchor leaves activation available',()=>{
  const s=fixture([],[8]);s.launch(8,0,1);assert(!s.activate(900,270));assert.equal(s.hero.uses,1);
});
for(const ai of ['fear','thread','wind','shield','regen','teleport','drum','mirror','frost','summon','magnet','bomb','counter','poison']){
  test('Enemy '+ai+' warning, bounded active period and recovery',()=>{
    const s=fixture([{mat:'enemy',x:557,y:400,static:true,ai},block('iron',648,544,40,112,{static:false})]);
    const o=s.items[0];s.launch(0,83,.72);step(s);
    assert.equal(o.state,'alert');step(s,21);assert.equal(o.state,'alert');
    step(s);assert.equal(o.state,'active');
    if(['shield','mirror','counter'].includes(ai))assert(o.shield);
    if(ai==='thread')assert.equal(s.world.getJointCount(),1);
    if(ai==='teleport')assert.equal(o.x,612);
    step(s,29);assert.equal(o.state,'recover');assert(!o.shield);
    if(ai==='thread')assert.equal(s.world.getJointCount(),0);
    settle(s);
    assert(s.items.length<=4);
  });
}
test('Protection failure precedes victory',()=>{
  const s=new Sim({squad:[0],phases:[{objects:[block('barrel',545,500,35,60,{target:true}),block('paper',595,505,40,40,{protect:true})]}]});
  hit(s);assert.equal(s.status,'lost');assert.match(s.reason,/relic/);
});
test('Linked target returns only after six seconds of active physics',()=>{
  const s=new Sim({squad:[0,0,0,0],phases:[{linked:true,objects:[block('paper',555,495,26,120,{target:true}),watch]}]});
  hit(s);assert(s.linkedTimer>0);const t=s.linkedTimer;step(s,500);assert.equal(t,s.linkedTimer);
  for(let k=0;k<3&&s.linkedTimer;k++)hit(s,0,89,1);
  assert.equal(s.items.filter(o=>o.target).length,2);
});
test('Three independently built arenas progress and award remaining squad bonus',()=>{
  const phase={objects:[block('paper',555,506,37,106,{target:true})]};
  const s=new Sim({chapter:1,squad:[0,0,0,0],phases:[phase,phase,phase]});
  for(let i=1;i<=3;i++){assert.equal(s.phase,i);hit(s);assert.equal(s.status,i===3?'won':'ready');}
  assert.equal(s.score,4300);
});
test('Suspended deck keeps balanced cargo through a missed shot',()=>{
  const deck=block('wood',876,337,144,20,{static:false,rope:[876,120]});
  const guard={mat:'enemy',x:876,y:305,ai:'poison'};
  const s=fixture([deck,guard]);hit(s,0,89,.95);assert.equal(s.world.getJointCount(),1);
  const o=s.items.find(o=>o.ai==='poison');assert(o&&Math.abs(o.y-305)<2);
});
test('Every campaign phase retains its targets after a short near-vertical miss',()=>{
  for(const l of [...levels,...trials,...extras])for(const [i,p] of l.phases.entries()){
    const s=new Sim(l);s.phase=i+1;s.load();
    const n=s.items.filter(o=>o.target).length;
    hit(s,s.squad[0],89,.2);
    assert.equal(s.items.filter(o=>o.target).length,n,l.id+' phase '+(i+1));
    assert(!s.events.some(e=>e.type==='break'),l.id+' phase '+(i+1));
  }
});
console.log(suite.length+' physics fixtures passed.');
