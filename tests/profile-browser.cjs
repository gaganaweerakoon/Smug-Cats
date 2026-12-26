// Uses a disposable Playwright context. No connection to a player's actual saves.
'use strict';
const path=require('node:path'),assert=require('node:assert/strict'),{pathToFileURL}=require('node:url');
const {chromium}=require('playwright');
(async()=>{
  const b=await chromium.launch({executablePath:process.env.CHROMIUM_PATH||'/usr/bin/chromium',args:['--no-sandbox']});
  try{
    const context=await b.newContext({offline:true});
    const p=await context.newPage();
    await p.addInitScript({path:path.resolve(__dirname,'../src/profile.js')});
    await p.goto(pathToFileURL(path.resolve(__dirname,'../tools/editor.html')).href);
    const first=await p.evaluate(()=>{
      const a=new Profile(1);a.data.records['01-01']={score:3500,remaining:2,time:1.25,moons:2,moves:[{i:0,a:18,p:.95,actions:[[12,null,null]]}]};
      if(!a.save())throw Error(a.warning);
      const first=a.export();a.data.settings.aim=2;if(!a.save())throw Error(a.warning);return first;
    });
    await p.reload();
    assert.equal(await p.evaluate(()=>new Profile(1).data.settings.aim),2);
    await p.evaluate(()=>{localStorage.setItem(new Profile(1).key,'truncated')});
    await p.reload();
    const backup=await p.evaluate(()=>{
      const a=new Profile(1),b=new Profile(2);b.import(a.export());
      return {warning:a.warning,backup:b.export()};
    });
    assert.match(backup.warning,/Recovered/);assert.equal(backup.backup,first);
    await p.reload();assert.equal(await p.evaluate(()=>new Profile(2).export()),first);
    console.log('PASS Chromium '+b.version()+' offline file origin, save, reload, corruption, recovery and cross-slot import.');
  }finally{await b.close()}
})().catch(e=>{console.error(e);process.exitCode=1});
