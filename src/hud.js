const battleUI=(()=>{
const num=scoreText
const actors={4:globalThis.demonFiles?.['kamanue.png']||'../assets/sprites/kamanue.png'}
const star=(x,y,s=1)=>'<use href="#star" transform="translate('+x+' '+y+') scale('+s+')"/>'
const coin=(x,y,r,body,fill='url(#jade)',edge='url(#g)')=>`<g transform="translate(${x} ${y})"><circle r="${r+2}" fill="#120f20" stroke="#150d1a" stroke-width="2"/><circle r="${r}" fill="${fill}" stroke="${edge}" stroke-width="3"/><circle r="${r-4}" fill="none" stroke="${edge}" opacity=".56"/><path d="M${-r*.81} ${-r*.39}A${r*.9} ${r*.9} 0 0 1 ${r*.81} ${-r*.39}" stroke="#fff4c2" fill="none" opacity=".5"/>${body}</g>`
const stamp=(x,y,i,r)=>`<image x="${x-r}" y="${y-r}" width="${r*2}" height="${r*2}" href="${actors[i]}"/>`
function phase(x,k,earned,n){
 const moon=['M4-15.49A16 16 0 1 0 15 5.57C-1 13 -12-9 4-15.49Z','M0-16A16 16 0 1 0 0 16Z','M0-16A16 16 0 1 0 0 16A16 16 0 0 0 0-16Z'][k]
 return `<g transform="translate(${x},48)">
 ${earned?'<circle r="42" fill="url(#aura)"/>':''}
 <path d="M-25 0L0-28 25 0 0 29Z" fill="#201529" stroke="url(#g)" stroke-width="2"/>
 ${coin(0,0,21,`<circle r="16" fill="#0e1425"/><path d="${moon}" fill="${earned?'url(#moon)':'#949ab1'}"/>${earned?star(11,-11,.82)+star(-15,8,.52):''}`,earned?'#b4632c':'#343246',earned?'url(#g)':'#aa865c')}
 <text data-threshold y="49" text-anchor="middle" font-size="19" class="strong" style="fill:${earned?'#ffdf84':'#ffebc1'}">${num(n)}</text></g>`
}

function panel(){
 const control=(x,act,label)=>'<button class="hudControl" style="left:'+x+'px" data-act="'+act+'" aria-label="'+label+'"></button>'
 return `<svg viewBox="0 0 1280 720" role="img" aria-label="Smug Cats heads-up display">
<defs>
<linearGradient id="night" x2="0%" y2="100%"><stop stop-color="#070c21" stop-opacity=".94"/><stop offset=".55" stop-color="#130d23" stop-opacity=".64"/><stop offset="1" stop-color="#16091b" stop-opacity="0"/></linearGradient>
<linearGradient id="g" x2="0%" y2="100%"><stop stop-color="#fff4b9"/><stop offset=".28" stop-color="#fcca70"/><stop offset=".55" stop-color="#bd7432"/><stop offset=".83" stop-color="#ffda83"/><stop offset="1" stop-color="#8b4923"/></linearGradient>
<linearGradient id="jade" x2="0%" y2="100%"><stop stop-color="#333649"/><stop offset=".58" stop-color="#14192b"/><stop offset="1" stop-color="#0b0e20"/></linearGradient>
<linearGradient id="red" x2="0%" y2="100%"><stop stop-color="#ff7840"/><stop offset=".51" stop-color="#c53227"/><stop offset="1" stop-color="#74121d"/></linearGradient>
<linearGradient id="fill" x2="100%" y2="0"><stop stop-color="#e75124"/><stop offset=".43" stop-color="#ff9636"/><stop offset="1" stop-color="#ffe891"/></linearGradient>
<radialGradient id="moon"><stop stop-color="#fffdd4"/><stop offset=".72" stop-color="#ffe486"/><stop offset="1" stop-color="#ffb02e"/></radialGradient>
<radialGradient id="aura"><stop stop-color="#ffdb5b" stop-opacity=".95"/><stop offset="1" stop-color="#ff8b27" stop-opacity="0"/></radialGradient>
<pattern id="wave" width="32" height="18" patternUnits="userSpaceOnUse"><path d="M-16 18A16 16 0 0 1 16 18A16 16 0 0 1 48 18M-12 18A12 12 0 0 1 12 18M20 18A12 12 0 0 1 44 18M-8 18A8 8 0 0 1 8 18M24 18A8 8 0 0 1 40 18" fill="none" stroke="#ffe1a5" opacity=".11"/></pattern>
<g id="star"><path d="M0-10Q1-1 8 0Q1 1 0 10Q-1 1-8 0Q-1-1 0-10" fill="#fff2be"/></g>
<g id="diamond"><path d="M0-5 5 0 0 5-5 0Z" fill="url(#g)" stroke="#392021" stroke-width="1.5"/></g>
<g id="paw" fill="#ffe1a0"><ellipse cx="-10" cy="-3" rx="3.6" ry="5" transform="rotate(-25 -10 -3)"/><ellipse cx="-3.5" cy="-9" rx="3.5" ry="5"/><ellipse cx="4" cy="-9" rx="3.5" ry="5"/><ellipse cx="10" cy="-3" rx="3.6" ry="5" transform="rotate(25 10 -3)"/><path d="M-9 5Q-3-6 3-1Q14 8 8 11Q4 13 0 10Q-12 15-9 5"/></g>
<g id="blade"><path d="M-4 10L-5-12-3-31 3-13 1-10 5-8 5-2 1 0 5 2 5 10Z" fill="#e5f5ff" stroke="#23233c" stroke-width="2"/><path d="M-1 8V-18" stroke="#7cace8" stroke-width="2"/><path d="M-8 11H8 M0 11V25" stroke="#ffc36f" stroke-width="5"/><path d="M-3 15L3 18M-3 21L3 24" stroke="#282338" stroke-width="2"/></g>
<g id="bolt"><path d="M4-24 19-24 6-5 19-5-12 25-4 4-18 4Z" fill="#fff5bc" stroke="#542622" stroke-width="3" stroke-linejoin="round"/><path d="M5-19 11-19-1 0 9 0-5 13 0 1-11 1Z" fill="#ffbb35"/></g>
<g id="splash"><path d="M-24 11Q-11 13-6-4Q4-28 20-13Q10-16 8-8Q18-13 23-4Q10-9 7 4Q1 24-24 11Z" fill="#51c8ff" stroke="#daf7ff" stroke-width="2"/><path d="M-16 12Q0 15 3-5M-11 17Q5 18 9 10" fill="none" stroke="#fff8e9" stroke-width="2"/><circle cx="-12" cy="-13" r="3" fill="#fbfff8"/><circle cx="-18" cy="-6" r="2" fill="#8deeff"/></g>
</defs>
<path d="M0 0H1280V147H0Z" fill="url(#night)"/>
<g id="paint"></g><g id="timingCue" style="display:none"><g class="shadow">
 <path d="M-108-26L103-30 94-20 117-20 101 6 110 16 6 22 0 33-8 22-111 27-99 16-120 16-101-12-116-12Z" fill="#76151b" stroke="#ffc868" stroke-width="2"/>
 <path d="M-103-22L91-26 81-17 111-17 94 5 101 13-105 22-90 11-111 11Z" fill="url(#red)"/>
 ${star(-79,0,1.5)}
 <text x="12" y="9" text-anchor="middle" font-size="28" class="heavy">TAP NOW</text>
 ${star(102,-23,.9)+star(-111,11,.7)}
 </g></g></svg>`+control(18,'pause','Pause')+control(93,'retry','Restart')+control(1187,'camera','Inspect or reset camera')
}
function draw(paint,s,left){
 const l=s.level,d={name:l.name,left},points=s.score,m=l.medals,k=m.filter(v=>points>=v).length
 const label=G.replay?'REPLAY':l.armor?'LEVEL '+l.chapter+'–'+pad(l.stage):G.mode.toUpperCase()
 const start=k?m[k-1]:0
 const width=k===3?390:130*(k+(points-start)/(m[k]-start)),barX=518,tip=barX+width
 const next=k===3?'All moons lit':num(m[k]-points)+' to next moon'
 paint.innerHTML=`<g class="shadow">
 ${coin(51,52,30,'<path d="M-8-10V10M8-10V10" stroke="#ffe5ac" stroke-width="8" stroke-linecap="round"/>')}
 ${coin(126,52,30,'<path d="M-9-8A13 13 0 1 1-12 5" fill="none" stroke="#ffe5ac" stroke-width="5" stroke-linecap="round"/><path d="M-15-17-15-3-1-5Z" fill="#ffe5ac"/>')}
 <path d="M175 19 L291 18 284 23 298 23 287 40 171 42 179 34 171 35Z" fill="#b83728"/>
 <text x="190" y="36" class="small">${label}</text><text x="175" y="72" class="heavy strong" font-size="${Math.min(21,252/d.name.length)}">${d.name}</text>
 <path d="M362 25H937L955 48 937 72H362L349 48Z" fill="#100e22" stroke="url(#g)" stroke-width="2"/>
 <path d="M366 29H935L949 48 935 68H366L354 48Z" fill="url(#wave)" stroke="#977042"/>
 <path d="M381 15H480L496 32V66L483 82H378L364 65V32Z" fill="url(#jade)" stroke="url(#g)" stroke-width="2.8"/>
 <path d="M385 19H478L491 34V64L480 78H381L369 64V34Z" fill="url(#wave)" stroke="#af804f" stroke-width="1"/>
 <text x="430" y="38" class="small gold" text-anchor="middle">SCORE</text>
 <text x="430" y="68" class="heavy" text-anchor="middle" font-size="${points>=10000?25:29}">${num(points)}</text>
 <path d="M519 36H923L935 48 923 60H519L506 48Z" fill="#070b17" stroke="url(#g)" stroke-width="2"/>
 <rect x="518" y="41" width="390" height="14" rx="7" fill="#343449"/>
 ${width>0?`<rect x="518" y="41" width="${width}" height="14" rx="7" fill="url(#fill)"/><rect x="519" y="42" width="${Math.max(0,width-2)}" height="3" rx="2" fill="#ffe998" opacity=".8"/><circle cx="${tip}" cy="48" r="24" fill="url(#aura)"/>${star(tip,48,1.3)}`:''}
 ${Array.from({length:19},(_,j)=>'<path d="M'+(537.5+j*19.5)+' 52v4" stroke="#f1d79b" stroke-width="1.25" opacity=".56"/>').join('')}
 ${m.map((n,i)=>phase(barX+(i+1)*130,i,i<k,n)).join('')}
 <text x="369" y="105" font-size="16" class="strong gold">${next}</text>
 <path d="M993 26H1157L1174 50 1157 76H992Z" fill="url(#jade)" stroke="url(#g)" stroke-width="2"/>
 <path d="M994 30H1154L1168 50 1154 72H994Z" fill="url(#wave)"/>
 ${coin(1005,51,31,stamp(0,-1,4,28),'url(#red)')}
 <text x="1039" y="63" class="heavy" font-size="33">${d.left}</text>
 <text x="1086" y="47" font-size="14" letter-spacing="1">${l.armor?"ENEMIES":"TARGETS"}</text><text x="1086" y="65" class="small gold">LEFT</text>
 ${coin(1220,51,30,'<g fill="none" stroke="#ffe3ab" stroke-width="4" stroke-linecap="round"><circle cx="-3" cy="-3" r="11"/><path d="M6 6L15 15M-8-3H2M-3-8V2"/></g>')}
 </g>
 `
 const note=[l.phases.length>1?'Wave '+s.phase+' / '+l.phases.length:'',s.linkedTimer?'Linked '+(s.linkedTimer/60).toFixed(1)+'s':'',s.items.some(o=>o.protect)?'Spare cyan':''].filter(Boolean).join(' · ')
 if(note)paint.insertAdjacentHTML('beforeend','<text x="1000" y="103" class="strong" font-size="18">'+note+'</text>')
}
return {panel,draw}
})()
function hud(){
 const s=G.sim,l=s.level,ready=s.status==='ready',q=[...new Set(s.squad)]
 if(ready&&q.length>8&&G.queuePage>=Math.ceil(q.length/7))G.queuePage=0
 const group=q.length>8?q.slice(G.queuePage*7,G.queuePage*7+7):q
 const queue=group.map(i=>'<button data-act="choose:'+i+'" aria-label="'+heroes[i][0]+'" '+(!ready||G.replay||l.fixed&&s.squad[0]!==i?'disabled':'')+' class="'+(ready&&G.selected===i?'on':'')+'">'+heroIcon(i,68)+'<b>'+s.squad.filter(v=>v===i).length+'</b></button>').join('')+(ready&&q.length>8?button(G.queuePage?'‹ 1':'2 ›','more','square'):'')
 screen('play','<div class="hud">'+battleUI.panel()+'<div class="queue '+(ready?'':'reserves')+'">'+queue+'</div></div>')
 updateDock()
}
function updateDock(){
 const paint=$('paint')
 if(!paint)return
 const s=G.sim,h=s.hero,left=s.items.filter(o=>o.target).length
 const key=[s.score,left,s.phase,Math.floor(s.linkedTimer/6)].join('/')
 if(paint.dataset.key!==key){
  battleUI.draw(paint,s,left);paint.dataset.key=key
 }
 updatePrompt(s)
 const cue=$('timingCue'),show=G.prompt
 cue.style.display=show?'':'none'
 if(show){
  const cam=G.camera,x=clamp(640+(h.x-cam.x)*cam.z,123,1157),y=clamp(360+(h.y-cam.y)*cam.z-86,150,548)
  const blocked=G.arena.labels.some(a=>Math.abs(640+(a.x-cam.x)*cam.z-x)<165&&Math.abs(360+(a.y-cam.y)*cam.z-y)<95)
  cue.setAttribute('transform','translate('+(blocked?clamp(x-206,130,575):x)+' '+y+')')
 }
}

