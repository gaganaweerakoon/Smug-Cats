'use strict';
const assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path');
require('../src/profile');
class Store{
  map=new Map();
  getItem(key){return this.map.get(key)??null}
  setItem(key,value){if(this.fail===key)throw Error('Quota exceeded');this.map.set(key,value)}
}
let passed=0;
function test(title,fn){fn();passed++;console.log('PASS',title)}
const record=(score=5000)=>({score,remaining:3,time:5.68,moons:3,moves:[{i:0,a:18,p:.95,actions:[[12,null,null]]}]});
test('Pre-haptics v2 backups retain records, settings and tutorial history',()=>{
  const db=new Store(),source=new Profile(1,db),dest=new Profile(2,db);
  const old=JSON.parse(source.export());delete old.settings.haptics;
  old.settings.mute=true;old.records['A01-01']=record();old.tutorials.push('cast-0','A04-01');
  dest.import(JSON.stringify(old));
  assert.deepEqual(dest.data,{...old,settings:{...old.settings,haptics:false}});
  dest.data.settings.haptics=true;assert(dest.save());
  assert.equal(new Profile(2,db).data.settings.haptics,true);
});
test('Fresh profile, local roundtrip and independent slots',()=>{
  const db=new Store(),p=new Profile(1,db);assert.equal(p.warning,'');assert.equal(p.data.version,2);
  p.data.records['01-01']=record();p.data.settings.music=.15;p.data.mastery[2]=3;
  p.data.cosmetics[2]=true;p.data.tutorials.push('intro');p.data.rewards.push('first');
  p.data.daily['2026-12-26']=3510;p.data.challenges['endless-1']=61270;
  assert(p.save());assert.deepEqual(new Profile(1,db).data,p.data);
  assert.deepEqual(new Profile(2,db).data.records,{});
  const q=new Profile(2,db);q.import(p.export());assert.deepEqual(q.data,p.data);
  q.reset();assert(!q.data.records['01-01']);assert(new Profile(1,db).data.records['01-01']);
  assert.equal(db.getItem(q.key),db.getItem(q.backup));
});
test('A replay can improve one metric while keeping the previous best score and medals',()=>{
  const db=new Store(),p=new Profile(1,db);
  p.data.records['01-01']=record();p.data.records['01-02']=record(4500);p.data.mastery[2]=5;p.data.rewards.push('first');assert(p.save());
  p.data.records={'01-01':{...record(2100),moons:1,remaining:5,time:4.1,moves:[]}};
  p.data.rewards=[];p.data.mastery[2]=2;assert(p.save());
  assert.deepEqual(p.data.records['01-01'],{...record(),remaining:5,time:4.1});
  assert.equal(p.data.records['01-02'].score,4500);assert.equal(p.data.mastery[2],5);assert.deepEqual(p.data.rewards,['first']);
});
test('Read v1 scores and partial settings, write validated v2',()=>{
  const db=new Store(),p=new Profile(1,db);
  const v1={version:1,records:{'01-01':6000,'01-02':{score:5500,moons:2}},settings:{music:.24}};
  p.import(JSON.stringify(v1));
  assert.equal(p.data.records['01-01'].moons,1);assert.equal(p.data.settings.music,.24);
  assert.equal(p.data.settings.aim,1);assert.equal(JSON.parse(db.getItem(p.key)).version,2);
});
test('Malformed, oversized and forged fields cannot replace a live profile',()=>{
  const db=new Store(),p=new Profile(1,db);
  p.data.records['01-01']=record();assert(p.save());const start=p.export();
  const reject=text=>{assert.throws(()=>p.import(text));assert.equal(p.export(),start);assert.equal(db.getItem(p.key),start)};
  for(const t of ['','null','{oops','{}','x'.repeat(1000001),'{"version":1,"records":{"__proto__":{"score":2}}}'])reject(t);
  const mutate=fn=>{const d=JSON.parse(start);fn(d,d.records['01-01'],d.records['01-01'].moves[0]);reject(JSON.stringify(d))};
  for(const fn of [
    d=>d.version=3,d=>delete d.rewards,d=>d.records['14-01']=record(),d=>d.settings.aim=3,d=>d.settings.overlay=true,
    d=>d.settings.mute=2,d=>d.settings.sfx=1.1,d=>d.mastery.pop(),d=>d.cosmetics[0]='yes',
    d=>d.daily['2026-02-29']=0,d=>d.rewards.push('<img>'),d=>d.challenges.constructor=1,
    (d,r)=>r.moons=4,(d,r)=>r.time=-1,(d,r)=>r.score=NaN,(d,r)=>r.moves=null,
    (d,r,m)=>m.i=13,(d,r,m)=>m.actions=[[224,1,1]],(d,r,m)=>m.actions=[[12,null,5]],
    (d,r,m)=>m.actions=[[1,0,0],[2,0,0]],(d,r,m)=>m.a=90,(d,r,m)=>m.p=0
  ])mutate(fn);
});
test('Truncated primary restores the prior valid revision and keeps it safe',()=>{
  const db=new Store(),p=new Profile(1,db);p.data.records['01-01']=record();p.save();
  p.data.records['01-02']=record();p.save();db.setItem(p.key,'{bad');
  const q=new Profile(1,db);assert.match(q.warning,/Recovered/);assert(q.data.records['01-01']);
  assert(!q.data.records['01-02']);q.data.settings.low=true;assert(q.save());
  assert(JSON.parse(db.getItem(p.backup)).records['01-01']);
  assert(new Profile(1,db).data.settings.low);
});
test('Corrupt pair or newer schema is never overwritten automatically',()=>{
  const db=new Store(),p=new Profile(1,db);db.setItem(p.key,'?');db.setItem(p.backup,'?');
  const q=new Profile(1,db);assert(!q.save());assert(q.warning);assert.equal(db.getItem(q.key),'?');
  q.import(p.export());assert(q.save());
  db.setItem(q.key,'{"version":3}');const newer=new Profile(1,db);assert(!newer.save());assert.equal(db.getItem(q.key),'{"version":3}');
});
test('Quota and access failures leave the previous durable revision intact',()=>{
  const db=new Store(),p=new Profile(1,db);
  p.data.records['01-01']=record();p.save();const before=p.export();
  p.data.records['01-02']=record();db.fail=p.key;assert(!p.save());assert(p.warning);
  assert.equal(new Profile(1,db).export(),before);assert.throws(()=>p.import(before));
  assert(p.data.records['01-02']);db.fail=p.backup;assert(!p.reset());
  assert.equal(new Profile(1,db).export(),before);
  const blocked=new Profile(1,null);assert(blocked.warning);assert(!blocked.save());assert(blocked.export().length>20);
});
test('Stale tab gets a warning instead of erasing newer progress',()=>{
  const db=new Store(),a=new Profile(1,db),b=new Profile(1,db);
  a.data.records['01-01']=record();assert(a.save());b.data.settings.mute=true;assert(!b.save());assert.match(b.warning,/another tab/);
  assert.equal(new Profile(1,db).export(),a.export());
});
test('Campaign solution records fit a compact profile with replay inputs',()=>{
  const solutions=JSON.parse(fs.readFileSync(path.resolve(__dirname,'../docs/solutions.json'))),db=new Store(),p=new Profile(1,db);
  for(const [id,v] of Object.entries(solutions)){
    p.data.records[id]={score:v.score,remaining:v.remaining,time:v.ticks/60,moons:3,moves:v.moves.map(m=>({i:m.hero,a:m.angle,p:m.power,actions:m.taps}))};
  }
  assert(p.save(),p.warning);assert.deepEqual(new Profile(1,db).data,p.data);
  console.log(Object.keys(solutions).length+' worked examples · '+p.export().length+' JSON characters');
});
console.log(passed+' profile fixtures passed.');
