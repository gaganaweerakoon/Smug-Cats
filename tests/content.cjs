'use strict';
const assert=require('node:assert/strict');
const {pool,play}=require('./solve.cjs');
const records=require('../docs/solutions.json');
const browser=require('../docs/browser-replays.json');
require('../src/cast.js');
const names=new Set(),ids=new Set(),exact=new Set(),normalized=new Map(),dupes=[],types=new Set(),arch=new Set();
const approved=new Set(['fear','thread','mirror','wind','magnet','regen','poison','teleport','drum','counter','frost','shield','summon','bomb']);
assert.equal(chapters.length,13);assert.equal(levels.length,208);assert.equal(heroes.length,13);assert.equal(unlocks.length,13);
assert(unlocks.every((v,i)=>i===0?v===0:v>unlocks[i-1]&&v<levels.length));
assert.equal(trials.length,13);assert.equal(extras.length,2);
let n=0;
for(const [i,l] of pool.entries()){
 assert(l.name&&!names.has(l.name)&&!ids.has(l.id),l.id);
 names.add(l.name);ids.add(l.id);
 if(i<208){
  assert.equal(l.chapter,1+Math.floor(i/16));assert.equal(l.stage,i%16+1);
  assert.equal(l.boss,l.stage===16);assert.equal(l.phases.length,l.boss?l.chapter===13?4:3:1);
  assert(l.squad.every(h=>unlocks[h]<=i),l.id);
  if(unlocks.includes(i))assert.equal(l.squad[0],unlocks.indexOf(i));
  if(l.boss)assert(l.phases.some(p=>p.objects.some(o=>o.boss)));
 }
 const fingerprint=JSON.stringify(l.phases);
 assert(!exact.has(fingerprint),l.id);exact.add(fingerprint);
 const sketch=JSON.stringify(l.phases.map(p=>p.objects.map(o=>[o.w,o.h,!!o.r,!!o.target,!!o.rope,!!o.motor,!!o.move]).sort()));
 if(normalized.has(sketch))dupes.push([normalized.get(sketch),l.id]);normalized.set(sketch,l.id);
 assert(l.squad.length>0&&l.squad.every(h=>heroes[h]),l.id);
 assert(l.medals.length===3&&l.medals[0]>0&&l.medals[0]<l.medals[1]&&l.medals[1]<l.medals[2]&&l.medals[2]<=records[l.id].score,l.id);
 assert(browser.replayed.includes(l.id));
 for(const p of l.phases){
  n++;
  const targets=p.objects.filter(o=>o.target);
  assert(targets.length>0&&p.objective&&targets.every(o=>!o.protect&&o.mat!=='ground'&&o.mat!=='portal'),l.id);
  if(p.linked)assert.equal(targets.length,2);
  assert([0,2].includes(p.objects.filter(o=>o.mat==='portal').length));
  for(const [k,o] of p.objects.entries()){
   assert(Sim.materials[o.mat]);types.add(o.mat);
   if(o.mat==='enemy'){assert(approved.has(o.ai));arch.add(o.ai)}
   assert(o.x-o.w/2>300&&o.x+o.w/2<=1280&&o.y-o.h/2>=100&&o.y+o.h/2<=600&&o.h>0&&o.w>0,l.id);
   for(const b of p.objects.slice(k+1)){
    // The only rotated geometry is a permanent ramp, checked separately by physical simulation.
    if(o.angle||b.angle)continue;
    assert(Math.abs(o.x-b.x)>=(o.w+b.w)/2-.01||Math.abs(o.y-b.y)>=(o.h+b.h)/2-.01,l.id+' initial overlap');
   }
  }
  // A deliberately vertical miss starts the clock and lets every mechanism tick.
  const s=new Sim({...l,phases:[p]});
  play(s,{angle:89,power:.2,hero:s.squad[0],taps:[]});
  assert.equal(s.status,'ready',l.id);assert.equal(s.items.filter(o=>o.target).length,targets.length,l.id);
  assert(!s.events.some(e=>e.type==='break'),l.id);
 }
}
const moves=new Set(),lines=new Set();
for(const l of pool){
 const r=records[l.id];
 moves.add(JSON.stringify(r.moves));lines.add(JSON.stringify(r.moves.map(m=>[m.angle,m.power,m.taps])));
 assert.equal(l.seed,r.seed);
 assert(r.moves.every(m=>m.angle>=-55&&m.angle<=89&&m.power>0&&m.power<=1&&m.taps.every(([t,x,y])=>t>=0&&x>=0&&x<=1280&&y>=0&&y<=600)));
}
assert.equal(moves.size,pool.length);
assert.equal(lines.size,pool.length);
assert.equal(dupes.length,0);
assert.deepEqual(approved,arch);
console.log(JSON.stringify({distinctInputSequences:moves.size,distinctAimSequences:lines.size,chapters:chapters.length,stages:levels.length,bosses:levels.filter(l=>l.boss).length,extras:extras.length,trials:trials.length,arenasChecked:n,uniqueLayouts:exact.size,normalizedMatches:dupes,materials:[...types],ai:[...arch]},null,2));
