// Exercise the animated path independently of the reduced-motion checks in test.mjs.
import {chromium} from 'playwright'
import assert from 'node:assert/strict'
const browser=await chromium.launch({channel:process.env.BROWSER||'msedge'})
const url=process.env.URL||'http://127.0.0.1:4322/'
async function check(width,height){
 const page=await browser.newPage({viewport:{width,height},isMobile:width<=900,hasTouch:width<=900})
 const errors=[]
 page.on('pageerror',e=>errors.push(e.message))
 page.on('response',r=>{if(r.status()>=400)errors.push([r.url(),r.status()])})
 page.setDefaultTimeout(12000)
 await page.goto(url)
 await page.evaluate(()=>document.fonts.ready)
 const go=async(selector,y)=>page.evaluate(([s,y])=>{
   window.scrollTo({top:document.querySelector(s).getBoundingClientRect().top+scrollY-y,behavior:'instant'})
 },[selector,y])
 await page.locator('.contact-btn').click()
 await page.waitForFunction(()=>location.hash==='#contact'&&document.querySelector('#contact').getBoundingClientRect().top<88)
 await page.waitForFunction(()=>[...document.querySelectorAll('main img[src]')].every(img=>img.complete&&img.naturalWidth>0))
 await go('#service',80)
 assert.equal(await page.locator('.hello h2 span').evaluate(el=>el.getClientRects().length),1)
 await go('#works',80)
 await page.locator('.view').first().click()
 for(const mode of ['mobile','desktop']){
   await page.locator('[data-view='+mode+']').click()
   assert.equal(await page.locator('#preview').evaluate(el=>el.classList.contains('phone')),mode==='mobile')
   assert.ok(await page.locator('.close').evaluate(el=>el.getBoundingClientRect().top>=el.closest('dialog').getBoundingClientRect().top))
 }
 await page.keyboard.press('Escape')
 await go('.agreement',height*.26)
 await page.locator('.cargo.rendered').waitFor()
 const run=async()=>{
   await go('#price',Math.round(height*.54))
   await page.waitForTimeout(320)
   const result=await page.evaluate(async()=>{
     const get=s=>document.querySelector(s)
     const end=get('#flow .wrap').getBoundingClientRect().top+scrollY
     const choices=[...document.querySelectorAll('.rate .btn,.included h3,.included p,.agreement dt,.agreement dd')]
     const letter=get('.cargo img')
     let visible=0,min=Infinity
     for(let y=scrollY;y<end;y+=10){
       window.scrollTo({top:y,behavior:'instant'})
       await new Promise(requestAnimationFrame)
       if(Number(getComputedStyle(get('.cargo')).opacity)<.9)continue
       const r=letter.getBoundingClientRect()
       const x=r.left+r.width*.5,cy=r.top+r.height*.5
       if(cy<65||cy>innerHeight)continue
       visible++
       min=Math.min(min,r.width)
       for(const option of choices){
         const q=option.getBoundingClientRect()
         if(x+r.width*.31>q.left&&x-r.width*.31<q.right&&cy+r.height*.21>q.top&&cy-r.height*.21<q.bottom)
           return {overlap:option.innerText,x,cy,y}
       }
     }
     return {visible,min}
   })
   assert.ok(!result.overlap&&result.visible>5&&result.min>38,JSON.stringify({width,result}))
   await page.locator('.delivery.rendered').waitFor()
 }
 await run()
 // The checked stops and the plane are two states of the same moving SVG.
 await go('.route li:nth-child(4)',height*.55)
 await page.waitForFunction(()=>Number(getComputedStyle(document.querySelector('.seal')).opacity)===1)
 const envelope=await page.locator('.fold').boundingBox()
 const label=await page.locator('.route li:nth-child(4) h3').boundingBox()
 assert.ok(envelope.x+envelope.width<label.x)
 await go('.return',height*.31)
 await page.waitForFunction(()=>Number(getComputedStyle(document.querySelector('.seal')).opacity)===0)
 assert.equal(await page.locator('.route .reached').count(),6)
 await go('.route li:nth-child(4)',height*.55)
 await page.waitForFunction(()=>Number(getComputedStyle(document.querySelector('.seal')).opacity)===1)
 await go('#faq',80)
 assert.equal(await page.locator('.topic').count(),3)
 assert.equal(await page.locator('.u424-q').count(),12)
 await page.locator('.u424-q').first().click()
 await page.locator('.courier.rendered').waitFor()
 await page.locator('.u424-it.open').evaluate(el=>Promise.all(el.getAnimations({subtree:true}).map(anim=>anim.finished)))
 const rates='.topic:nth-child(2) .u424-it'
 await go(rates,220)
 await page.locator(rates+' .u424-q').first().click()
 await page.waitForTimeout(550)
 await go(rates+':nth-child(2)',140)
 await page.locator(rates+' .u424-q').nth(1).click()
 await page.waitForTimeout(620)
 assert.ok(await page.evaluate(()=>document.querySelector('.u424-it.open').getBoundingClientRect().top>=document.querySelector('header').getBoundingClientRect().bottom))
 await page.locator('.contact-btn').click()
 await page.waitForFunction(()=>location.hash==='#contact'&&document.querySelector('#contact').getBoundingClientRect().top<Math.max(88,innerHeight-document.querySelector('#contact').offsetHeight))
 await page.locator('.draft.stamped').waitFor()
 await page.waitForTimeout(500)
 assert.ok(await page.locator('#notice').evaluate(n=>n.getBoundingClientRect().bottom<innerHeight))
 assert.equal(await page.locator('.last-letter').evaluate(e=>getComputedStyle(e).opacity),'0')
 await page.emulateMedia({reducedMotion:'reduce'})
 await page.locator('.courier').waitFor({state:'hidden'})
 assert.ok(await page.locator('.foot-bird img').isVisible())
 assert.deepEqual(errors,[])
 console.log('Delivery OK',width)
 await page.close()
}
try{
 for(const group of [[[320,640],[390,844],[820,1000]],[[900,1000],[1024,768],[1440,900]]]){
   await Promise.all(group.map(size=>check(...size)))
 }
}finally{await browser.close()}
