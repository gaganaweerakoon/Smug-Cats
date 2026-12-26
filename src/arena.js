/* The bell road. Canvas art in simulation coordinates, no gameplay mutations. */
(() => {
'use strict'
const PI=Math.PI, TAU=2*PI, sin=Math.sin, cos=Math.cos, min=Math.min,max=Math.max
const ink='#241827',gold='#ffc653',ivory='#fff1c7',aqua='#52f7ee', ruby='#f24553'
const swatches={
 wood:['#f8c47c','#b36433','#613224'], reinforced:['#d9864c','#88442a','#562a2c'],
 bamboo:['#dcef8d','#86a744','#456033'],paper:['#ffffea','#eadab6','#9d6841'],
 clay:['#ffb187','#ca5f3e','#79372f'],stone:['#b7c3c3','#747f92','#464759'],
 granite:['#b2a7bb','#574f68','#2c243c'],steel:['#aef3ff','#285371','#0b243e'],
 glacier:['#aafaff','#2377d0','#183383'],
 iron:['#b2cbd7','#526177','#292a42'],ground:['#827385','#49445b','#302b40'],
 glass:['#dcffed','#65dac6ac','#35828f'],ice:['#f1ffff','#77c4ff','#4069b0'],
 mirror:['#fffdff','#beb7eb','#726ab5'], crystal:['#fbbeff','#be4bec','#67299d'],
 seal:['#ffefab','#e75532','#9d2832'],flesh:['#ff9eab','#b9315b','#651a3c'],
 barrel:['#ff9d50','#c63921','#701a2a'],enemy:['#fdc8f5','#a491b5','#67516a']
}
const colours=['#57d3fb','#ff67a5','#ffda42','#b3ddfe','#55acff','#d499ff','#ff6b29','#ffbdc7','#ff86c9','#8bffee','#ffc366','#abffbb','#ebe5ff']
const tone=i=>globalThis.heroes?.[i]?.[2]||colours[i]||gold
const tiles=new Map(), paths=new Map()
let c
function deco(x,y,a,f,z=1){c.save();c.translate(x,y);if(a)c.rotate(a);if(z!==1)c.scale(z,z);f();c.restore()}
function finish(fill,edge,l=1){if(fill){c.fillStyle=fill;c.fill()}if(edge){c.strokeStyle=edge;c.lineWidth=l;c.stroke()}}
function path(d,fill,edge,l=1){
  let p=paths.get(d)
  if(!p){p=new Path2D(d);paths.set(d,p)}
  if(fill){c.fillStyle=fill;c.fill(p)}if(edge){c.strokeStyle=edge;c.lineWidth=l;c.stroke(p)}
}
function poly(p,fill,edge,l=1){c.beginPath();c.moveTo(p[0],p[1]);for(let i=2;i<p.length;i+=2)c.lineTo(p[i],p[i+1]);if(fill)c.closePath();finish(fill,edge,l)}
function line(x,y,u,v,k,w=1){c.beginPath();c.moveTo(x,y);c.lineTo(u,v);finish(null,k,w)}
function box(x,y,w,h,k){c.fillStyle=k;c.fillRect(x,y,w,h)}
function dot(x,y,r,k,e,l=1){c.beginPath();c.arc(x,y,r,0,TAU);finish(k,e,l)}
function arc(x,y,r,a,b,k,w=1){c.beginPath();c.arc(x,y,r,a,b);finish(null,k,w)}
function halo(x,y,r,k){const g=c.createRadialGradient(x,y,0,x,y,r);g.addColorStop(0,k);g.addColorStop(1,k.slice(0,7)+'00');box(x-r,y-r,2*r,2*r,g)}
function grad(x,y,xx,yy,...stops){const g=c.createLinearGradient(x,y,xx,yy);stops.forEach((s,i)=>g.addColorStop(i/(stops.length-1),s));return g}
function star(x,y,r,k){poly([x,y-r,x+r*.23,y-r*.23,x+.73*r,y,x+.23*r,y+.22*r,x,y+r,x-.23*r,y+.22*r,x-.73*r,y,x-.23*r,y-r*.23],k)}
function rand(seed){return ()=>((seed=seed*16807%2147483647)/2147483647)}
function stamp(key,w,h,render,scale=1.5){
 let a=tiles.get(key)
 if(!a){
   if(tiles.size>=170)tiles.delete(tiles.keys().next().value)
   const old=c;a=document.createElement('canvas');a.width=Math.ceil(w*scale);a.height=Math.ceil(h*scale)
   c=a.getContext('2d');c.scale(a.width/w,a.height/h);c.translate(w/2,h/2);c.lineCap=c.lineJoin='round'
   render();tiles.set(key,a);c=old
 }
 c.drawImage(a,-w/2,-h/2,w,h)
}
function rivet(x,y,r=3,light=gold){dot(x,y,r,'#6c4935',ink,1.4);dot(x-.4,y-.7,r*.7,light);dot(x-1,y-1,.7,ivory)}
function sun(x,y,r,col=gold){
 deco(x,y,0,()=>{
   for(let i=0;i<8;i++){path('M -1.2 -6.4 L 0 -10 1.2 -6.4Z',col);c.rotate(PI/4)}
   dot(0,0,4.9,col);dot(0,0,3.2,'#97232e');dot(0,0,1.7,ivory)
 },r/10)
}
function shield(x,y,s,col=aqua){
 deco(x,y,0,()=>{
   path('M -10 -8 L 0 -12 10 -8 Q 11 6 0 12 Q -11 6 -10 -8Z',ink,col,2)
   path('M -5 -4 L 0 -6 5 -4 Q 5 3 0 6 Q -5 3 -5 -4Z',col)
 },s)
}
function material(o){
 const {w,h,r,mat:m}=o,[lit,mid,dark]=swatches[m]||swatches.stone
 stamp(m+':'+w+'x'+h+':'+r,w+12,h+12,()=>{
   const x=-w/2,y=-h/2,rx=-x,ry=-y
   c.save()
   c.beginPath()
   if(r)c.arc(0,0,r,0,TAU)
   else c.roundRect(x,y,w,h,m==='bamboo'?5:m==='barrel'?6:2)
   c.save();c.shadowColor='#1c071799';c.shadowOffsetY=5;c.shadowBlur=3;finish('#110d1fcf');c.restore()
   finish(null,'#ffebbf88',5.5)
   finish(grad(x,y,x+h*.08,ry,lit,mid,mid,dark),ink,4.3)
   c.clip()
   const acrylic=['glass','ice','glacier','crystal','mirror'].includes(m)
   if(acrylic) {
     const step=m==='crystal'?19:31
     for(let i=x-h;i<rx+step;i+=step){
       poly([i,y,i+step,y,i+h*.45,ry],lit+'4f')
       poly([i+step,y,i+step+h*.45,ry,i+h*.45,ry],dark+'52')
       line(i,y,i+h*.45,ry,lit,.8)
     }
     if(m==='mirror'){
       for(let i=x-h;i<rx+h;i+=24)line(i,ry,i+h,y,'#fff9ffbb',6)
       path('M -7 0 L 0 -6 7 0 0 6 Z',dark,ivory,1.4)
     }
     if(m==='ice'||m==='glacier'){
       if(m==='glacier'){
         // Packed blue ice has a white cap and nested diamond facets.
         deco(0,0,h>w?PI/2:0,()=>{
           const l=max(w,h)/2,d=min(w,h)/2
           for(let i=-l+11;i<l;i+=22)poly([i-10,0,i,-d,i+10,0,i,d],dark+'99',lit,1)
           line(-l,-d+1,l,-d+1,'#e3ffff',2.5)
         })
         dot(0,0,6,dark)
       }
       for(let a=0;a<6;a++){line(0,0,0,-6,'white',1.5);c.rotate(PI/3)}
     }
     if(m==='crystal'&&r){
       poly([0,-r*.87,r*.6,-r*.21,r*.43,r*.42,0,r*.84,-r*.53,r*.3,-r*.6,-r*.26],'#6a2187',lit,1.6)
       poly([0,-r*.84,r*.55,-r*.21,1,0,-r*.54,-r*.26],'#ed7afb')
       poly([1,0,r*.55,-r*.2,0,r*.78],lit)
       star(-6,-9,6,'#fff')
     }
     if(!r)line(x+3,y+2,rx-3,y+2,'#ffffffcf',2)
   } else if(m==='barrel'){
     for(let i=x+6;i<rx;i+=7)line(i,y,i,ry,dark,1.2)
     for(let i of [y+6,ry-6]){line(x,i,rx,i,ink,7);line(x,i-1.8,rx,i-1.8,'#fbb356',1.2);rivet(0,i,1.8)}
     dot(0,0,12,ink,gold,1.4)
     path('M 1 -10 Q 2 -4 6 -2 Q 11 7 1 9 Q -10 7 -6 -3 L -3 0 Q 0 -2 1 -10 Z',ruby)
     path('M 1 -2 Q 9 7 1 8 Q -4 6 1 -2Z',ivory)
   } else if(m==='seal'){
     if(r){
       dot(0,0,r-3,'#9b1f33',gold,2);dot(0,0,r-6,'#b52731',ivory,1)
       sun(0,0,r-6)
     }else{
       for(let i=x+13;i<rx;i+=24)sun(i,0,7)
     }
   } else if(m==='flesh'){
     for(let n=y;n<=ry+12;n+=13){
       c.beginPath();c.moveTo(x,n)
       for(let i=x;i<rx;i+=25)c.bezierCurveTo(i+6,n-12,i+18,n+9,i+25,n)
       finish(null,dark,5);finish(null,lit,1.2)
     }
     dot(0,0,6,dark,'#ffa8ba',1.5);star(0,0,5,'#ffe4b9')
   } else if(m==='granite'){
     // Unbroken slabs, pale mineral veins and chipped corners.
     const rng=rand(11*w+31*h)
     for(let n=0;n<w*h/45;n++){
       const u=x+rng()*w,v=y+rng()*h
       poly([u,v,u+2,v-1,u+4,v+1,u+1,v+2],n%3?dark+'88':lit+'ac')
     }
     deco(0,0,h>w?PI/2:0,()=>{
       const l=max(w,h)/2,d=min(w,h)/2
       poly([-l,-d,-l+6,1-d,-l+2,d-2,l,d,l-6,d-3,-l,d],dark)
       poly([-l+2,-d+2,l-5,-d+2,l-1,1],null,lit,1.8)
       for(let i=13-l;i<l;i+=34)
         poly([i-7,-d,i,-2,i-2,0,i+6,d],null,'#dad3e482',1.4)
     })
   } else if(m==='ground'||m==='stone'||m==='clay'){
     const step=m==='clay'?19:27
     for(let n=y,j=0;n<ry;n+=step,j++){
       line(x,n,rx,n,dark,3);line(x,n+2,rx,n+2,lit,1)
       for(let i=x-((j%2)*26);i<rx;i+=52){
         line(i,n,i,n+step,dark,2);line(i+2,n+2,i+2,n+step-2,lit,.8)
         poly([i+4,n+5,i+20,n+4,i+16,n+6,i+5,n+8],lit+'88')
         poly([i+52,n+step,i+35,n+step,i+50,n+step-6],dark+'8c')
       }
     }
     if(m==='ground'){box(x,y,w,6,'#201f32');box(x,y,w,2.5,'#a29ab2')}
     if(m==='clay') {line(x,0,rx,0,'#9e3629',6);line(x,0,rx,0,'#ffe4ba',1.4)}
   } else {
     const tall=h>w, L=max(w,h),d=min(w,h),a=-L/2,b=-d/2
     if(tall)c.rotate(PI/2)
     box(a,b,L,d,grad(0,b,0,-b,lit,mid,mid,dark))
     line(a,b+2,-a,b+2,lit,2)
     if(m==='paper') {
       for(let i=a;i<=-a;i+=15)line(i,b,i,-b,dark,1.8)
       for(let j=b+13;j<-b;j+=13)line(a,j,-a,j,dark,1.6)
       line(a,0,-a,0,'#de4b4d',2)
     }else if(m==='steel'){
       box(a,b+3,L,d-6,dark)
       for(let i=a+8;i<-a-4;i+=13)poly([i-3,b+4,i,0,i-3,-b-4],null,mid,3)
       for(const i of [a+7,-a-7]){
         box(i-5,b,10,d,ink);box(i-4,b+1,8,d-2,'#43758d')
         rivet(i,0,2.7,lit)
       }
       line(a,b+2,-a,b+2,lit,2)
       line(a,-b-2,-a,-b-2,'#7bafcf',1.8)
     }else if(m==='iron'){
       for(let i=a;i<=-a;i+=34){line(i,b,i,-b,dark,2);line(i+2,b,i+2,-b,lit,.8);rivet(i+7,0,2.6,'#ccdbed')}
       line(a,b+5,-a,b+5,'#e5f9ffbb',1.4)
       line(a,-b-3,-a,-b-3,dark,2.5)
     }else if(m==='bamboo'){
       for(let j=b;j<-b;j+=10)line(a,j,-a,j,'#3c532187',1.4)
       for(let i=a+8;i<-a;i+=31){line(i,b,i,-b,dark,5);line(i-1,b,i-1,-b,lit,2)}
     }else{
       for(let i=b+6;i<-b;i+=7){
         c.beginPath();c.moveTo(a,i);c.bezierCurveTo(a*.4,i-5,0,i+5,-a,i)
         finish(null,dark+'aa',1.3)
       }
       for(let i=a+20;i<-a-12;i+=51){c.beginPath();c.ellipse(i,0,7,2.1,0,0,TAU);finish(dark+'90',lit+'88',1)}
       for(let i of [a+7,-a-7]){
         if(m==='reinforced'){line(i,b,i,-b,ink,13);line(i,b,i,-b,'#475276',10);line(i-4,b,i-4,-b,'#bfa696',1.7)}
         rivet(i,0,min(3,d*.18))
       }
     }
   }
   c.restore()
   if(!r){c.beginPath();c.roundRect(x,y,w,h,m==='bamboo'?5:m==='barrel'?6:2);finish(null,ink,2.6)}
   else dot(0,0,r,null,ink,2.7)
 },2)
}
// Stored once per profile. Draw in the object's local frame, with a
// growing, forked fracture that stays in place as the piece rotates.
const cracks={
 wood:'M-12 -16 L-3 -5 -7 -1 10 3 5 6 13 16 M-7 -1 L-17 1 -25 -3',
 brittle:'M-4 -16 L3 -5 -1 1 5 4 2 16 M-1 1 L-10 5 -13 13 M3 -5 L11 -9 13 -16',
 metal:'M-6 -16 L-1 -10 -3 -6 5 -1 3 5 9 12',
 rock:'M-5 -16 L2 -7 -4 0 4 6 1 16 M-4 0 L-11 -1 -15 4'
}
const fracture={wood:'wood',bamboo:'wood',reinforced:'wood',glass:'brittle',glacier:'brittle',
 ice:'brittle',mirror:'brittle',crystal:'brittle',steel:'metal',iron:'metal'}
const crackOffsets=[.08,-.27,.35,-.09]
function frame(o,t,opt){
 const {w,h,r}=o
 if(o.mat==='portal'){
   halo(0,0,r*1.65,'#27f9f8bb');dot(0,0,r,'#152341d4',ink,6);dot(0,0,r,null,aqua,2)
   for(let i=0;i<3;i++){
     const a=t*3+i*TAU/3
     arc(0,0,r-5,a,a+PI*.5,ivory,2.5)
     arc(0,0,r-13,-a,.95-a,aqua,3);star(cos(a)*r,sin(a)*r,5,ivory)
   }
   return
 }
 material(o)
 if(o.hp<o.maxHp){
   const wear=1-o.hp/o.maxHp,count=min(4,Math.ceil(wear*4)),l=max(w,h),d=min(w,h)
   const style=fracture[o.mat]||'rock'
   const edge=style==='brittle'?'#f6fffa':'#fff0b7bc'
   deco(0,0,w<h?PI/2:0,()=>{
     c.beginPath()
     if(r)c.arc(0,0,r,0,TAU)
     else c.rect(-l/2,-d/2,l,d)
     c.clip()
     for(let i=0;i<count;i++){
       const x=l*crackOffsets[i]*(r?.63:1),depth=min(1,wear*2.4-i*.37)
       c.save()
       c.translate(x,i===1?-d*.18:i===2?d*.21:0)
       c.scale((i%2?-1:1)*(.55+.38*depth),min(1.45,d/30)*(.29+.71*depth)*(i===0?1:.82))
       path(cracks[style],null,edge,4.4+wear)
       path(cracks[style],null,ink,1.5+wear*1.8)
       c.restore()
     }
   })
 }
 if(o.pins?.length&&!r){
   if(w>h)for(const x of [-w/2+7,w/2-7])rivet(x,0,2.6,ivory)
   else rivet(0,h/2-5,2.6,ivory)
 }
 if(o.motor){dot(0,0,7,ink,gold,2);rivet(0,0,3.5);arc(0,0,12,.1,2.2,ivory,2)}
 if(o.shield){c.strokeStyle='#89baff';c.lineWidth=2;c.strokeRect(-w/2-4,-h/2-4,w+8,h+8)}
 if(opt.contrast&&!o.target){
   c.beginPath();if(r)c.arc(0,0,r+2,0,TAU);else c.roundRect(-w/2-2,-h/2-2,w+4,h+4,3)
   finish(null,'#fffceb',1.7)
 }
 if(o.target&&!r){
   c.beginPath();c.roundRect(-w/2-3,-h/2-3,w+6,h+6,4);finish(null,ink,5);finish(null,gold,opt.contrast?4:2.5)
   dot(0,0,10,ink,gold,1.7);sun(0,0,8)
 }
}
function landscape(ch){
 deco(640,660,0,()=>stamp('road'+ch,1280,120,()=>{
   const rng=rand(ch*829)
   const soil=['#9d6245','#35434b','#5c4255','#906b59','#6c4040','#473440','#90463f','#495362','#394052','#605765','#7da6c0','#602936','#92453a'][ch-1]||'#60463f'
   const cap=['#f4c96a','#88cabc','#e3ad85','#f0ce95','#fd9557','#ddb788','#ffc978','#abdadd','#95b8c9','#d1bd9e','#daffff','#df837e','#ffa866'][ch-1]||ivory
   box(-640,-60,1280,120,grad(0,-60,0,60,soil,'#211d31','#110f20'))
   for(let row=0;row<3;row++){
     let x=-674,y=-42+row*34
     while(x<640){
       const w=54+rng()*68
       const p=[x,y+3,x+w-5,y,x+w+2,y+27,x+w-8,y+32,x-3,y+31]
       poly(p,soil+'72','#130e20ad',3)
       line(x+4,y+5,x+w-8,y+2,'#ffdfb332',2)
       poly([x+8,y+5,x+20,y+5,x+10,y+14],cap+'22')
       x+=w
     }
   }
   if(ch===6){
     for(let x=-640;x<640;x+=40)box(x,-57,27,23,'#493131')
     line(-640,-50,640,-50,'#c2d2df',4)
   }else{
     for(let x=-640;x<640;x+=68){
       box(x,-60,68,16,grad(0,-60,0,-44,cap,soil,'#352436'))
       line(x,-60,x,-44,ink,2)
       line(x+4,-58,x+60,-58,ivory,1)
       rivet(x+34,-50,2.5,cap)
     }
   }
   for(let n=0;n<295;n++){
     const x=rng()*1280-640,y=-40+rng()*88
     line(x,y,x+rng()*13,y-1,rng()>.4?'#20152162':cap+'34',rng()*2.7)
   }
   for(let n=0;n<37;n++){
     const x=rng()*1280-640,y=-44
     for(let k=0;k<8;k++){
       const dx=rng()*22-11,dy=3+rng()*20
       poly([x+dx,y,x+dx*.7+6,y+dy*.7,x+dx*.35,y+dy+4,x+dx*.55,y+dy*.55],rng()>.48?'#2114279c':soil)
     }
   }
   box(-640,-60,1280,120,grad(0,-60,0,60,'#13112100','#13112180','#0b0d1efa'))
   line(-640,-59,640,-59,cap,2)
 },1))
}
function braid(x,y,u,v,w,k=gold){
 line(x,y,u,v,ink,w+3);line(x,y,u,v,'#95522a',w)
 c.setLineDash([w*.6,w*.95]);line(x,y,u,v,k,w*.79);c.setLineDash([])
}
function shrine(sim,opt,t,release){
 const [x,y]=sim.sling,loaded=sim.status==='ready',p=loaded?opt.pull||0:0
 const [ax,ay]=loaded&&opt.cradle?opt.cradle:sim.sling
 const i=opt.selected??sim.squad[0]??0,el=tone(i)
 if(loaded)halo(ax,ay,61+12*p,el+(p? 'aa':'66'))
 deco(x,y,0,()=>{
   const d=600-y
   stamp('shrine'+d,166,d*2+42,()=>{
     // Cedar pillars, gold ferrules and a stone lantern foot.
     box(-14,52,28,d-52,ink);box(-11,52,22,d-52,grad(-11,0,11,0,'#643231','#ac5230','#672c27'))
     for(let a of [-6,0,6])line(a,61,a,d-19,'#472028',1.6)
     for(let j=d-39;j>52;j-=52){
       box(-16,j,32,10,ink);box(-15,j+2,30,5,gold);rivet(0,j+5,3)
     }
     poly([-17,d-30,17,d-30,25,d-12,33,d-10,35,d,-35,d,-33,d-10,-25,d-12],'#695466',ink,4)
     line(-32,d-10,32,d-10,gold,2.5)
     for(let side of [-1,1]){
       c.save();c.scale(side,1)
       path('M -3 73 Q 13 50 31 35 Q 49 19 35 -6 L 29 -18 Q 57 -7 51 24 Q 51 35 31 51 L 13 74Z','#9d412c',ink,5)
       path('M 9 59 Q 52 24 43 1 M 46 32 L 15 65',null,'#f99e50',3)
       path('M 35 -2 Q 22 -17 38 -29 Q 48 -35 44 -44 Q 62 -28 55 -17 L 65 -22 Q 62 -9 50 -2Z',gold,ink,3)
       path('M 39 -4 Q 33 -14 42 -20 L 43 -15 49 -26 Q 53 -11 46 -5Z','#d34525')
       line(38,-26,43,-30,ivory,2)
       path('M 33 1 L 52 -3 54 12 36 15Z','#ffbf4f',ink,3)
       rivet(44,7,4,ivory)
       c.restore()
     }
     path('M -30 39 Q 0 51 30 39 L 19 54 0 63 -19 54 Z','#672539',gold,2.8)
     dot(0,57,15,ink,gold,2);sun(0,57,13)
   })
   for(const d of [-1,1])deco(d*35,25,opt.motion?.13*sin(t*3+d):0,()=>{
     line(0,0,0,12,gold,2)
     path('M -5 9 H 5 V 36 L 0 32 -5 36Z',ivory,ink,1.8)
     path('M -3 13 H 3 M 0 12 V 25 M -2 21 L 2 17',null,ruby,1.5)
   })
 })
 const tension=p>.96?ivory:p>.25?el:gold
 if(loaded){
   braid(x+43,y+6,ax+7,ay+11,6-p*2,tension)
   braid(x-43,y+6,ax-8,ay+11,6-p*2,tension)
   if(p>.08){
     // The meter closes at maximum pull, even with all animation disabled.
     const a=Math.atan2(ay-y,ax-x)
     arc(ax,ay,39,a-1.19,a+1.19,ink,6)
     arc(ax,ay,39,a-p*1.19,a+p*1.19,tension,3.5)
     if(p>.96)for(let side=-1;side<=1;side+=2){
       const q=a+side*1.19
       star(ax+39*cos(q),ay+39*sin(q),6,ivory)
     }
     if(opt.motion&&!opt.low)for(let side=-1;side<=1;side+=2){
       const u=(t*(.75+p)+.5*(1+side*.5))%1
       dot(ax+side*7+(x+side*43-ax-side*7)*u,ay+11+(y-ay-5)*u,2+p,ivory)
     }
   }
   if(opt.cosmetic)for(let n=0;n<5;n++){const a=t*1.2+n*TAU/5;star(ax+cos(a)*34,ay+sin(a)*34,5,gold)}
   if(typeof signature==='function')signature(c,i,ax,ay,22,t,opt)
   renderHead(opt,'hero',i,ax,ay,22,t,p*-.12)
   deco(ax,ay,0,()=>{path('M -23 8 Q -1 27 23 8 L 17 24 Q 0 34 -17 24 Z','#8a1d39',ink,2.5);path('M -20 13 Q 0 28 20 13',null,gold,2)})
 }else {
   const snap=opt.motion&&sim.status==='flight'&&sim.tick<16?24*sin(sim.tick*.76)*(1-sim.tick/16):0
   const sx=x+snap*cos(release),sy=y+7+snap*sin(release)
   braid(x-42,y+7,sx,sy,4)
   braid(sx,sy,x+42,y+7,4)
 }
}
function renderHead(opt,k,i,x,y,r,t,a){
 if(opt.head)opt.head(c,k,i,x,y,r,t,a)
 else dot(x,y,r,k==='hero'?'#cc7d39':'#737486',ivory,2)
}
function dangerField(f,t){
 const {type,x,y,w,h,warning,active}=f
 const k=({silk:'#eafffa',updraft:'#bafaff',downdraft:'#fff1a3',dream:'#cdb3ff',sash:'#ff72ab',venom:'#cbff88',frost:'#a8ecff',eclipse:'#ff737d'})[type]
 c.save();c.translate(x,y)
 c.globalAlpha=active?.92:warning?.67:.26
 c.strokeStyle=k;c.lineWidth=active?3:2
 if(!active)c.setLineDash([6,8])
 if(active)box(-w/2,-h/2,w,h,k+'24')
 c.strokeRect(-w/2,-h/2,w,h)
 c.setLineDash([])
 const flow=active?t*4:0
 if(type==='sash'||type==='silk'||type==='eclipse'){
  for(let d of [-1,1]){
   const p=[]
   for(let j=0;j<=18;j++)p.push(d*w*.37*sin(j*.6+flow),h*(j/18-.5))
   poly(p,null,k,type==='sash'?6:2)
  }
 }else if(type==='dream'||type==='frost'){
  for(let j=0;j<4;j++)for(let d of [-1,1])deco(d*w*.35,(j-1.5)*h*.22,flow*.37+j,()=>{
   if(type==='dream')path('M-7 -9 Q7 -12 8 1 Q7 11 -6 9 Q6 0 -7 -9',k)
   else path('M0 -10 V10 M-9 -5 L9 5 M9 -5 L-9 5',null,k,2)
  })
 }else if(type==='venom'){
  for(let j=0;j<4;j++)deco(0,0,flow+j*PI/2,()=>path('M2 -25 Q25 -24 27 2 Q20 -15 2 -25',k))
 }else{
  const d=type==='updraft'?-1:1
  for(let j=0;j<6;j++)deco(0,d*(j*h/6-h/2+15+flow*6%(h/6)),d<0?PI:0,()=>path('M-24 -9 L0 6 24 -9',null,k,4))
 }
 if(warning||active){
  dot(0,-h/2,12,ink,k,2)
  deco(0,-h/2,Math.atan2(f.dy,f.dx),()=>path('M-5 -5 L5 0 -5 5',null,k,2.6))
 }
 c.restore()
}
function target(o,t,opt){
 if(!o.r||!o.target&&!o.protect)return
 const {x,y,r}=o,s=r+(o.boss?8:6),k=o.protect?aqua:gold
 dot(x,y,s,null,ink,6);dot(x,y,s,null,k,opt.contrast?4.5:2.7)
 if(o.protect){shield(x,y-s-11,1.05);return}
 deco(x,y-s-8+2*sin(t*4),0,()=>{
   path('M -10 -6 L 0 -3 10 -6 0 6Z',k,ink,2)
 })
 if(o.boss){
   box(x-31,y+s+5,62,8,ink);box(x-29,y+s+7,58*max(0,min(1,o.hp/o.maxHp)),4,'#ffad69')
 }
 if(o.boss)for(let j=0;j<4;j++){const a=.7+j*PI*.5;star(x+s*cos(a),y+s*sin(a),7,ivory)}
}
// Eye locations in a 200-unit square, in the portrait archive's display order.
const eyes=[[45,106,98,110],[41,106,90,110],[34,106,84,110],[33,106,83,110],
 [45,106,99,110],[40,106,92,110],[36,107,88,111],[46,105,98,109],
 [39,103,92,109],[39,104,92,109],[34,103,87,108],[49,104,101,109],
 [41,105,95,109],[35,106,86,110],[37,105,89,108],[34,106,86,110]]
function armor(o,i,t){
 if(o.tier<2)return
 const {x,y,r}=o,elite=o.tier===4
 if(o.tier>=3||o.blueEye){
  const pts=eyes[i]
  for(const side of (o.tier===2?[2]:[0,2])){
   deco(x+(pts[side]-100)*r*.0113,y+(pts[side+1]-100)*r*.0113,side?-.30:.45,()=>{
    halo(0,0,(elite?14:10)+sin(t*4),'#007affe0')
    if(elite)path('M-4 1 Q0 -6 7 -4 L4 -2 10 -4 Q6 3 -4 1','#0077ff')
    path('M-5 0 Q-2 -4 6 -1 Q1 4 -5 0','#1eabff','#052451',1)
    line(-3,0,3,-.5,'#7bffff',1.7);dot(-1,0,1.2,'#ffffff')
   },r/22)
  }
 }
 if((elite||o.helmet)&&o.hp>50)deco(x,y,0,()=>{
  if(elite){
   // Two layers on elites: gilt side plates shear away before the visor.
   if(o.hp>75)for(const d of [-1,1]){
    c.save();c.scale(d,1)
    path('M16 -11 L22 -8 25 4 20 12 17 8 19 2Z','#27305b',gold,1.4)
    line(19,-4,23,-3,ivory,1.5);line(20,1,24,2,gold,1.4)
    c.restore()
   }
   path('M-19 -10 Q-25 -16 -24 -24 L-13 -16 2 -18 12 -27 Q13 -17 7 -11Z',gold,ink,1.5)
  }
  path('M-22 -6L-18 -13Q-5 -26 13 -17L21 -6 15 -8 21 1 12 -2 8 -9 -7 -11Z','#243656',ink,1.5)
  path('M-20 -8Q-10 -15 8 -11L20 -6 13 -12Q-7 -19 -20 -8',elite?'#c23839':'#7e9fc0',elite?gold:'#b2d4dd',.8)
  path('M-16 -21L-7 -16 1 -23 -5 -11 -9 -10Z','#f9cd72','#4e3022',1)
  dot(-7,-14,2.1,o.boss?ruby:'#67f5ff',ink,.8)
  if(o.hp<100){
   const crack=[7,-18,3,-14,8,-14,5,-10]
   poly(crack,null,ivory,2.6);poly(crack,null,ink,1.4)
  }
 },r/22)
 if(o.hp<100||o.boss){
  const top=y+r+2
  line(x-17,top,x+17,top,'#100e20',7)
  if(o.flash)line(x-16,top,x+16,top,'#a57960',4)
  line(x-16,top,x-16+32*o.hp/100,top,o.hp<=34?'#ff6557':'#66defe',4)
  for(let j=1;j<o.tier;j++){
   const u=x-16+32*j/o.tier
   line(u,top-2,u,top+2,ink,1.4)
  }
 }
}
// Pin to the screen on the first frame. Subsequent camera pans cannot
// bunch the labels together or move a defeat behind the HUD.
function drawScores(labels,dt,motion,view){
 if(!labels.length)return labels
 const cam=c.getTransform(),placed=[]
 const ox=view?.x||0,oy=view?.y||0
 c.save();c.setTransform(1,0,0,1,ox,oy)
 c.textAlign='center';c.textBaseline='middle';c.font='900 28px sans'
 for(const a of labels){
  if(a.left==null){
   const x=max(78,min(1202,cam.a*a.x+cam.e-ox)),y=max(183,min(565,cam.d*a.y+cam.f-oy-38))
   // Prefer the next free row above the hit, then below, then one column over.
   search:for(let col=0;col<8;col++)for(let row=0;row<20;row++){
    const u=x+(x>640?-1:1)*col*149,v=y+47*(row%2?(row+1)/-2:row/2)
    if(v<180||v>583||placed.some(q=>Math.abs(q.left-u)<147&&Math.abs(q.top-v)<41))continue
    a.left=u;a.top=v;break search
   }
  }
  a.age+=dt
  if(a.age>=1.1)continue
  if(motion)a.top-=dt*31
  placed.push(a)
  const pop=motion?1+.12*sin(PI*min(1,a.age/.24)):1
  c.globalAlpha=min(1,(1.1-a.age)*4)
  deco(a.left,a.top,0,()=>{
   c.strokeStyle='#291129';c.lineWidth=6;c.strokeText(a.text,0,1)
   c.fillStyle='#9a481c';c.fillText(a.text,0,2)
   c.fillStyle=grad(0,-10,0,11,'#fffee5','#ffeb8d','#ffb128')
   c.fillText(a.text,0,0)
   if(motion&&a.age<.6)star(53,-7,7*sin(PI*a.age/.6),ivory)
  },pop)
 }
 c.restore()
 return placed
}
function telegraph(o,sim,t){
 const {x,y,r,ai,state,timer}=o
 if(o.destination){
   const [u,v]=o.destination
   c.setLineDash([5,4]);dot(u,v,r,null,'#f7bcff',2.2);c.setLineDash([])
   star(u,v,9,'#ffbdea')
 }
 if(o.shield){
   dot(x,y,r+12,'#5cdeff20','#69ecff',2)
   for(let i=0;i<4;i++){const a=i*PI/2+t*2;arc(x,y,r+14,a,a+1,'#c3f6ff',3)}
   shield(x+r+6,y,1,'#85bfff')
 }
 if(state==='alert'){
   const s=r+13
   arc(x,y,s,PI*.5,2.5*PI,ink,5)
   arc(x,y,s,PI*.5,2.5*PI-timer/22*TAU,ruby,4)
   const u=x-r-8,v=y-r+2
   poly([u,v-12,u+12,v+10,u-12,v+10],ruby,ink,2)
   line(u,v-5,u,v+2,ivory,3);dot(u,v+6,1.5,ivory)
   if(ai==='frost'||ai==='summon'){
     if(!o.spawned&&!o.tier){
       c.save();c.strokeStyle=ai==='frost'?aqua:'#f09cff';c.lineWidth=2;c.setLineDash([6,4])
       c.strokeRect(x-91,y-65,18,86);c.restore()
     }
   }
   else if(ai==='magnet'){
     for(const q of sim.items)if(q.mat==='iron'&&Math.hypot(q.x-x,q.y-y)<310){
       c.setLineDash([6,6]);line(x,y,q.x,q.y,'#cbb6ff',2);c.setLineDash([])
     }
   }
   else if(ai==='shield'||ai==='mirror'||ai==='counter'){
     arc(x,y,r+20,PI*.63,PI*1.37,'#a9d8ff',2)
     arc(x,y,r+24,PI*.73,PI*1.27,'#e3f4ff',2)
   }
   if(['fear','wind','drum','regen'].includes(ai)){
     c.save();c.setLineDash([9,12]);c.globalAlpha=.72
     if(ai==='regen'){
       for(const source of sim.items)if(['crystal','flesh'].includes(source.mat))line(x,y,source.x,source.y,'#b4ff92',2)
     }else arc(x,y,ai==='fear'?360:ai==='wind'?410:220,0,TAU,'#ffb095',2)
     c.restore()
   }
   const chapter=sim.level.chapter
   if(sim.hero&&(o.tier||ai==='poison'||o.boss&&(chapter===7&&sim.phase>=2||chapter===12||chapter===13&&sim.phase===3))){
     const a=Math.atan2(sim.hero.y-y,sim.hero.x-x)
     const offsets=o.tier&&sim.volley?sim.volley(o):chapter===12||chapter===13&&sim.phase===3?[-.42,0,.42]:chapter===7&&sim.phase>=2?[0,.23]:[0]
     for(const offset of offsets){
       const u=cos(a+offset),v=sin(a+offset)
       c.setLineDash([6,7]);line(x+u*s,y+v*s,x+u*130,y+v*130,'#ff99a2',2);c.setLineDash([])
     }
   }
 }
 if(state==='active'){
   const hue=ai==='regen'?'#99ff96':ai==='frost'?aqua:'#ff93a0'
   for(let j=0;j<3;j++){
     const a=t*5+j*TAU/3
     arc(x,y,r+8,a,a+.71,hue,3)
   }
   if(ai==='wind'){
     for(let j=0;j<3;j++)deco(x-42-j*30,y+25-j*32,0,()=>path('M 0 0 Q -14 10 -33 -8 Q -58 -30 -75 -20 Q -85 -11 -68 -12',null,'#dcffce',3))
   }
   if(ai==='regen'){line(x+r-1,y+10,x+r+13,y+10,'#c4ff92',4);line(x+r+6,y+3,x+r+6,y+17,'#c4ff92',4)}
   if(ai==='magnet')for(const q of sim.items)if(q.mat==='iron'&&Math.hypot(q.x-x,q.y-y)<310){
     c.setLineDash([3,6]);line(x,y,q.x,q.y,'#a3cdff',2);c.setLineDash([])
   }
 }
 if(state==='stagger'||o.poison){
   for(let j=0;j<3;j++)star(x+18*sin(t*6+j*2.1),y-r-5+3*cos(t*6+j*2.1),6,o.poison?'#b3ff76':gold)
 }
 if(state==='recover'&&!o.poison){
   const a=-PI*.5
   arc(x,y,r+11,a,a+TAU*timer/90,'#cbffd2',2)
 }
 if(!o.tier&&o.hp<o.maxHp&&o.hp>0){
   const k=o.hp/o.maxHp
   line(x-r,y+r+9,x+r,y+r+9,ink,6)
   line(x-r,y+r+9,x-r+2*r*k,y+r+9,k>.4?gold:ruby,3.6)
 }
}
function trails(pts,o,t,low){
 const n=pts.length
 if(!n)return
 const i=pts[n-1].i,k=tone(i),active=o?.active
 c.save()
 const w=i===5?2:i===2?4:active?15:7
 for(let j=1;j<n;j++){
   const a=pts[j-1],b=pts[j],u=j/n,f=u*(1-min(1,b.life/.37))
   const dx=b.x-a.x,dy=b.y-a.y,r=Math.hypot(dx,dy)
   if(r>85||r<.7)continue
   c.globalAlpha=f*.86
   line(a.x,a.y,b.x,b.y,k,w*(.3+u))
   line(a.x,a.y,b.x,b.y,ivory,w*u*.34)
   if(low&&j%3!==1)continue
   const x=-dy/r,y=dx/r
   const q=j%2?-1:1,m=(active?31:17)*u*q
   if(i===3){
     if(j%3===1)deco(b.x,b.y,Math.atan2(dy,dx),()=>{
       path('M-9 -18 Q16 -4 -7 16 Q4 0 -9 -18',ivory,k,1.4)
     },u)
   }else if(i===8||i===12){
     const h=sin(j*.72+t*4)*m*q
     line(a.x+x*h,a.y+y*h,b.x+x*sin((j+1)*.72+t*4)*m*q,b.y+y*sin((j+1)*.72+t*4)*m*q,i===8?'#d5ff7c':ivory,(i===8?3:5)*u)
   }else if(i===4){
     if(j%4===1||low){
       c.beginPath();c.ellipse(b.x,b.y,14*u,4*u,0,0,TAU);finish(null,ivory,1.6)
     }
   }else if(i===0){
     const h=sin(j*.45+t*2)*w*.65
     line(a.x+x*h,a.y+y*h,b.x+x*h,b.y+y*h,'#236cce',u*w*.5)
     if(j%3===1){dot(b.x+x*m,b.y+y*m,3*u,ivory);dot(b.x+x*m*1.2,b.y+y*m*1.2,2*u,k)}
   }else if(i===1){
     if(j%3===1)deco(b.x+x*m,b.y+y*m,Math.atan2(dy,dx),()=>{
       path('M-9 -6 Q7 -6 5 1 Q1 10 -9 4 L-4 1Z','#ff78ab',ivory,1.5)
     },u)
   }else if(i===6){
     poly([a.x+x*m*.33,a.y+y*m*.33,a.x+x*m-1.3*dx,a.y+y*m-1.3*dy,b.x,b.y],gold)
   }else if(i===2){
     poly([a.x+x*m,a.y+y*m,b.x-x*m,b.y-y*m],null,'#fff4a1',2.5)
   }else if(i===11){
     const a1=sin(j*.8)*w,a2=sin((j+1)*.8)*w
     line(a.x+x*a1,a.y+y*a1,b.x+x*a2,b.y+y*a2,k,w*.45*u)
   }else if(j%3===1){
     const tx=b.x+x*m,ty=b.y+y*m
     if(i===5)deco(tx,ty,j+t,()=>path('M-5 -6 Q3 -6 5 6 Q-4 6 -5 -6',k,'#f9e2ff',1.3),u)
     if(i===7)star(tx,ty,4+4*u,j%2?gold:ivory)
     if(i===9)line(tx-17,ty,tx+8,ty,'#ddfff6b0',6*u)
     if(i===10)deco(tx,ty,j-t,()=>path('M-7 -3 L2 -6 6 -1 3 6 -4 4Z','#7e5d54',k,2),u)
   }
 }
 c.restore()
}
function aura(h,t,low){
 const {x,y,index:i,radiusFX}=h
 if(!h.active)return
 const k=tone(i),a=Math.atan2(h.vy,h.vx)
 const r=radiusFX||48
 if(!low)halo(x,y,r,k+'5e')
 if(i===4){
   dot(x,y,r,'#3276d01c',k,1.8)
   const extent=48+104*h.active/36
   c.save();c.translate(x,y)
   for(let j=0;j<3;j++){
    c.beginPath();c.ellipse(0,12+7*j,extent*(1-j*.16),5+j*3,0,0,TAU)
    finish(null,j===0?'#a5f8ff':'#5eb3faac',j===0?3:1.5)
   }
   c.restore()
 }else if(i===0){
   deco(x,y,a,()=>{
     path('M-123 -15 Q-61 4 -14 24 L0 38 Q-56 30 -123 -15','#1986d6','#94efff',2)
     for(let j=0;j<6;j++)dot(17+6*j,19+16*sin(.59*j+t*3),4-j*.4,ivory)
     path('M -80 0 Q -52 11 -29 24 Q -3 44 26 22 Q 50 6 26 -6 Q 41 -20 53 0 Q 68 27 29 39 Q -1 53 -30 39Z','#2c88bf',ivory,2.5)
     path('M -53 16 Q 1 55 40 20 Q 54 7 40 4 Q 37 16 45 15',null,'#84e4ff',5)
   })
 }else if(i===1){
   for(let n=0;n<8;n++)deco(x,y,t*2+n*PI/4,()=>{
     path('M 14 0 Q 60 -45 71 -31 Q 89 -14 122 -18 C 84 4 98 25 70 23 Q 46 21 14 0Z','#fe3488a8','#ff9acf',1.7)
     path('M 34 0 Q 67 -15 71 -8 Q 79 -2 89 -7 Q 71 20 34 0Z','#ffd1e0')
     star(104,13,8,ivory)
   },.95+.1*sin(t*9+n))
 }else if(i===6){
   deco(x,y,a,()=>{
     for(let d of [-1,1]){
       if(d===1)c.scale(1,-1)
       path('M 22 0 Q 0 -58 -65 -43 L -46 -35 Q -76 -41 -119 -32 L -77 -16 -158 -10 -113 5 -18 4Z','#eb2f17ee','#883128',2)
       path('M 31 1 Q -24 -51 -76 -36 L -48 -24 -99 -29 -53 -13 -133 -7 -56 5Z','#ff9c22')
       path('M -81 0 L -28 -10 -40 -23 Q 16 -19 35 0Z','#fff4aa')
       for(let n=0;n<4;n++)star(-28-29*n,-43-13*sin(n+t*10),5,ivory)
     }
   })
 }else if(i===2){
   deco(x,y,a,()=>{for(let d of [-1,1])poly([-113,d*35,-50,d*18,-59,d*39,39,d*8,-36,d*18,-31,d*8],gold,ivory,1.7)})
 }else if(i===10){
   deco(x,y,0,()=>{
     path('M -35 -82 L -32 4 0 47 32 4 35 -82 15 -15 -12 -15Z','#a25b395c',gold,2)
     path('M -24 18 L 0 46 24 18 M -18 42 L 0 61 18 42',null,ivory,4)
     for(let j=0;j<4;j++)for(let d of [-1,1]){
       const u=d*(36+8*cos(j+t*9)),v=-17*j
       poly([u-5,v,u,v-11,u+6,v-7,u+2,v+4],'#877283',gold,1.5)
     }
   })
 }else if(i===11){
   for(let j=0;j<(low?4:7);j++){
    let u=(j/(low?4:7)+t*1.28)%1
    const width=45+u*124,cy=y+98-u*218
    c.save();c.translate(x+13*sin(6*u+t*4),cy);c.scale(width/120,.86)
    c.globalAlpha=.26+.58*sin(u*PI)
    path('M-117 -7 Q-78 34 119 -14 Q91 13 4 16 Q-104 25 -117 -7','#b3ffe2b8','#e4ffea',1.5)
    const a=t*12+j*2.1;star(114*cos(a),17*sin(a),4,ivory)
    c.restore()
   }
 }else if(i===3){
   for(let n=0;n<4;n++){
     const b=t*10+n*PI/2
     arc(x,y,r,b,b+1.02,k,3);arc(x,y,r*.74,b+.45,b+1.6,ivory,1.5)
     deco(x+cos(b)*r*.83,y+sin(b)*r*.83,b,()=>path('M -4 -32 L 4 -30 3 -20 8 -16 4 -12 6 3 1 21 -8 33 -2 11Z','#f1feff',ink,1.5))
   }
 }else if(i===8&&h.link){
   c.beginPath();c.moveTo(x,y);c.quadraticCurveTo((h.link.x+x)/2,(h.link.y+y)/2+sin(t*10)*26,h.link.x,h.link.y)
   finish(null,'#d2ff85',11);finish(null,'#ed438b',7);finish(null,'#ffc4da',3);star(h.link.x,h.link.y,12,k)
   deco(h.link.x,h.link.y,.15*sin(t*7),()=>path('M 0 11 C -26 -5 -7 -18 0 -7 C 9 -19 24 -7 0 11Z','#fc6eac',ivory,1.5))
 }else if(i===9){
   for(let n=0;n<5;n++){
     const j=n*12-24
     line(x-64+sin(n+t*6)*15,y+j,x+30+cos(n+t*6)*12,y+j,'#c6fff887',7)
   }
 }else if(i===5){
   for(let n=0;n<6;n++)deco(x,y,n*PI/3+t*4,()=>{
     path('M 20 0 Q 33 -19 50 -7 L 44 0 50 7 Q 37 16 20 0Z','#ce7cf1cc','#f8dafa',1.4)
     dot(52,10,3,'#a9fc94')
   })
 }else if(i===12){
   deco(x,y,a,()=>{
     path('M -113 6 C -95 -45 -79 30 -55 1 Q -24 -42 20 -22',null,'#453265',10)
     path('M -113 6 C -95 -45 -79 30 -55 1 Q -24 -42 20 -22',null,ivory,7)
     path('M 27 -8 L 41 0 27 8',null,ivory,3)
   })
 }else if(i===7){
   for(let j=-1;j<=1;j++)deco(x,y,a+j*.32,()=>{
     path('M29 -4 L36 0 29 4 32 0Z',gold,ivory,1)
     arc(0,0,42+4*sin(8*t+j),-.086,.086,k,2.5)
   })
 }
}
function introduction(sim,opt,t,age){
 const boss=sim.items.find(o=>o.boss&&o.tier)
 if(!boss)return
 const i=boss.index,name=globalThis.foes?.[i]
 if(!name)return
 // A brief in-world challenge in the gap before the fort. A pull cancels it.
 const fade=min(1,age*6,(1.9-age)*3),slide=(1-fade)**2
 deco(493+110*slide,315,-.037,()=>{
  c.globalAlpha=fade
  path('M-218 -43 L216 -55 185 -36 223 -36 194 -16 211 17 182 17 193 31 -202 46 -177 28 -228 19 -193 -1Z','#230e23ea')
  path('M-176 -39 L215 -55 172 -42 -137 -31 M-212 45 L182 24 151 34Z',gold)
  dot(-112,0,68,'#6c2239',gold,3)
  for(let j=0;j<3;j++){
   const a=j*TAU/3+.45*age
   arc(-112,0,74,a,a+1.8,ivory,2)
  }
  renderHead(opt,'boss',i,-112,0,59,t,0)
  c.textAlign='center';c.font='900 17px sans';c.fillStyle=gold;c.fillText('MOON  '+String(sim.level.chapter).padStart(2,'0'),60,-17)
  c.font='38px brush';c.fillStyle=ivory;c.fillText(name,60,17,220)
 })
}
function flare(f,opt,t){
 const {x,y,k,type,radius}=f,u=f.age/f.end
 c.save();c.globalAlpha=min(1,1.4*(1-u))
 if(type==='launch'){
   deco(x,y,f.angle,()=>{
     const d=u*98,w=10+u*21
     for(let j=-1;j<=1;j++){
       line(d-44,w*j,d+12,w*j*.8,k,5-3*u)
       line(d-30,w*j,d+12,w*j*.8,ivory,2)
     }
     arc(d,0,16+13*u,-1.22,1.22,k,3)
   })
 }else if(type==='wound'){
   if(!f.armorBreak){
     const r=(f.r||22)+4+u*15
     arc(x,y,r,-2.96,-.18,ink,5)
     arc(x,y,r,-2.96,-.18,f.hp<=34?ruby:aqua,3)
   }
   if(f.armorBreak||f.tier===4&&f.hp===75)for(const d of [-1,1])deco(x+d*(9+46*u),y-15-85*u+90*u*u,d*u*4,()=>{
    c.scale(d,1)
    if(f.armorBreak){
     path('M-8 -6 Q2 -10 12 -1 L16 10 4 5 2 0 -6 1Z','#354670',ink,1.5)
     line(-4,-3,9,-2,gold,2)
    }else{
     path('M-4 -10 L3 -7 6 5 1 12 -3 8 -1 1Z','#27305b',gold,1.4)
     line(-1,-3,4,-2,ivory,1.5)
    }
   })
 }else if(type==='break'&&f.mat==='enemy'){
   if(f.tier&&f.index!=null){
    c.globalAlpha=(1-u)**2
    renderHead(opt,f.boss?'boss':'enemy',f.index,x+20*u,y-48*u,f.r||22,t,.34*u)
   }
   c.globalAlpha=1-u
   if(f.boss){
     const reach=(f.r||32)+u*66
     for(let j=0;j<4;j++){
       const a=PI*.5*j-u
       arc(x,y,reach,a,a+1.16,ivory,3)
     }
   }
   for(let j=0;j<5;j++){
    const a=TAU*j/5+u,d=(f.r||22)+u*38
    arc(x,y,d,a,a+.72,gold,3)
    star(x+d*cos(a),y+d*sin(a),8*(1-u),ivory)
   }
 }else if(type==='chain'){
   const {tx,ty}=f,p=[x,y]
   for(let j=1;j<6;j++)p.push(x+(tx-x)*j/6+8*sin(j*47),y+(ty-y)*j/6+9*cos(j*21))
   p.push(tx,ty);poly(p,null,k,7);poly(p,null,ivory,2.4)
 }else if(type==='pulse'&&f.index===10){
   for(let d of [-1,1]){
     const px=x+d*radius*u
     poly([x,y+4,px-21*d,y-3,px,y-37*(1-u),px+10*d,y+6],k,ivory,2)
   }
 }else if(type==='blast'||type==='impact'||type==='break'){
   const r=radius*(.24+.76*Math.sqrt(u)),p=[]
   for(let j=0;j<24;j++){
     const a=PI*j/12,s=(j%2?.46:1)*r*(.85+.15*cos(j*32))
     p.push(x+cos(a)*s,y+sin(a)*s)
   }
   poly(p,k+'66',k,1.7)
   if(type==='blast')dot(x,y,r*.85,null,ivory,3)
 }else{
   const r=radius*(.08+.92*(2*u-u*u))
   for(let j=0;j<5;j++)arc(x,y,r,j*TAU/5+u,j*TAU/5+u+.91,k,4*(1-u)+1)
 }
 c.restore()
}
function burn(o,t){
 for(let j=-1;j<=1;j++)deco(o.x+j*9,o.y-o.h*.33+4*sin(t*8+2*j),.18*sin(t*7+j),()=>{
   path('M 0 8 Q -10 6 -5 -8 L -2 -5 Q 3 -11 0 -19 C 14 -5 7 6 0 8Z','#ff5b38')
   path('M 0 -6 Q -7 5 0 6 Q 6 4 0 -6Z',gold)
 })
}
// Chip, secondary fragment, speed, size and gravity. Ground impacts
// throw dust while cut bindings fray independently of the suspended load.
const fragments={
 wood:['splinter','dust',1,1,780],reinforced:['splinter','pin',.85,1.12,880],
 bamboo:['reed','reed',1.12,.86,575],barrel:['splinter','ember',1.25,1,810],
 glass:['shard','glint',1.13,.85,700],ice:['flake','dust',.95,.98,640],
 glacier:['flake','stone',.79,1.28,910],crystal:['gem','glint',.95,1,490],
 mirror:['shard','gem',1,1,610],paper:['paper','paper',.58,1.1,270],
 flesh:['wisp','dust',.7,1,350],seal:['paper','glint',.87,1.1,330],
 stone:['stone','dust',.83,1,860],clay:['tile','dust',.97,1,790],
 ground:['dust','stone',.74,.82,610],granite:['stone','dust',.72,1.35,1030],
 iron:['spark','pin',1,1,710],steel:['spark','spark',1.3,1,600],
 enemy:['star','glint',1.15,.95,590],rope:['fiber','fiber',.78,.9,410]
}
function fragment(b){
 const {x,y,k,s,kind}=b
 c.globalAlpha=min(1,2*(1-b.age/b.end))
 if(kind==='star'||kind==='glint')star(x,y,s*(kind==='star'?1.7:1.12),k)
 else if(kind==='ember'||kind==='wisp'){
   dot(x,y,s,k);dot(x,y,s*.46,ivory)
 }
 else if(kind==='spark'){
   line(x,y,x-b.vx*.045,y-b.vy*.045,k,2)
   dot(x,y,1.4,ivory)
 }else if(kind==='dust'){
   c.globalAlpha*=.26
   dot(x,y,s*(1.6+5*b.age),k)
 }else{
   c.save();c.translate(x,y);c.rotate(b.a);c.scale(s,s)
   if(kind==='reed')path('M-4 -.4 L4 -.3 2 .2 4 .5 -4 .3Z',k,'#3b4027',.29)
   else if(kind==='paper')path('M-1.8 -1 Q0 -.2 2 -1 L1 1 -1 1.3Z',k,ivory,.28)
   else if(kind==='tile')path('M-1.6 -.9 Q0 0 1.6 -.9 L1 1 -1 .7Z',k,ink,.36)
   else if(kind==='fiber')path('M-2 0 Q-1 -1 0 0 T2 0',null,gold,.48)
   else if(kind==='pin')path('M-1 -.5 L1 -.4 1 .6 -1 .5Z','#778daa',ivory,.34)
   else if(kind==='gem')path('M0 -1.8 L1 0 0 1.7 -1 0Z',k,ivory,.32)
   else if(kind==='flake')path('M-1 -1 L.3 -1.5 1 0 .3 1.8 -1 .6Z',k,'#c5ffff',.33)
   else if(kind==='shard')path('M-1 -2 L.7 -1 1 2.8 -1 .8Z',k,'#e8ffff',.27)
   else if(kind==='splinter')path('M-4 -.7 L1 -.4 4 0 1 .8 -1 0 -2 .4Z',k,ink,.28)
   else if(kind==='stone')path('M-1 -.3 L-.5 -1.3 1 -.7 1.1 .4 .3 1 -1 .4Z',k,ink,.33)
   else box(-1,-1,2,2,k)
   c.restore()
 }
}
globalThis.Arena=class Arena{
 // Paint the opening fortress from its real layout, without a physics world.
 static preview(ctx,level,atlas){
  const saved=c
  c=ctx
  const objects=level.phases[0].objects.filter(o=>o.mat!=='ground'&&o.x>600)
   .map(o=>o.mat==='portal'?{...o,w:o.r*2,h:o.r*2}:o)
  const left=min(...objects.map(o=>o.x-o.w/2)),right=max(...objects.map(o=>o.x+o.w/2))
  const top=min(...objects.map(o=>o.y-o.h/2)),bottom=max(...objects.map(o=>o.y+o.h/2))
  const scale=min(1,ctx.canvas.width/(right-left+18),ctx.canvas.height/(bottom-top+10))
  c.save()
  c.translate(ctx.canvas.width/2,ctx.canvas.height-4);c.scale(scale,scale);c.translate(-(left+right)/2,-bottom)
  for(const o of objects){
   if(o.mat==='enemy'){
    const i=o.index,r=o.r*1.16
    c.drawImage(atlas,i%8*72,288+Math.floor(i/8)*72,72,72,o.x-r,o.y-r,r*2,r*2)
   }else deco(o.x,o.y,o.angle||0,()=>o.mat==='portal'?frame(o,0,{}):material(o))
  }
  c.restore();c=saved
 }
 constructor(){
   this.intro=0;this.labels=[];this.bursts=[];this.fx=[];this.bits=[];this.pool=[];this.trail=[];this.rand=rand(2123);this.opts={}
 }
 event(e){
   const {type,x,y,mat,index}=e
   if(type==='points'){
     if(mat==='enemy'&&e.points>0)this.labels.push({x,y,age:0,text:'+'+e.points.toLocaleString('en-US')})
     return
   }
   if(type==='wound'&&!e.hp&&!e.armorBreak)return
   if(type==='phase'||type==='launch'){this.trail.length=0;this.bends=[]}
   if(type==='phase'){this.bits.length=this.bursts.length=0;this.fx=this.fx.filter(f=>f.type==='break'&&f.mat==='enemy')}
   if(type==='ability'&&index===12&&this.bends?.length<3)this.bends.push([x,y])
   const pal=swatches[mat]||[ivory,gold,ruby],rng=this.rand
   if(type==='launch'||type==='ability')this.index=index
   const k=index!=null?tone(index):type==='chain'?tone(this.index):type==='blast'?'#ff912e':type==='pulse'?ruby:pal[0]
   const opt=this.opts
   if(type==='launch'){this.bursts.length=0;this.direction=null;this.release=null;this.recoil=0}
   if(type==='impact'&&index!=null&&opt.motion!==false&&e.power>.32){
     this.recoil=.21;this.force=e.power
   }
   if(opt.motion!==false&&this.bursts.length<3&&(
     type==='impact'&&index!=null&&e.power>.32&&!this.bursts.some(b=>b.age<.2)||
     type==='blast'&&(this.index===7&&mat==='charge'||index===9||index===6)||type==='ability'&&index===1||
     type==='pulse'&&[4,9].includes(index))){
    this.bursts.push({x,y:index===10?Math.min(596,y+16):y,index:index??this.index,age:0,flight:this.direction&&{...this.direction}})
   }
   const defeated=type==='break'&&mat==='enemy'
   if(opt.motion!==false&&(type==='break'||type==='cut'||type==='blast'||type==='impact'||type==='wound')){
     const n=type==='break'?11:type==='blast'?14:type==='impact'?Math.floor((e.power||0)*7):6
     const [primary,secondary,speed,size,gravity]=type==='wound'?fragments.iron:type==='blast'?fragments.enemy:
       type==='cut'?fragments.rope:fragments[mat]||fragments.ground
     const strength=type==='impact'?.35+.65*e.power:1
     const limit=opt.low?42:128
     for(let j=0;j<(opt.low?n*.5:n)&&this.bits.length<limit;j++){
       const kind=j%3===1?secondary:primary
       const a=rng()*TAU,v=(kind==='dust'?45:50+rng()*220)*speed*strength
       const color=kind==='spark'?j%2?gold:'#fff2c1':kind==='star'?j%2?ivory:gold:
         kind==='glint'?ivory:kind==='dust'?pal[0]:pal[(j+Math.floor(j/3))%3]
       const chip=this.pool.pop()||{}
       chip.x=x;chip.y=y;chip.vx=v*sin(a);chip.vy=v*cos(a)-100*strength
       chip.a=a;chip.spin=rng()*17-8;chip.age=0;chip.end=.29+rng()*.42
       chip.s=(rng()*2.8+1.3)*size*strength;chip.k=color;chip.kind=kind
       chip.gravity=kind==='dust'?140:gravity
       this.bits.push(chip)
     }
   }
   if(defeated||type==='wound'){
     if(opt.motion!==false){
       const limit=opt.low?12:28
       if(this.fx.length>=limit){
         const j=this.fx.findIndex(a=>a.mat!=='enemy'||a.type==='wound')
         this.fx.splice(max(0,j),1)
       }
       this.fx.push({...e,age:0,end:defeated?.46:e.armorBreak?.4:.26})
     }
     return
   }
   if(opt.flash===false&&['blast','impact','break'].includes(type))return
   if(!['pulse','blast','chain','launch','ability','break','impact','cut'].includes(type)||this.fx.length>=(opt.low?8:20))return
   if(type==='impact'&&(!opt.flash||e.power<.55))return
   this.fx.push({...e,k,age:0,end:type==='chain'?.27:type==='pulse'?.49:type==='blast'?.33:.2,radius:e.radius||(type==='ability'?64:type==='break'?24:22)})
 }
 draw(ctx,sim,opt={}){
   this.opts=opt;c=ctx;c.save();c.lineCap=c.lineJoin='round'
   const dt=max(0,min(.1,opt.dt||0)),t=opt.motion===false?0:opt.time||0,h=sim.hero,ch=sim.level.chapter
   if(this.sim&&this.sim!==sim){this.intro=this.labels.length=this.bursts.length=this.trail.length=this.fx.length=this.bits.length=0}
   this.sim=sim
   if(opt.motion===false){this.trail.length=this.bits.length=0}
   for(const a of this.trail)a.life+=dt
   while(this.trail.length&&this.trail[0].life>.37)this.trail.shift()
   if(h&&opt.motion!==false&&this.tick!==sim.time){
     const point=this.trail.length>=24?this.trail.shift():{}
     point.x=h.x;point.y=h.y;point.i=h.index;point.life=0
     this.trail.push(point);this.tick=sim.time
   }
   if(opt.view){
     // Tile the cached floor beyond the board without moving its collision plane.
     const m=c.getTransform(),left=-m.e/m.a,right=(c.canvas.width-m.e)/m.a
     const base=(c.canvas.height-m.f)/m.d
     if(base>720)box(left,719,right-left,base-718,'#110f20')
     for(let tile=Math.floor(left/1280);tile<Math.ceil(right/1280);tile++){
       c.save();c.translate(1280*tile,0);landscape(ch);c.restore()
     }
   }else landscape(ch)
   for(const f of sim.fields())dangerField(f,t)
   for(const o of sim.items){
     if(o.rope){
       const [x,y]=o.rope
       braid(x,y,o.x,o.y,4)
       dot(x,y,8,ink,gold,2);rivet(x,y,4)
     }
     if(o.move&&!o.r){
       const [dx,dy]=o.move,x=o.spawnX,y=o.spawnY
       c.setLineDash([3,6]);line(x-dx,y-dy,x+dx,y+dy,ivory,2);c.setLineDash([])
       for(let s of [-1,1])dot(x+s*dx,y+s*dy,3,gold,ink,1)
     }
     if(o.link&&o!==h)line(o.x,o.y,o.link.x,o.link.y,'#ffd4f9',3)
     if(o.y+o.h/2>565&&o.kind!=='hero'){
       c.beginPath();c.ellipse(o.x,602,max(12,o.w*.6),4,0,0,TAU);finish('#170d21ad')
     }
   }
   for(const o of sim.items)if(o.kind==='block'){
     if(o.r&&(o.mat==='crystal'||o.mat==='seal')&&!opt.low)halo(o.x,o.y,o.r*2,swatches[o.mat][0]+'96')
     deco(o.x,o.y,o.angle,()=>frame(o,t,opt))
     if(o.rope||o.link)rivet(o.x,o.y,5)
     if(o.burn)burn(o,t)
   }
   if(h&&this.release==null)this.release=Math.atan2(h.vy,h.vx)
   shrine(sim,opt,t,this.release||0)
   if(opt.motion!==false)trails(this.trail,h,t,opt.low)
   if(typeof signature==='function'){
     for(let j=this.bursts.length-1;j>=0;j--){
       const b=this.bursts[j];b.age+=dt
       if(b.age>=.54)this.bursts.splice(j,1)
       else if(opt.motion!==false)signature(c,b.index,b.x,b.y,22,t,{...opt,flight:b.flight,burst:b.age/.54})
     }
     if(h){
       if(Math.hypot(h.vx,h.vy)>50){
         this.direction??={};this.direction.vx=h.vx;this.direction.vy=h.vy
       }
       signature(c,h.index,h.x,h.y,h.r,t,{...opt,flight:h})
     }
   }
   if(h)aura(h,t,opt.low)
   if(h?.index===12){
    for(const [x,y] of this.bends||[])poly([x-7,y-7,x,y,x-7,y+7],null,ivory,3)
    for(let j=0;j<h.uses;j++)dot(h.x-8+8*j,h.y+32,3,ivory,'#64468d',1)
   }
   for(const o of sim.items){
     const {x,y,r,mat}=o
     if(mat==='enemy'){
       let i=o.index??sim.level.foeIndex??(ch-1)
       if(!o.tier&&ch===7&&o.boss&&(sim.phase>=2&&o.spawnX>900))i=13
       if(sim.level.id==='extra-0')i=14
       if(sim.level.id==='extra-1')i=15
       if(o.boss&&!opt.low)halo(x,y,70,'#dd3079ad')
       renderHead(opt,o.kind,i,x,y,r,t,o.tier?0:.17*sin(o.angle)+(o.state==='alert'?.06*sin(29*t):0))
       if(o.tier)armor(o,i,t)
       if(o.burn)burn(o,t)
       telegraph(o,sim,t)
     }else if(mat==='needle'){
       deco(x,y,Math.atan2(o.vy,o.vx),()=>path('M -22 -3 L 6 0 -22 3 -15 0Z','#d997ff',ivory,1.2))
     }else if(mat==='charge'){
       dot(x,y,r,ink,gold,2);arc(x,y,r+3,-PI/2,TAU*o.fuse/45-PI/2,ruby,2.5)
       star(x,y,5,ivory)
     }else if(mat==='shot'){
       halo(x,y,21,'#f44572dc')
       deco(x,y,Math.atan2(o.vy,o.vx),()=>path('M -10 -12 Q 23 0 -10 12 Q 5 0 -10 -12Z',ruby,ivory,1.4))
     }
     if(!o.tier&&(o.target||o.protect))target(o,t,opt)
   }
   for(let n=this.fx.length-1;n>=0;n--){
     const a=this.fx[n];a.age+=dt
     if(a.age>=a.end){this.fx.splice(n,1);continue}
     if(a.type==='launch')a.angle=this.release||0
     if(opt.motion!==false||a.type==='chain')flare(a,opt,t)
   }
   for(let n=this.bits.length-1;n>=0;n--){
     const b=this.bits[n];b.age+=dt
     if(b.age>=b.end||b.y>608){
       this.bits[n]=this.bits[this.bits.length-1];this.bits.pop()
       this.pool.push(b);continue
     }
     b.x+=b.vx*dt;b.y+=b.vy*dt;b.vy+=b.gravity*dt;b.a+=b.spin*dt
     if(b.y<606)fragment(b)
   }
   c.globalAlpha=1
   if(h){
     c.save()
     if(h.ghost)c.globalAlpha=.53
     if(opt.cosmetic)for(let n=0;n<4;n++)star(h.x+33*cos(n*PI/2+t),h.y+33*sin(n*PI/2+t),5,gold)
     // Only rotate the intact portrait. Its radius and collision center stay exact.
     this.recoil=opt.motion===false?0:max(0,(this.recoil||0)-dt)
     const kick=this.recoil?this.force*this.recoil*2.2*sin(this.recoil*30):0
     renderHead(opt,'hero',h.index,h.x,h.y,h.r,t,min(.6,max(-.6,Math.atan2(h.vy,Math.abs(h.vx))*.4))+.19*sin(h.angle)+kick)
     c.restore()
   }
   if(sim.level.armor&&sim.level.boss&&!sim.turn&&this.intro<1.9){
     this.intro=opt.pull||opt.motion===false?1.9:this.intro+dt
     if(this.intro<1.9)introduction(sim,opt,t,this.intro)
   }
   this.labels=drawScores(this.labels,dt,opt.motion!==false,opt.view)
   c.restore();c=null
 }
}
})()
