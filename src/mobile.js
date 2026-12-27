// Browser features are optional. File builds and embedded views keep every game control.
const desktopWindow=window.__TAURI__?.window?.getCurrentWindow()
let fullscreenAttempted=false
function enterFullscreen(){
 if(desktopWindow||fullscreenAttempted||document.fullscreenElement||!document.fullscreenEnabled||
    window.SmugFiles||!navigator.userActivation?.isActive||matchMedia('(display-mode: standalone)').matches)return
 fullscreenAttempted=true
 document.documentElement.requestFullscreen({navigationUI:'hide'}).catch(()=>{})
}
async function fullscreen(){
 fullscreenAttempted=true
 try{
  if(desktopWindow)return await desktopWindow.setFullscreen(!await desktopWindow.isFullscreen())
  if(document.fullscreenElement)return await document.exitFullscreen()
  if(!document.documentElement.requestFullscreen)return toast('Use your browser’s full screen or Add to Home Screen.')
  await document.documentElement.requestFullscreen({navigationUI:'hide'})
  try{await window.screen?.orientation?.lock?.('landscape')}catch{} // portrait overlay remains the fallback
 }catch{toast('Full screen is unavailable in this window.')}
}
// Android's browser Back goes through the same safe cancellation paths as
// the on-screen controls. Only one extra history entry, removed at Home.
function backInGame(){
 if($('cat-studio')?.open){$('cat-studio').close();return}
 if(G.loading){home();return}
 switch(G.scene){
  case 'pcControls':return closeControls()
  case 'play':
   if(G.aiming||G.drag){pointers.clear();G.aiming=G.drag=false}
   else if(G.manual)resetCamera()
   else if(!G.finish)pause()
   break
  case 'restart':case 'eraseSlot':cancelReset();break
  case 'select':worldMap();break
  case 'intro':case 'results':leave();break
  case 'heroHelp':case 'pause':hud();break
  case 'plan':case 'prepare':pause();break
  case 'timing':prepare();break
  case 'guide':options();break
  case 'history':case 'challenge':modes();break
  default:home()
 }
}
function guardBack(){
 if(desktopWindow||!pack.hosted||authoring)return
 try{
  if(G.scene!=='home'&&!history.state?.smugPlay)history.pushState({smugPlay:true},'')
  else if(G.scene==='home'&&history.state?.smugPlay)history.back()
 }catch{} // sandboxed frames can deny history access
}
addEventListener('popstate',()=>{
 if(desktopWindow||!pack.hosted||authoring||G.scene==='home'||history.state?.smugPlay)return
 backInGame()
 guardBack()
})
function suspendGame(){
 pointers.clear()
 G.aiming=G.drag=false
 if(!G.loading&&G.scene==='play'&&!G.finish)pause()
 if(G.lesson?.auto)G.lesson.paused=true
}
addEventListener('pagehide',suspendGame)
document.addEventListener('freeze',suspendGame)
document.addEventListener('visibilitychange',()=>{
 if(document.hidden){
  suspendGame()
  if(!ui.querySelector('.journey'))roadTexture=null
  if(pack.hosted&&G.scene==='home'&&!$('cat-studio')?.open)releaseDemons()
  for(const k of paintings.keys())if(k!==11&&k!==G.chapter-1)paintings.delete(k)
 }else last=performance.now()
})

// Standalone HTML is already offline. Hosted players can opt into a
// complete download, including all paintings and the four original cues.
const canCache=!desktopWindow&&pack.hosted&&isSecureContext&&'serviceWorker' in navigator
let savingOffline=false
async function keepOffline(){
 if(!canCache||savingOffline)return
 savingOffline=true
 toast('Saving the game for offline play…',30000)
 try{
  const reg=await navigator.serviceWorker.register('./sw.js',{updateViaCache:'none'})
  const worker=reg.installing||reg.waiting||reg.active
  if(!worker)throw Error('Worker unavailable')
  await new Promise((resolve,reject)=>{
   const check=()=>{
    if(worker.state==='redundant')reject(Error('Incomplete cache'))
    else if(['installed','activated'].includes(worker.state))resolve()
    else return
    worker.removeEventListener('statechange',check)
   }
   worker.addEventListener('statechange',check);check()
  })
  toast(reg.active&&reg.waiting?'Update saved. Close all game tabs to apply it.':'Saved for offline play.')
 }catch{toast('Offline copy unavailable. Check storage and connection, then retry.')}
 finally{savingOffline=false}
}
