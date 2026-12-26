// The archive order differs from the simulation order. Resolve by name.
(() => {
  const base = globalThis.drawHead
  const images = [], pending = new Map()
  // Only called on a hidden hosted title screen. The next scene will
  // decode its own required portraits before play resumes.
  globalThis.releaseDemons = () => { images.length = 0 }
  globalThis.loadDemons = indices => {
    const tasks = []
    for (const index of new Set(indices)) {
      if (images[index]) continue
      if (!pending.has(index)) {
        const image = new Image(), file = foes[index].toLowerCase() + '.png'
        image.src = globalThis.demonFiles?.[file] || '../assets/sprites/' + file
        pending.set(index, image.decode().then(() => { images[index] = image })
          .finally(() => pending.delete(index)))
      }
      tasks.push(pending.get(index))
    }
    return tasks.length ? Promise.all(tasks) : null
  }
  // Standalone tools, the portrait viewer and the offline game use eager
  // decoding. Hosted scenes request the exact set before unblocking play.
  globalThis.demonsReady = globalThis.pack?.hosted ? Promise.resolve() : loadDemons(foes.keys())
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
