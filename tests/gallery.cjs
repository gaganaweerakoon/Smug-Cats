const {chromium}=require('playwright'), assert=require('node:assert/strict')
const path=require('node:path')
;(async()=>{
const browser=await chromium.launch({executablePath:process.env.CHROMIUM_PATH||'/tmp/chromium',args:['--no-sandbox']})
try{
for(const [width,height] of [[1366,768],[844,390],[390,844]]){
const p=await browser.newPage({viewport:{width,height},hasTouch:width<1000,offline:true})
const errors=[]
p.on('pageerror',err=>errors.push(err.message))
p.on('request',r=>{if(r.url().startsWith('http'))errors.push('Network request '+r.url())})
await p.goto(require('node:url').pathToFileURL(path.resolve(process.argv[2]||'dist/Smug-Cats-Portraits.html')).href)
await p.waitForFunction('window.loaded',{},{timeout:5000})
await p.click('#motion')
for(const k of ['hero','boss']){
 await p.click('#'+k)
 const list=await p.evaluate('layout.map(e=>e.name)')
 assert.equal(list.length,k==='hero'?13:16)
 const b=await p.locator('#sheet').boundingBox()
 const action=width<1000?'tap':'click'
 await p.locator('#sheet')[action]({position:{x:b.width*.12,y:b.width*.2}})
 for(let i=0;i<list.length;i++){
  assert.equal(await p.locator('h1').innerText(),list[i])
  if(list[i]!=='Inosuke'&&i===0){
   await p.locator('#base')[action]()
   assert.equal(await p.locator('#base').innerText(),'See design')
   await p.locator('#base')[action]()
  }
  if(width>1000)await p.keyboard.press('ArrowRight')
  else await p.locator('#next')[action]()
 }
 await p.locator('#closeBtn')[action]()
}
assert.deepEqual(errors,[])
console.log(width+'x'+height+': offline, navigation, modal, comparison, all 29 names OK')
await p.close()
}
}finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1})
