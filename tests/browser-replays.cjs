// Verify the same input records in V8 inside actual offline Chromium.
// This is browser simulation coverage, not pointer-level interaction testing.
const {chromium}=require('playwright');
const fs=require('node:fs'),path=require('node:path');
(async()=>{
 const browser=await chromium.launch({executablePath:process.env.CHROMIUM_PATH||'/tmp/chromium',args:['--no-sandbox']});
 try{
  const p=await browser.newPage({offline:true});
  const faults=[];
  p.on('pageerror',e=>faults.push(e.message));
  p.on('request',r=>{if(r.url().startsWith('http'))faults.push(r.url())});
  for(const file of ['node_modules/planck/dist/planck.min.js','src/ratings.js','src/levels.js','src/sim.js'])await p.addScriptTag({path:path.join(__dirname,'..',file)});
  const result=await p.evaluate(records=>{
   const failure=[],replayed=[];
   for(const l of [...levels,...trials,...extras]){
    try{
     const solution=records[l.id],s=new Sim(l);
     for(const m of solution.moves){
      if(!s.launch(m.hero,m.angle,m.power))throw Error('launch');
      while(s.status==='flight'){
       for(const [at,x,y] of m.taps)if(at===s.tick&&!s.activate(x,y))throw Error('tap');
       s.step();if(s.tick>350)throw Error('stall');
      }
     }
     if(s.status!=='won'||s.time!==solution.ticks||s.score!==solution.score||s.squad.length!==solution.remaining||s.score<l.medals[2])throw Error([s.status,s.score,s.time]);
     replayed.push(l.id);
    }catch(e){failure.push([l.id,e.message])}
   }
   return {replayed,failure};
  },require('../docs/solutions.json'));
  const report={engine:browser.version(),...result,faults};
  console.log(report.engine,result.replayed.length,'reproduced. Failures',result.failure,faults);
  fs.writeFileSync(path.join(__dirname,'../docs/browser-replays.json'),JSON.stringify(report,null,2)+'\n');
  if(result.failure.length||faults.length)process.exitCode=1;
 }finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1});
