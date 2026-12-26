// Coordinates are in launcher pixels. A motif decorates the outside of the
// silhouette, never the collision body. No simulation calls, timers or RNG.
const signature=(()=>{
 const {sin,cos,PI}=Math,cream='#fffad7',cache=new Map(),paths=new Map()
 const colors=['#49dfff','#ff437a','#ffbd14','#84ceff','#2395ff','#d08aff','#ff5c16','#ffd467','#ff6ba9','#a0fff3','#ffad38','#75ffd0','#cbadff']
 function lamp(i){
  if(!cache.has(i)){
   const img=document.createElement('canvas');img.width=img.height=128
   let c=img.getContext('2d'),g=c.createRadialGradient(64,64,19,64,64,64)
   g.addColorStop(0,colors[i]+'ea');g.addColorStop(.35,colors[i]+'88');g.addColorStop(1,colors[i]+'00')
   c.fillStyle=g;c.fillRect(0,0,128,128);cache.set(i,img)
  }
  return cache.get(i)
 }
 return function draw(c,i,x,y,r,time,opts={}){
  const {low=false,motion=true,flash=true,quiet=false,flight=null,burst=null}=opts
  const t=motion?time:0, u=burst??0, k=colors[i], b=sin(5*t), a=flight?Math.atan2(flight.vy,flight.vx):0
  c.save();c.translate(x,y);c.scale(r/22,r/22);c.lineCap='round';c.lineJoin='round'
  if(quiet)c.globalAlpha*=.78
  function paint(d,f,s,w=1.6){
   let path=paths.get(d)
   if(!path){path=new Path2D(d);paths.set(d,path)}
   if(f){c.fillStyle=f;c.fill(path)}
   if(s){c.strokeStyle=s;c.lineWidth=w;c.stroke(path)}
  }
  function at(x,y,angle,scale,fn){c.save();c.translate(x,y);c.rotate(angle);c.scale(scale,scale);fn();c.restore()}
  function dot(x,y,r,f=cream){c.fillStyle=f;c.beginPath();c.arc(x,y,r,0,PI*2);c.fill()}
  function oval(x,y,w,h,f,weight=2){c.strokeStyle=f;c.lineWidth=weight;c.beginPath();c.ellipse(x,y,w,h,0,0,PI*2);c.stroke()}
  const spark=()=>paint('M0 -9 Q1 -1 7 0 Q1 1 0 9 Q-1 1 -7 0 Q-1 -1 0 -9',cream,k,1)
  const flame=()=>{paint('M0 0 Q-10 -5 -5 -16 L-2 -12 Q2 -17 -1 -26 Q12 -16 6 -5 Z','#ff4921','#ff9e20',2);paint('M0 0 Q-5 -5 2 -16 Q2 -11 5 -9 Z','#fff386')}
  const butterfly=()=>{paint('M0 0 Q-14 -15 -10 -3 L-5 0 Q-9 9 0 4 Q9 9 5 0 L10 -3 Q14 -15 0 0','#ad58f1','#fbdcff');dot(0,0,2)}
  const chip=()=>paint('M-6 -2 L-1 -7 6 -4 5 4 -2 6 -6 3Z','#74505a','#ffc45c',2.3)
  if(burst!==null){
   c.globalAlpha*=(1-u)**1.35*(flash?1:.58)
   if(i===3||i===11){
    for(let j=0;j<(i===3?4:6);j++)at(0,i===11?j*10-30:0,i===3?j*PI/2+u*4:u*2-.9,.48+u*1.3,()=>{
     paint(i===3?'M-16 -40 Q-58 -41 -49 23 Q-62 -52 -16 -40':'M-60 0 Q-31 20 58 -6 Q-13 25 -60 0',k,cream,1.6)
    })
   }else if(i===8||i===12){
    for(let d of [-1,1])at(0,0,d>0?0:PI,.44+u*1.5,()=>{
     let path=i===8?'M0 0 C92 -90 92 90 0 0':'M0 0 Q30 -39 45 -13 T73 -7'
     paint(path,null,i===8?'#dcff83':'#7843ac',8);paint(path,null,i===8?k:cream,4)
    })
   }else if(i===10){
    for(let j of [-1,1]){
     c.save();c.scale(j*(.25+u*2.4),1)
     paint('M0 1 L20 -5 33 2 57 -6 70 -2 94 -10 M45 -2 L58 -22 72 -19',null,k,4);c.restore()
    }
   }else if([1,4,7,9].includes(i)){
    if(i===9)for(let j=-2;j<=2;j++)at(0,j*16,0,.6+u,()=>paint('M-55 0 Q-33 -10 0 -4 L53 -7',null,k,6))
    if(i===1)for(let j=0;j<7;j++)at(54*u*cos(j*6.28/7),54*u*sin(j*6.28/7),j*6.28/7,1,()=>paint('M0 0 Q26 -13 40 0 Q26 13 0 0',k))
    for(let j=0;j<(i===7?3:i===9?1:2);j++){
     const q=u-j*.13;if(q>=0)oval(0,0,15+q*94,15+q*94,j%2?i===7?'#ff76b4':cream:k,4-j)
    }
   }else{
    for(let j=0;j<(low?5:9);j++){
     const v=(j/(low?4:8)-.5)*(i===6?2.9:5.7)+a,d=17+u*(80+23*sin(j*13))
     at(d*cos(v),d*sin(v)+u*u*24,v+PI/2,1.5-u,()=>{
      if(i===6)flame()
      else if(i===5)butterfly()
      else if(i===2)paint('M0 8 L-7 -9 3 -7 -4 -25',null,k,4)
      else paint('M0 6 Q-10 -6 4 -23 Q-1 -12 3 -6Z',k,cream)
     })
     dot(d*cos(v)*.71,d*sin(v)*.71+u*30,2.6)
    }
    if(i===6&&u>.3)for(let j=0;j<13;j++)dot(14+j*6,42*sin(j*9)-58*u,2.8,k)
   }
   c.restore();return
  }
  if(!low)c.drawImage(lamp(i),-53,-53,106,106)
  // Keep a short, directional wake while the history trail fills in.
  // The active abilities have their own larger effects.
  if(flight&&!flight.active&&(flight.kind!=='hero'||flight.vx*flight.vx+flight.vy*flight.vy>10000))at(0,0,a,1,()=>{
   switch(i){
    case 1:paint('M-21 -9 Q-50 -21 -74 0 L-54 -4 Q-46 10 -22 6','#eb1957','#ffc2d8',2);break
    case 3:paint('M-17 -13 L-78 -23 -43 -13 -65 -9 Z M-17 13 L-78 23 -43 13 -65 9 Z',k,cream,1);break
    case 4:paint('M-19 7 Q-53 16 -89 4 M-44 13 L-71 11',null,k,3);break
    case 5:at(-57,-4,.42*b,.82,butterfly);dot(-74,4,2,k);break
    case 7:oval(-43,0,6,18,k,2.6);oval(-63,0,4,11,cream,2);break
    case 8:paint('M-24 -5 C-52 25 -55 -21 -82 -2',null,'#d5ff7c',6);paint('M-24 -5 C-52 25 -55 -21 -82 -2',null,k,3);break
    case 9:paint('M-29 -10 H-71 M-22 0 H-95 M-25 10 H-61',null,'#caf9f998',5);break
    case 10:at(-45,4,b,.91,chip);at(-62,12,-b,.7,chip);break
    case 11:paint('M-18 -11 Q-50 2 -91 -9 Q-56 8 -18 -11 M-16 7 Q-44 17 -78 11 Q-47 25 -16 7',k,cream,1);break
    case 12:paint('M-16 0 Q-32 24 -53 3 T-84 0',null,'#673e95',7);paint('M-16 0 Q-32 24 -53 3 T-84 0',null,cream,3);break
   }
   if(i===6){
    paint('M14 -19 Q-35 -34 -75 -18 L-53 -13 -118 -5 -82 3 -95 11 Q-54 10 -32 24 L-12 19Z','#fc4024','#ff9a32')
    paint('M16 -12 L-60 -22 -37 -10 -99 -5 -26 9 -62 13 5 20Z','#ffcb33');paint('M0 -7 L-65 -3 0 11Z',cream)
   }
   if(i===0)paint('M14 12 Q-21 46 -110 -19 Q-39 18 -7 -8Z','#188acf',k,4)
   if(i===2)paint('M0 2 L-45 -9 -37 4 -89 -6',null,cream,3)
  })
  switch(i){
  case 0:
   at(0,0,.11*b,1,()=>{
    paint('M30 12 C8 39 -32 29 -40 1 Q-47 -24 -26 -33 Q-12 -36 -10 -20 Q-19 -28 -24 -18 Q-33 1 -13 12 Z','#0674c2','#9ffbff',2)
    paint('M-4 23 Q-45 6 -30 -19 Q-47 -6 -31 11Z',k)
    for(let j=0;j<6;j++)dot(-38+5*j,-27-6*sin(j*.63+t*.5),4-j*.4)
   });break
  case 1:
   for(let j=0;j<5;j++){
    let q=(j*.37+t*.64)%1
    at((j-2)*16+2*sin(t+j),-9-18*q-12*(2-Math.abs(j-2)),.27*cos(t+j),.62+.29*sin(q*PI),()=>{
     paint('M0 4 C-15 1 -1 -9 0 -17 Q0 -11 5 -7 Q10 2 0 4','#ed0b55','#ff9ace',2)
     paint('M0 2 Q-5 0 0 -7 Q5 0 0 2','#ffdee7')
    })
   }break
  case 2:
   for(let d of [-1,1])at(0,0,d*(.08+.13*sin(Math.floor(t*6)*3))+(d<0?PI:0),1,()=>{
    const bolt='M7 -20 L32 -31 24 -11 43 -17 25 13 30 -6 15 -1 21 -18Z'
    paint(bolt,k,'#9b541c',2);paint('M13 -20 L27 -26 20 -6 37 -12 29 1 M32 -10 L42 -3',null,cream,2.6)
   });break
  case 3:
   for(let d of [-1,1])at(0,0,t*1.7*d+(d<0?PI:0),1,()=>{
    c.scale(1,d)
    paint('M-22 -30 Q-51 10 -7 35 Q-58 23 -22 -30 M-18 -22 Q-39 7 -10 27 Q-50 5 -18 -22',k,'#effaff',1.4)
   });break
  case 4:
   oval(0,14,44,5+b,'#237df5',4);oval(0,14,44,5+b,'#c2faff',1.6)
   oval(0,23,31+b*3,3,k);paint('M-46 11 H46',null,'#edffff',2);break
  case 5:
   for(let j=0;j<3;j++)at(j===0?32:-32+j*7,j===0?-6:-8-j*12+3*sin(t*3+j),sin(j+1)*.57,.84+.23*cos(8*t+j),butterfly)
   for(let j=0;j<5;j++)dot(26+8*cos(t+j*.8),-28+8*sin(t+j*.8),2.5,'#efaaff')
   break
  case 6:
   for(let j=-2;j<=2;j++)at(j*13,-16+Math.abs(j)*4,j*.26+.12*sin(t*6+j),1.13-Math.abs(j)*.14+.13*sin(8*t+j),flame)
   for(let j=0;j<5;j++)dot(j*14-27,-28-((j*13+t*19)%19),1.5,'#ffe437')
   break
  case 7:
   for(let j=0;j<3;j++){
    let q=t*.92+j*PI*2/3,scale=.85+.36*Math.max(0,cos(t*6-j*2*PI/3))
    at(34*cos(q),34*sin(q),.23,scale,()=>{
     paint('M0 -11 L9 0 0 11 -9 0Z',j===1?'#fe4b9e':'#dc7612',cream,1.7);spark()
    })
   }break
  case 8:
   at(0,0,.22*sin(t*3),1,()=>{
    const ribbon='M0 0 C54 -67 54 67 0 0 C-54 -67 -54 67 0 0'
    paint(ribbon,null,'#d5ff7c',7);paint(ribbon,null,k,4)
   });break
  case 9:
   for(let j=-1;j<=1;j++)at(3*sin(t*2+j*2),j*16-3,0,.86,()=>{
    paint('M-47 1 Q-38 -6 -16 -3 L27 -5 M32 -4 H41 M10 4 Q26 6 47 1',null,'#a4efe9ad',8)
    paint('M-47 0 H-23 M10 4 H44',null,'#efffff',2.5)
   });break
  case 10:
   for(let j=-2;j<=2;j++)at(j*17,30-j*j*5+3*sin(t*2+j),j+t*.5,1.1-.08*Math.abs(j),chip)
   break
  case 11:
   for(let j=-1;j<=1;j++)at(5*cos(t*5+j),j*16,.31*sin(t*4+j*.46)-.24,1-.11*j,()=>{
    paint('M-41 -3 Q-31 19 42 -5 Q4 17 -29 10 Q-42 8 -41 -3',k,'#edffce',1.5)
   });break
  case 12:
   at(0,0,.15*b,1,()=>{
    const snake='M26 -30 C-16 -52 -62 -14 -12 -3 C55 9 27 46 -27 24'
    paint(snake,null,'#63349e',8);paint(snake,null,cream,4);dot(26,-30,5);dot(28,-31,1.6,'#683ea0')
   });break
  }
  c.restore()
 }
})()
