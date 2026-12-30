import {chromium} from 'playwright'
import assert from 'node:assert/strict'
import sharp from 'sharp'
import {mkdir} from 'node:fs/promises'
await mkdir('.research',{recursive:true})
const b=await chromium.launch({channel:process.env.BROWSER||'msedge'})
const url=process.env.URL||'http://127.0.0.1:4322/'
try{
 await Promise.all([[1440,900],[390,844]].map(async ([width,height])=>{
 const phone=width<760
 const p=await b.newPage({viewport:{width,height},isMobile:phone,hasTouch:phone,reducedMotion:'no-preference'})
 const errors=[]
 p.on('pageerror',e=>errors.push(String(e)))
 p.on('response',r=>{if(r.status()>=400)errors.push(r.url())})
 await p.goto(url)
 await p.evaluate(()=>document.fonts.ready)
 const sites=await p.evaluate(()=>{
   const r=s=>document.querySelector(s).getBoundingClientRect()
   const port=r('.harbor').top, h=innerHeight
   return {port:port-h*1.02+(.88*h+r('.harbor').height*.31)*.486,
    chute:r('.price-title').top-h*.52, stamps:r('.included').bottom-h*.62,
    arrive:r('.agreement').top-h*.31,flow:r('#flow').top-h*.15,
    faq:r('.postroute').top-h*.47,contact:r('#contact').top-h*.15}
 })
 const go=async y=>{await p.evaluate(top=>scrollTo({top,behavior:'instant'}),y);await p.waitForTimeout(460)}
 const data=[],w=phone?205:465,h=Math.round(w*height/width),cols=phone?4:3
 for(const [key,y] of [...Object.entries(sites),['back',sites.port]]){
   await go(y)
   if(key==='port')await p.waitForSelector('.aircraft.rendered')
   const image=await p.screenshot()
   if(['port','chute','stamps','faq'].includes(key))await sharp(image).png().toFile('docs/'+key+'-'+width+'.png')
   if(key==='chute')assert.equal(await p.locator('.cargo').evaluate(el=>getComputedStyle(el).opacity),'1')
   if(key==='back')assert.equal(await p.locator('.aircraft.rendered').count(),1)
   if(key==='stamps')assert.equal(await p.locator('.souvenir').count(),3)
   const i=data.length
   data.push({input:await sharp(image).resize(w,h).png().toBuffer(),left:i%cols*w,top:Math.floor(i/cols)*h})
 }
 await sharp({create:{width:w*cols,height:h*Math.ceil(data.length/cols),channels:3,background:'#fff'}}).composite(data).jpeg({quality:90}).toFile('.research/passage'+width+'.jpg')
 await p.emulateMedia({reducedMotion:'reduce'})
 await p.waitForTimeout(180)
 assert.equal(await p.locator('.moving,.rendered').count(),0)
 assert.equal(await p.locator('.cargo').isVisible(),false)
 await p.reload()
 await go(sites.port)
 assert.equal(await p.evaluate(()=>performance.getEntriesByType('resource').filter(r=>r.name.includes('/motion/')).length),0)
 assert.deepEqual(errors,[])
 console.log('Passed flight, delivery, reverse and reduced motion checks',width)
 await p.close()
 }))
}finally{await b.close()}
