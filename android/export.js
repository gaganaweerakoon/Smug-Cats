// Android's WebView does not implement downloads from unattached blob links.
// Retain the game's existing JSON exporter and use the system picker.
;(()=>{
 const click=HTMLAnchorElement.prototype.click
 HTMLAnchorElement.prototype.click=function(){
  if(!this.href.startsWith('blob:')||!this.download.endsWith('.json')||!window.SmugFiles)
   return click.call(this)
  const name=this.download
  fetch(this.href).then(r=>r.blob()).then(blob=>{
   const reader=new FileReader()
   reader.onload=()=>SmugFiles.save(name,reader.result.split(',')[1])
   reader.readAsDataURL(blob)
  }).catch(()=>toast('Could not export the file.'))
 }
})()
