// Local profiles. Save at meaningful boundaries, never in the simulation loop.
(() => {
'use strict';
const LIMIT=1_000_000, own=(v,k)=>Object.prototype.hasOwnProperty.call(v,k);
const defaults=()=>({
  version:2, records:{}, mastery:Array(13).fill(0), cosmetics:Array(13).fill(false),
  rewards:[], daily:{}, challenges:{}, tutorials:[],
  settings:{music:.35,sfx:.7,ambience:.4,mute:false,haptics:false,low:false,motion:true,
    flash:true,shake:true,contrast:false,slow:false,aim:1}
});
function check(condition,field){
  if(!condition)throw Error('Invalid save field “'+field+'”.');
}
function object(o,field){
  check(o!==null&&typeof o==='object'&&!Array.isArray(o)&&Object.getPrototypeOf(o)===Object.prototype,field);
  for(const key of Object.keys(o))check(!['__proto__','constructor','prototype'].includes(key),field);
}
function shape(o,keys,field){
  object(o,field);
  check(keys.every(k=>own(o,k))&&Object.keys(o).length===keys.length,field);
}
function num(v,min,max,field,whole=false){
  check(Number.isFinite(v)&&v>=min&&v<=max&&(!whole||Number.isSafeInteger(v)),field);
}
function array(a,max,field,validate){
  check(Array.isArray(a)&&a.length<=max,field);
  for(let i=0;i<a.length;i++)validate(a[i],i);
}
function move(m){
  shape(m,['i','a','p','actions'],'launch');
  num(m.i,0,12,'hero',true);num(m.a,-55,89,'angle');num(m.p,Number.MIN_VALUE,1,'power');
  let last=-1;
  array(m.actions,m.i===12?3:[7,9].includes(m.i)?2:1,'actions',a=>{
    check(Array.isArray(a)&&a.length===3,'ability input');
    const [tick,x,y]=a;
    num(tick,0,223,'ability tick',true);check(tick>=last,'ability order');last=tick;
    if(x===null&&y===null)return;
    num(x,-8192,8192,'aim x');num(y,-8192,8192,'aim y');
  });
}
function validate(data){
  const template=defaults();
  shape(data,Object.keys(template),'profile');check(data.version===2,'version');
  object(data.records,'records');
  for(const [id,r] of Object.entries(data.records)){
    check(/^(?:(?:0[1-9]|1[0-3])-(?:0[1-9]|1[0-6])|[HA](?:0[1-9]|1[0-3])-0[1-6]|trial-(?:[0-9]|1[0-2])|extra-[01])$/.test(id),'stage ID');
    shape(r,['score','remaining','time','moons','moves'],'record');
    num(r.score,0,1e9,'score',true);num(r.remaining,0,128,'remaining',true);
    num(r.time,0,1e8,'time');num(r.moons,1,3,'moons',true);
    array(r.moves,128,'moves',move);
  }
  array(data.mastery,13,'mastery',n=>num(n,0,1e9,'mastery'));
  array(data.cosmetics,13,'cosmetics',v=>check(typeof v==='boolean','cosmetic'));
  check(data.mastery.length===13&&data.cosmetics.length===13,'roster');
  const text=s=>typeof s==='string'&&s.length>=1&&s.length<=160&&!/[\u0000-\u001f<>]/.test(s);
  for(const field of ['tutorials','rewards'])array(data[field],1024,field,s=>check(text(s),field));
  for(const field of ['daily','challenges']){
    object(data[field],field);
    for(const [key,v] of Object.entries(data[field])){
      check(text(key),field);
      if(field==='daily'){
        const dt=new Date(key+'T00:00:00Z');
        check(/^\d{4}-\d{2}-\d{2}$/.test(key)&&Number.isFinite(+dt)&&dt.toISOString().slice(0,10)===key,'daily date');
      }
      num(v,0,1e12,field,true);
    }
  }
  shape(data.settings,Object.keys(template.settings),'settings');
  for(const [k,v] of Object.entries(data.settings)){
    if(k==='aim')num(v,0,2,k,true);
    else if(typeof template.settings[k]==='boolean')check(typeof v==='boolean',k);
    else num(v,0,1,k);
  }
  return data;
}
// The compact v1 interchange used scores or partial records and optional settings.
function migrate(old){
  object(old.records,'legacy records');
  if(own(old,'settings'))object(old.settings,'legacy settings');
  const empty=defaults();
  const data={...empty,...old,version:2,records:{},settings:{...empty.settings,...old.settings}};
  for(const [id,value] of Object.entries(old.records)){
    if(typeof value!=='number')object(value,'legacy record');
    data.records[id]={moons:1,remaining:0,time:0,moves:[],...(typeof value==='number'?{score:value}:value)};
  }
  return data;
}
function parse(raw){
  check(typeof raw==='string'&&raw.length>0&&raw.length<=LIMIT,'file size');
  let data;
  try{data=JSON.parse(raw)}catch{throw Error('The save file is not valid JSON.')}
  object(data,'profile');
  if(data.version>2)throw Error('This save needs a newer version of Smug Cats.');
  // Existing version 2 files predate opt-in vibration. Keep strict validation
  // of present values and all other settings, including imported backups.
  if(data.version===2&&data.settings&&typeof data.settings==='object'&&!own(data.settings,'haptics'))data.settings.haptics=false;
  return validate(data.version===1?migrate(data):data);
}
function encode(data){
  const raw=JSON.stringify(validate(data));check(raw.length<=LIMIT,'file size');return raw;
}
const denied='Local saves are unavailable. Export your progress before leaving.';
const conflict='This profile changed in another tab. Export your run before reloading.';
function read(raw){
  if(raw===null)return null;
  try{return parse(raw)}catch{return null}
}
function keepBests(next,before){
  for(const [id,old] of Object.entries(before.records)){
    const r=next.records[id];
    if(!r){next.records[id]=old;continue;}
    if(r.score<old.score||r.score===old.score&&!r.moves.length){
      r.score=old.score;r.moves=old.moves;
    }
    r.moons=Math.max(r.moons,old.moons);
    r.remaining=Math.max(r.remaining,old.remaining);
    if(old.time>0&&(!r.time||old.time<r.time))r.time=old.time;
  }
  for(const field of ['daily','challenges'])for(const [id,score] of Object.entries(before[field])){
    next[field][id]=Math.max(score,next[field][id]||0);
  }
  for(let i=0;i<13;i++)next.mastery[i]=Math.max(next.mastery[i],before.mastery[i]);
  for(const field of ['rewards','tutorials'])for(const item of before[field])if(!next[field].includes(item))next[field].push(item);
}
globalThis.Profile=class Profile{
  constructor(slot=1,storage){
    num(slot,1,99,'slot',true);
    this.slot=slot;this.key='smug-cats.profile.'+slot;this.backup=this.key+'.previous';
    this.data=defaults();this.warning='';this._seen=null;this._blocked=false;this._db=null;
    try{
      const db=storage===undefined?globalThis.localStorage:storage;
      const raw=db.getItem(this.key),previous=db.getItem(this.backup);
      this._db=db;this._seen=raw;
      const live=read(raw),prior=read(previous);
      if(live)this.data=live;
      else if(prior){
        this.data=prior;this.warning='Recovered the previous save. Export a copy to keep it safe.';
      }else if(raw!==null||previous!==null){
        this._blocked=true;this.warning='This profile is unreadable. Import a backup or reset to enable saving.';
      }
      if(!live&&raw!==null){
        try{if(JSON.parse(raw)?.version>2){this._blocked=true;this.warning='A newer build saved this profile. Automatic writes are paused.'}}catch{}
      }
    }catch{this.warning=denied}
  }
  _write(data,operation){
    if(!this._db){this.warning=denied;return false}
    if(this._blocked&&operation==='save')return false;
    const db=this._db;
    let raw;
    try{raw=encode(data)}catch(e){this.warning=e.message+' Export a valid backup before leaving.';return false}
    try{
      const current=db.getItem(this.key);
      if(current!==this._seen){this.warning=conflict;return false}
      if(operation==='save'&&current===raw){this.warning='';return true}
      // Stage only a known-good revision. A failed primary write leaves the
      // prior primary intact, and a recovered backup never rotates into garbage.
      const previous=read(current);
      const needMirror=!previous&&!read(db.getItem(this.backup));
      if(previous)db.setItem(this.backup,current);
      db.setItem(this.key,raw);
      if(db.getItem(this.key)!==raw){this.warning=conflict;return false}
      this._seen=raw;this._blocked=false;this.warning='';
      if(operation==='reset'||needMirror){
        try{db.setItem(this.backup,raw)}catch{this.warning='Save succeeded, but the recovery copy could not be updated. Export a backup.'}
      }
      return true;
    }catch{this.warning='The browser could not save your progress. Export a copy before leaving.';return false}
  }
  save(){
    try{
      validate(this.data);
      const old=read(this._seen)||(!this._blocked&&this._db?read(this._db.getItem(this.backup)):null);
      if(old)keepBests(this.data,old);
      return this._write(this.data,'save');
    }catch(e){this.warning=e.message;return false}
  }
  export(){return encode(this.data)}
  import(text){
    const next=parse(text);
    if(!this._write(next,'import'))throw Error(this.warning);
    this.data=next;return true;
  }
  reset(){
    const next=defaults();
    if(!this._write(next,'reset'))return false;
    this.data=next;return true;
  }
};
})();
