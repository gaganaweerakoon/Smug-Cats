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
 const tile=(name,sub,cmd,enabled=true)=>gated(enabled,'<h3>'+name+'</h3><span>'+sub+'</span>',cmd,'tile')
 screen('modes','<div class="veil"><div>'+heading('Challenge hall',button('Home','home'),button('Honors','badges'))+
 '<div class="modegrid">'+tile('Demon duels','Replay a finale or meet two visiting challengers.','duels')+
 tile('Mastery','Solo trials · '+trials.filter(record).length+' / 13 stamps','trials')+
 tile('Daily bell',date+' · '+daily.name+'<br>Local best '+scoreText(data.daily[date]||0),'daily')+
 tile('Boss rush',rush.length?rush.length+' unlocked · Best streak '+(data.challenges.rushCount||0):'Reach 01-06 to enter','rush',rush.length)+
 tile('Endless','One loss ends the run · Best streak '+(data.challenges.endlessCount||0)+(frontier()<6&&!authoring?'<br>Clear Chapter 1':''),'endless',authoring||frontier()>=6)+
 tile('Practice','Choose a hero, a material and an arena.','practice')+'</div>'+
 row(button('Moon road','map'),button('Heroes','heroes'),button('Classic road','classic'),button('Local records','history'))+'</div></div>')
}
function history(){
 const d=Object.entries(data.daily).sort().reverse().slice(0,7)
 screen('history',wrap(heading('Local records',button('‹ Back','modes'),button('Home','home'))+
 '<p>Boss rush · '+scoreText(data.challenges.rush||0)+' pts &nbsp; Endless · '+scoreText(data.challenges.endless||0)+' pts</p>'+
 cap('Last seven daily wins')+(d.map(([date,s])=>'<p>'+date+' &nbsp; '+scoreText(s)+' pts</p>').join('')||'<p>Win a daily bell to start your log.</p>')))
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
 screen('challenge',wrap(cap(daily?G.date:'One loss ends the run')+'<h1>'+({daily:'Daily bell',rush:'Boss rush',endless:'Endless destruction'})[type]+'</h1>'+
 '<p>'+({daily:'One local draw from your road. Replay as often as you like today.',rush:'Face all '+G.series.length+' available finales in order. Each fight brings its own squad.',endless:'Climb through increasingly guarded arenas. After the ascent, the toughest rooms repeat in changing order.'})[type]+'</p>'+
 '<p class="gold">'+l.name+' · '+l.phases[0].objective+'</p><small>Earn points here. Only campaign victories open the road.</small>'+
 row(button('Back','modes'),...(type==='rush'?[button('No dots','run:1')]:[]),button('Start','run:0','prime'))))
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
 screen('practice',wrap(cap('Unlimited retries · No scores saved')+'<h1>Practice yard</h1><div id="picon">'+heroIcon(hero,144)+'</div><div class="form">'+
 selectBox('Hero','pHero',heroes.map(([n],i)=>[n,i]).filter(([,i])=>unlocked(i)),hero)+
 selectBox('Structure','pShape',['Tower','Ropes','Dominoes','Guards'].map((s,i)=>[s,i]),preset)+
 selectBox('Material','pMat','wood bamboo reinforced paper clay glass ice glacier stone granite iron steel crystal barrel flesh mirror seal'.split(' ').map(s=>[s,({glacier:'Hardened ice',reinforced:'Reinforced wood',steel:'Reinforced steel'})[s]||s]),mat)+
 selectBox('Dots','pAim',['Off','Short','Long'].map((s,i)=>[s,i]),aim)+'</div>'+
 '<p id="phint">'+heroes[hero][3]+'</p>'+row(button('Home','home'),button('Heroes','heroes'),button('Launch','yard','prime')),'large'))
}
function yard(){
 const {hero,mat,preset}=G.practice={hero:+$('pHero').value,mat:$('pMat').value,preset:+$('pShape').value,aim:+$('pAim').value}
 enter(practice(hero,mat,preset),'practice')
}
function honors(){
 screen('badges',wrap(heading('Hall of honors',button('Home','home'),button('Heroes','heroes'))+
 '<div class="badges">'+badges.map(([n,d,check])=>'<div class="'+(check()?'gold':'muted')+'"><b>'+(check()?'◆':'◇')+' '+n+'</b><small>'+d+'</small></div>').join('')+'</div>'+
 '<p>'+badges.filter(([,,check])=>check()).length+' / 12 seals · '+total()+' / 234 moons · '+trials.filter(record).length+' / 13 mastery stamps</p>'+
 row(button('Challenges','modes'),button('Credits','credits'),gated(frontier()===78,'Ending','ending')),'large'))
}
function options(){
 screen('options',wrap(heading('Options',button('Home','home'),row(button('Test sound','testSound'),button('Saves','saves')))+'<div class="form">'+Object.entries({music:'Music',sfx:'Effects',ambience:'Ambience',mute:'Mute',low:'Low detail · 30 fps',motion:'Motion',flash:'Flashes',shake:'Shake',contrast:'High contrast',slow:'Extra slow flight'}).map(([k,v])=>'<label>'+v+'<input data-opt="'+k+'" '+(typeof pref[k]==='boolean'?'type="checkbox" '+(pref[k]?'checked':''):'type="range" min="0" max="1" step=".05" value="'+pref[k]+'"')+'></label>').join('')+'</div>'+
 row(button('Aim · '+['Off','Short','Long'][pref.aim],'aim'),button('How to play','guide'),button('Portraits','studio')),'large'))
}
function guide(){
 screen('guide',wrap(cap('Field notes')+'<h1>The art of flying</h1><p>Pull left and release. Drag back to cancel. Dots predict open air. Strike gold marks, spare cyan shields. Break the guards inside the towers. Each spare cat adds 1,500 points on the Moon road.</p><p>Tap a cat to swap. Tap a target in flight to cast. Each new cat gets one timing cue. Space fires forward. Pinch or scroll to zoom. Drag empty space to inspect.</p><p>Arrows set angle and power. Shift makes fine changes. Enter fires, Space casts, 1–9 select, R retries. Escape cancels or pauses.</p><small>Controller · D-pad to aim or navigate, A to launch or select, X to cast, B to cancel, Start to pause.</small>'+
 row(button('Options','options'),button('Tutorial','lesson'),button('Practice','practice','prime')),'large'))
}
function saves(){
 if(authoring)return toast('Temporary session. Reopen without #authoring for saves.')
 screen('saves',wrap(heading('Local saves',button('Home','home'),button('Options','options'))+
 row(...[1,2,3].map(j=>button('Slot '+j+' · '+Object.keys((j===profile.slot?data:new Profile(j).data).records).length+' wins','slot:'+j,profile.slot===j?'prime':'br')))+
 '<p>Slot '+profile.slot+' · '+frontier()+' / 78 stages · '+total()+' moons</p><small>Keep this file in the same place and browser. Export a copy before moving or updating. Import replaces only the selected slot.</small>'+
 '<p id="saveState" class="gold"></p><input hidden type="file" accept=".json,application/json" id="saveFile">'+
 row(button('Export','export'),button('Import','import'),button('Restore previous','restore'),button('Reset','reset')),'large'))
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
