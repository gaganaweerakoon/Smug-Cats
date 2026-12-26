// Scenery is always behind the interactive world. All procedural layers are time-addressable.
// Art coordinates stay fixed to the chapter plate, so mist and accent lights remain registered.
;(()=>{
'use strict';
const {sin,cos,PI,max,min,abs}=Math, TAU=2*PI;
const spriteCache=new Map();
const clamp=x=>max(0,min(1,x)),mod=(x,n)=>(x%n+n)%n;
const noise=i=>mod(sin(i*48.85923+78.832)*43758.5453,1);
const scatter=Array.from({length:720},(_,i)=>noise(i+51));
// Horizon focal point, dusk tint, mist, pin lights, leaf variety
const palette=[
 null,
 [598,225,'#35203b','#ffb787','#ffde77','maple'],
 [660,130,'#102136','#96e1da','#97ffe0','pollen'],
 [795,202,'#281836','#ff9cb5','#ffe782','pollen'],
 [590,145,'#172947','#d2faff','#fdffdc','willow'],
 [715,254,'#35182d','#ff9e68','#ffa34b','coal'],
 [970,78,'#101a35','#bdd6f8','#ffdf87','steam'],
 [890,139,'#301433','#ff9989','#ffdc7d','sakura'],
 [580,216,'#163040','#e4ffd9','#fcf1b9','willow'],
 [992,79,'#151636','#cbcaff','#b7deff','rain'],
 [654,255,'#28193c','#ffbfea','#ffe1c4','sakura'],
 [748,182,'#1b2350','#def9ff','#ddffff','snow'],
 [944,202,'#19152c','#a2d8ff','#ffad50','maple'],
 [724,351,'#2d1430','#ffbb84','#ffdd6e','coal']
];
function sprite(key,w,h,draw){
 let cached=spriteCache.get(key);
 if(!cached){
  cached=document.createElement('canvas');cached.width=w;cached.height=h;
  draw(cached.getContext('2d'),w,h);
  spriteCache.set(key,cached);
 }
 return cached;
}
function oval(c,x,y,r,s,color){
 c.beginPath();c.ellipse(x,y,r,s,0,0,TAU);c.fillStyle=color;c.fill();
}
function line(c,x,y,u,v,color,w){
 c.strokeStyle=color;c.lineWidth=w;c.beginPath();c.moveTo(x,y);c.lineTo(u,v);c.stroke();
}
function wash(c,x,y,r,k,a=1){
 const g=c.createRadialGradient(x,y,0,x,y,r);
 g.addColorStop(0,k);g.addColorStop(.35,k+'72');g.addColorStop(1,k+'00');
 c.save();c.globalAlpha*=a;c.fillStyle=g;c.fillRect(x-r,y-r,r*2,r*2);c.restore();
}
function curve(c,d,k,w,paint){
 const p=new Path2D(d);
 if(paint){c.fillStyle=paint;c.fill(p)}
 if(k){c.strokeStyle=k;c.lineWidth=w;c.stroke(p)}
}
function plume(color){
 // Soft, broken streamers. Built once at half resolution.
 return sprite('fog'+color,384,60,(a)=>{
  for(let i=0;i<55;i++){
   const x=20+scatter[i]*340,q=sin(x*PI/384);
   a.save();a.translate(x,30+sin(.032*x)*5+(scatter[i+55]-.5)*11);
   a.scale(1.7,.24+.25*scatter[i+110]);wash(a,0,0,24+32*scatter[i+165],color,.105*q);a.restore();
  }
 });
}
function leaf(which){
 return sprite('leaf'+which,48,48,a=>{
  a.translate(24,24);
  if(which==='maple'){
   curve(a,'M-3 7L-17 8L-11 4L-22 -4L-11 -3L-15 -16L-4 -8L0 -22L5 -9L15 -17L11 -3L22 -5L11 4L18 8L4 7L0 10Z','#6b141cc0',.7,'#c02e22');
   curve(a,'M0 9L0 -22L6 -8L15 -17L9 -2L20 -4Z',null,0,'#f87433');
   curve(a,'M0 20L0 3L-12 -11M0 3L12 -11M0 3L0 -19M0 5L17 -2M0 5L-18 -2','#69202d',1.4);
  }else if(which==='sakura'){
   curve(a,'M0 18C-15 7 -18 -11 -6 -20L0 -14L5 -20C19 -13 11 3 0 18Z','#d35f8990',.7,'#ffc2cd');
   curve(a,'M0 17Q-6 -5 5 -20Q21 -11 0 17',null,0,'#fff4e3');
  }else{
   curve(a,'M-20 10Q-6 -13 21 -11Q12 7 -20 10','#20352a',.7,'#7a9d52');
   curve(a,'M-22 14Q-1 -5 19 -10','#dfd785',1.6);
  }
 });
}
function lamp(blue){
 return sprite('lamp'+blue,152,189,a=>{
  a.translate(76,70);
  wash(a,0,0,75,blue?'#96ebff':'#ff9f2a',.44);
  const g=a.createRadialGradient(-2,1,3,0,0,34);
  g.addColorStop(0,blue?'#fbfbed':'#ffdf87');g.addColorStop(.52,blue?'#99e6ff':'#ff7b39');g.addColorStop(1,blue?'#244783':'#ac1a27');
  curve(a,'M-13 -27C-28 -23 -29 18 -13 27L13 27C29 18 28 -24 13 -27Z','#2c1622',2,g);
  for(let j=-4;j<=4;j++){
   const y=j*5.6,w=23.4-abs(j)**2*.37;
   a.beginPath();a.moveTo(-w,y);a.quadraticCurveTo(0,y+3,w,y);a.lineWidth=1;a.strokeStyle=blue?'#25385575':'#77112689';a.stroke();
  }
  for(let sign of [-1,1]){
   a.fillStyle='#291627';a.fillRect(-14,sign*28-3,28,6);a.fillStyle='#f9cb68';a.fillRect(-13,sign*28-1,26,1.4);
  }
  a.save();for(let i=0;i<5;i++){a.rotate(TAU/5);oval(a,0,-7,3.3,6.2,'#ffefab')}a.restore();
  oval(a,0,0,3,3,'#a62d29');oval(a,0,33,3.5,3.5,'#dda552');
  curve(a,'M0 34C-19 60 -13 23 0 39C14 23 20 60 0 34L0 52','#ea4d36',1.8);
  curve(a,'M-2 49Q-3 58 -6 71L5 69L3 49Z','#6c1527',1,'#cd2830');
  line(a,-3,51,3,51,'#f6bb50',3);line(a,-1,54,-3,69,'#ff8b36',1);
 });
}
function hanging(c,px,y,size,t,blue){
 c.save();c.translate(px,-16);c.rotate(.047*sin(t*1.28+px*.13)+.011*sin(t*2.9));
 line(c,0,0,0,y-size*28,'#23162a',3.1*size);
 line(c,-.5,0,-.5,y-size*28,'#d28d47',.85*size);
 c.drawImage(lamp(blue),-76*size,y-70*size,152*size,189*size);
 c.restore();
}
function filaments(c,t,offset,web){
 c.save();c.translate(offset,0);c.strokeStyle=web?'#c4eeff80':'#ecf8fe55';c.lineWidth=1;
 const x0=web?-36:175,y0=web?68:-10;
 for(let i=0;i<5;i++){
  const x=x0+i*41,y=y0-i*15;
  const ex=x+320+i*28, ey=-20;
  c.beginPath();c.moveTo(x,y);c.quadraticCurveTo((x+ex)*.45,190+20*sin(t*.29+i)-i*14,ex,ey);c.stroke();
  for(let f=1;f<=7;f+=2){
   const u=f/8,v=1-u;
   oval(c,v*v*x+2*u*v*(x+ex)*.45+u*u*ex,v*v*y+2*u*v*(190+20*sin(t*.29+i)-i*14)+u*u*ey,1.1,1.6,'#dfffffac');
  }
 }
 c.restore();
}
function foreground(c,chapter,variant,t,xShift){
 // Near silhouettes only occupy the extreme edges below the launcher.
 const color=palette[chapter][2],ice=chapter===11,water=chapter===3||chapter===8;
 const reed=sprite('edge'+(ice?'i':water?'w':'r'),210,160,a=>{
  a.translate(0,160);
  for(let i=0;i<66;i++){
   const u=scatter[i]*187,f=1-u/200,h=(30+97*scatter[i+66])*f;
   const x=u-17+scatter[i+99]*68;
   a.beginPath();a.moveTo(u,2);a.quadraticCurveTo(u+5,-h*.78,x,-h);a.quadraticCurveTo(u+10,-h*.32,u+6,2);
   a.fillStyle=ice?'#21375f':water?'#172334':'#171525';a.fill();
   if(i%4===0){
    a.strokeStyle=ice?'#ade1f4aa':water?'#b5ae7f88':'#c1715377';a.lineWidth=.9;a.stroke();
    if(water){a.save();a.translate(x,-h);a.rotate(.33);oval(a,0,-6,2,9,'#412332');a.restore()}
   }
  }
 });
 c.save();c.translate(-18+xShift+4*sin(t*.67),0);c.globalAlpha=.76;
 c.drawImage(reed,0,variant===2?411:449,variant===1?205:160,variant===2?194:155);
 c.translate(1316-2*xShift,0);c.scale(-1,1);c.globalAlpha=.67;c.drawImage(reed,0,499,134,106);c.restore();
}
function crest(chapter){
 // A different engraving for each finale. Painted behind all active objects.
 return sprite('crest'+chapter,440,440,a=>{
  a.translate(220,220);const k=['','#ffda7e','#c9faff','#ffe99e','#ffffff','#ff8864','#cbdcf8','#ffd681','#fff6da','#dde2ff','#ffd5a8','#f8ffff','#ffaa72','#fff7af'][chapter];
  const n=[0,6,12,8,5,6,14,2,9,4,8,12,6,13][chapter];
  a.lineWidth=1.5;a.strokeStyle=k;
  for(const r of [108,113,164,171]){
   a.beginPath();a.arc(0,0,r,0,TAU);a.stroke();
  }
  for(let j=0;j<72;j++){
   a.rotate(TAU/72);line(a,0,171,0,j%6?175:186,k,j%6?1.1:2.8);
  }
  for(let i=0;i<n;i++){
   a.rotate(TAU/n);
   const path=[
    '','M0 -104Q-6 -147 -33 -158L33 -158Q9 -147 0 -104M-17 -164L17 -164',
    'M0 -58L0 -205M0 -146Q26 -118 73 -126M0 -84Q23 -72 42 -73',
    'M0 -107L-23 -146L0 -177L23 -146ZM0 -129V-157',
    'M0 -112Q-116 -150 -74 -180Q-46 -192 -57 -159Q-67 -149 -69 -164',
    'M0 -78L-25 -145L0 -208L19 -141ZM0 -78L1 -208',
    'M-14 -113L-19 -155L-13 -180H13L19 -155L14 -113',
    'M-149 0C-149 -199 123 -190 93 -67C76 1 -22 -3 -8 -69C-5 -106 54 -95 39 -65',
    'M0 -96Q-52 -151 0 -185Q52 -151 0 -96M0 -121Q-21 -149 0 -162',
    'M-49 -94L12 -157L-3 -119L51 -193L12 -95L-7 -106Z',
    'M0 -69L-17 -123L0 -204L17 -123ZM0 -77V-204',
    'M0 -91C-33 -121 -22 -164 0 -199C29 -158 26 -107 0 -91ZM0 -98Q-13 -138 0 -174',
    'M-37 -103Q32 -123 41 -180Q47 -102 -37 -103Z',
    'M0 -112L-7 -173L0 -213L7 -173ZM0 -92L0 -20'
   ][chapter];
   curve(a,path,k,1.9,chapter===12?k+'88':null);
   oval(a,0,-111,4,4,k);
  }
 });
}
function airborne(c,ch,kind,t,seed,low,px,py,menu){
 const count=kind==='rain'?126:kind==='snow'?104:kind==='coal'?63:43;
 const leafOnly=['maple','willow','sakura'].includes(kind);
 const spr=leafOnly?leaf(kind):null;
 const speed=kind==='rain'?415:kind==='snow'?34:kind==='coal'?-51:leafOnly?24:-9;
 const wind=ch===4?116:ch===9?-152:ch===7?-22:ch===10?18:9;
 const k=palette[ch][4];
 c.save();
 if(kind==='rain')c.beginPath();
 for(let i=0;i<(low?Math.ceil(count*.28):count);i++){
  const a=(seed+i*5)%710,depth=.36+scatter[a]*.86;
  const sway=kind==='rain'?0:sin(t*.9+scatter[a+1]*TAU)*21;
  const x=mod(scatter[a+2]*1344+(t*wind+px+sway)*depth,1344)-32;
  const y=mod(scatter[a+3]*784+(t*speed+py)*depth,784)-32;
  if(y>606&&!menu)continue;
  if(kind==='rain'){
   c.moveTo(x,y);c.lineTo(x+9*depth,y-23*depth);continue;
  }
  const pulse=sin(scatter[a+4]*28+t*1.68);
  if(leafOnly&&i%3===0){
   const r=depth*(menu?15:10),angle=scatter[a+4]*7+t*.83;
   c.save();c.translate(x,y);c.rotate(angle);c.scale(.25+.75*abs(sin(angle*1.7)),1);
   c.globalAlpha=.39+depth*.35;c.drawImage(spr,-r,-r,2*r,2*r);c.restore();
  }else{
   c.globalAlpha=.39+.21*pulse;
   if(depth>.95&&i%4===0&&!low)wash(c,x,y,9,k,.35);
   oval(c,x,y,1.75*depth,kind==='coal'?2.9*depth:1.75*depth,k);
  }
 }
 if(kind==='rain'){c.lineWidth=1;c.strokeStyle='#b3ceff66';c.stroke()}
 c.restore();
}
globalThis.drawSky=function drawSky(c,img,opts={}){
 const {chapter:ch=1,stage=1,phase=1,motion=true,low=false,flash=false,menu=false}=opts;
 const t=motion?(opts.time||0):0, boss=stage===16&&!menu, variant=menu?0:boss?4:Math.floor((stage-1)/4);
 const panX=(clamp(opts.panX??.5)-.5)*2,panY=(clamp(opts.panY??.5)-.5)*2;
 const [sx,sy,shade,mist,lights,kind]=palette[ch];
 const contrast=ch===11||ch===4||ch===8;
 const seed=ch*19+stage*17;
 const zoom=menu?1.013:[1.036,1.186,1.13,1.217,1.072][variant];
 const iw=img?.naturalWidth||img?.width,ih=img?.naturalHeight||img?.height;
 const scaling=iw&&ih?max(1280/iw,720/ih):1;
 const w=iw?scaling*iw*zoom:1280,h=ih?scaling*ih*zoom:720;
 const anchorX=[.5,.18,.84,.44,.57][variant],anchorY=[.5,.18,.69,.58,.40][variant];
 const x=-(w-1280)*clamp(anchorX+.095*panX+sin(t*.15)*.017),y=-(h-720)*clamp(anchorY+.10*panY+.017*sin(t*.22));
 const centerX=sx*w/1280+x,centerY=sy*h/720+y;
 c.save();
 c.beginPath();c.rect(0,0,1280,720);c.clip();
 if(iw&&ih)c.drawImage(img,x,y,w,h);
 else{c.fillStyle=shade;c.fillRect(0,0,1280,720)}
 const nearX=-panX*44,nearY=-panY*19;
 if(!menu){
  const dusk=c.createLinearGradient(0,0,0,720);
  dusk.addColorStop(0,shade+'67');dusk.addColorStop(.22,shade+(contrast?'4f':'23'));
  dusk.addColorStop(.64,shade+(contrast?'78':'58'));dusk.addColorStop(1,shade+'b3');
  c.fillStyle=dusk;c.fillRect(0,0,1280,720);
  if(variant===1||variant===3){c.fillStyle=variant===1?'#e9985013':'#34134920';c.fillRect(0,0,1280,720)}
 }
 if(!low){
  const fog=plume(mist);
  c.save();c.globalAlpha=menu?.33:.42;
  for(let i=0;i<3;i++){
   const fx=-387+mod(i*670+seed*7+t*(ch===4?41:9),2010)+nearX*.31;
   c.drawImage(fog,fx-277,345+i*69+nearY*.31+sin(t*.37+i)*12,895,145);
  }
  c.restore();
  if(ch===6){
   for(let i=0;i<3;i++){
    const f=mod(.087*t+i/3,1);
    c.save();c.globalAlpha=.45*sin(f*PI);
    c.drawImage(fog,x+w*(.78-.24*f),y+h*(.375-.198*f),w*(.095+.18*f),h*(.09+.13*f));c.restore();
   }
  }
  if(ch===3||ch===8||ch===11){
   for(let i=0;i<32;i++){
    const px=186+scatter[i]*904,py=485+scatter[i+60]*120;
    c.save();c.globalAlpha=.08+.11*(1+sin(i+t*1.9));
    oval(c,px+10*sin(i+t*.67),py,2+scatter[i+90]*12,.85,lights);c.restore();
   }
  }
 }
 if(menu){
  wash(c,x+w*.082,y+h*.122,73,'#ff7b2d',.16+.09*sin(t*2.53));
  wash(c,x+w*.17,y+h*.21,54,'#ffa127',.15+.07*sin(t*2.36));
  wash(c,centerX,centerY,254,'#fa6731',.055+.03*sin(t*.82));
 }else if(boss){
  const a=clamp((phase-1)/3);
  c.save();c.globalAlpha=.31+a*.16;
  c.translate(centerX,centerY);c.rotate((ch%2?1:-1)*t*.026+phase*.15);
  const size=(ch===12?572:425)+a*83+sin(t*.95)*7;
  c.drawImage(crest(ch),-size/2,-size/2,size,size);c.restore();
  wash(c,centerX,centerY,316,lights,.1+a*.09);
  if(ch===13){
   const rising=c.createLinearGradient(0,50,0,586);
   rising.addColorStop(0,'#ffab5300');rising.addColorStop(.67,'#ffe58b');rising.addColorStop(1,'#f87f4900');
   c.save();c.globalAlpha=.04+.28*a;c.fillStyle=rising;c.fillRect(0,0,1280,620);c.restore();
   wash(c,centerX,centerY,70+260*a,'#fffae0',.19+.58*a);
  }
 }
 if(ch===9&&flash&&motion&&!low){
  const thunder=mod(t,9.7);
  if(thunder<1.4)wash(c,centerX,centerY,418,'#dcc9ff',sin(thunder/1.4*PI)**4*.23);
 }
 if(!menu){
  if(ch===2||ch===11)filaments(c,t,nearX,ch===2);
  else if(ch!==12&&(variant===1||variant===3||ch===7||ch===3||ch===13)){
   const right=variant===3||ch===7;
   const edge=(right?1224:56)+nearX*.48;
   hanging(c,edge,153+stage%4*7,.83,t,ch===8);
   if(!low)hanging(c,edge+(right?-53:53),118,.57,t+.76,ch===8);
  }
  foreground(c,ch,variant,t,nearX*.46);
 }
 airborne(c,ch,kind,t,seed,low,nearX,nearY,menu);
 c.restore();
};
})();
