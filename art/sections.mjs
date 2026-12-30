import {chromium} from 'playwright'
import {mkdir} from 'node:fs/promises'
import sharp from 'sharp'
const browser = await chromium.launch({channel:process.env.BROWSER || 'msedge'})
await mkdir('.research',{recursive:true})
try {
  for (const [width,height] of [[1440,940],[390,960],[320,700]]) {
    const page=await browser.newPage({viewport:{width,height},reducedMotion:'reduce',isMobile:width<800,hasTouch:width<800})
    await page.goto(process.env.URL || 'http://127.0.0.1:4322/')
    await page.evaluate(()=>document.fonts.ready)
    for(const [id,target] of [['service','.studio'],['price','.price-title'],['contact','#contact']]){
      if(id==='contact')await page.setViewportSize({width,height:width<800?1170:1090})
      await page.locator(target).evaluate(el=>window.scrollTo({top:el.getBoundingClientRect().top+scrollY-(innerWidth<800?78:125),behavior:'instant'}))
      await page.evaluate(()=>Promise.race([
        Promise.all([...document.images].filter(img=>img.src && img.offsetWidth && img.getBoundingClientRect().top<innerHeight).map(img=>img.decode().catch(()=>null))),
        new Promise(resolve=>setTimeout(resolve,1400))
      ]))
      await page.waitForTimeout(180)
      const shot=await page.screenshot()
      await sharp(shot).resize(Math.min(955,width)).toFile('.research/'+id+width+'.png')
      if(width!==320)await sharp(shot).png().toFile('docs/'+id+'-'+(width===390?'mobile':'desktop')+'.png')
    }
    await page.close()
  }
} finally {await browser.close()}
