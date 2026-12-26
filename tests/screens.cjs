const {chromium}=require('playwright'),fs=require('fs'),path=require('path'),assert=require('node:assert/strict')
;(async()=>{
 const b=await chromium.launch({executablePath:process.env.CHROMIUM_PATH,args:['--no-sandbox']})
 try{
 const errors=[],out='docs/evidence/',p=await b.newPage({offline:true,viewport:{width:1280,height:720}})
 p.on('pageerror',e=>{errors.push(e.message);console.error(e)})
 const url=require('url').pathToFileURL(path.resolve('dist/Smug-Cats.html')).href
 const go=async key=>p.evaluate(key=>{const b=document.querySelector('[data-act="'+key+'"]');if(!b||b.disabled)throw Error('Unavailable '+key+' in '+G.scene);b.click()},key)
 const shot=async name=>{
  await p.evaluate(()=>new Promise(res=>requestAnimationFrame(()=>requestAnimationFrame(res))))
  let clipped=await p.evaluate(()=>[...document.querySelectorAll('#ui button,#ui input,#ui .panel')].filter(b=>!b.hidden&&!b.closest('.queue')&&((r)=>r.left<-1||r.right>innerWidth+1||r.top<-1||r.bottom>innerHeight+1)(b.getBoundingClientRect())).map(b=>b.dataset.act||b.className))
  if(clipped.length)errors.push([name,clipped])
  await p.screenshot({path:out+name+'.jpg',quality:89})
 }
 await p.goto(url);await p.waitForSelector('[data-act="map"]')
 await shot('title')
 for(const [key,name] of [['map','road'],['map:1','chapter'],['start:0','story'],['begin','bright'],['pause','pause'],['home'],['heroes','heroes'],['trials:0','trials'],['practice','practice'],['home'],['options','options'],['saves','saves'],['home'],['badges','honors'],['modes','challenges'],['duels','duels']]){
  await go(key);if(name)await shot(name)
 }
 await p.goto(url+'#authoring');await p.reload();await p.waitForSelector('.dev')
 for(let ch=1;ch<=13;ch++){
  await go('map');await go('map:'+ch);await go('start:'+(ch*6-1))
  await shot('boss-'+ch);await go('pause');await go('prepare');if(ch===13)await shot('squad')
  await go('home')
 }
 await go('heroes');await go('heroes:6');await shot('flame');await go('practice');await go('yard')
 await p.keyboard.press('ArrowUp');await shot('practice-aim')
 await go('pause');await go('home');await go('map');await go('map:12');await go('start:69');await shot('dark')
 for(const [width,height] of [[1366,768],[1536,864],[1920,1080],[2560,1440],[800,360],[844,390],[915,412],[1024,768],[390,844]]){
  await p.setViewportSize({width,height});await shot('view-'+width)
 }
 console.log(errors);assert.deepEqual(errors,[])
 }finally{await b.close()}
})()
