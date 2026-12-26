// The APK is already offline and immersive. Only the WebView gets this bridge.
const fs=require('node:fs')
const html=fs.readFileSync('dist/site/index.html','utf8')
const exporter=fs.readFileSync('android/export.js','utf8')
const injected='<style>[data-act="offline"],[data-act="fullscreen"]{display:none!important}</style><script>'+exporter+'</script>'
fs.writeFileSync(process.argv[2],html
 .replace(/<link rel="(?:manifest|apple-touch-icon)"[^>]*>/g,'')
 .replace('</head>',()=>injected+'</head>'))
