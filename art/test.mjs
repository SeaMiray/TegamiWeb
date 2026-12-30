import {chromium} from 'playwright'
import assert from 'node:assert/strict'
const b=await chromium.launch({channel:process.env.BROWSER||'msedge'})
const errors=[]
const url=process.env.URL||'http://127.0.0.1:4322/'
try{
for(const width of [320,375,390,768,820,912,1024,1280,1440,1920]){
 const phone=width<820
 const p=await b.newPage({viewport:{width,height:width===320?640:width===768?1024:860},hasTouch:phone,isMobile:phone,reducedMotion:'reduce',colorScheme:phone?'dark':'light'})
 p.setDefaultTimeout(4000)
 p.on('pageerror',e=>errors.push(String(e)))
 p.on('response',r=>{if(r.status()>=400)errors.push(r.url())})
 p.on('request',r=>{if(r.method()!=='GET'||!r.url().startsWith(url))errors.push(r.method()+r.url())})
 await p.goto(url)
 await p.evaluate(()=>document.fonts.ready)
 assert.equal(await p.getAttribute('meta[name=robots]','content'),'noindex,nofollow')
 const check=await p.evaluate(()=>({overflow:document.body.scrollWidth-innerWidth,clipped:[...document.querySelectorAll('button,h1,h2,h3,p,.btn,nav,article,.logo')].filter(n=>n.scrollWidth-n.clientWidth>2&&n.clientWidth).map(el=>el.className+':'+el.innerText.slice(0,14))}))
 console.log(width,check)
 assert.equal(check.overflow,0)
 assert.deepEqual(check.clipped,[])
 if(width===375||width===1440){
  if(phone){await p.tap('.menu');await p.waitForSelector('nav a');await p.keyboard.press('Escape');assert.equal(await p.getAttribute('.menu','aria-expanded'),'false');await p.tap('.menu')}
  await p.click('nav a[href="#price"]')
  await p.waitForURL('**/#price')
  assert.ok(Math.abs((await p.locator('#price').boundingBox()).y-70)<10)
  assert.equal(await p.locator('#demo,#try,.updates,.monthly').count(),0)
  for(const [arrow,count] of [['next','02'],['next','03'],['next','01'],['prev','03']]){
    await p.click('.arrows .'+arrow)
    await p.waitForFunction(n=>document.querySelector('#current').textContent===n,count)
  }
  await p.locator('.view').nth(2).click()
  assert.equal(await p.textContent('#work-title'),'稜線建築設計')
  await p.keyboard.press('Escape')
  assert.equal(await p.locator('dialog').isVisible(),false)
  const questions=p.locator('.u424-q')
  await questions.first().focus()
  await p.keyboard.press('ArrowDown');await p.keyboard.press('Enter')
  assert.equal(await questions.nth(1).getAttribute('aria-expanded'),'true')
  await questions.last().click()
  assert.equal(await p.locator('.u424-it.open').count(),1)
  await p.click('#price .btn')
  await p.waitForURL('**/#contact')
  const draft=await p.inputValue('#message')
  assert.match(draft,/9,800円のワンプラン/)
  assert.ok(await p.locator('#message').evaluate(m=>m.scrollHeight<=m.clientHeight+1))
  await p.locator('footer a[href$="law/"]').click()
  await p.waitForURL('**/law/')
  await p.goBack()
  await p.waitForFunction(()=>!document.querySelector('#copy').disabled)
  assert.equal(await p.inputValue('#message'),draft)
  await p.fill('#message',draft+'\n開店は来月です。')
  await p.click('#price .btn')
  assert.equal(await p.inputValue('#message'),draft+'\n開店は来月です。')
  assert.deepEqual(await p.locator('.destinations a').evaluateAll(links=>links.map(a=>a.getAttribute('href'))),
    ['mailto:tegamiweb06@gmail.com','https://line.me/R/ti/p/@824uvcry','https://www.instagram.com/tegamiweb/'])
  await p.evaluate(()=>Object.defineProperty(navigator,'clipboard',{value:{writeText:async s=>window.testCopy=s,readText:async()=>window.testCopy}}))
  await p.click('#copy')
  await p.waitForFunction(()=>document.querySelector('#notice').textContent.includes('コピーしました'))
  await p.waitForFunction(()=>document.querySelector('.destinations').getBoundingClientRect().bottom<=innerHeight)
  assert.equal(await p.evaluate(()=>navigator.clipboard.readText()),await p.inputValue('#message'))
  await p.click('.up');await p.waitForURL('**/#top')
  await p.emulateMedia({reducedMotion:'no-preference'})
  await p.click('.pause');assert.equal(await p.getAttribute('.pause','aria-pressed'),'true');await p.click('.pause')
  await p.click('.bird')
  await p.waitForSelector('.bird.playing')
  assert.ok(await p.textContent('.greeting'))
  await p.waitForSelector('.bird:not(.playing)')
  console.log('Passed interactive checks',width)
 }
 if(width===320||width===820||width===1440){
   for(const path of ['law','privacy']){
     const result=await p.goto(url+path+'/')
     assert.ok(result.ok())
     assert.equal(await p.getAttribute('meta[name=robots]','content'),'noindex,nofollow')
     assert.equal(await p.locator('main a[href="mailto:tegamiweb06@gmail.com"]').count(),1)
     assert.equal(await p.evaluate(()=>document.documentElement.scrollWidth-innerWidth),0)
     if(path==='law')assert.match(await p.innerText('main'),/9,800円（税込）/)
   }
   await p.locator('main .btn').click()
   await p.waitForURL(url+'#contact')
   await p.waitForFunction(()=>[...document.querySelectorAll('.gallery img')].every(img=>img.complete&&img.naturalWidth>0))
   assert.equal(await p.inputValue('#message'),'')
 }
 await p.close()
}
assert.deepEqual(errors,[])
}finally{console.log(errors);await b.close()}
