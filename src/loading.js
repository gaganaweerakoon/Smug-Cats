// The splash and its illustrations reuse the game artwork. Do not advance
// the simulation or unlock audio while the player is reading a tip.
;(()=>{
 const tips=[
  'Pull farther back for more power. Aim higher to clear tall walls.',
  'Tap during flight to cast. Look for the timing cue on your first try.',
  'Break the supports under a tower to bring down the guards above.',
  'Tap a hero in the queue to switch before you launch.',
  'Pinch to zoom, then drag the arena to inspect a weak spot.',
  'Finish with heroes to spare for a higher score.',
  'Replay earlier encounters to earn more moons and open new chapters.',
  'Try a hero’s lesson to practice each tap at your own pace.',
  'Aim for a barrel near other barrels to start a chain reaction.',
  'Use the paw menu to export your save before switching devices.'
 ]
 if(desktopWindow){
  tips[1]='Click a target in flight to cast. Use H for the current hero’s hint.'
  tips[3]='Cycle through your squad with Q and E before launching.'
  tips[4]='Scroll to zoom, drag to pan and middle-click to reset the view.'
  tips[7]='Aim with WASD, hold Shift to fine-tune and press Enter to launch.'
  tips.push('Press F1 for controls or F11 to switch between full screen and windowed play.')
 }
 let next=Math.floor(Math.random()*tips.length)
 globalThis.gameTip=()=>tips[next++%tips.length]
 const panel=$('loading'),fill=$('loadFill'),track=$('loadTrack'),pct=$('loadPct')
 const tip=panel.querySelector('.loadTip span')
 const started=performance.now()
 tip.textContent=gameTip()
 const rotate=setInterval(()=>{tip.textContent=gameTip()},4200)
 const title=sky(11)
 // Use the actual texture so the loading scene needs no additional request.
 title.id='loadSky'
 title.alt=''
 $('loadSky').replaceWith(title)
 const firstHero=frontier()?joins.filter(v=>v<=frontier()).length-1:0
 const shown=[0,1,3]
 const cast=new Set([...shown,...titleCast(firstHero)])
 const heroJob=loadHeroes(pack.hosted?cast:heroes.keys())
 const painted=Promise.all([heroJob,portraitsReady]).then(()=>{
  for(const i of shown){
   const c=$('loadHero'+i).getContext('2d')
   drawHead(c,'hero',i,240,i===3?219:240,i===3?181:196,0,0)
  }
 })
 // Warm the compressed media once, with bounded concurrency. Images and
 // audio outside the opening scene are decoded only when used. Blob URLs
 // live with this document and avoid back-to-back transfers on no-store hosts.
 const queue=[]
 if(pack.hosted&&!navigator.connection?.saveData&&!/2g/.test(navigator.connection?.effectiveType)){
  const add=(obj,key)=>queue.push([obj,key])
  for(const key in demonFiles)add(demonFiles,key)
  for(const i of heroFiles.keys())if(!cast.has(i)&&i<13)add(heroFiles,i)
  add(pack,'thumbs')
  for(const i of pack.bg.keys())if(i!==11)add(pack.bg,i)
  for(const i of pack.tracks.keys())add(pack.tracks,i)
 }
 const mandatory=[painted,title.loaded,demonsReady,document.fonts.ready]
 const total=queue.length+mandatory.length
 let completed=0,essential=false
 const count=()=>{completed++}
 const controller=new AbortController()
 async function warm(){
  while(queue.length&&!controller.signal.aborted){
   const [obj,key]=queue.shift()
   try{
    const response=await fetch(obj[key],{priority:'low',signal:controller.signal})
    if(response.ok&&!response.headers.get('content-type')?.includes('text/html')){
     const blob=await response.blob()
     if(blob.size)obj[key]=URL.createObjectURL(blob)
    }
   }catch{} // Optional. The original URL is still available for scene retry.
   count()
  }
 }
 function progress(value){
  fill.style.width=pct.textContent=value+'%'
  track.setAttribute('aria-valuenow',value)
 }
 function stop(){
  clearInterval(timer);clearInterval(rotate)
  controller.abort()
 }
 // Show both asset progress and the minimum reading interval. Large
 // downloads can fall back to the normal scene loader on slower phones.
 function update(){
  const elapsed=performance.now()-started
  if(essential&&elapsed>=2800){
   stop()
   progress(100)
   setTimeout(()=>{
    title.remove() // The retained painting must not keep the splash canvases alive.
    panel.remove()
    // Use the saved mixer before starting. Restricted browsers resume this
    // same graph on the first pointer or keyboard gesture.
    sound.tune(0,pref)
    sound.init()
    home()
    if(profile.warning)toast(profile.warning,5000)
    requestAnimationFrame(frame)
   },225)
   return
  }
  const time=Math.min(1,elapsed/2800)
  progress(Math.min(99,Math.floor(100*Math.min(time,completed/total))))
 }
 const timer=setInterval(update,50)
 Promise.all(mandatory.map(job=>Promise.resolve(job).then(count))).then(()=>{
  essential=true
  performance.mark('smug-ready')
 }).catch(err=>{
  stop()
  console.error(err)
  panel.className='loadError'
  panel.innerHTML='<div>Could not load the artwork.'+row(button('Retry','retry','prime'))+'</div>'
  panel.querySelector('button').onclick=()=>location.reload()
 })
 for(let n=0;n<4;n++)warm()
})()
