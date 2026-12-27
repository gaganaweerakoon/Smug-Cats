const battleUI=(()=>{
const num=scoreText
const star=(x,y,s=1)=>'<use href="#star" transform="translate('+x+' '+y+') scale('+s+')"/>'
const coin=(x,y,r,body,fill='url(#jade)',edge='url(#g)')=>`<g transform="translate(${x} ${y})"><circle r="${r+2}" fill="#120f20" stroke="#150d1a" stroke-width="2"/><circle r="${r}" fill="${fill}" stroke="${edge}" stroke-width="3"/><circle r="${r-4}" fill="none" stroke="${edge}" opacity=".56"/><path d="M${-r*.81} ${-r*.39}A${r*.9} ${r*.9} 0 0 1 ${r*.81} ${-r*.39}" stroke="#fff4c2" fill="none" opacity=".5"/>${body}</g>`
function phase(x,k,earned,n){
 const moon=['M4-15.49A16 16 0 1 0 15 5.57C-1 13 -12-9 4-15.49Z','M0-16A16 16 0 1 0 0 16Z','M0-16A16 16 0 1 0 0 16A16 16 0 0 0 0-16Z'][k]
 return `<g transform="translate(${x},48)">
 ${earned?'<circle r="42" fill="url(#aura)"/>':''}
 <path d="M-25 0L0-28 25 0 0 29Z" fill="#201529" stroke="url(#g)" stroke-width="2"/>
 ${coin(0,0,21,`<circle r="16" fill="#0e1425"/><path d="${moon}" fill="${earned?'url(#moon)':'#949ab1'}"/>${earned?star(11,-11,.82)+star(-15,8,.52):''}`,earned?'#b4632c':'#343246',earned?'url(#g)':'#aa865c')}
 <text data-threshold y="53" text-anchor="middle" font-size="24" class="strong" style="fill:${earned?'#ffdf84':'#ffebc1'}">${num(n)}</text></g>`
}

function panel(){
 const control=(x,act,label)=>'<button class="hudControl" style="left:'+x+'px" data-act="'+act+'" aria-label="'+label+'"></button>'
 return `<svg viewBox="0 0 1280 720" preserveAspectRatio="xMidYMin meet" role="img" aria-label="Smug Cats heads-up display">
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
</defs>
<path d="M-4096 0H5376V147H-4096Z" fill="url(#night)"/>
<g id="paint"></g><g id="timingCue" style="display:none"><g class="shadow">
 <path d="M-108-26L103-30 94-20 117-20 101 6 110 16 6 22 0 33-8 22-111 27-99 16-120 16-101-12-116-12Z" fill="#76151b" stroke="#ffc868" stroke-width="2"/>
 <path d="M-103-22L91-26 81-17 111-17 94 5 101 13-105 22-90 11-111 11Z" fill="url(#red)"/>
 ${star(-79,0,1.5)}
 <text x="12" y="9" text-anchor="middle" font-size="28" class="heavy">TAP NOW</text>
 ${star(102,-23,.9)+star(-111,11,.7)}
 </g></g></svg><div class="guardToken">${portrait(0,58)}</div>`+control(2,'pause','Pause')+control(97,'retry','Restart')+(G.replay?'':control(1082,'heroHelp','Help and next shot hint'))+control(1174,'camera','Inspect or reset camera')
}
function draw(paint,s,left){
 const l=s.level,d={name:l.name,left},points=s.score,m=l.medals,k=m.filter(v=>points>=v).length
 const label=G.replay?'REPLAY':l.armor?'LEVEL '+l.chapter+'–'+pad(l.stage):G.mode.toUpperCase()
 const start=k?m[k-1]:0
 const width=k===3?390:130*(k+(points-start)/(m[k]-start)),barX=518,tip=barX+width
 const next=k===3?'All moons lit':num(m[k]-points)+' to next moon'
 paint.innerHTML=`<g class="shadow">
 <g class="leftGroup">
 ${coin(48,52,36,'<path d="M-8-10V10M8-10V10" stroke="#ffe5ac" stroke-width="8" stroke-linecap="round"/>')}
 ${coin(143,52,36,'<path d="M-9-8A13 13 0 1 1-12 5" fill="none" stroke="#ffe5ac" stroke-width="5" stroke-linecap="round"/><path d="M-15-17-15-3-1-5Z" fill="#ffe5ac"/>')}
 <path d="M195 19 L331 18 324 23 338 23 327 40 191 42 199 34 191 35Z" fill="#b83728"/>
 <text x="201" y="36" class="small">${label}</text><text x="193" y="72" class="heavy strong" font-size="${Math.min(21,222/d.name.length)}">${d.name}</text>
 ${G.mode==='campaign'&&!G.replay?'<text x="14" y="113" font-size="20" class="strong gold">'+nextGoal()+'</text>':''}
 </g>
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
 <text x="369" y="105" font-size="19" class="strong gold">${next}</text>
 <g class="rightGroup">
 <path d="M993 26H1066L1083 50 1066 76H992Z" fill="url(#jade)" stroke="url(#g)" stroke-width="2"/>
 ${coin(1005,51,31,'','url(#red)')}
 <text x="1055" y="62" text-anchor="middle" class="heavy" font-size="29" aria-label="${d.left} targets left">${d.left}</text>
 ${G.replay?'':coin(1128,51,35,'<text y="16" text-anchor="middle" class="gold" font-size="46">?</text>')}
 ${coin(1220,51,35,'<g fill="none" stroke="#ffe3ab" stroke-width="4" stroke-linecap="round"><circle cx="-3" cy="-3" r="11"/><path d="M6 6L15 15M-8-3H2M-3-8V2"/></g>')}
 </g></g>
 `
 const note=[l.phases.length>1?'Wave '+s.phase+' / '+l.phases.length:'',s.linkedTimer?'Linked '+(s.linkedTimer/60).toFixed(1)+'s':'',s.items.some(o=>o.protect)?'Spare cyan':''].filter(Boolean).join(' · ')
 if(note)paint.insertAdjacentHTML('beforeend','<text x="1000" y="103" class="strong rightGroup" font-size="18">'+note+'</text>')
}
return {panel,draw}
})()
function hud(){
 const s=G.sim,l=s.level,ready=s.status==='ready',q=[...new Set(s.squad)]
 if(ready&&q.length>8&&G.queuePage>=Math.ceil(q.length/7))G.queuePage=0
 const group=q.length>8?q.slice(G.queuePage*7,G.queuePage*7+7):q
 const queue=group.map(i=>'<button data-act="choose:'+i+'" aria-label="'+heroes[i][0]+'" aria-pressed="'+(ready&&G.selected===i)+'" '+(!ready||G.replay||l.fixed&&s.squad[0]!==i?'disabled':'')+' class="'+(ready&&G.selected===i?'on':'')+'">'+heroIcon(i,88)+'<b>'+s.squad.filter(v=>v===i).length+'</b></button>').join('')+(ready&&q.length>8?button(G.queuePage?'‹ 1':'2 ›','more','square'):'')
 renderScreen('play','<div class="hud">'+battleUI.panel()+'<div class="queue '+(ready?'':'reserves')+'">'+queue+'</div>'+(desktopWindow?button('F1 · Controls','pcControls','pcButton'):'')+'</div>')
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
  cue.setAttribute('transform','translate('+(blocked?clamp(x-206,130,575):x)+' '+(y+G.view.extraY)+')')
 }
}

