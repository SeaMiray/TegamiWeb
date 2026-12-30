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
 await go('#simulator',84)
 await page.locator('.cargo.rendered').waitFor()
 const run=async()=>{
   await go('#simulator',Math.round(height*.54))
   await page.waitForTimeout(320)
   const result=await page.evaluate(async()=>{
     const get=s=>document.querySelector(s)
     const end=get('#flow .wrap').getBoundingClientRect().top+scrollY
     const choices=[...document.querySelectorAll('#quiz button,#quiz a,#quiz h4')]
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
 await go('#simulator',84)
 await page.waitForTimeout(350)
 const choose=()=>page.locator('#quiz button:not(.back)').first().click()
 await choose()
 await page.waitForTimeout(500)
 await page.locator('#quiz .back').first().click()
 await choose();await choose();await choose()
 await page.waitForTimeout(970)
 assert.equal(await page.getAttribute('.parcel','data-step'),'3')
 assert.ok(await page.locator('.cargo.rendered').isVisible())
 await run()
 await go('#faq',80)
 await page.locator('.u424-q').first().click()
 await page.locator('.courier.rendered').waitFor()
 await page.locator('.u424-it.open').evaluate(el=>Promise.all(el.getAnimations({subtree:true}).map(anim=>anim.finished)))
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
