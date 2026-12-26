// The archive order differs from the simulation order. Resolve by name.
(() => {
  const base = globalThis.drawHead
  const images = foes.map(name => {
    const image = new Image()
    const file = name.toLowerCase() + '.png'
    image.src = globalThis.demonFiles?.[file] || '../assets/sprites/' + file
    return image
  })
  globalThis.demonsReady = Promise.all(images.map(image => image.decode()))
  globalThis.drawHead = function(c, kind, index, x, y, r, time=0, angle=0) {
    if (kind === 'hero') return base(c,kind,index,x,y,r,time,angle)
    const image = images[index]
    if (!image || !image.naturalWidth || r <= 0) return
    const w=image.naturalWidth, h=image.naturalHeight
    const scale = 2.26*r/Math.max(w,h)
    c.save()
    c.translate(x,y)
    c.rotate(angle)
    c.drawImage(image, -w*scale/2, -h*scale/2, w*scale, h*scale)
    c.restore()
  }
})()

// Small free-flying imps and larger ground guards share a palette by role.
function drawImp(c,x,y,r,type,time,guard){
 const ink='#180f29',hue=['#ef5046','#42c5ce','#ae77f0','#f9ae3f'][type]
 c.save();c.translate(x,y);c.scale(r/22,r/22)
 const shape=(p,k,stroke=2.5)=>{c.beginPath();for(let i=0;i<p.length;i+=2)c.lineTo(p[i],p[i+1]);c.closePath();c.fillStyle=k;c.fill();c.strokeStyle=ink;c.lineWidth=stroke;c.stroke()}
 const eye=(x,y,a,b,k)=>{c.beginPath();c.ellipse(x,y,a,b,0,0,Math.PI*2);c.fillStyle=k;c.fill()}
 for(const d of [-1,1]){
  c.save();c.scale(d,1)
  if(!guard){c.rotate(Math.sin(time*13+x)*.35);shape([13,-5,24,-16,38,-15,31,-9,32,1,24,0,21,10,13,6],hue)}
  else shape([10,-5,31,-16,23,6,11,8],hue)
  c.restore()
 }
 eye(0,0,23,22,ink);eye(0,0,20,19,hue);eye(-1,5,18,14,'#40304e')
 for(const d of [-1,1]){
  c.save();c.scale(d,1)
  if(type!==1)shape([6,-15,type===3?21:16,-29,17,-10],'#ffebba')
  if(type!==2){shape([2,2,15,-5,12,5,6,6],'#ffed93',1);eye(8,2,1.8,3,ink)}
  shape([3,10,9,9,5,16],'#fff3de',1)
  c.restore()
 }
 if(type===1||type===3)shape([-5,-16,0,-29,5,-16,0,-9],'#ffe6ad')
 if(type===2){eye(-1,0,11,9,'#fdeeb3');eye(-3,0,5,8,ink);eye(-5,-2,2,2,'white')}
 c.restore()
}
