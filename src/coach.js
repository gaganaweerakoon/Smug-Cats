// Shared between the tutorial and live play. Distances are world pixels.
const lessons=[
 ['Before a beam','Tap beyond it to curve through soft wood.',295],
 ['Close to a cluster','Tap near a guard to spread fire through the group.',148],
 ['One roof away','Tap a target in line with metal to chain a dash.',375],
 ['Just before a rope','Tap to spin both blades and slice nearby ropes.',235],
 ['As danger approaches','Tap toward a guard to slow debris and release a wave.',240],
 ['Facing an opening','Tap through a gap to fire seven poison needles.',425],
 ['At the first timber','Tap through the wood to charge and explode.',305],
 ['Above the roof','Tap to scatter bombs. Tap again once they stick.',310],
 ['Within rope range','Tap a beam to hook it and swing it loose.',350],
 ['Just before a wall','Tap to phase through. Tap again on the far side.',185],
 ['Above the base','Tap to dive straight down and split the foundation.',105],
 ['Beside loose blocks','Tap to gather debris and throw it outward.',211],
 ['Before each turn','Tap a waypoint to steer. Make up to three turns.',390]
]
// Reuse the per-slot tutorial list, including in backups and exported saves.
// Winning moves and mastery cover cats already used before this update.
function familiarCat(i){
 return data.tutorials.includes('cast-'+i)||data.mastery[i]>0||
  Object.values(data.records).some(record=>record.moves.some(move=>move.i===i))
}
function startCoaching(i){
 G.prompt=null
 G.coaching=!G.replay&&!familiarCat(i)
 if(G.coaching){
  data.tutorials.push('cast-'+i)
  save()
 }
}
function updatePrompt(s){
 const cue=G.coaching?castCue(s):null
 // One continuous window, even for ricochets and multi-tap abilities.
 if(!cue?.now&&G.prompt)G.coaching=false
 G.prompt=cue?.now?cue:null
}
function castCue(s){
 const h=s.hero
 if(!h?.uses||h.cd||s.status!=='flight')return null
 const i=h.index,[timing,action,range]=lessons[i]
 const dist=o=>Math.hypot(o.x-h.x,o.y-h.y)
 const front=o=>o.x>h.x-55&&o.x<1300&&!o.protect&&!o.shot
 const nearest=arr=>arr.filter(front).sort((a,b)=>dist(a)-dist(b))[0]
 const mark=nearest(s.items.filter(o=>o.target))||nearest(s.swarm)
 const cover=nearest(s.items.filter(o=>o.kind==='block'&&o.mat!=='portal'))
 const target=i===8?cover:mark||cover
 const d=target?dist(target):Infinity
 const close=cover?dist(cover):Infinity
 if(h.ghost){
  const clear=!s.items.some(o=>o.kind==='block'&&Math.abs(o.x-h.x)<o.w/2+22&&Math.abs(o.y-h.y)<o.h/2+22)
  return {now:clear&&h.active<=19,action:clear?'Tap again to return':'Wait for clear air'}
 }
 if(i===7&&h.active)return {now:s.items.some(o=>o.stuck)||h.active<23,action:'Tap again to detonate'}
 if(i===12&&h.uses<3)return {now:true,action:'Tap the next bend · '+h.uses+' left',target}
 const now=i===10?target&&h.y<target.y&&Math.abs(h.x-target.x)<range:
   (i===1||i===8||i===5?d:Math.min(d,close))<range
 return {now:!!now,action:now?action:timing,target}
}
function reserves(s,t){
 const queue=[...s.squad]
 if(s.status==='ready')queue.splice(queue.indexOf(G.selected),1)
 return queue.map((i,j)=>{
  const floor=598-58*Math.floor(j/2)
  const hop=pref.motion?Math.max(0,Math.sin(4.7*t-j*1.36)):0
  return {i,x:117-68*(j%2),floor,r:24,y:floor-26-(pref.motion?hop*16:0),tilt:.09*hop}
 })
}
// Interactive rehearsal. The clock stops on each input and resumes on tap.
function lessonCanvas(i){
 G.lesson={i,start:performance.now(),pressed:0,wait:0}
 return '<button class="rehearse" data-act="demoTap" aria-label="Practice '+heroes[i][1]+'"><canvas id="demo" width="600" height="206"></canvas></button>'
}
function demoTap(){
 const a=G.lesson
 if(!a?.wait)return
 a.start+=performance.now()-a.wait;a.wait=0;a.pressed++
 sound.effect({type:'ability',index:a.i})
 demoFrame()
}
function demoFrame(){
 const cv=$('demo'),a=G.lesson
 if(!cv||!a)return
 const c=cv.getContext('2d'),i=a.i,now=performance.now(),ink='#0a1428',col=heroes[i][2]
 const gates=i===12?[.85,1.6,2.35]:[7,9].includes(i)?[1.24,2.04]:[1.24]
 let t=((a.wait||now)-a.start)/1000
 if(t>3.65){a.start=now;a.pressed=0;t=0}
 if(t>=gates[a.pressed]&&!a.wait){a.wait=now;t=gates[a.pressed]}
 const u=clamp((t-gates[0])/1.65,0,1),p=Math.min(1,t/gates[0])
 const dot=(x,y,r,color)=>{c.beginPath();c.arc(x,y,r,0,Math.PI*2);c.fillStyle=color;c.fill()}
 const line=(x,y,X,Y,k,w)=>{c.beginPath();c.moveTo(x,y);c.lineTo(X,Y);c.strokeStyle=k;c.lineWidth=w;c.stroke()}
 const beam=(x,y,angle=0)=>{c.save();c.translate(x,y);c.rotate(angle);c.fillStyle='#dfa470';c.fillRect(-10,-42,20,84);c.fillStyle='#693f34';c.fillRect(-6,-36,4,68);c.restore()}
 const targetX=i===10?447:497
 const startX=i===10?440:i===1?390:i===12?158:278
 let x=52+p*(startX-52)+u*(501-startX),y=132-Math.sin(p*1.8)*65+62*u*u
 const aim=i===9&&a.pressed?[440,92]:i===7&&a.pressed?[465,142]:i===12?[[273,140],[395,63],[497,128]][Math.min(2,a.pressed)]:[targetX,122]
 c.fillStyle=ink;c.fillRect(0,0,600,206)
 for(let j=0;j<13;j++)dot(40+j*42,136-64*Math.sin(j*.265),2,'#7696a9')
 line(0,160,600,160,'#846340',3)
 if(i===0)y-=Math.sin(Math.PI*u)*38
 if(i===2||i===6){x=startX+Math.min(1,2.2*u)*(510-startX);y=68+Math.min(1,2.2*u)*62}
 if(i===3){line(381,0,381,68,'#fcd484',3);if(u<.29)line(381,68,381,125,'#fcd484',3);beam(381,128+Math.max(0,u-.29)*128,1.57+u)}
 if(i===4){x-=Math.sin(Math.PI*u)*62;beam(448+100*u**4,103,2*u)}
 if(i===5){beam(385,6);beam(385,141)}
 if(i===7)y-=20*u
 if(i===8){beam(490-178*u,106,4*u);if(u>0)line(x,y,490-178*u,106,col,5)}
 if(i===9){beam(376,108);beam(376,37)}
 if(i===10){x=440;y=132-88*p+Math.min(1,u*2)*93}
 if([0,2,6,11].includes(i))for(let j=0;j<3;j++){
  const v=Math.max(0,u-.2),z=6*v+2*j
  if(i===11&&u)beam(x+Math.cos(z)*(62+99*u**4),y+Math.sin(z)*54,z)
  else beam(367+j*41+v*110,111-v*85+j*6,v*(3+j))
 }
 if(i===12&&a.pressed){
  const turns=[[158,69],[273,140],[395,63],[497,128]],n=a.pressed,f=clamp((t-gates[n-1])/.75,0,1)
  x=turns[n-1][0]*(1-f)+turns[n][0]*f;y=turns[n-1][1]*(1-f)+turns[n][1]*f
 }
 const hit=clamp((u-.62)*3,0,1)
 if(hit<1)drawHead(c,'enemy',2,targetX+hit*72,129-68*hit,23,t)
 if(u>0){
  if(i===5)for(let j=-3;j<=3;j++)line(x,78,x+330*u,78+u*(56+16*j),col,2)
  if(i===7)for(let j=-1;j<=1;j++)dot(300+Math.min(1,u*2)*(169+j*52),65+Math.min(1,u*2)**2*80,a.pressed>1?32:9,a.pressed>1?'#ff9352':'#ebc7c9')
  if(i===10&&u>.48)line(440-u*230,152,440+u*230,152,col,8)
  if([1,3,4,11].includes(i))signature(c,i,x,y,36,t,{burst:u})
  if([0,2,6,12].includes(i))line(x-64,y-12,x,y,col,7)
 }
 c.save();if(i===9&&a.pressed===1)c.globalAlpha=.28
 signature(c,i,x,y,25,t,{flight:{vx:1,vy:0}});drawHead(c,'hero',i,x,y,26,t,i===3?u*18:0);c.restore()
 if(a.wait){
  const [tx,ty]=aim
  c.beginPath();c.arc(tx,ty,34+4*Math.sin(G.anim*7),0,Math.PI*2);c.strokeStyle='#ffe399';c.lineWidth=4;c.stroke()
  dot(tx,ty,8,'white')
 }
 c.textAlign='center';c.font='bold 21px sans';c.fillStyle=a.wait?'#ffe399':'#e8f5ff'
 c.fillText(a.wait?(a.pressed?'Tap again':'Tap the ring now'):u?heroes[i][1]:lessons[i][0],300,191)
}
