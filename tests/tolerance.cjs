// Systematic aiming offset, held across every launch. No re-aiming or adaptive retries.
const {pool,replay}=require('./solve.cjs');
const records=require('../docs/solutions.json'),fs=require('node:fs'),path=require('node:path');
const report=[];
for(const [name,offset,power,timing] of [['minus1',-1,0,0],['plus1',1,0,0],['power98',0,-.02,0],['early',0,0,-2],['late',0,0,2]]){
 const failed=[];let total=0;
 for(const l of levels){
  const r=records[l.id];
  if(timing&&!r.moves.some(m=>m.taps.length))continue;
  total++;
  try{
   const moves=r.moves.map(m=>({...m,angle:m.angle+offset,power:m.power+power,taps:m.taps.map(([t,x,y])=>[t+timing,x,y])}));
   const s=new Sim(l);
   for(const m of moves){
    if(s.status!=='ready')break;
    if(!s.launch(m.hero,m.angle,m.power))throw Error('rejected');
    while(s.status==='flight'){
     for(const [t,x,y] of m.taps)if(t===s.tick)s.activate(x,y);
     s.step();
    }
   }
   if(s.status!=='won')failed.push(l.id);
  }catch(e){failed.push(l.id)}
 }
 report.push({name,offset,power,timing,total,won:total-failed.length,failed});
 console.log(name,total-failed.length,total);
}
fs.writeFileSync(path.join(__dirname,'../docs/tolerance.json'),JSON.stringify(report,null,2)+'\n');
