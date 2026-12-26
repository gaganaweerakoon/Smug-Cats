const {chromium}=require('playwright'),fs=require('fs');
(async()=>{
const b=await chromium.launch({executablePath:process.env.CHROMIUM_PATH||'/tmp/chromium',args:['--no-sandbox']});
const p=await b.newPage({offline:true,reducedMotion:'reduce'});
await p.goto(require("node:url").pathToFileURL(path.resolve("dist/Smug-Cats-Portraits.html")).href);await p.waitForFunction('window.loaded');
const png=await p.evaluate(()=>{
let can=document.createElement('canvas');can.width=1800;can.height=2650;let c=can.getContext('2d');
function text(s,x,y,f,color='#ffefd4',align='left'){c.textAlign=align;c.font=f;c.fillStyle=color;c.fillText(s,x,y)}
for(let k of ['hero','boss']){
 const h=k==='hero',offset=h?0:1160;
 let prior=CanvasRenderingContext2D.prototype.fillText;CanvasRenderingContext2D.prototype.fillText=()=>{};sheet(k);CanvasRenderingContext2D.prototype.fillText=prior;
 c.drawImage(back,0,215,1800,h?1160:1490,0,offset,1800,h?1160:1490)
 c.fillStyle=h?'#0e1e2b':'#200f20';c.fillRect(0,offset,1800,130)
 text(h?'Smug Cats':'The Thirteen Moons',64,offset+88,'68px brush')
 text(h?'13 HEROES     /     THE LAUNCH CREW':'14 BOSS HEADS     /     2 CHALLENGERS',1735,offset+82,'31px sans','#efc485','right')
 for(let [n,item] of layout.entries()){
 let row=h?(n<5?0:n<9?1:2):Math.floor(n/4),cols=h&&!row?5:4;
 let col=h?(n<5?n:n<9?n-5:n-9):n%4;
 let x=900+(col-(cols-1)/2)*(cols===5?344:420),y=offset+283+row*332;
 drawHead(c,k,item.i,x,y,h&&item.i===3?84:101,.38);
 drawHead(c,k,item.i,x+(cols===5?133:154),y+78,h?22:32,.38)
 text(item.name,x,y+158,'43px serifA','#fff4dd','center')
 }
}
return can.toDataURL().split(',')[1]
});fs.writeFileSync('dist/Smug-Cats-Lineup.png',Buffer.from(png,'base64'));await b.close()
})()
