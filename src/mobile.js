// Browser features are optional. File builds and embedded views keep every game control.
async function fullscreen(){
 try{
  if(document.fullscreenElement)return await document.exitFullscreen()
  if(!document.documentElement.requestFullscreen)return toast('Use your browser’s full screen or Add to Home Screen.')
  await document.documentElement.requestFullscreen({navigationUI:'hide'})
  try{await screenOrientation()?.lock?.('landscape')}catch{} // portrait overlay remains the fallback
 }catch{toast('Full screen is unavailable in this window.')}
}
function screenOrientation(){return window.screen?.orientation}
// Android's browser Back goes through the same safe cancellation paths as
// the on-screen controls. Only one extra history entry, removed at Home.
function backInGame(){
 if($('cat-studio')?.open){$('cat-studio').close();return}
 if(G.loading){home();return}
 switch(G.scene){
  case 'play':
   if(G.aiming||G.drag){pointers.clear();G.aiming=G.drag=false}
   else if(G.manual)resetCamera()
   else if(!G.finish)pause()
   break
  case 'restart':case 'eraseSlot':cancelReset();break
  case 'select':worldMap();break
  case 'intro':case 'results':leave();break
  case 'pause':hud();break
  case 'plan':case 'prepare':pause();break
  case 'timing':prepare();break
  case 'guide':options();break
  case 'history':case 'challenge':modes();break
  default:home()
 }
}
function guardBack(){
 if(!pack.hosted||authoring)return
 try{
  if(G.scene!=='home'&&!history.state?.smugPlay)history.pushState({smugPlay:true},'')
  else if(G.scene==='home'&&history.state?.smugPlay)history.back()
 }catch{} // sandboxed frames can deny history access
}
addEventListener('popstate',()=>{
 if(!pack.hosted||authoring||G.scene==='home'||history.state?.smugPlay)return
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
  for(const k of paintings.keys())if(k!==11&&k!==G.chapter-1)paintings.delete(k)
 }else last=performance.now()
})
