import {chromium} from 'playwright'
import sharp from 'sharp'
import assert from 'node:assert/strict'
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
 await p.waitForTimeout(1300)
 const {hero,hill,flow,contact,box,last}=await p.evaluate(()=>{
   const r=s=>document.querySelector(s).getBoundingClientRect()
   return {hero:r('.hero').height,hill:r('.vista').top+r('.vista').height/2,flow:r('#flow').top,contact:r('#contact').top,box:r('.delivery').top+r('.delivery').height/2,last:r('.route li:last-child').top}
 })
 const positions=[0,...[.18,.33,.5,.63,.76,.92].map(t=>hero*t),hero-70,hill-height*.68,hill-height*.46,hill-height*.17,phone?box-height*.76:flow-height*.27,phone?box-height*.54:flow+15,phone?box-height*.26:last-height*.48,contact-100,hero*.53]
 const cells=[],w=phone?245:456,h=Math.round(height*w/width),cols=phone?4:3
 console.log(width,hero,hill,flow,contact)
 const go=async y=>{await p.evaluate(top=>scrollTo({top,behavior:'instant'}),y);await p.waitForTimeout(480)}
 for(const [i,y] of positions.entries()){
   await go(y)
   const shot=await p.screenshot()
   if(i===7)await sharp(shot).png().toFile('docs/landing-'+width+'.png')
   cells.push({input:await sharp(shot).resize(w,h).png().toBuffer(),left:i%cols*w,top:Math.floor(i/cols)*h})
   if([3,7,12,15].includes(i))console.log(width,i,await p.evaluate(()=>[...document.querySelectorAll('.rendered')].map(x=>x.className)),errors)
 }
 await sharp({create:{width:w*cols,height:h*Math.ceil(cells.length/cols),channels:3,background:'#fff'}}).composite(cells).jpeg({quality:90}).toFile('.research/check'+width+'.jpg')
 assert.equal(await p.locator('.bird.rendered').count(),1)
 assert.equal(await p.locator('.street.rendered').count(),1)
 await p.emulateMedia({reducedMotion:'reduce'})
 await p.waitForTimeout(200)
 assert.equal(await p.locator('.moving,.rendered').count(),0)
 assert.ok(!await p.locator('.flight').getAttribute('style'))
 assert.deepEqual(errors,[])
 await p.close()
 }))
}finally{await b.close()}
