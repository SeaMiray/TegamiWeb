import {chromium} from 'playwright'
import sharp from 'sharp'
import {mkdir} from 'node:fs/promises'
await mkdir('.research',{recursive:true})
await mkdir('docs',{recursive:true})
const browser=await chromium.launch({channel:process.env.BROWSER||'msedge'})
const url=process.env.URL||'http://127.0.0.1:4322/'
const sizes=[[1440,900,'desktop'],[390,844,'mobile'],[768,1024,'tablet'],[1280,720,'laptop']]
await Promise.all(sizes.map(async([width,height,name])=>{
 const p=await browser.newPage({viewport:{width,height},isMobile:width<900,hasTouch:width<900})
 p.on('pageerror',err=>console.log(name,err))
 p.on('console',msg=>{if(msg.type()==='error')console.log(name,msg.text())})
 await p.goto(url)
 await p.evaluate(()=>document.fonts.ready)
 await p.waitForTimeout(1450)
 await p.screenshot({path:'docs/'+name+'.png'})
 console.log(name,await p.evaluate(()=>[document.body.scrollWidth,document.body.scrollHeight,performance.getEntriesByType('resource').reduce((a,r)=>a+r.transferSize,0)]))
 if(width===1440||width===390){
  await p.emulateMedia({reducedMotion:'reduce'})
  await p.evaluate(async()=>{for(let i=0;i<document.body.scrollHeight;i+=innerHeight*.75){window.scrollTo(0,i);await new Promise(r=>setTimeout(r,55))}window.scrollTo(0,0);await document.fonts.ready})
  await p.waitForTimeout(350)
  const shot=await p.screenshot({fullPage:true,path:'docs/'+name+'-full.jpg',quality:89})
  await sharp(shot).resize(width>1000?455:210).toFile('.research/'+name+'-check.jpg')
 }
 await p.close()
}))
await browser.close()
