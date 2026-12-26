'use strict';
const {chromium}=require('playwright'),fs=require('node:fs'),path=require('node:path'),assert=require('node:assert/strict');
const {pathToFileURL}=require('node:url');
(async()=>{
 const b=await chromium.launch({executablePath:process.env.CHROMIUM_PATH||'/usr/bin/chromium',args:['--no-sandbox']});
 try{
  const p=await b.newPage({viewport:{width:1366,height:900}}),errors=[];
  p.setDefaultTimeout(3500);
  p.on('pageerror',e=>errors.push(String(e)));p.on('requestfailed',r=>errors.push(r.url()));
  await p.goto(pathToFileURL(path.resolve(__dirname,'../tools/editor.html')).href);
  assert(await p.locator('#stage option').count()>=208);
  await p.click('#add');await p.click('#dup');
  assert.equal(await p.evaluate(()=>draft.phases[0].objects.length),19);
  await p.click('#remove');await p.click('#undo');await p.click('#undo');await p.click('#undo');
  assert.equal(await p.evaluate(()=>draft.phases[0].objects.length),17);
  await p.click('#stability');assert.match(await p.textContent('#notice'),/0 broken/);
  await p.click('#test');await p.click('#pause');await p.click('#launch');
  for(let i=0;i<12;i++)await p.click('#step');
  await p.click('#ability');await p.click('#pause');
  await p.waitForFunction(()=>sim.status!=='flight');
  const [dl]=await Promise.all([p.waitForEvent('download'),p.click('#export')]);
  const record=JSON.parse(fs.readFileSync(await dl.path(),'utf8'));
  assert.equal(record.moves.length,1);assert.equal(record.moves[0].taps[0][0],12);
  await p.click('#reset');await p.click('#test');await p.selectOption('#stage','15');await p.click('#load');await p.selectOption('#phase','2');
  assert.equal(await p.evaluate(()=>phase),2);
  await p.setInputFiles('#file',await dl.path());await p.waitForFunction(()=>draft.id==='01-01');
  assert.deepEqual(errors,[]);
  console.log('Editor passed local open, edits, undo, drift, step, launch, ability, attempt export, reset, phase and import.');
 }finally{await b.close()}
})().catch(e=>{console.error(e);process.exitCode=1});
