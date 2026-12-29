import { readFileSync as file, writeFileSync, readdirSync } from 'node:fs'
import { join, extname, resolve, dirname } from 'node:path'
import { build } from 'esbuild'
import { fileURLToPath } from 'node:url'

const root=resolve(dirname(fileURLToPath(import.meta.url)),'..')
const dist=join(root,'dist')
const mime={'.flac':'audio/flac','.mp3':'audio/mpeg','.json':'application/json','.webp':'image/webp','.png':'image/png','.ttf':'font/ttf','.woff2':'font/woff2'}
const embedded={}
for(const folder of ['actors','audio','ui','world']){
  for(const name of readdirSync(join(dist,folder)).sort()) {
    const type=mime[extname(name)]
    if(!type)continue
    embedded[folder+'/'+name]=[type,file(join(dist,folder,name)).toString('base64')]
  }
}
function inline(path){
  const type=mime[extname(path)]
  if(!type)throw new Error('Unsupported asset: '+path)
  return 'data:'+type+';base64,'+file(path).toString('base64')
}
const credits=['CREDITS.txt','Phaser-LICENSE.md','fonts/OFL-Pixellari.txt','fonts/OFL-Pixelify.txt','fonts/OFL-Tiny5.txt']
  .map(s=>file(join(dist,s),'utf8')).join('\n\n')
let html=file(join(dist,'index.html'),'utf8')
const script=html.match(/<script type="module"[^>]*?src="([^"]+)"/)[1]
const stylesheet=html.match(/<link rel="stylesheet"[^>]*?href="([^"]+)"/)[1]
const cssFile=join(dist,stylesheet)
const bundle = await build({entryPoints:[join(dist,script)],format:'iife',bundle:true,write:false,platform:'browser',minify:true,target:'es2022',legalComments:'inline',logLevel:'silent'})
// Phaser's bundled R-tree overrides three default rectangle accessors.
// Do not hide warnings from the game or from any other dependency.
for(const w of bundle.warnings){
  const phaser = /[\\/]engine-[\w-]+\.js$/.test(w.location?.file||'')
  if(phaser && w.id==='duplicate-object-key' && /"(compareMinX|compareMinY|toBBox)"/.test(w.text))continue
  console.warn(w.location?.file,w.text)
}
const js = bundle.outputFiles[0].text.replace(/<\/script/gi,'<\\/script')
const css = file(cssFile,'utf8').replace(/url\((['"]?)([^'")]+)\1\)/g,(m,_,url)=>url.startsWith('data:')?m:'url("'+inline(resolve(dirname(cssFile),url))+'")')
html=html.replace(/<script type="module"[^>]*><\/script>/g,'').replace(/<link rel="(modulepreload|preload|stylesheet)"[^>]*>/g,'')
  .replace(/(src|href)="(\.\/ui\/[^"]+)"/g,(_,attr,path)=>attr+'="'+inline(join(dist,path))+'"')
  .replace('</head>',()=>'<style>'+css+'</style>\n</head>')
  .replace('</body>',()=>'<script id="credits" type="text/plain">'+credits+'</script>\n'+
    '<script>window.__VESPER_FILES__='+JSON.stringify(embedded)+'</script>\n<script>'+js+'</script>\n</body>')
const bytes=Buffer.byteLength(html)
writeFileSync(join(root,'Vesperfall.html'),html)
console.log('Standalone Vesperfall.html: '+Object.keys(embedded).length+' embedded resources, '+(bytes/1048576).toFixed(2)+' MiB')