function pause(){
 G.aiming=G.drag=false;pointers.clear()
 screen('pause',wrap(cap('Paused · '+G.level.id)+'<h1>'+G.level.name+'</h1><p>'+G.level.hint+'</p><p class="gold">'+heroes[G.selected][3]+'</p><small>Pull back and release. Return to cancel. Tap a target in flight. Press R to retry.</small>'+
 (G.sim.status==='ready'&&!G.replay?row(button('Precision aim','plan'),button('Squad & timing','prepare')):'')+
 row(button(sound.label(),'sound','textBtn'),button('Home','home'),button('Exit','leave'),button('Restart','retry'),button('Resume','resume','prime')),'large'))
}
function leave(){
 if(G.mode==='classic')return classic(G.level.chapter)
 if(G.mode==='campaign')return selectStage(G.level.chapter)
 if(G.mode==='practice')return playground()
 if(G.mode==='trial')return collection(G.level.squad[0],true)
 if(G.mode==='extra')return duels()
 modes()
}
function planner(){
 if(G.sim.status!=='ready'||G.replay)return
 pointers.clear();G.drag=false
 const num=(label,id,v,min,max,step=1)=>'<label>'+label+' <input id="'+id+'" type="number" min="'+min+'" max="'+max+'" step="'+step+'" value="'+v+'"></label>'
 screen('plan',wrap(cap(heroes[G.selected][0]+' · '+heroes[G.selected][1])+'<h2>Precision aim</h2>'+
 row(num('Angle °','angle',+G.angle.toFixed(2),-55,89,'any'),num('Power %','strength',+(G.power*100).toFixed(2),.1,100,'any'))+
 '<p>Optional timed cast</p><small>Leave blank to cast by hand. One tick is 1/60 second. Aim from the upper left of the arena or leave both coordinates blank to fire forward.</small>'+
 row(num('Tick','tick','',0,223),num('X','tx','',0,1280),num('Y','ty','',0,720))+
 row(button('Cancel','resume'),button('Preview','adjust'),button('Launch','fire','prime')),'large'))
}
function applyShot(fire){
 const read=id=>$(id).value===''?null:$(id).valueAsNumber
 const t=read('tick'),x=read('tx'),y=read('ty')
 if([...ui.querySelectorAll('input')].some(el=>!el.checkValidity())||read('angle')==null||read('strength')==null||(x==null)!==(y==null))return toast('Check the values. Enter both coordinates or neither.')
 G.angle=read('angle');G.power=read('strength')/100;G.aiming=true
 if(fire){launch();if(t!=null)G.timed=[t,x,y]}else hud()
}
function results(){
 const s=G.sim,l=G.level,practice=G.mode==='practice',series=['rush','endless'].includes(G.mode)
 const won=G.won,finished=G.index===77&&G.mode==='campaign'&&won
 const title=G.replay?won?'Run replayed':'Replay diverged':!won?'One more throw?':finished?'The bell rings':practice?'A clean hit':series?'Arena '+(G.seq+1)+' clear':'Unreasonably smug'
 const next=finished?button('Sunrise','ending','prime'):G.mode==='campaign'&&won?stageButton(G.index+1):G.mode==='classic'&&won&&levels.indexOf(l)<207?gated(available(levels[levels.indexOf(l)+1]),'Next stage','old:'+(levels.indexOf(l)+1),'prime'):series&&won&&(G.mode==='endless'||G.seq+1<G.series.length)?button('Next fight','nextRun','prime'):won?button('Challenges','modes','prime'):''
 const spare=l.spare||1000,bonus=won?spare*s.squad.length:0
 const details=series?'Run · '+scoreText(G.run)+' pts':G.mode==='daily'?'Daily best · '+scoreText(data.daily[G.date]||0):practice?'Practice · No record saved':'Best · '+best(l)
 const intro=G.newHero>=0&&!G.replay
 if(intro||G.mastered.length)sound.effect({type:'unlock'})
 screen('results',wrap(cap(l.name+' · '+s.phase+' / '+l.phases.length+(l.phases.length===1?' wave':' waves'))+'<h1>'+title+'</h1>'+
 (won?row(heroIcon(G.active,112),practice?'':'<div class="medals">'+marks(G.moons)+'</div>')+'<small>'+s.level.phases[s.phase-1].objective+' ✓</small>':
 '<p>'+s.reason+'</p><p>'+l.hint+'</p>'+(G.fail[l.id]>=2?'<small>'+heroes[l.squad[0]][3]+' Pause to fine-tune your aim.</small>':''))+
 '<p>'+scoreText(s.score-bonus)+' pts + '+s.squad.length+(s.squad.length===1?' cat × ':' cats × ')+(won?scoreText(spare):'0')+' = <b class="gold">'+scoreText(s.score)+'</b></p><small>'+details+'</small>'+
 (!practice?'<p>Two moons · '+scoreText(l.medals[1])+' &nbsp; Three · '+scoreText(l.medals[2])+'</p>':'')+
 (intro?row(heroIcon(G.newHero,108),'<div><h3>'+heroes[G.newHero][0]+' joins!</h3><small>'+joinLines[G.newHero]+'</small></div>'):'')+
 (G.mastered.length?'<small>Star charm earned · '+G.mastered.map(i=>heroes[i][0]).join(', ')+'</small>':'')+
 (G.earned.length?'<div class="gold">◆ '+G.earned.join(' · ')+'</div>':'')+
 row(button('Home','home'),button(G.mode==='campaign'?'Map':'Back','leave'),button(series?'New run':'Retry',G.replay?'live':'retry',won?'br':'prime'),
 record(l)?.moves.length&&!practice&&!series&&G.mode!=='daily'?button('Watch best','watch:'+l.id):'',next),'wide result'))
}
function watch(id){
 const l=[...hunts,...levels,...trials,...extras].find(v=>v.id===id)
 if(!available(l)||!record(l)?.moves.length)return
 enter(l,levels.includes(l)?'classic':hunts.includes(l)?'campaign':trials.includes(l)?'trial':'extra',false,record(l).moves)
}
ui.onclick=e=>{
 const b=e.target.closest('button[data-act]');if(!b||b.disabled)return
 if(G.drag){G.drag=G.aiming=false;pointers.clear();return}
 if(b.dataset.act==='sound'){sound.toggle();save();return}
 if(b.dataset.act==='testSound'){sound.test();return}
 sound.init();sound.effect({type:'menu'})
 const [key,arg]=b.dataset.act.split(':'),i=Number(arg)
 const actions={
  more:()=>{G.queuePage=1-G.queuePage;hud()},home,duels,options,map:()=>i?selectStage(i):worldMap(),studio:()=>openStudio(),
  classic:()=>classic(i||Math.min(13,1+Math.floor(classicFront()/16))),old:()=>enter(levels[i],'classic'),
  start:()=>enter(hunts[i],'campaign',!authoring),trial:()=>enter(trials[i],'trial',true),duel:()=>pickDuel(i),
  timing:()=>lessonScreen(G.selected),demoTap,pause,resume:hud,retry,choose:()=>choose(i),skill:()=>G.sim.status==='ready'?prepare():activate(),
  aim:()=>{pref.aim=(pref.aim+1)%3;save();options()},begin,prepare,lead:()=>{G.selected=i;sound.effect({type:'pick',index:i});prepare()},
  heroes:()=>collection(i||0),trials:()=>collection(i||0,true),preview:()=>{G.lesson.start=performance.now();G.lesson.wait=G.lesson.pressed=0;sound.effect({type:'ability',index:G.focus})},
  stars:()=>{data.cosmetics[i]=!data.cosmetics[i];save();collection(i)},
  badges:honors,modes,history,practice:playground,yard,daily:()=>challenge(key),rush:()=>challenge(key),endless:()=>challenge(key),
  run:()=>startRun(i),nextRun,ending,credits,guide,lesson:()=>{enter(hunts[0]);intro(true)},leave,watch:()=>watch(arg),live:()=>enter(G.level,G.mode),
  camera:()=>{if(G.manual)resetCamera();else zoom(1.55,890,360);updateDock()},
  plan:planner,fire:()=>applyShot(true),adjust:()=>applyShot(false),
  saves,slot:()=>{if(i!==profile.slot)useProfile(new Profile(i))},export:exportSave,import:()=>$('saveFile').click(),
  restore:()=>{try{replaceSave(profile._db.getItem(profile.backup),'Restore the previous revision')}catch{toast('Recovery storage unavailable.')}},
  reset:()=>{if(confirm('Erase slot '+profile.slot+' and its recovery copy?')){if(profile.reset())useProfile(profile);else toast(profile.warning)}}
 }
 actions[key]?.()
}
ui.onchange=e=>{
 const el=e.target,k=el.dataset.opt
 if(k){
  pref[k]=el.type==='checkbox'?el.checked:+el.value;save();sound.init();sound.tune(0,pref)
  document.body.classList.toggle('noMotion',!pref.motion)
 }
 if(el.id==='pHero'){$('picon').innerHTML=heroIcon(+el.value,144);$('phint').textContent=heroes[+el.value][3];paintHeads()}
}
