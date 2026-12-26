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
