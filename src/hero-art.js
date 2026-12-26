// These portraits replace the legacy layered painter in the game. Workshop
// overrides wrap this function, just as they wrap the supplied opponents.
;(()=>{
 const frames=[],pending=new Map()
 const original=globalThis.drawHead
 function load(index){
  if(frames[index])return
  if(!pending.has(index)){
   const image=new Image()
   image.decoding='async'
   image.src=heroFiles[index]
   pending.set(index,image.decode().then(()=>{frames[index]=image})
    .finally(()=>pending.delete(index)))
  }
  return pending.get(index)
 }
 globalThis.loadHeroes=indices=>{
  const ids=new Set(indices)
  if(ids.has(3)){ids.add(13);ids.add(14)}
  const jobs=Array.from(ids,load).filter(Boolean)
  return jobs.length?Promise.all(jobs):null
 }
 globalThis.drawHead=function(c,kind,index,x,y,r,t=0,angle=0){
  if(kind!=='hero')return original?.(c,kind,index,x,y,r,t,angle)
  const image=frames[index]
  if(!image||r<=0)return
  c.save()
  c.translate(x,y)
  c.rotate(angle)
  const w=image.naturalWidth,h=image.naturalHeight
  const scale=(index===3?2.02:2.32)*r/Math.max(w,h)
  c.scale(scale,scale)
  c.imageSmoothingEnabled=true
  c.imageSmoothingQuality=r>64?'high':'medium'
  c.drawImage(image,-w/2,-h/2)
  if(index===3){
   // The helmet stays attached. Each separate blade floats in its own phase.
   for(const side of [-1,1]){
    const blade=frames[side<0?13:14]
    if(!blade)continue
    const phase=t*3.4+side*1.3
    c.save()
    c.translate(side*w*.265,h*(.505+.018*Math.sin(phase)))
    c.rotate(.035*Math.cos(phase))
    c.drawImage(blade,-blade.naturalWidth/2,-blade.naturalHeight/2)
    c.restore()
   }
  }
  c.restore()
 }
})()
