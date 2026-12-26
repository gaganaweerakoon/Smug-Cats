// Generate both distributions from the same immutable originals. Intermediate
// encodes are content-addressed and never copied to either game as a fallback.
const fs = require('node:fs')
const {createHash} = require('node:crypto')
const sharp = require('sharp')
const cache = 'node_modules/.cache/smug-art'
const versions = JSON.stringify(sharp.versions)

async function encode(name) {
  const original = fs.readFileSync('assets/' + name)
  const sprite = name.startsWith('sprites/')
  const options = sprite ? {lossless:true, exact:true, effort:4}
    : {quality:72, effort:3, chromaSubsampling:'4:4:4'}
  const key = createHash('sha256').update(versions).update(JSON.stringify(options)).update(original).digest('hex')
  const file = cache + '/' + key
  let bytes
  if (fs.existsSync(file)) bytes = fs.readFileSync(file)
  else {
    const image = sharp(original)
    bytes = await (sprite ? image.webp(options) : image.avif(options)).toBuffer()
    fs.writeFileSync(file,bytes)
  }
  const source = await sharp(original).metadata(), output = await sharp(bytes).metadata()
  if (source.width !== output.width || source.height !== output.height)
    throw Error('Changed dimensions: ' + name)
  if (sprite) {
    const rgba = data => sharp(data).ensureAlpha().raw().toBuffer()
    if (!(await rgba(original)).equals(await rgba(bytes))) throw Error('Changed sprite pixels: ' + name)
  }
  if (bytes.length >= original.length) return [name,{name,bytes:original}]
  return [name,{name:name.replace(/\.[^.]+$/,sprite ? '.webp' : '.avif'),bytes}]
}

module.exports = async function productionArt(names) {
  fs.mkdirSync(cache,{recursive:true})
  const results = new Map()
  // Bound the number of simultaneous full-resolution encoders on build hosts.
  const queue = [...names]
  async function run() {
    while (queue.length) {
      const [key,value] = await encode(queue.shift())
      results.set(key,value)
    }
  }
  await Promise.all([run(),run()])
  return results
}