function pause(){
 G.aiming=G.drag=false;pointers.clear()
 const ready=G.sim.status==='ready'&&!G.replay,i=G.selected,l=G.level
 court('pause','Paused','<div class="rest"><div>'+heroIcon(i,282)+'<h3>'+heroes[i][1]+'</h3><p>'+heroes[i][3]+'</p></div>'+
 '<div>'+cap(l.armor?'Level '+l.chapter+'–'+pad(l.stage):l.id)+'<h3>'+l.name+'</h3><p>'+l.hint+'</p>'+
 (ready?row(button('Precision aim','plan'),button('Squad & timing','prepare')):'')+'</div></div>',
 row(button('Exit','leave'),button('Restart','retry'),button('Resume','resume','prime')),button(sound.label(),'sound','roadBack'))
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
 court('plan','Precision aim',cap(heroes[G.selected][0]+' · '+heroes[G.selected][1])+
 row(num('Angle °','angle',+G.angle.toFixed(2),-55,89,'any'),num('Power %','strength',+(G.power*100).toFixed(2),.1,100,'any'))+
 '<h3>Optional timed cast</h3><p>Leave the tick blank to cast by hand. Each tick lasts 1/60 second.<br>Measure from the top left, or leave X and Y blank to cast forward.</p>'+
 row(num('Tick','tick','',0,223),num('X','tx','',0,1280),num('Y','ty','',0,720)),
 row(button('Cancel','resume'),button('Preview','adjust'),button('Launch','fire','prime')),'','pause')
}
function applyShot(fire){
 const read=id=>$(id).value===''?null:$(id).valueAsNumber
 const t=read('tick'),x=read('tx'),y=read('ty')
 if([...ui.querySelectorAll('input')].some(el=>!el.checkValidity())||read('angle')==null||read('strength')==null||(x==null)!==(y==null))return toast('Check the values. Enter both coordinates or neither.')
 G.angle=read('angle');G.power=read('strength')/100;G.aiming=true
 if(fire){launch();if(t!=null)G.timed=[t,x,y]}else hud()
}
function moonAwards(l){
 const faces=['M62 10A42 42 0 1 0 90 68Q34 87 62 10','M50 8A42 42 0 0 0 50 92Z','M50 8A42 42 0 1 0 50 92A42 42 0 1 0 50 8']
 return '<div class="awards" aria-label="'+G.moons+' of 3 moons">'+faces.map((d,i)=>
  '<div class="'+(i<G.moons?'lit':'')+'"><svg viewBox="0 0 100 100" aria-hidden="true"><path d="'+d+'"/>'+
  '<path fill="#fff6cc" d="M76 4Q78 20 91 21Q78 23 76 38Q74 23 61 21Q74 19 76 4Z"/></svg>'+
  (i?scoreText(l.medals[i]):'Clear')+'</div>').join('')+'</div>'
}
function results(){
 const s=G.sim,l=G.level,practice=G.mode==='practice',series=['rush','endless'].includes(G.mode)
 const won=G.won,finished=G.index===77&&G.mode==='campaign'&&won
 const three=won&&!practice&&G.moons===3,opened=G.openedChapter
 const title=G.replay?won?'Run replayed':'Replay diverged':!won?'One more throw?':finished?'The bell rings':practice?'A clean hit':series?'Arena '+(G.seq+1)+' clear':three?'Three moons!':'Stage clear!'
 const next=finished?button('Sunrise','ending','prime'):G.mode==='campaign'&&won?stageButton(G.index+1):G.mode==='classic'&&won&&levels.indexOf(l)<207?gated(available(levels[levels.indexOf(l)+1]),'Next stage','old:'+(levels.indexOf(l)+1),'prime'):series&&won&&(G.mode==='endless'||G.seq+1<G.series.length)?button('Next fight','nextRun','prime'):won?button('Challenges','modes','prime'):''
 const spare=l.spare||1000,bonus=won?spare*s.squad.length:0
 const daily=G.mode==='daily',intro=G.newHero>=0&&!G.replay
 const pb=won&&!practice&&!series&&!daily&&!G.replay&&(!G.old||s.score>G.old.score)
 const details=series?'Run · '+scoreText(G.run)+' pts':daily?'Daily best · '+scoreText(data.daily[G.date]||0):practice?'Practice · No record saved':
  pb?('Personal best!'+(G.old?'  +'+scoreText(s.score-G.old.score):'')):record(l)?'Best · '+best(l):'No record yet'
 const caption=l.name+(l.phases.length>1?' · Wave '+s.phase+' / '+l.phases.length:'')
 const bonusLine=won?'<small>'+scoreText(s.score-bonus)+' pts + '+s.squad.length+(s.squad.length===1?' cat':' cats')+' × '+scoreText(spare)+'</small>':''
 const tally='<div class="tally">'+cap(caption)+'<strong>'+scoreText(s.score)+' pts</strong>'+bonusLine+
  (!practice?moonAwards(l):'')+'<div class="'+(pb?'personal':'')+'">'+details+'</div></div>'
 const news=[]
 if(G.mode==='campaign'&&!finished&&!G.replay&&!opened){
  const stage=hunts[G.index+1]
  if(won&&available(stage)&&!levelGap(frontier()))news.push('Level '+stage.chapter+'–'+pad(stage.stage)+' open · No more moons needed')
  else news.push(nextGoal())
 }
 if(opened)news.push('Chapter '+pad(opened)+' unlocked · '+regions[opened-1])
 if(G.mastered.length)news.push('Star charm · '+G.mastered.map(i=>heroes[i][0]).join(', '))
 news.push(...G.earned)
 const feed=news.length?'<div class="spoils">'+news.join('　◆　')+'</div>':''
 const victor=heroIcon(intro?G.newHero:G.active,276)+(intro?'<h3>'+heroes[G.newHero][0]+' joins!</h3><p>'+joinLines[G.newHero]+'</p>':
  '<h3>'+heroes[G.active][0]+'</h3><p>'+s.level.phases[s.phase-1].objective+' ✓</p>')
 const retryTip=heroIcon(G.active,154)+'<h3>'+s.reason+'</h3><p>'+l.hint+'</p>'+(G.fail[l.id]>=2?'<small class="advice">'+heroes[l.squad[0]][3]+' Pause to fine-tune your aim.</small>':'')
 const watchBest=record(l)?.moves.length&&!practice&&!series&&!daily?button('Watch best','watch:'+l.id):''
 if(intro||opened||G.mastered.length)sound.effect({type:'unlock'})
 court('results',title,'<div class="verdict"><div class="outcome on">'+(won?victor:retryTip)+'</div>'+tally+'</div>'+feed,
  row(button(G.mode==='campaign'?'Map':'Back','leave'),watchBest,button(series?'New run':'Retry',G.replay?'live':'retry',won?'br':'prime'),next))
}
function watch(id){
 const l=[...hunts,...levels,...trials,...extras].find(v=>v.id===id)
 if(!available(l)||!record(l)?.moves.length)return
 enter(l,levels.includes(l)?'classic':hunts.includes(l)?'campaign':trials.includes(l)?'trial':'extra',false,record(l).moves)
}
function askReset(erase){
 const series=['rush','endless'].includes(G.mode)
 G.resetFrom=G.scene
 G.aiming=G.drag=false;pointers.clear()
 const title=erase?'Erase slot '+profile.slot+'?':series?'Restart the run?':'Restart this level?'
 const detail=erase?'All progress and the recovery copy for this slot will be erased. This cannot be undone.':
  series?'Your current run will end. Start again from the first fight?':'You’ll lose this attempt. Your best score and moons are safe.'
 renderScreen(erase?'eraseSlot':'restart',wrap('<div role="alertdialog" aria-labelledby="resetTitle" aria-describedby="resetDetail">'+
  '<h2 id="resetTitle">'+title+'</h2><p id="resetDetail">'+detail+'</p>'+
  row(button('Cancel','cancelReset','soft'),button(erase?'Erase slot':'Restart',erase?'confirmErase':'confirmRetry','prime'))+'</div>','confirmPanel'))
 ui.querySelector('[data-act="cancelReset"]').focus({preventScroll:true})
}
function cancelReset(){
 if(G.scene==='eraseSlot')saves()
 else if(G.scene==='restart')G.resetFrom==='pause'?pause():hud()
}
ui.onclick=e=>{
 const b=e.target.closest('button[data-act]');if(!b||b.disabled)return
 if(G.drag&&b.dataset.act!=='heroHelp'){G.drag=G.aiming=false;pointers.clear();return}
 if(b.dataset.act==='sound'){sound.toggle();save();return}
 if(b.dataset.act==='testSound'){sound.test();return}
 sound.init();sound.effect({type:'menu'})
 const [key,arg]=b.dataset.act.split(':'),i=Number(arg)
 const actions={
  pcControls,closeControls,quit:()=>desktopWindow?.close().catch(()=>toast('Use Alt + F4 to quit.')),
  offline:keepOffline,fullscreen:()=>fullscreen(),demoRestart:()=>restartShowcase(),
  more:()=>{G.queuePage=1-G.queuePage;hud()},home,duels,options,map:()=>i?selectStage(i):worldMap(),studio:()=>sceneAssets(openStudio,true),
  classic:()=>classic(i||Math.min(13,1+Math.floor(classicFront()/16))),old:()=>enter(levels[i],'classic'),
  start:()=>enter(hunts[i],'campaign',!authoring),trial:()=>enter(trials[i],'trial',true),duel:()=>pickDuel(i),
  timing:()=>lessonScreen(G.selected),demoTap,pause,resume:hud,retry,choose:()=>choose(i),
  heroHelp,
  aim:()=>{pref.aim=(pref.aim+1)%3;save();options()},begin,prepare,lead:()=>{G.selected=i;sound.effect({type:'pick',index:i});prepare()},
  heroes:()=>collection(i||0),trials:()=>collection(i||0,true),preview:()=>replayLesson(),showcase:()=>toggleShowcase(),
  stars:()=>{data.cosmetics[i]=!data.cosmetics[i];save();collection(i)},
  badges:honors,modes,history:localRecords,practice:playground,yard,daily:()=>challenge(key),rush:()=>challenge(key),endless:()=>challenge(key),
  run:()=>startRun(i),nextRun,ending,credits,guide,lesson:()=>{enter(hunts[0]);intro(true)},leave,watch:()=>watch(arg),live:()=>enter(G.level,G.mode),
  camera:()=>{if(G.manual)resetCamera();else zoom(1.55,890,360);updateDock()},
  plan:planner,fire:()=>applyShot(true),adjust:()=>applyShot(false),
  saves,slot:()=>{if(i!==profile.slot)useProfile(new Profile(i))},export:exportSave,import:()=>$('saveFile').click(),
  restore:()=>{try{replaceSave(profile._db.getItem(profile.backup),'Restore the previous revision')}catch{toast('Recovery storage unavailable.')}},
  reset:()=>askReset(true),cancelReset,
  confirmRetry:()=>{if(G.scene==='restart')restartAttempt()},
  confirmErase:()=>{if(G.scene==='eraseSlot'){if(profile.reset())useProfile(profile);else toast(profile.warning)}}
 }
 actions[key]?.()
}
ui.onchange=e=>{
 const el=e.target,k=el.dataset.opt
 if(k){
  pref[k]=el.type==='checkbox'?el.checked:+el.value;save();sound.init();sound.tune(0,pref)
  document.body.classList.toggle('noMotion',!pref.motion)
 }
 if(el.id==='pHero'){$('picon').innerHTML=heroIcon(+el.value,320);$('phint').textContent=heroes[+el.value][3];paintHeads()}
}
