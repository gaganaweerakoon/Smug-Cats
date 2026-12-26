const sharp = require('sharp')
const path = require('node:path')

// Eight-connected components in raster order. Detached ornaments belong to
// their respective hero. Reserve the old boar's region but never ship it.
const sheets = {
  slayers: {
    tanjiro: [1,3,4,5,6,7,8], nezuko: [2], zenitsu: [9,11,14], skip: [10,12,13]
  },
  inosuke: {inosuke: [1], left: [2], right: [3]},
  hashira: {
    giyu: [2,7,8,9,10,12,13,14,15], shinobu: [1,4,11], rengoku: [3,5,6],
    tengen: [16,23,24], mitsuri: [17,19,20,21], muichiro: [18,22,25],
    gyomei: [26,29], sanemi: [27], obanai: [28,30]
  }
}

async function split(sheet, groups) {
  const {data: pixels, info} = await sharp(path.join(__dirname,'../assets/heroes',sheet+'.png'))
    .ensureAlpha().raw().toBuffer({resolveWithObject:true})
  const {width:w, height:h} = info
  const labels = new Uint8Array(w*h)
  const queue = new Int32Array(w*h)
  const owners = [null]
  const bounds = {}
  for (const [name, ids] of Object.entries(groups)) {
    bounds[name] = {x:w, y:h, right:0, bottom:0}
    for (const id of ids) owners[id] = name
  }

  // Only use the alpha threshold to seed ownership. Grow from every seed
  // simultaneously to assign soft edges without changing their original RGBA.
  let first = 0, last = 0, count = 0
  function flood(seedOnly) {
    while (first < last) {
      const p = queue[first++], x = p % w, y = Math.floor(p / w)
      for (let j = Math.max(0,y-1); j <= Math.min(h-1,y+1); j++) {
        for (let i = Math.max(0,x-1); i <= Math.min(w-1,x+1); i++) {
          const q = j*w+i
          if (labels[q] || (seedOnly && pixels[4*q+3] <= 64)) continue
          labels[q] = labels[p]
          queue[last++] = q
        }
      }
    }
  }
  for (let p = 0; p < labels.length; p++) {
    if (labels[p] || pixels[4*p+3] <= 64) continue
    if (!owners[++count]) throw Error('Unexpected component in '+sheet)
    labels[p] = count
    queue[last++] = p
    flood(true)
  }
  if (count !== owners.length-1) throw Error('Missing component in '+sheet)
  first = 0
  flood(false)
  for (let p = 0; p < labels.length; p++) {
    // Ignore isolated near-transparent background noise when sizing the crop.
    if (pixels[4*p+3] <= 8) continue
    const b = bounds[owners[labels[p]]], x = p % w, y = Math.floor(p / w)
    b.x = Math.min(b.x,x)
    b.y = Math.min(b.y,y)
    b.right = Math.max(b.right,x+1)
    b.bottom = Math.max(b.bottom,y+1)
  }
  return Object.keys(groups).filter(name => name !== 'skip').map(name => {
    const b = bounds[name], pad = 4
    const left = Math.max(0,b.x-pad), top = Math.max(0,b.y-pad)
    const width = Math.min(w,b.right+pad)-left, height = Math.min(h,b.bottom+pad)-top
    const data = Buffer.alloc(width*height*4)
    for (let y = 0; y < height; y++) {
      for (let x = 0; x < width; x++) {
        const p = (top+y)*w+left+x
        if (owners[labels[p]] === name && pixels[4*p+3])
          data.writeUInt32LE(pixels.readUInt32LE(4*p),4*(y*width+x))
      }
    }
    return {name,data,width,height,left,top}
  })
}

module.exports = async function heroCrops() {
  const slayers = await split('slayers',sheets.slayers)
  const [inosuke,left,right] = await split('inosuke',sheets.inosuke)
  const hashira = await split('hashira',sheets.hashira)
  return [...slayers,inosuke,...hashira,left,right]
}
