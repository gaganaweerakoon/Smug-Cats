// Keep disabled controls and the simulation gate in agreement.
const button=(label,cmd,cls='br')=>'<button class="'+cls+'" data-act="'+cmd+'">'+label+'</button>'
const gated=(allowed,...args)=>allowed?button(...args):button(...args).replace('<button ','<button disabled ')
const duelLevel=i=>i>=14?extras[i-14]:levels[(i===13?6:i)*16+15]
const portrait=(i,size=90,k='boss')=>'<canvas width="'+size+'" height="'+size+'" data-head="'+k+'" data-index="'+i+'" aria-label="'+(k==='hero'?heroes[i][0]:foes[i])+'"></canvas>'
function paintHeads(){
 for(const cv of ui.querySelectorAll('[data-head]')){
  const c=cv.getContext('2d'),m=cv.width/2
  c.clearRect(0,0,m*2,m*2)
  const i=+cv.dataset.index,hero=cv.dataset.head==='hero',r=m*(hero?.45:.84)
  if(hero)signature(c,i,m,m,r,G.anim,{...pref,quiet:!cv.closest('.on')})
  drawHead(c,cv.dataset.head,i,m,m,r,G.anim)
 }
}
window.addEventListener('portraitschange',paintHeads)
function screen(scene,s){
 G.scene=scene;ui.innerHTML=s+(authoring?'<small class="dev">Authoring · temporary progress</small>':'');paintHeads()
 sound.tune(scene==='home'?0:G.level?.boss&&scene==='play'?1:[0,2,3][G.chapter%3],pref)
}
function home(){
 G.chapter=12;G.sim=null;toast('')
 const n=Math.min(207,frontier())
 screen('home','<div class="home"><h1 class="logo">Smug Cats</h1><div class="subtitle">THE THIRTEEN MOONS</div>'+
 button(frontier()?'Continue':'First flight','start:'+n,'prime')+
 '<div class="loc">'+levels[n].id+' · '+levels[n].name+'</div></div><div class="nav">'+
 button('Chapters','map')+button('Demon duels','duels')+button('Mastery','trials')+button('Portraits','studio')+button('Options','options')+'</div>')
}
function selectStage(ch=G.map){
 G.map=G.chapter=ch
 if(!available(levels[(ch-1)*16]))return selectStage(chapterOf(frontier()))
 const a=(ch-1)*16,l=levels.slice(a,a+16)
 screen('select','<div class="veil"><div class="panel large"><div class="spread">'+button('‹ Prev','map:'+(ch===1?13:ch-1))+
 '<div><div class="cap">Chapter '+pad(ch)+' · '+total(l)+' / 48 moons</div><h3>'+chapters[ch-1].name+'</h3></div>'+button('Next ›','map:'+(ch%13+1))+
 '</div><div class="stageList">'+l.map((v,i)=>gated(available(v),(v.boss?portrait(ch-1,64)+(ch===7?portrait(13,64):''):'<b>'+pad(i+1)+'</b>')+
 '<span>'+v.name+(data.records[v.id]?' · '+data.records[v.id].moons+'★':'')+'</span>','start:'+(a+i),'stageEntry')).join('')+
 '</div><div class="spread">'+button('Home','home')+'<small>'+chapters[ch-1].boss+' · Campaign</small>'+button('Duels','duels')+'</div></div></div>')
}
function pickDuel(i){
 const l=i>=14?extras[i-14]:levels[(i===13?6:i)*16+15]
 enter(l,i>=14?'extra':'campaign')
}
function duels(){
 G.chapter=12
 screen('duels','<div class="veil"><div class="panel large"><div class="spread">'+button('Home','home')+'<h2>The moon court</h2>'+button('Chapters','map')+'</div>'+
 '<div class="duelGrid">'+[0,1,2,3,4,5,6,13,7,8,9,10,11,12,14,15].map(i=>gated(available(duelLevel(i)),portrait(i,103)+'<span>'+foes[i]+'</span>','duel:'+i,'duel')).join('')+
 '</div><small>Daki and Gyutaro share one duel. Kaigaku and Nakime are special encounters.</small></div></div>')
}
function mastery(){
 screen('trials','<div class="veil"><div class="panel large"><div class="spread">'+button('Home','home')+'<h2>Mastery trials</h2>'+button('Portraits','studio')+'</div><div class="galleryGrid" style="width:100%;margin:40px 0">'+heroes.map(([name],i)=>gated(unlocked(i),portrait(i,95,'hero')+name,'trial:'+i,'portrait')).join('')+'</div><small>Select a hero for a solo challenge.</small></div></div>')
}
function options(){
 screen('options','<div class="veil"><div class="panel"><h2>Options</h2><div class="form">'+Object.entries({music:'Music',sfx:'Effects',ambience:'Ambience',mute:'Mute',low:'Low detail',motion:'Motion',flash:'Flashes',shake:'Shake',contrast:'High contrast',slow:'Slower abilities'}).map(([k,v])=>'<label>'+v+'<input data-opt="'+k+'" '+(typeof pref[k]==='boolean'?'type="checkbox" '+(pref[k]?'checked':''):'type="range" min="0" max="1" step=".05" value="'+pref[k]+'"')+'></label>').join('')+'</div><div class="row">'+button('Aim · '+['Off','Short','Long'][pref.aim],'aim')+button('Portraits','studio')+button('Home','home')+'</div></div></div>')
}
function intro(){hud()}
function hud(){
 const s=G.sim,l=s.level,ready=s.status==='ready',q=Array.from(new Set(s.squad))
 const objective=l.phases[s.phase-1].objective
 screen('play','<div class="hud"><div class="hudtop">'+button('<span aria-label="Pause" style="height:26px;width:20px;border-inline:7px solid currentColor"></span>','pause','square')+button('↻','retry','square')+
 '<div class="ink" style="width:840px"><div class="cap">'+l.id+' · '+l.name+(l.boss?' · Phase '+s.phase+' / '+l.phases.length:'')+'</div><div style="font-size:20px">'+objective+'</div></div><div class="ink" id="score"></div></div>'+
 '<div class="queue">'+(ready?q.map(i=>'<button data-act="choose:'+i+'" aria-label="'+heroes[i][0]+'" '+(l.fixed&&s.squad[0]!==i?'disabled':'')+' class="'+(G.selected===i?'on':'')+'">'+portrait(i,58,'hero')+'<b>'+s.squad.filter(v=>v===i).length+'</b></button>').join(''):'<span>Tap in flight to aim your ability</span>')+'</div>'+
 '<button class="skill '+(ready?'br':'prime')+'" id="power" data-act="skill"></button><div class="stats" id="info"></div></div>')
 updateDock()
}
function updateDock(){
 if(!$('power'))return
 const s=G.sim,h=s.hero,ready=s.status==='ready',i=ready?G.selected:G.active
 $('score').textContent=scoreText(s.score)+' pts'
 $('power').innerHTML=heroes[i][1]+'<small>'+(ready?'How to play':h?.uses?'Activate · '+h.uses:'Used')+'</small>'
 $('power').disabled=!ready&&!h?.uses
 $('info').textContent=s.linkedTimer?'Linked · '+(s.linkedTimer/60).toFixed(1)+'s':ready?'Drag left and release':'Heads left · '+s.squad.length
}
function pause(){
 G.aiming=G.drag=false;pointers.clear()
 screen('pause','<div class="veil"><div class="panel"><h1>'+G.level.name+'</h1><p>'+G.level.hint+'</p><p>'+heroes[G.selected][3]+'</p><small>Pull the head back and release. Tap a target mid-flight to aim your power. Arrow keys adjust aim and strength. Enter launches, Space activates, R retries.</small><div class="row">'+button('Home','home')+button('Restart','retry')+button('Resume','resume','prime')+'</div></div></div>')
}
function results(){
 const s=G.sim
 screen('results','<div class="veil"><div class="panel"><div class="cap">'+G.level.name+'</div><h1>'+(G.won?'Unreasonably smug':'One more throw?')+'</h1>'+
 (G.won?'<div class="medals">'+[1,2,3].map(i=>'<i class="moon '+(G.moons>=i?'full':'')+'"></i>').join('')+'</div>':'<p>'+s.reason+'</p><p>'+G.level.hint+'</p>')+
 '<p>'+scoreText(s.score)+' points · '+s.squad.length+' heads left</p><div class="row">'+button('Home','home')+button('Retry','retry')+(G.won&&G.index>=0&&G.index<207?button('Next stage','start:'+(G.index+1),'prime'):button('Duels','duels'))+'</div></div></div>')
}
ui.onclick=e=>{
 const b=e.target.closest('button[data-act]');if(!b)return
 sound.init();sound.effect({type:'menu'})
 const [key,arg]=b.dataset.act.split(':'),i=Number(arg)
 const actions={home,duels,trials:mastery,options,map:()=>selectStage(i||G.map),studio:()=>openStudio(),start:()=>enter(levels[i]),trial:()=>enter(trials[i],'trial'),duel:()=>pickDuel(i),pause,resume:hud,retry,choose:()=>choose(i),skill:()=>G.sim.status==='ready'?pause():activate(),aim:()=>{pref.aim=(pref.aim+1)%3;save();options()}}
 actions[key]?.()
}
ui.onchange=e=>{const el=e.target,k=el.dataset.opt;if(k){pref[k]=el.type==='checkbox'?el.checked:+el.value;save();sound.tune(0,pref)}}
