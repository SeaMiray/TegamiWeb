// Run manually when site copy changes. Local Fontsource chunks cover added text immediately.
import subsetFont from 'subset-font'
import fs from 'node:fs/promises'
const targets=[
 ['maru','zenmarugothic/ZenMaruGothic-Black.ttf','zen-maru-gothic'],
 ['kaku','zenkakugothicnew/ZenKakuGothicNew-Bold.ttf','zen-kaku-gothic-new']
]
await fs.mkdir('public/fonts',{recursive:true})
await fs.mkdir('.research',{recursive:true})
const source=await Promise.all((await fs.readdir('src',{recursive:true})).filter(f=>/\.(ts|astro)$/.test(f)).map(f=>fs.readFile('src/'+f,'utf8')))
const glyphs=Array.from(new Set(source.join('')+'0123456789ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz　〜→×←＋')).join('')
for(const [name,path,license] of targets){
 const cache='.research/'+name+'.ttf'
 try{await fs.access(cache)}catch{
   const response=await fetch('https://raw.githubusercontent.com/google/fonts/main/ofl/'+path)
   if(!response.ok)throw new Error(path)
   await fs.writeFile(cache,Buffer.from(await response.arrayBuffer()))
 }
 const file=await subsetFont(await fs.readFile(cache),glyphs,{targetFormat:'woff2'})
 await fs.writeFile('public/fonts/'+name+'.woff2',file)
 await fs.copyFile('node_modules/@fontsource/'+license+'/LICENSE','public/fonts/'+name+'-OFL.txt')
}
await fs.copyFile('node_modules/@fontsource-variable/outfit/LICENSE','public/fonts/outfit-OFL.txt')
