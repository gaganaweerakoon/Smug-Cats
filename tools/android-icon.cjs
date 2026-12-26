// Run with node tools/android-icon.cjs. Android uses 108 dp layers at xxxhdpi.
const fs = require('node:fs/promises')
const path = require('node:path')
const sharp = require('sharp')
const heroCrops = require('./hero-crops.cjs')

const root = path.resolve(__dirname,'..')
const out = path.join(root,'android/res/drawable-nodpi')
const size = 432
const blank = () => sharp({create:{width:size,height:size,channels:4,background:'#0000'}})
const svg = body => Buffer.from(`<svg xmlns="http://www.w3.org/2000/svg" width="432" height="432" viewBox="0 0 432 432">${body}</svg>`)
const rays = Array.from({length:24}, (_,i) =>
  `<path transform="rotate(${i*15} 216 216)" d="M216 216 L188 -120 L246 -120 Z"/>`).join('')
const moon = svg(`
 <defs>
  <radialGradient id="sky">
   <stop stop-color="#ffb12e"/><stop offset=".32" stop-color="#ff5910"/>
   <stop offset=".53" stop-color="#da102a"/><stop offset=".83" stop-color="#700d29"/>
   <stop offset="1" stop-color="#380d24"/>
  </radialGradient>
  <linearGradient id="sun" x2="0" y2="1">
   <stop stop-color="#fff9bb"/><stop offset=".45" stop-color="#ffd344"/>
   <stop offset="1" stop-color="#ff7810"/>
  </linearGradient>
 </defs>
 <rect width="432" height="432" fill="url(#sky)"/>
 <g fill="#ff8b21" opacity=".27">${rays}</g>
 <circle cx="216" cy="213" r="133" fill="none" stroke="#ffb12b" stroke-width="3"/>
 <circle cx="216" cy="213" r="123" fill="url(#sun)" stroke="#fff0a1" stroke-width="5"/>
 <g fill="#fff5ab">
  <path d="M322 96 Q325 113 338 116 Q325 119 322 136 Q319 119 306 116 Q319 113 322 96Z"/>
  <path d="M105 292 Q108 306 119 308 Q108 311 105 325 Q102 311 91 308 Q102 306 105 292Z"/>
 </g>`)

async function main(){
  await fs.mkdir(out,{recursive:true})
  const {data,width,height,left,top} = (await heroCrops()).find(c => c.name==='tanjiro')
  const scale = 256/width
  // Anchor the nose in source-sheet coordinates, independent of trim padding.
  const x = Math.round(216-(379-left)*scale)
  const y = Math.round(216-(323-top)*scale)
  const portrait = await sharp(data,{raw:{width,height,channels:4}}).resize(256).png().toBuffer()
  const layers = []
  // Two contour bands retain the hair silhouette against light and dark rays.
  for(const [color,radius] of [['#ffdf72',9],['#301126',6]]){
    const ink = await sharp(portrait).tint(color).linear([0,0,0,1],
      [...Buffer.from(color.slice(1),'hex'),0]).png().toBuffer()
    for(let i=0;i<24;i++){
      const a=i*Math.PI/12
      layers.push({input:ink,left:x+Math.round(radius*Math.cos(a)),top:y+Math.round(radius*Math.sin(a))})
    }
  }
  layers.push({input:portrait,left:x,top:y})
  const fg = await blank().composite(layers).png().toBuffer()
  const bg = await sharp(moon).png().toBuffer()
  const flat = await sharp(bg).composite([{input:fg}]).png().toBuffer()
  // The classic launcher has no OS-applied crop or parallax margin.
  const square = await sharp(flat).extract({left:59,top:59,width:314,height:314}).resize(size).png().toBuffer()
  const mask = svg('<rect width="432" height="432" rx="99" fill="white"/>')
  const icon = await sharp(square).composite([{input:mask,blend:'dest-in'}]).png().toBuffer()
  await Promise.all([
    fs.writeFile(path.join(out,'ic_cat.png'),fg),
    fs.writeFile(path.join(out,'ic_moon.png'),bg),
    sharp(icon).resize(192).png().toFile(path.join(out,'ic_launcher.png')),
    fs.writeFile(path.resolve(root,'../Smug-Cats-Icon.png'),icon)
  ])
}
main().catch(err=>{console.error(err);process.exitCode=1})
