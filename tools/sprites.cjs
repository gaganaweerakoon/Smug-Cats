const fs=require('node:fs')
const path=require('node:path')
const root=path.resolve(__dirname,'../assets/sprites')
require('../src/cast.js')
module.exports=()=>Object.fromEntries(foes.map(name=>{
  const file=name.toLowerCase()+'.png'
  return [file,'data:image/png;base64,'+fs.readFileSync(path.join(root,file)).toString('base64')]
}))
