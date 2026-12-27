// Keep disabled controls and the simulation gate in agreement.
const button=(label,cmd,cls='br')=>'<button class="'+cls+'" data-act="'+cmd+'">'+label+'</button>'
const gated=(allowed,...args)=>allowed?button(...args):button(...args).replace('<button ','<button disabled ')
const duelLevel=i=>i>=14?extras[i-14]:hunts[(i===13?6:i)*6+5]
const portrait=(i,size=90,k='boss')=>'<canvas width="'+size+'" height="'+size+'" data-head="'+k+'" data-index="'+i+'" aria-label="'+(k==='hero'?heroes[i][0]:foes[i])+'"></canvas>'
function paintHeads(){
 for(const cv of ui.querySelectorAll('[data-head]')){
  const c=cv.getContext('2d'),m=cv.width/2
  if(cv.painted&&(cv.dataset.head!=='hero'||cv.closest('.crest')||cv.closest('.queue')&&!cv.closest('.on')))continue
  cv.painted=true
  c.clearRect(0,0,m*2,m*2)
  const i=+cv.dataset.index,hero=cv.dataset.head==='hero',r=m*(hero?(cv.closest('.crest')?.66:.45):.84)
  if(hero)signature(c,i,m,m,r,G.anim,{...pref,quiet:!cv.closest('.on')})
  drawHead(c,cv.dataset.head,i,m,m,r,G.anim)
 }
}
window.addEventListener('portraitschange',()=>{for(const cv of ui.querySelectorAll('[data-head]'))cv.painted=false;paintHeads()})
function renderScreen(scene,s){
 document.body.classList.toggle('noMotion',!pref.motion)
 if(scene!=='play'&&!profile.warning)toast('')
 const resize=isWideMenu(G.scene)!==isWideMenu(scene)||arenaScene(G.scene)!==arenaScene(scene)
 G.scene=scene;if(resize)fit()
 guardBack()
 ui.innerHTML=s+(authoring?'<small class="dev">Authoring · temporary progress</small>':'')
 if(!$('demo'))G.lesson=null
 sceneAssets(()=>{paintHeads();demoFrame()})
 sound.tune(scene==='home'||scene==='options'?0:G.level?.boss&&['play','pause','plan','intro','prepare','heroHelp'].includes(scene)?1:[0,2,3][G.chapter%3],pref)
}
const wrap=(s,cls='')=>'<div class="veil"><div class="panel '+cls+'">'+s+'</div></div>'
const row=(...s)=>'<div class="row">'+s.join('')+'</div>'
const cap=s=>'<div class="cap">'+s+'</div>'
const heading=(name,left=button('Home','home'),right='')=>'<div class="spread">'+left+'<h2>'+name+'</h2>'+right+'</div>'
const marks=n=>[1,2,3].map(j=>'<i class="moon '+(j<=n?'full':'')+'"></i>').join('')
const record=l=>data.records[l.id]
const best=l=>record(l)?scoreText(record(l).score)+' pts · '+record(l).remaining+' spare'+(record(l).time?' · '+record(l).time+' s':''):'No record yet'
const heroIcon=(i,n=100)=>portrait(i,n,'hero')
const moonGap=n=>n+' more '+(n===1?'moon':'moons')
function nextGoal(n=frontier()){
 const level=hunts[n],next=hunts[n+1]
 if(!level)return 'Moon Road complete'
 const blocked=levelGap(n)
 if(blocked)return moonGap(blocked)+' for Chapter '+pad(level.chapter)
 if(!next)return 'Clear the final boss'
 const need=levelGap(n+1),name=next.stage===1?'Chapter '+pad(next.chapter):'Level '+next.chapter+'–'+pad(next.stage)
 return need?moonGap(need)+' for '+name:'Clear '+level.chapter+'–'+pad(level.stage)+' for '+name
}
function stageButton(n){
 const current=frontier(),need=levelGap(current)
 if(need)return button('Earn '+moonGap(need),'map','prime')
 if(G.openedChapter&&current<hunts.length)n=current
 return gated(available(hunts[n]),'Next stage','start:'+n,'prime')
}
// The title uses the same photographs and brush lettering as the arena.
// Icons share a 64-unit grid, with one silhouette per destination.
const menuArt={
 bell:'<circle cx="32" cy="51" r="9" fill="#ec6b28"/><circle cx="32" cy="10" r="6" fill="#ffbb55"/><path fill="#ffbb39" d="M8 49Q14 41 14 30C14 4 50 4 50 30Q50 42 56 49Z"/><path fill="none" stroke="#fff2b1" stroke-width="5" d="M21 32Q20 23 29 19M15 44H49"/>',
 crown:'<path fill="#ffa742" d="M5 17L22 28 32 7 42 28 59 17 51 54H13Z"/><path fill="#f14239" d="M24 34L32 24 40 34 32 44Z"/><path stroke="#fff5a2" d="M15 48H49"/>',
 infinity:'<path id="loop" d="M32 32C5 -14 -9 78 32 32S72 78 32 32Z" fill="none" stroke-width="14"/><use href="#loop" stroke="#ffd667" stroke-width="8"/>',
 map:'<path fill="#ffcb78" d="M5 17 23 9 41 16 59 8V47L41 56 23 49 5 57Z"/><path fill="#cf7338" d="M23 9 41 16V56L23 49Z"/><path stroke="#76373b" stroke-dasharray="3 5" fill="none" d="M11 44Q12 24 27 34T49 27"/><path fill="#f24c33" d="M50 8C36 5 33 21 47 32 60 24 64 10 50 8Z"/><circle cx="49" cy="17" r="4" fill="#ffedaf" stroke="none"/>',
 heroes:'<path fill="#ffac53" d="M9 28 7 7 23 16Q32 13 41 16L57 7 55 28C76 65 -12 65 9 28Z"/><path fill="#fff2c9" stroke="none" d="M10 39Q18 32 24 39L32 35 40 39Q51 31 55 40C54 57 11 57 10 39"/><path stroke-width="4" d="m16 28 9 3m14 0 9-3M30 37h4"/><path fill="none" d="M26 43q5 2 6-3 2 5 6 3M3 35l10 2M2 43l10-2M51 37l10-2M52 41l10 2"/>',
 modes:'<g id="sword"><path fill="#caecff" d="m8 5 11 3 31 34-8 7L10 16Z"/><path stroke="#7398be" stroke-width="2" d="m15 13 28 30"/><path fill="#d93c38" d="m43 49 6-6 12 12-6 6Z"/><path stroke-width="10" d="m37 51 14-14"/><path stroke="#ffd262" stroke-width="5" d="m37 51 14-14"/></g><use href="#sword" transform="translate(64) scale(-1 1)"/>',
 practice:'<circle cx="29" cy="35" r="25" fill="#f26242"/><circle cx="29" cy="35" r="17" fill="#fff1bd"/><circle cx="29" cy="35" r="9" fill="#df3827"/><path fill="#ffd262" d="M30 35 48 17 49 9 59 3 58 12 63 15 54 23 47 22Z"/>',
 badges:'<path stroke-width="7" stroke="#ef903f" fill="none" d="M17 17H6Q7 35 24 34M47 17H58Q57 35 40 34"/><path fill="#ffc441" d="M26 37H38L36 48 46 52V57H18V52L28 48Z"/><path fill="#ffcb4e" d="M12 8H52Q51 42 32 43 13 42 12 8Z"/><path fill="none" stroke="#fff2ae" stroke-width="4" d="M16 12H46M19 18Q20 26 23 30"/><path stroke="none" fill="#c55e21" d="M38 16A10 10 0 1 0 43 31Q28 33 38 16"/>',
 options:'<path fill="#ffe2a3" d="M26 5H38L40 12 46 15 53 13 59 23 54 29V35L59 41 53 51 46 49 40 52 38 59H26L24 52 18 49 11 51 5 41 10 35V29L5 23 11 13 18 15 24 12Z"/><circle cx="32" cy="32" r="11" fill="#18233b"/>',
 sound:'<path fill="#ffe2a3" d="M6 24H17L32 10V54L17 40H6Z"/><g fill="none" stroke="#ffe2a3" stroke-width="5"><path class="waves" d="M41 22Q50 32 41 42M49 13Q66 32 49 51"/><path class="silent" d="m42 24 15 16m0-16L42 40"/></g>',
 saves:'<g fill="#ffdf91" stroke="none"><ellipse cx="12" cy="24" rx="7" ry="9" transform="rotate(-25 12 24)"/><ellipse cx="26" cy="14" rx="7" ry="10"/><ellipse cx="42" cy="15" rx="7" ry="10"/><ellipse cx="54" cy="26" rx="7" ry="9" transform="rotate(25 54 26)"/><path d="M32 26C22 26 7 44 14 53S25 54 32 54 47 61 51 52 42 26 32 26"/></g>'
}
function menuIcon(key){
 return '<svg aria-hidden="true" viewBox="0 0 64 64" width="56" height="56" stroke="#271724" stroke-width="3" stroke-linejoin="round" stroke-linecap="round">'+menuArt[key]+'</svg>'
}
function home(){
 G.chapter=12;G.arena=G.sim=G.replay=null;toast('')
 const next=frontier(),done=next===hunts.length,l=hunts[Math.min(next,hunts.length-1)]
 G.titleHero=next?joins.filter(v=>v<=next).length-1:0
 const need=levelGap(next)
 const playLabel=done||need?'Moon road':next?'Continue':'First flight'
 const note=done?'Dawn restored':need?nextGoal(next):('Level '+l.chapter+'–'+pad(l.stage)+' · '+l.name)
 const nav=[['map','Moon road'],['heroes','Heroes'],['modes','Challenges'],['practice','Practice'],['badges','Honors']]
 renderScreen('home',`<div class="home">
 <canvas id="castArt" width="700" height="550" aria-hidden="true"></canvas>
 <div class="wordmark">
 <h1 aria-label="Smug Cats"><span>Smug</span><span>Cats</span></h1>
 <svg class="whiskers" viewBox="0 0 560 82" aria-hidden="true"><path id="whisker" d="M77 40 6 5 15 22ZM67 54 0 46 12 59ZM83 65 27 72 23 82Z"/><use href="#whisker" transform="translate(560) scale(-1 1)"/></svg>
 <div class="subtitle">The Thirteen Moons</div></div>
 <div class="launchMenu">
 <button data-act="${done||need?'map':'start:'+next}" class="prime launchGame"><svg viewBox="0 0 48 48" width="42" height="42" aria-hidden="true"><path fill="#fff0b7" d="M8 7Q8 1 14 5L42 21Q47 24 42 27L14 44Q8 47 8 41Z"/></svg>${playLabel}</button>
 <div class="loc">${note}</div>
 </div>
 <button class="profileBadge" data-act="saves" aria-label="Saves, slot ${profile.slot}, ${total()} moons"><span>${menuIcon('saves')}</span>Slot ${profile.slot}<i class="crescent"></i>${total()}</button>
 <div class="utilities">${desktopWindow?button('F1 · Controls','pcControls','pcButton'):''}<button data-act="sound" aria-label="${sound.label()}" title="${sound.label()}">${menuIcon('sound')}</button><button data-act="options" aria-label="Options" title="Options">${menuIcon('options')}</button>${desktopWindow?button('Quit','quit','pcButton'):''}</div>
 <nav class="destinations" aria-label="Game menu">${nav.map(([key,label])=>button(menuIcon(key)+label,key,'destination')).join('')}</nav>
 </div>`)
 if(profile.warning)toast(profile.warning,6000)
}
const regions=['Village','Web forest','Marsh','Cliffs','Caverns','Railway','Lanterns','River','Temple','Courtyard','Lotus','Fortress','Sunrise']
function road(points,items){
 let d='M'+points[0]
 for(let j=1;j<points.length;j++){
  const [x,y]=points[j-1],[a,b]=points[j]
  d+=' C'+(Math.abs(y-b)>160&&x>1120?[x+95,y+30,a+130,b-16,a,b]:[(x+a)/2,y,(x+a)/2,b,a,b])
 }
 return '<svg width="1280" height="720" class="route" aria-hidden="true"><path id="trail" d="'+d+'" fill="none" stroke="#1a1529" stroke-width="12"/><path d="'+d+'" stroke="#f6c379" stroke-width="4" stroke-dasharray="6 6" fill="none"/></svg>'+
 points.map(([x,y],j)=>items(j).replace('<button ','<button style="left:'+x+'px;top:'+y+'px" ')).join('')
}
const roadLock='<svg viewBox="0 0 50 58" class="roadLock" aria-hidden="true"><path d="M11 28V18A14 14 0 0 1 39 18V28" fill="none" stroke="#25162b" stroke-width="12"/><path d="M11 28V18A14 14 0 0 1 39 18V28" fill="none" stroke="#ffe4a5" stroke-width="6"/><rect x="4" y="22" width="42" height="32" rx="7" fill="#f9b75c" stroke="#271731" stroke-width="4"/><path d="M8 33Q8 26 15 26H42" fill="none" stroke="#fff2b5" stroke-width="3"/><path d="M22 39a5 5 0 1 1 6 0l1 7h-8Z" fill="#372037"/></svg>'
const roadArrow='<svg width="42" height="42" viewBox="0 0 42 42" aria-hidden="true"><path d="M23 5 3 21 23 37V27H39V15H23Z" fill="#ffdf93" stroke="#28182a" stroke-width="3" stroke-linejoin="round"/></svg>'
const crescent='<i class="crescent" aria-hidden="true"></i>'
const roadTotal=(n,max)=>'<div class="roadTotal" aria-label="'+n+' of '+max+' moons">'+crescent+n+' <span>/ '+max+'</span></div>'
function roadHeader(title,back,moons){
 const homeLink='<button data-act="home" class="roadBack homeLink" aria-label="Home"><svg width="44" height="44" viewBox="0 0 48 48" aria-hidden="true"><path fill="#ffdf93" stroke="#28182a" stroke-width="3" stroke-linejoin="round" d="M3 23 24 4 45 23H40V43H29V29H19V43H8V23Z"/></svg></button>'
 return '<header><nav>'+(back?homeLink:'')+button(roadArrow+(back?'Road':'Home'),back?'map':'home','roadBack')+'</nav>'+
 '<div class="roadTitle">'+(back?'<small>CHAPTER '+pad(back)+'</small>':'')+'<h1>'+title+'</h1></div>'+moons+'</header>'
}
// A single small texture covers all the chapter seals and the stage previews.
// Decoding is independent of navigation and never holds the controls hostage.
let roadTexture
function paintRoad(){
 if(!roadTexture){
  roadTexture=new Image()
  roadTexture.src=pack.thumbs
 }
 const board=ui.querySelector('.journey')
 const paint=()=>{
  if(!board.isConnected)return
  for(const cv of board.querySelectorAll('[data-land]')){
   const i=Number(cv.dataset.land)
   cv.getContext('2d').drawImage(roadTexture,i%8*144,Math.floor(i/8)*144,144,144,0,0,144,144)
  }
  for(const cv of board.querySelectorAll('[data-fort]'))Arena.preview(cv.getContext('2d'),hunts[+cv.dataset.fort],roadTexture)
 }
 if(roadTexture.complete&&roadTexture.naturalWidth)paint()
 else roadTexture.decode().then(paint,()=>{roadTexture=null})
}
// Prefer stages with two recoverable moons, then earlier encounters.
function moonReplay(){
 return hunts.find(l=>record(l)?.moons===1)||hunts.find(l=>record(l)?.moons===2)
}
function worldMap(){
 const n=frontier(),ch=chapterOf(n),need=levelGap(n),earned=total()
 const replay=need?moonReplay():null,here=replay?.chapter||ch
 G.chapter=here
 const points=[[112,238],[288,193],[464,234],[640,192],[816,231],[992,188],[1168,232],
  [1090,426],[900,468],[715,422],[530,464],[345,422],[155,464]]
 const islands=road(points,i=>{
  const a=i*6,open=available(hunts[a]),won=beat(a+5),gate=levelMoons[a],need=levelGap(a,earned)
  const count=total(hunts.slice(a,a+6))
  const cost=gate+' campaign moons required, '+(open?'open, '+count+' of 18 collected':need?moonGap(need)+', clear earlier chapters':'moons met, clear previous boss')
  const face='<canvas data-land="'+i+'" width="144" height="144"></canvas>'
  const status='<span class="sealCount '+(need?'':'met')+'">Unlock '+crescent+gate+(need?'':' ✓')+'</span>'
  const tally=open?'<span class="sealTally">'+count+'/18</span>':''
  const seal='<span class="seal">'+face+(!open?roadLock:won?'<b>✓</b>':'')+tally+'<strong>'+pad(i+1)+'</strong></span>'
  return gated(open,seal+'<span class="place">'+regions[i]+'</span>'+status,'map:'+(i+1),'stop '+(here===i+1?'current':won?'cleared':''))
   .replace('<button ','<button aria-label="Chapter '+(i+1)+', '+regions[i]+', '+cost+'" ')
 })
 const goal=nextGoal(n)
 renderScreen('map','<section class="journey">'+roadHeader('Moon Road',0,roadTotal(earned,234))+
 '<div class="itinerary">'+islands+'</div><footer>'+button(menuIcon('modes')+'Demon duels','duels','roadAlt')+
 '<div class="roadProgress">'+goal+(need?'':'<div class="roadClears">'+n+' / 78 cleared <progress value="'+n+'" max="78"></progress></div>')+'</div>'+
 button((need?'Replay':'Chapter')+' '+pad(here)+'  ›','map:'+here,'prime roadAction')+'</footer></section>')
 paintRoad()
}
function selectStage(ch){
 const a=(ch-1)*6
 if(!available(hunts[a]))return worldMap()
 G.map=G.chapter=ch
 const list=hunts.slice(a,a+6),next=ch+1,n=frontier(),blocked=levelGap(n),earned=total()
 const cards=list.map((l,j)=>{
  const open=available(l),here=a+j===n||!!blocked&&l===moonReplay(),score=record(l)?.moons||0
  const gate=levelMoons[a+j],need=levelGap(a+j,earned)
  const state=open?'✓':need?moonGap(need):'Clear '+pad(j)
  const requirement='<span class="levelCost '+(need?'':'met')+'">'+crescent+gate+' total · '+state+'</span>'
  const label='Level '+(j+1)+', '+l.name+(l.boss?', boss':'')+', '+gate+' campaign moons required, '+(open?'open, '+score+' of 3 moons':'locked, '+state)
  const boss=l.boss?'<div class="rival">'+portrait(ch-1,116)+(ch===7?portrait(13,116):'')+'</div>':''
  const thumb='<canvas class="fort" data-fort="'+(a+j)+'" width="480" height="216"></canvas>'
  const gain=score&&score<3&&blocked
  const tag=l.boss?'<span class="bossFlag">BOSS</span>':gain?'<span class="bossFlag">+'+(3-score)+' ☾</span>':''
  return gated(open,'<div class="postcard" style="--crop:'+j*20+'%">'+thumb+boss+'</div>'+
   '<strong>'+pad(j+1)+'</strong>'+tag+requirement+(open?'':roadLock)+
   '<div class="caption">'+l.name+'<span class="grade">'+marks(score)+'</span></div>',
   'start:'+(a+j),'encounter '+(l.boss?'showdown ':'')+(here?'current':'')).replace('<button ','<button aria-label="'+label+'" ')
 }).join('')
 const nextOpen=available(hunts[a+6])
 const goal=blocked||ch===chapterOf(n)?nextGoal(n):''
 const quota=ch<13&&!nextOpen?'Chapter '+pad(next)+' · '+levelMoons[a+6]+' moons + boss clear':''
 const target=goal+(quota?'<small>'+quota+'</small>':'')
 const prev=gated(ch>1,roadArrow+'Previous','map:'+(ch-1),'roadAlt')
 const forward=ch<13?gated(nextOpen,'Next'+(nextOpen?roadArrow:roadLock),'map:'+next,'roadAlt forward'):button('Moon road','map','roadAlt')
 renderScreen('select','<section class="journey chapter">'+roadHeader(chapters[ch-1].name,ch,'<div class="chapterTotals">'+roadTotal(earned,234)+'<small>Chapter · '+total(list)+' / 18</small></div>')+
  '<div class="encounters">'+cards+'</div><footer>'+prev+'<div class="roadProgress">'+(target||chapters[ch-1].boss)+'</div>'+forward+'</footer></section>')
 const board=ui.querySelector('.encounters'),im=sky(ch-1)
 const decorate=()=>{if(board.isConnected)board.style.setProperty('--scene','url("'+im.src+'")')}
 if(im.complete&&im.naturalWidth)decorate()
 else im.loaded.then(decorate,()=>{})
 paintRoad()
}
// Secondary destinations share the road's header and an anchored action row.
function court(scene,title,body,actions='',right='',back='home'){
 const left=button(roadArrow+(back==='home'?'Home':'Back'),back,'roadBack')
 renderScreen(scene,'<section class="court '+scene+'"><header>'+left+'<div class="roadTitle"><h1>'+title+'</h1></div>'+right+'</header>'+
  '<div class="courtBody">'+body+'</div>'+(actions?'<footer>'+actions+'</footer>':'')+'</section>')
}
function duels(){
 G.chapter=12
 const list=[0,1,2,3,4,5,6,13,7,8,9,10,11,12,14,15].map(i=>{
  const l=duelLevel(i),open=available(l)
  const status=!open?(i>=14?'Clear Ch. '+(i-4):'Reach '+l.chapter+'–06'):record(l)?scoreText(record(l).score)+' pts':'Challenge'
  return gated(open,portrait(i,110)+'<span>'+foes[i]+'<small>'+(!open?roadLock:'')+status+'</small></span>','duel:'+i,'duel')
 }).join('')
 court('duels','Demon duels','<div class="duelGrid">'+list+'</div><p>Daki and Gyutaro fight together. Kaigaku and Nakime are optional.</p>','',button('Moon road','map','roadBack'))
}
function pickDuel(i){enter(duelLevel(i),i>=14?'extra':'campaign',!authoring)}
const joinLines=[
 'Volunteered before hearing the word “launch”.',
 'A fire hazard with impeccable table manners.',
 'Already there. Still screaming.',
 'Two swords. No idea which end is breakfast.',
 'Has been waiting so quietly nobody noticed.',
 'Brought flowers. Do not eat the flowers.',
 'The toast is done. So is the kitchen.',
 'Insists the explosions are in tune.',
 'Tied the entire squad together for safety.',
 'Was here earlier, apparently.',
 'The sling has filed a formal complaint.',
 'Has been banned from three leaf piles.',
 'Took the scenic route. Twice.'
]
function collection(i=0,trial=false){
 const open=unlocked(i),l=trials[i],earned=!!record(l)||data.mastery[i]>=5
 const [name,ability,color]=heroes[i],tab=trial?'trials:':'heroes:'
 G.focus=i;G.chapter=i+1;G.demo=G.anim
 const roster=heroes.map(([n,,tint],j)=>{
  const sealed=!unlocked(j)
  return `<button data-act="${tab+j}" class="crest${j===i?' chosen':''}${sealed?' sealed':''}" style="--tint:${tint}"
   aria-label="${n}${sealed?', locked':''}" aria-pressed="${i===j}">${heroIcon(j,152)}${sealed?roadLock:record(trials[j])?'<b>◆</b>':''}</button>`
 }).join('')
 const mastery=earned?'Star charm earned':'Mastery · '+data.mastery[i]+' / 5'
 const title=trial?'Mastery trials':'Heroes'
 const medal=record(l)?.moons||0
 const status=!open?'Joins at '+hunts[joins[i]].chapter+'–'+pad(hunts[joins[i]].stage):trial?(medal?marks(medal)+' '+scoreText(record(l).score)+' pts':l.name):mastery
 const extra=trial?(record(l)?.moves.length?button('Watch best','watch:trial-'+i):''):gated(earned,'Stars '+(data.cosmetics[i]?'on':'off'),'stars:'+i)
 const play=open?button(trial?'Start trial':'Solo trial','trial:'+i,'prime')+extra:button('Moon Road','map','prime')
 renderScreen(trial?'trials':'heroes',`<section class="dojo" style="--aura:${color}">
  <header>${button(roadArrow+'Home','home','roadBack')}
   <h1>${title}</h1>
   <nav>${button(menuIcon('practice'),'practice','square').replace('<button ','<button aria-label="Practice" ')}
   ${button(menuIcon('badges'),'badges','square').replace('<button ','<button aria-label="Honors" ')}
   ${button(trial?'Heroes':'Mastery',trial?'heroes:'+i:'trials:'+i,'roadBack')}</nav>
  </header>
  <div class="champion">
   <div class="effigy on">${heroIcon(i,384)}</div>
   <h2>${name}</h2>
   <div class="rank">${status}</div>
   <div class="choice">${play}</div>
  </div>
  <div class="theatre">
   <div class="technique"><h3>${ability}</h3><span>${lessons[i][0]}</span></div>
   ${lessonCanvas(i,true)}
   <div class="instruction">${lessons[i][1]}</div>
   <div class="transport">
    <button id="showcaseControl" class="br" data-act="showcase">Watch demo</button>
    ${button('Replay','demoRestart')}${button('Replay lesson','preview','prime')}
   </div>
  </div>
  <nav class="scrollCast" aria-label="Select a hero">${roster}</nav>
 </section>`)
}
function intro(manual=false){
 const l=G.level,ch=chapters[l.chapter-1],i=G.selected,n=G.index
 const kind=G.mode==='campaign',teach=manual||!familiarCat(i)
 G.focus=i;G.demo=G.anim;G.repeatCoach=manual
 const lesson=!l.boss&&teach
 const art=l.boss?'<div class="rivals">'+portrait(l.chapter-1,226)+(l.chapter===7?portrait(13,226):'')+'</div><p>“'+ch.taunt+'”</p>':
  lesson?lessonCanvas(i)+'<p>'+(n===0?'Pull left and release. Tap in flight at the ring.':lessons[i][1])+'</p>':heroIcon(i,336)
 const title=l.boss?ch.boss:l.name
 const chapter=kind?'Level '+l.chapter+'–'+pad(l.stage):l.id
 const lead=l.boss?'“'+ch.retort+'”':lesson?heroes[i][0]+' · '+heroes[i][1]:kind&&l.stage===1?ch.name:heroes[i][1]
 const task=l.armor?l.hint:l.phases[0].objective
 court('intro',title,'<div class="briefing"><div class="on">'+art+'</div><div>'+cap(chapter+(l.boss?' · '+l.name:''))+
 (l.boss?'<div class="answer">'+heroIcon(i,118)+'</div>':'')+'<h3>'+lead+'</h3><p>'+task+'</p><small>'+(kind?nextGoal()+' · ':'')+'3 moons at '+scoreText(l.medals[2])+' pts</small></div></div>',
 row(button(l.fixed?'Squad':'Choose squad','prepare'),button('To sling','begin','prime')))
}
function begin(){
 if(!authoring&&!data.tutorials.includes(G.level.id)&&['campaign','trial','extra'].includes(G.mode)){data.tutorials.push(G.level.id);save()}
 hud()
}
function prepare(){
 const l=G.level,s=G.sim,picks=[...new Set(s.squad)]
 const lineup=picks.map(i=>{
  const label=heroIcon(i,128)+heroes[i][0]+'<b>×'+s.squad.filter(j=>i===j).length+'</b>'
  return gated(!l.fixed,label,'lead:'+i,'pick'+(i===G.selected?' on':'')).replace('<button ','<button aria-pressed="'+(i===G.selected)+'" ')
 }).join('')
 court('prepare',l.fixed?'Fixed squad':'Choose a lead',
 '<p>'+l.name+' · '+s.level.phases[s.phase-1].objective+'</p><div class="lineup'+(picks.length>7?' fullTeam':'')+'">'+lineup+'</div>'+
 '<p><b class="gold">'+heroes[G.selected][1]+'</b> · '+lessons[G.selected][1]+'</p>',
 row(button('Try the timing','timing'),button('To sling','begin','prime')))
}
function ending(){
 G.chapter=1
 const band=heroes.map((_,i)=>heroIcon(i,180))
 renderScreen('ending','<div class="dawn court"><div class="choir">'+row(...band.slice(0,7))+row(...band.slice(7))+'</div>'+
 '<h1>At last, breakfast.</h1><p>The sun returns. Thirteen heroes settle into the same patch of light.</p><p>By unanimous vote, breakfast is postponed until after the nap.</p>'+
 row(button('Moon road','map'),button('Credits','credits','prime'))+'</div>')
}
function credits(){
 court('credits','Smug Cats','<div class="brief">'+heroIcon(3,196)+cap('The Thirteen Moons')+
 '<p>Original concept, photographs and demon portraits supplied by the game creator.</p><p>Physics by Planck.js · Original score made with Sound · Landscapes made with GPT Images</p><small>Permanent Marker · Alegreya · Nunito Sans</small></div>',
 row(button('Honors','badges'),button('Challenges','modes','prime')))
}

