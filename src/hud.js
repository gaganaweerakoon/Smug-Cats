function hud(){
 const s=G.sim,l=s.level,ready=s.status==='ready',q=[...new Set(s.squad)],phase=l.phases[s.phase-1]
 if(ready&&q.length>8&&G.queuePage>=Math.ceil(q.length/7))G.queuePage=0
 const group=q.length>8?q.slice(G.queuePage*7,G.queuePage*7+7):q
 const queue=ready?group.map(i=>'<button data-act="choose:'+i+'" aria-label="'+heroes[i][0]+'" '+(G.replay||l.fixed&&s.squad[0]!==i?'disabled':'')+' class="'+(G.selected===i?'on':'')+'">'+heroIcon(i,58)+'<b>'+s.squad.filter(v=>v===i).length+'</b></button>').join('')+(q.length>8?button(G.queuePage?'‹ 1':'2 ›','more','square'):''):'<span id="castHint"></span>'
 const label=G.replay?'Replay':G.mode==='campaign'?l.id:G.mode+(G.mode==='rush'||G.mode==='endless'?' '+(G.seq+1):'')
 screen('play','<div class="hud"><div class="hudtop">'+button('<span aria-label="Pause" style="height:24px;width:19px;border-inline:6px solid currentColor"></span>','pause','square')+button('<span aria-label="Restart">↻</span>','retry','square')+
 '<div class="ink goal">'+cap(label+' · '+l.name+(l.boss?' · Phase '+s.phase+' / '+l.phases.length:''))+'<div id="tasks"></div></div><div class="ink gauge">'+meter(l)+'</div>'+
 button('<span aria-label="Inspect or reset camera">⌖</span>','camera','square')+'</div>'+
 '<div class="queue">'+queue+'</div>'+
 '<button class="skill '+(ready?'br':'prime')+'" id="power" data-act="skill"></button><div class="stats" id="info"></div>'+
 (ready&&!G.replay?button('Aim','plan','square aimBtn'):'')+'</div>')
 updateDock()
 ui.querySelector('.queue .on')?.scrollIntoView({block:'nearest',inline:'nearest'})
}
function meter(l){
 return '<div class="meter"><strong id="score"></strong><div class="scale"><div class="track"><div id="fill"></div></div>'+
 l.medals.map((v,i)=>'<div class="stop" style="left:'+((i+1)*33.3333)+'%"><i class="moon"></i>'+scoreText(v)+'</div>').join('')+'</div></div>'
}
function updateDock(){
 if(!$('power'))return
 const s=G.sim,h=s.hero,ready=s.status==='ready',i=ready?G.selected:G.active
 const use=h?.uses&&!h.cd&&!G.replay,cue=castCue(s),l=s.level,p=l.phases[s.phase-1]
 const desc=G.replay?'Watching':ready?'Squad & timing':!use?h?.active?'Active':'Used':h.ghost?'Tap to return':i===7&&h.active?'Detonate':i===12?'Bends · '+h.uses:cue?.now?'TAP NOW':'Cast forward'
 const set=(id,v)=>{if($(id)&&$(id).textContent!==v)$(id).textContent=v}
 set('score',scoreText(s.score)+' pts')
 if($('fill').dataset.score!==String(s.score)){
  const m=[0,...l.medals],n=m.filter(v=>v<=s.score).length-1
  $('fill').style.width=(n===3?100:(n+(s.score-m[n])/(m[n+1]-m[n]))*100/3)+'%'
  $('fill').dataset.score=s.score
  ui.querySelectorAll('.stop .moon').forEach((el,j)=>el.classList.toggle('full',j<n))
 }
 const left=s.items.filter(o=>o.target).length
 set('tasks','Gold marks · '+left+(p.quota?'     Imps · '+(p.quota-s.need)+' / '+p.quota:'')+(p.objects.some(o=>o.protect)?'     Spare cyan':''))
 if($('power').dataset.desc!==desc){
  $('power').innerHTML=heroes[i][1]+'<small>'+desc+'</small>'
  $('power').dataset.desc=desc
 }
 $('power').disabled=G.replay!=null||!ready&&!use
 $('power').classList.toggle('now',!!(use&&cue?.now))
 set('info',s.linkedTimer?'Linked · '+(s.linkedTimer/60).toFixed(1)+'s':G.manual?'⌖ to reset':ready?(s.level.fixed?'Solo':'Swap cats')+' · +'+scoreText(l.spare||1000)+' per spare':s.squad.length+(s.squad.length===1?' cat left':' cats left'))
 if(!ready){
  const guard=s.items.find(o=>o.state==='alert')||s.fields().filter(f=>f.warning).map(f=>({ai:f.type,timer:30-f.tick}))[0]
  set('castHint',G.replay?'Best run':use?(cue?.now?'TAP NOW  ·  ':'Get ready  ·  ')+(cue?.action||'Aim ahead'):guard?'!  '+guard.ai.toUpperCase()+'  ·  '+(guard.timer/60).toFixed(2)+' s':h?.active?'Power in motion':'')
  $('castHint').classList.toggle('lit',!!(use&&cue?.now))
 }
}
function pause(){
 G.aiming=G.drag=false;pointers.clear()
 screen('pause',wrap(cap('Paused · '+G.level.id)+'<h1>'+G.level.name+'</h1><p>'+G.level.hint+'</p><p class="gold">'+heroes[G.selected][3]+'</p><small>Pull back and release. Return to cancel. Tap a target in flight. Use Aim for a precise shot. Press R to retry.</small>'+
 row(button('Home','home'),button('Exit','leave'),button('Restart','retry'),button('Resume','resume','prime')),'large'))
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
 '<p>'+s.reason+'</p><p>'+l.hint+'</p>'+(G.fail[l.id]>=2?'<small>'+heroes[l.squad[0]][3]+' Try Aim to fine-tune your shot.</small>':''))+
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
  run:()=>startRun(i),nextRun,ending,credits,guide,lesson:()=>{enter(hunts[0]);intro()},leave,watch:()=>watch(arg),live:()=>enter(G.level,G.mode),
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
  pref[k]=el.type==='checkbox'?el.checked:+el.value;save();sound.tune(0,pref)
  document.body.classList.toggle('noMotion',!pref.motion)
 }
 if(el.id==='pHero'){$('picon').innerHTML=heroIcon(+el.value,144);$('phint').textContent=heroes[+el.value][3];paintHeads()}
}
