/* Offline solution search. Uses only ordinary launch/activate/step inputs, never edits the model. */
const fs=require('node:fs'), path=require('node:path');
globalThis.planck=require('planck');
require('../src/ratings.js');
require('../src/levels.js');
require('../src/sim.js');
const pool=[...levels,...trials,...extras], dir=path.join(__dirname,'../docs');
const byId=new Map(pool.map(l=>[l.id,l]));
const refs=path.join(dir,'solutions.json');
const current=()=>fs.existsSync(refs)?JSON.parse(fs.readFileSync(refs)): {};
function play(s,m,record=false){
 if(!s.launch(m.hero,m.angle,m.power)) throw Error('Invalid launch '+JSON.stringify(m));
 const used=[];
 while(s.status==='flight'){
  if(s.tick>=480)throw Error('Turn stall');
  for(const [at,x,y] of m.taps)if(s.tick===at){
    if(s.activate(x,y))used.push([at,x,y]);else if(!record)throw Error('Invalid tap');
  }
  s.step();
 }
 if(record)m.taps=used;
}
function replay(l,moves){
 const s=new Sim(l);
 for(const m of moves)play(s,m);
 return s;
}
const preferences=[1,6,2,3,5,12,10,0,11,7,9,8,4];
function shot(s,i,rng,trial){
 const choices=[...new Set(s.squad)];
 const viable=choices.slice().sort((a,b)=>preferences.indexOf(a)-preferences.indexOf(b));
 const hero=s.level.fixed?choices[0]:i%3===0?choices[0]:i<=3?viable[0]:choices[Math.floor(rng()*choices.length)];
 const marks=s.items.filter(o=>o.target).sort((a,b)=>a.x-b.x);
 const target=marks[i<2?0:Math.floor(rng()*marks.length)];
 const [sx,sy]=s.sling;
 let x=target.x,y=target.y;
 if(i>=3){x+=Math.round((rng()-.5)*45);y+=Math.round((rng()-.6)*68)}
 let power=i<2?1:Math.round(100*(.72+rng()*.28))/100;
 let a,t;
 for(let j=0;j<5;j++){
  const u=1000*power,g=680,X=Math.max(40,x-sx),Y=sy-y;
  const disc=u**4-g*(g*X*X+2*(Y+5)*u*u);
  if(disc<0&&power<1){power=1;continue}
  a=Math.atan((u*u+(i>=5&&i%4===1?1:-1)*Math.sqrt(Math.max(0,disc)))/(g*X));
  t=X/u/Math.cos(a);
  if(target.move&&i!==1){
    const [dx,dy,p]=target.move,f=Math.sin((s.clock/60+t-.04)/p*2*Math.PI);
    x=target.spawnX+dx*f;y=target.spawnY+dy*f;
  }
 }
 const taps=[];
 if(i!==0||trial){
 const lead=[13,8,18,13,20,24,18,16,13,21,1,10,13][hero];
 const at=Math.max(2,Math.round(t*60-lead+(i>=3?(rng()-.6)*18:0)));
 taps.push([at,Math.round(x),Math.round(y)]);
 }
 return {hero,angle:Math.round(a*1800/Math.PI)/10,power,taps};
}
function solve(l,max=8,run=0){
 let state=l.seed+run*13157;
 const rng=()=>((state=state*16807%2147483647)/2147483647);
 let s=new Sim(l),moves=[];
 while(s.status==='ready'){
  let top=-Infinity,bestMove,best;
  const n=s.items.filter(o=>o.target).length;
  for(let i=0;i<max;i++){
   const trial= l.id.startsWith('trial')||unlocks.includes(levels.indexOf(l))&&!moves.length;
   const m=shot(s,i,rng,trial);
   const a=replay(l,moves);play(a,m,true);
   const left=a.items.filter(o=>o.target);
   const progress=a.phase>s.phase||left.length<n;
   const rating=(a.status==='won'?1e6:a.status==='lost'?-1e6:0)+1e5*(a.phase-s.phase)-10000*left.length+a.score-left.reduce((q,o)=>q+o.hp*4,0)+(trial&&m.taps.length?400:0);
   if(rating>top){top=rating;best=a;bestMove=m}
   if(a.status==='won'||progress&&a.status!=='lost')break;
  }
  s=best;moves.push(bestMove);
 }
 if(s.status!=='won')return null;
 return {seed:l.seed,moves,remaining:s.squad.length,ticks:s.time,score:s.score};
}
function run(){
 const mode=process.argv[2]||'verify', list=current();
 if(mode==='verify'){
  let passed=0;
  for(const l of pool){
   const r=list[l.id];
   if(!r){console.error(l.id,'missing');continue}
   try{
    const s=replay(l,r.moves);
    if(s.status!=='won'||s.score!==r.score||s.squad.length!==r.remaining||s.time!==r.ticks||s.score<l.medals[2])throw Error([s.status,s.score,s.squad.length,s.time,l.medals[2]]);
    passed++;
   }catch(e){console.error(l.id,e.message)}
  }
  console.log('Won and matched records:',passed,'/',pool.length);
  if(passed!==pool.length)process.exitCode=1;
 }else if(mode==='search'){
  const indices=process.argv.slice(3);
  const selected=indices.length?indices.map(id=>byId.get(id)):pool;
  for(const l of selected){
   const r=solve(l,Number(process.env.TRY)||6,Number(process.env.RUN)||0);
   if(r){list[l.id]=r;console.log(l.id,r.score,r.moves.length);fs.writeFileSync(refs,JSON.stringify(list,null,1)+'\n')}
   else console.log(l.id,'FAILED');
  }
 }else if(mode==='rate'){
  const ratings={};
  for(const l of pool){
    if(!list[l.id])continue;
    const max=list[l.id].score, base=l.phases.length*1000+l.phases.flatMap(p=>p.objects.filter(o=>o.target)).reduce((acc,o)=>acc+(o.boss?1000:o.mat==="enemy"?600:100),0);
    const high=Math.max(base+200,Math.floor((max-.08*(max-base))/100)*100);
    ratings[l.id]=[l.phases.length*1000,Math.floor((base+high)/200)*100,high];
  }
  fs.writeFileSync(path.join(__dirname,'../src/ratings.js'),'globalThis.ratings='+JSON.stringify(ratings,null,1)+';\n');
 }
}
if(require.main===module)run();
module.exports={pool,play,replay,solve};
