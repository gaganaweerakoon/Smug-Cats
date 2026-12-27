// Challenge pools contain unchanged encounters with verified input paths.
function dailyLevel(date){
 const cap=authoring?78:frontier()
 // Keep today's draw stable when a new chapter opens.
 const key='hunt-pool-'+date
 const size=data.challenges[key]||Math.max(1,cap)
 const pool=hunts.slice(0,Math.min(size,Math.max(1,cap))).filter(l=>!l.boss&&available(l))
 let seed=2311
 for(const ch of date)seed=(seed*31+ch.charCodeAt(0))%2147483647
 return pool[seed%pool.length]
}
function modes(){
 G.chapter=6;G.sim=null
 const date=dateKey(),daily=dailyLevel(date),rush=hunts.filter(l=>l.boss&&available(l))
 const tile=(icon,name,sub,cmd,enabled=true)=>gated(enabled,menuIcon(icon)+'<div><h3>'+name+'</h3><span>'+sub+'</span></div>'+(enabled?'':roadLock),cmd,'contest')
 const endless=authoring||frontier()>=6
 court('modes','Challenges','<div class="modegrid">'+
 tile('modes','Demon duels','Face a rival from the road','duels')+
 tile('heroes','Mastery',trials.filter(record).length+' / 13 solo trials','trials')+
 tile('bell','Daily bell',daily.name+'<br>Best '+scoreText(data.daily[date]||0),'daily')+
 tile('crown','Boss rush',rush.length?rush.length+' open · Best streak '+(data.challenges.rushCount||0):'Reach 1–06','rush',rush.length)+
 tile('infinity','Endless',endless?'Best streak '+(data.challenges.endlessCount||0):'Clear Chapter 1','endless',endless)+
 tile('practice','Practice','Build a training arena','practice')+'</div>',
 row(button('Moon road','map'),button('Heroes','heroes'),button('Classic road','classic'),button('Local records','history')),button('Honors','badges','roadBack'))
}
function localRecords(){
 const d=Object.entries(data.daily).sort().reverse().slice(0,7)
 court('history','Local records','<div class="records"><div>'+menuIcon('badges')+
 '<h3>Boss rush</h3>'+scoreText(data.challenges.rush||0)+' pts<h3>Endless</h3>'+scoreText(data.challenges.endless||0)+' pts</div>'+
 '<div><h3>Last seven daily wins</h3>'+(d.map(([date,s])=>'<p>'+date+' <b>'+scoreText(s)+' pts</b></p>').join('')||'Win a daily bell to start your log.')+'</div></div>',
 '',button('Home','home','roadBack'),'modes')
}
function challenge(type){
 G.mode=type;G.seq=G.run=0;G.date=dateKey()
 G.series=hunts.filter(l=>available(l)&&(type==='rush'?l.boss:!l.boss))
 if(type==='endless'){
  // Rise through target count, moving devices and enemy pressure.
  const weight=l=>l.chapter*.4+l.phases[0].objects.reduce((s,o)=>s+Number(!!o.target)*3+Number(!!o.ai)+Number(!!o.move)+Number(!!o.motor),0)
  G.series.sort((a,b)=>weight(a)-weight(b))
  G.series=Array.from({length:Math.min(16,G.series.length)},(_,i)=>G.series[Math.floor(i*(G.series.length-1)/Math.min(15,G.series.length-1))])
 }
 const daily=type==='daily',l=daily?dailyLevel(G.date):G.series[0]
 if(!l)return modes()
 court('challenge',({daily:'Daily bell',rush:'Boss rush',endless:'Endless'})[type],'<div class="brief">'+menuIcon(({daily:'bell',rush:'crown',endless:'infinity'})[type])+cap(daily?G.date:'One loss ends the run')+
 '<p>'+({daily:'One local draw from your road. Replay as often as you like today.',rush:'Face all '+G.series.length+' available finales in order. Each fight brings its own squad.',endless:'Climb through increasingly guarded arenas. After the ascent, the toughest rooms repeat in changing order.'})[type]+'</p>'+
 '<p class="gold">'+l.name+' · '+l.phases[0].objective+'</p><small>Earn points here. Only campaign victories open the road.</small></div>',
 row(type==='rush'?button('No dots','run:1'):'',button('Start','run:0','prime')),'','modes')
}
function startRun(hard){
 G.hard=!!hard
 if(G.mode==='daily'){
  const k='hunt-pool-'+G.date
  if(!data.challenges[k]){data.challenges[k]=authoring?78:Math.max(1,frontier());save()}
  enter(dailyLevel(G.date),'daily')
 }else enter(G.series[0],G.mode)
}
function nextRun(){
 if(!G.won)return
 const n=++G.seq,pool=G.series
 if(n>=pool.length&&G.mode==='endless'){
  const range=Math.min(5,pool.length)
  enter(pool[pool.length-1-((n*37+Math.floor(n/range))%range)],'endless')
 }else if(pool[n])enter(pool[n],G.mode)
 else modes()
}
function selectBox(title,key,list,sel){
 return '<label>'+title+'<select id="'+key+'">'+list.map(([name,v])=>'<option value="'+v+'" '+(sel===v?'selected':'')+'>'+name+'</option>').join('')+'</select></label>'
}
function playground(){
 G.chapter=1
 const {hero=unlocked(G.focus)?G.focus:0,mat='wood',preset=0,aim=pref.aim}=G.practice||{}
 court('practice','Practice yard','<div class="yard"><div><div id="picon" class="on">'+heroIcon(hero,320)+'</div><p id="phint">'+heroes[hero][3]+'</p></div><div class="form">'+
 selectBox('Hero','pHero',heroes.map(([n],i)=>[n,i]).filter(([,i])=>unlocked(i)),hero)+
 selectBox('Structure','pShape',['Tower','Ropes','Dominoes','Guards'].map((s,i)=>[s,i]),preset)+
 selectBox('Material','pMat','wood bamboo reinforced paper clay glass ice glacier stone granite iron steel crystal barrel flesh mirror seal'.split(' ').map(s=>[s,({glacier:'Hardened ice',reinforced:'Reinforced wood',steel:'Reinforced steel'})[s]||s]),mat)+
 selectBox('Aim dots','pAim',['Off','Short','Long'].map((s,i)=>[s,i]),aim)+'</div></div>',
 row('Unlimited retries · No scores saved',button('Launch','yard','prime')),button('Heroes','heroes','roadBack'))
}
function yard(){
 const {hero,mat,preset}=G.practice={hero:+$('pHero').value,mat:$('pMat').value,preset:+$('pShape').value,aim:+$('pAim').value}
 enter(practice(hero,mat,preset),'practice')
}
function honors(){
 const seals=badges.map(([n,d,check])=>'<div class="'+(check()?'earned':'')+'"><i></i><span>'+n+'<small>'+d+'</small></span></div>').join('')
 court('badges','Honors','<div class="honorList">'+seals+'</div><p>'+badges.filter(([,,check])=>check()).length+' / 12 seals · '+total()+' / 234 moons · '+trials.filter(record).length+' / 13 mastery stamps</p>',
 row(button('Challenges','modes'),button('Credits','credits'),gated(frontier()===78,'Ending','ending')),button('Heroes','heroes','roadBack'))
}
function options(){
 const field=([k,v])=>'<label>'+v+'<input data-opt="'+k+'" '+(['music','sfx','ambience'].includes(k)?'type="range" min="0" max="1" step=".05" value="'+pref[k]+'"':'type="checkbox" '+(pref[k]?'checked':''))+'></label>'
 const group=(fields,controls='')=>'<div>'+Object.entries(fields).map(field).join('')+controls+'</div>'
 court('options','Options','<div class="preferences">'+
 group({music:'Music',sfx:'Effects',ambience:'Ambience',mute:'Mute'},button('Test sound','testSound'))+
 group({low:'Low detail · 30 fps',motion:'Motion',flash:'Flashes',shake:'Shake',contrast:'High contrast'})+
 group({slow:'Extra slow flight',haptics:'Haptics'},button('Aim · '+['Off','Short','Long'][pref.aim],'aim')+button(desktopWindow?'Full screen · F11':'Full screen','fullscreen')+button('Portraits','studio'))+'</div>',
 row(button('How to play','guide'),desktopWindow?button('PC controls','pcControls'):'',canCache?button('Keep offline','offline'):'',button('Practice','practice','prime')),button('Saves','saves','roadBack'))
}
function guide(){
 court('guide','How to play','<div class="notes"><div>'+menuIcon('practice')+'<h3>Launch</h3><p>Pull left, follow the dots and release to launch.</p><p>' + (desktopWindow?'Click ? for a hint and your cat’s ability. Click a target in flight to cast. Scroll to zoom.':'Tap ? at the top for a hint and your cat’s ability. Tap a target in flight to cast. Pinch to zoom.') + '</p></div>'+
 '<div>'+menuIcon('modes')+'<h3>Strike</h3><p>Break guards inside towers. Hit gold marks and spare cyan shields.</p><p>On Moon Road, each cat left in reserve adds 1,500 points.</p></div>'+
 '<div>'+menuIcon('options')+'<h3>Controls</h3><p>Arrows aim. Shift fine-tunes. Enter fires, Space casts, 1–9 select. R retries, Esc cancels or pauses.</p><p>Use the D-pad to aim, A to fire, X to cast, B to cancel and Start to pause.</p></div></div>',
 row(button('Options','options'),button('Tutorial','lesson'),button('Practice','practice','prime')))
}
// Keep the current throw intact while the desktop bindings are visible.
function pcControls(){
 if(!desktopWindow||!['home','options','pause','play'].includes(G.scene)||G.scene==='play'&&G.finish)return
 G.controlsFrom=G.scene
 if(G.drag){G.aiming=G.drag=false;G.gesture=null;pointers.clear()}
 const column=(title,bindings)=>'<div><h3>'+title+'</h3>'+bindings.map(([key,action])=>'<p><kbd>'+key+'</kbd>'+action+'</p>').join('')+'</div>'
 court('pcControls','PC controls','<div class="pcKeys">'+
  column('Mouse',[
   ['Drag the cat','Pull left, release to fire'],['Click in flight','Cast at the pointer'],
   ['Right click','Cancel aim or cast in flight'],['Scroll','Zoom at the pointer'],
   ['Drag the view','Pan while zoomed'],['Middle click','Reset the camera']
  ])+column('Keyboard',[
   ['W A S D / arrows','Aim or move target'],['Shift','Fine adjustment'],
   ['Enter','Launch'],['Space','Cast ability'],['Q / E','Cycle cats'],['1 – 9','Select a cat']
  ])+column('Shortcuts',[
   ['H','Hero help and hint'],['P','Precision aim'],['R','Restart prompt'],
   ['Esc','Cancel, pause or go back'],['F11','Toggle full screen'],['Tab / Enter','Navigate menus']
  ])+'</div>',row(button(G.controlsFrom==='play'?'Resume':'Back','closeControls','prime')),'','closeControls')
}
function closeControls(){
 const back={play:hud,pause,options,home}
 ;(back[G.controlsFrom]||home)()
}
function saves(){
 if(authoring)return toast('Temporary session. Reopen without #authoring for saves.')
 const slots=[1,2,3].map(j=>{
  const active=j===profile.slot,r=active?data:new Profile(j).data
  const text=menuIcon('saves')+'<h3>Slot '+j+'</h3>'+Object.keys(r.records).length+' wins'
  return button(text,'slot:'+j,'slot'+(active?' selected':'')).replace('<button ','<button aria-pressed="'+active+'" ')
 })
 court('saves','Local saves',row(...slots)+
 '<h3>Slot '+profile.slot+' · '+frontier()+' / 78 stages · '+total()+' moons</h3><p id="saveState" class="gold"></p>'+
 '<p>Export before moving or updating the game. Import replaces this slot.</p><input hidden type="file" accept=".json,application/json" id="saveFile">',
 row(button('Export','export','prime'),button('Import','import'),button('Restore previous','restore'),button('Reset','reset')),button('Options','options','roadBack'))
 $('saveState').textContent=profile.warning||'Local autosave'
 $('saveFile').onchange=async e=>{
  const file=e.target.files[0],slot=profile
  if(!file)return
  try{
   if(file.size>4000000)throw Error('Save too large')
   const raw=await file.text()
   if(G.scene==='saves'&&slot===profile)replaceSave(raw,'Import this save')
  }catch(err){toast(err.message)}
 }
}
function useProfile(p){
 if(authoring)return
 if(p!==profile&&profile.warning&&!confirm('Leave this slot? Export any unsaved progress first.'))return
 profile=p;data=p.data;pref=data.settings;G.practice=null;G.focus=0;G.fail={}
 try{localStorage.setItem('smug.slot',p.slot)}catch{}
 saves()
}
function replaceSave(raw,label){
 if(!raw)return toast('No previous revision available.')
 if(!confirm(label+' and replace slot '+profile.slot+'?'))return
 try{profile.import(raw);useProfile(profile);toast('Save loaded.')}catch(err){toast(err.message,5500)}
}
function exportSave(){
 try{
  const a=document.createElement('a')
  a.download='Smug-Cats-'+profile.slot+'-'+dateKey()+'.json'
  a.href=URL.createObjectURL(new Blob([profile.export()],{type:'application/json'}));a.click()
  setTimeout(()=>URL.revokeObjectURL(a.href),3000)
 }catch(err){toast(err.message)}
}