function classic(ch=1){
 G.chapter=ch
 const a=(ch-1)*16
 const points=Array.from({length:16},(_,j)=>[114+((j<6?j:j<11?10.5-j:j-10.5))*199,194+Math.floor((j+(j>=11?1:0))/6)*153+22*Math.sin(j*1.75)])
 renderScreen('classic','<div class="atlas"><div class="top">'+heading('Classic · '+chapters[ch-1].name,button('‹ Back','modes'),button('Home','home'))+'</div>'+
 road(points,j=>{
  const l=levels[a+j]
  return gated(available(l),pad(j+1)+'<span class="tag">'+l.name+'</span><span class="rating">'+marks(record(l)?.moons||0)+'</span>','old:'+(a+j),'pin '+(a+j===classicFront()?'here':''))
 })+'<div class="foot spread">'+gated(ch>1,'‹ Prev','classic:'+(ch-1))+'<div class="mapCount">Classic records · '+total(levels)+' / 624 moons</div>'+gated(ch<13&&available(levels[a+16]),'Next ›','classic:'+(ch+1))+'</div></div>')
}

function lessonScreen(i){
 G.focus=i
 court('timing',heroes[i][1],'<div class="briefing"><div>'+lessonCanvas(i)+'</div><div>'+
  cap(heroes[i][0])+'<h3>'+lessons[i][0]+'</h3><p>'+lessons[i][1]+'</p><small>Tap the ring to practice. The shot waits for you.</small></div></div>',
  row(button('Squad','prepare'),button('Try again','preview'),button('To sling','begin','prime')))
}
