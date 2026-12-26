'use strict';
const {chromium}=require('playwright'),fs=require('node:fs'),path=require('node:path'),assert=require('node:assert/strict');
const {pathToFileURL}=require('node:url');
(async()=>{
  const b=await chromium.launch({executablePath:process.env.CHROMIUM_PATH||'/usr/bin/chromium',args:['--no-sandbox']});
  try{
    const p=await b.newPage({viewport:{width:1320,height:790},offline:true});
    p.setDefaultTimeout(4200);
    const errors=[];p.on('pageerror',e=>errors.push(String(e)));p.on('requestfailed',r=>errors.push(r.url()));
    await p.goto(pathToFileURL(path.resolve(__dirname,'../tools/editor.html')).href);
    const setup=async()=>{
      await p.evaluate(async images=>{
        for(const [k,src] of Object.entries(images)){const i=new Image();i.src=src;await i.decode();art[k]=i}
      },Object.fromEntries(['hero','demon'].map(k=>[k,'data:image/jpeg;base64,'+fs.readFileSync(path.join(__dirname,'../assets/'+k+'.jpg')).toString('base64')])));
      await p.addScriptTag({path:path.resolve(__dirname,'../src/heads.js')});
      await p.evaluate(async()=>{
        globalThis.replacements={hero0:portrait('hero',0),boss1:portrait('boss',1)};
        function portrait(kind,i){
          const c=document.createElement('canvas');c.width=c.height=768;drawHead(c.getContext('2d'),kind,i,384,384,768/3.08);
          return c.toDataURL()
        }
      });
      await p.addScriptTag({path:path.resolve(__dirname,'../src/studio.js')});
      await p.evaluate(async()=>{await portraitsReady;openStudio()});
    };
    await setup();
    const ui=id=>p.locator('#cat-studio #'+id);
    const gallery=p.locator('#cat-studio');
    assert.equal(await gallery.locator('input,#choose,#download,#apply,#adjust,#cancel').count(),0);
    assert.equal(await gallery.getByText(/Choose PNG|Save PNG/i).count(),0);
    assert.equal(await ui('state').textContent(),'Bundled portrait');
    assert(await ui('revert').isHidden());
    await ui('person').selectOption('2');assert.equal(await ui('state').textContent(),'Original');
    assert(await ui('revert').isHidden());
    const pic=async i=>p.evaluate(id=>{
      const a=document.createElement('canvas');a.width=a.height=768;
      drawHead(a.getContext('2d'),'hero',id,384,384,768/3.08);return a.toDataURL();
    },i);
    const first=await pic(0),second=await pic(2);assert(first!==second);
    // Seed a legacy override directly, as an earlier installation would have left it.
    await p.evaluate(async()=>{
      const db=await new Promise((resolve,reject)=>{
        const req=indexedDB.open('smug-cats.portraits',1);
        req.onsuccess=()=>resolve(req.result);req.onerror=()=>reject(req.error);
      });
      const canvas=document.getElementById('cat-studio').firstChild.shadowRoot.getElementById('preview');
      const blob=await new Promise(resolve=>canvas.toBlob(resolve));
      await new Promise((resolve,reject)=>{
        const tx=db.transaction('heads','readwrite');
        tx.objectStore('heads').put(blob,'hero0');
        tx.oncomplete=resolve;tx.onabort=()=>reject(tx.error);
      });
      db.close();
    });
    await p.reload();await setup();
    assert.equal(await ui('state').textContent(),'Local portrait');
    assert.notEqual(await pic(0),first);
    await ui('next').click();await ui('prev').click();
    assert.equal(await ui('revert').count(),0);
    assert.notEqual(await pic(0),first);
    await ui('boss').click();await ui('next').click();assert.equal(await ui('state').textContent(),'Bundled portrait');
    await ui('person').selectOption('15');assert.equal(await ui('position').textContent(),'16 / 16');
    for(const [role,count] of [['hero',13],['boss',16]]){
      await ui(role).click();
      assert.equal(await ui('person').locator('option').count(),count);
      for(let i=0;i<count;i++){
        await ui('person').selectOption(String(i));
        assert.equal(await ui('position').textContent(),(i+1)+' / '+count);
      }
    }
    await ui('hero').click();await ui('person').selectOption('3');
    for(const [w,h] of [[1320,790],[800,360],[390,844]]){
      await p.setViewportSize({width:w,height:h});
      await p.screenshot({path:process.env.STUDIO_EVIDENCE?path.resolve(process.env.STUDIO_EVIDENCE,'studio-'+w+'.png'):path.resolve('/tmp','studio-'+w+'.png')});
      const bounds=await ui('next').boundingBox();assert(bounds.x>=0&&bounds.y+bounds.height<=h);
    }
    await p.keyboard.press('Escape');assert(!await p.locator('#cat-studio').isVisible());
    assert.deepEqual(errors,[]);
    console.log('PASS Chromium '+b.version()+' read-only gallery, legacy override reload, 13 hero / 16 demon selections, responsive layouts and keyboard close.');
  }finally{await b.close()}
})().catch(e=>{console.error(e);process.exitCode=1});
