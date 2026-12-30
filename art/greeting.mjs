import {chromium} from 'playwright'
import assert from 'node:assert/strict'
import {mkdir} from 'node:fs/promises'
const url=process.env.URL||'http://127.0.0.1:4322/'
await mkdir('.research',{recursive:true})
const b=await chromium.launch({channel:process.env.BROWSER||'msedge'})
try{
 for(const [width,height] of [[1440,900],[390,844]]){
  const p=await b.newPage({viewport:{width,height},isMobile:width<500,hasTouch:width<500})
  const errors=[]
  p.on('pageerror',e=>errors.push(String(e)))
  p.on('response',r=>{if(r.status()>=400)errors.push(r.url())})
  await p.goto(url)
  await p.evaluate(()=>document.fonts.ready)
  await p.waitForTimeout(1250)
  const go=async(sel,offset)=>p.evaluate(([s,dy])=>scrollTo({top:document.querySelector(s).getBoundingClientRect().top+scrollY-dy,behavior:'instant'}),[sel,offset])
  await go('#service',70)
  await p.waitForSelector('.street.waving',{timeout:9000})
  await p.waitForTimeout(380)
  await p.screenshot({path:'.research/greeting'+width+'.png'})
  await p.waitForSelector('.street:not(.waving)')
  await p.click('.bird')
  await p.waitForSelector('.street.waving')
  assert.ok(await p.textContent('.greeting'))
  await go('#top',0)
  await p.waitForSelector('.street:not(.waving)')
  await go('.harbor',height*.48)
  await p.waitForSelector('.aircraft.rendered')
  assert.ok(await p.locator('.reflection').evaluate(el=>el.getAnimations({subtree:true}).length>0))
  await p.emulateMedia({reducedMotion:'reduce'})
  await p.waitForSelector('html:not(.moving)')
  assert.equal(await p.locator('.reflection').evaluate(el=>el.getAnimations({subtree:true}).length),0)
  assert.deepEqual(errors,[])
  console.log(width,'Passed automatic, tap, reverse, harbor and reduced motion checks')
  await p.close()
 }
}finally{await b.close()}

