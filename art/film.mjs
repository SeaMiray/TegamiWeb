// Capture the actual scroll animation at reproducible intervals in Edge.
// Run from the project root with ffmpeg on PATH or set FFMPEG to its executable.
import { chromium } from 'playwright'
import { mkdir } from 'node:fs/promises'
import { execFileSync } from 'node:child_process'
const b=await chromium.launch({channel:process.env.BROWSER||'msedge'})
const phone=process.argv.includes('phone')
const [width,height]=phone?[390,844]:[1280,800]
const dir='.research/take'+width
await mkdir(dir,{recursive:true})
let n=0
try {
 const p=await b.newPage({viewport:{width,height},isMobile:phone,hasTouch:phone,reducedMotion:'no-preference'})
 p.on('pageerror',e=>console.log(e))
 await p.goto(process.env.URL||'http://127.0.0.1:4322/')
 await p.evaluate(()=>document.fonts.ready)
 const {hero,hill,port,terms,flow,last,contact,max}=await p.evaluate(()=>{
   const r=s=>document.querySelector(s).getBoundingClientRect()
   return {hero:r('.hero').height,hill:r('.vista').top+r('.vista').height/2,port:r('.harbor').top,terms:r('.agreement').top,flow:r('#flow').top,last:r('.route li:last-child').top,contact:r('#contact').top,max:document.documentElement.scrollHeight-innerHeight}
 })
 const go=async top=>p.evaluate(y=>{window.scrollTo({top:y,behavior:'instant'});window.dispatchEvent(new Event('scroll'))},top)
 for(const y of [20,port-180,flow,contact,0]){await go(y);await p.waitForTimeout(620)}
 const t=Date.now()
 await p.clock.install({time:t})
 await p.clock.pauseAt(t+1500)
 await p.evaluate(()=>document.getAnimations().forEach(a=>{if(a.effect?.target?.classList.contains('puff'))a.pause()}))
 async function scene(start,end,count,hold=8){
   await go(start)
   await p.clock.runFor(410)
   for(let i=0;i<count+hold;i++){
     const t=Math.min(1,i/count)
     await go(start+(end-start)*(.5-.5*Math.cos(Math.PI*t)))
     await p.clock.runFor(42)
     await p.screenshot({path:dir+'/'+String(n++).padStart(4,'0')+'.jpg',quality:93})
   }
   console.log(width,n,'frames')
 }
 const roof=hero-72
 const road=hill-height*.44
 const town=port-height*.45
 const note=terms-height*.28
 const post=flow-height*.22
 const faq=last+height*.03
 const end=contact-height*.38
 await scene(0,roof,79,6)
 await scene(roof,road,51,3)
 await scene(road,town,91,4)
 await scene(town,note,126,5)
 await scene(note,post,54,3)
 await scene(post,faq,83,4)
 await scene(faq,end,55,2)
 await scene(end,max,41,14)
}finally{await b.close()}
execFileSync(process.env.FFMPEG||'ffmpeg',['-hide_banner','-loglevel','error','-y','-framerate','24','-i',dir+'/%04d.jpg','-frames:v',String(n),'-c:v','libx264','-preset','fast','-threads','3','-crf','17','-pix_fmt','yuv420p','-movflags','+faststart','-an','docs/scroll'+(phone?'-mobile':'')+'.mp4'])
