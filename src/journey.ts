import {mailRun,measureMail,handoffAt} from './airmail'
// Each sheet contains consecutive poses rendered from a single Blender camera.
type PoseSheet = {first:number, src:string, image?:HTMLImageElement, ready?:boolean}
const get=<T extends Element=HTMLElement>(sel:string)=>document.querySelector<T>(sel)!
const clamp=(x:number)=>Math.min(1,Math.max(0,x))
const mix=(a:number,b:number,t:number)=>a+(b-a)*t
function ease(a:number,b:number,x:number) {
 const t=clamp((x-a)/(b-a))
 return t*t*(3-2*t)
}
const px=(n:number)=>n.toFixed(2)+'px'
const deg=(n:number)=>n.toFixed(2)+'deg'
const prefersSmall=matchMedia('(max-width: 760px)').matches
class Sequence {
 private sheets:PoseSheet[]
 private canvas:HTMLCanvasElement
 private last=-1
 constructor(selector:string,name:string,starts:number[],private invalidate:()=>void){
   this.canvas=get<HTMLCanvasElement>(selector)
   this.sheets=starts.map(first=>({
     first,src:'./motion/'+name+first+(name==='fly'&&prefersSmall&&first<25?'-sm':'')+'.webp'
   }))
 }
 add(first:number,src:string){this.sheets.push({first,src})}
 ready(frame:number){return !!this.sheets.findLast(s=>s.first<=frame)?.ready}
 warm(count=this.sheets.length){
   for(const sheet of this.sheets.slice(0,count)){
     if(sheet.image)continue
     const img=new Image()
     sheet.image=img
     img.decoding='async'
     img.fetchPriority='low'
     img.src=sheet.src
     img.decode().then(()=>{sheet.ready=true;this.invalidate()}).catch(()=>{})
   }
 }
 draw(frame:number){
   const host=this.canvas.parentElement!
   if(frame<=0){host.classList.remove('rendered');return}
   const index=this.sheets.findLastIndex(s=>s.first<=frame)
   const current=this.sheets[index]
   if(!current.ready)return
   if(frame!==this.last){
     const ctx=this.canvas.getContext('2d')
     if(!ctx)return
     const img=current.image!, edge=img.naturalWidth/4, local=frame-current.first
     if(this.canvas.width!==edge)this.canvas.height=this.canvas.width=edge
     ctx.clearRect(0,0,edge,edge)
     ctx.drawImage(img,edge*(local%4),edge*Math.floor(local/4),edge,edge,0,0,edge,edge)
     this.last=frame
   }
   host.classList.add('rendered')
 }
}

// Live dimensions are read only on resize, font changes and content reflow.
function measure(){
 const bounds=(s:string)=>{
   const r=get(s).getBoundingClientRect()
   return {top:r.top+scrollY,x:r.left+r.width*.5,w:r.width,h:r.height,y:r.top+scrollY+r.height*.5}
 }
 const narrow=matchMedia('(max-width:740px),(max-aspect-ratio:4/5) and (max-width:1024px)').matches
 const stage=bounds('.stage'),street=bounds('.street'),hero=bounds('.hero'),flow=bounds('#flow')
 const faq=bounds('#faq'),side=bounds('#faq .side'),roost=bounds('.roost')
 const list=bounds('.u424'),nest=bounds('.foot-bird')
 const stamp=bounds('.frank'),lift=parseFloat(getComputedStyle(get('.draft')).translate.split(' ')[1])||0
 stamp.y-=lift
 const steps=Array.from(document.querySelectorAll('ol.route li'),el=>el.getBoundingClientRect().top+scrollY+12)
 return {mail:measureMail(bounds),pageHeight:document.documentElement.scrollHeight,faq,side,roost,list,nest,stamp,stage,street,hero,flow,steps,narrow,road:bounds('.vista'),price:bounds('#price'),
  plans:bounds('.plans'),works:bounds('#works'),gallery:bounds('.gallery'),
  returnPath:bounds('.postroute'),contact:bounds('#contact'),height:innerHeight,width:document.documentElement.clientWidth}
}

export function createJourney(request:()=>void){
 const mail=mailRun()
 const paper=new Sequence('.cargo canvas','paper',[1,17,33],request)
 const courier=new Sequence('.courier canvas','courier',[1,17],request)
 const parcel=get('.parcel'),returning=get('.courier'),finalNote=get('.last-letter'),perching=get('.roost')
 const craft=new Sequence('.aircraft canvas','plane',[1,17,33],request)
 const fly=new Sequence('.pilot','fly',[1,13,25,37],request)
 fly.add(53,'./motion/hello1.webp')
 const shop=new Sequence('.assembly','shop',[1,17],request)
 const post=new Sequence('.delivery canvas','post',[1,17,33],request)
 const hero=get('.hero'),bird=get('.bird'),flight=get('.flight')
 const bubble=get('.greeting'),street=get('.street'),perch=get('.perch')
 const clouds=Array.from(document.querySelectorAll<HTMLElement>('.puff'))
 const lane=get<SVGPathElement>('.lane'),van=get<SVGGElement>('.van'),world=get<SVGGElement>('.distance')
 const orchard=get<SVGGElement>('.orchard'),wheels=document.querySelectorAll<SVGElement>('.hub')
 const arc=get<SVGPathElement>('.fold-path'),fold=get<SVGElement>('.fold')
 const arcLength=arc.getTotalLength()
 const chassis=get<SVGElement>('.bodywork')
 const laneLength=lane.getTotalLength()
 const cards=document.querySelectorAll<HTMLElement>('.gallery article')
 const rates=document.querySelectorAll<HTMLElement>('.plans article')
 const works=get('#works'), route=get('.route'), steps=document.querySelectorAll<HTMLElement>('.route li')
 const draft=get('.draft'),contact=get('#contact'),delivery=get('.delivery')
 const ruffles=['.rays','.scroll','.swallows','.plane'].map(el=>get<HTMLElement>(el))
 const plane=get('.plane')
 let geometry=measure(), dirty=false, active=false
 const resize=()=>{dirty=true;request()}
 const observer=new ResizeObserver(resize)
 for (const s of ['main','.hero','#service','#flow','.plans','.gallery','#faq','#simulator','.draft','.stage']) observer.observe(get(s))
 // Back and reset start from the currently displayed pose.
 const poses=[9,17,25,40]
 let paperFrame=poses[Number(parcel.dataset.step)],from=paperFrame,to=paperFrame,when=0
 new MutationObserver(()=>{
   from=paperFrame
   to=poses[Number(parcel.dataset.step)]
   when=performance.now()
   request()
 }).observe(parcel,{attributes:true,attributeFilter:['data-step']})
 function foldPaper(open:number){
   if(paperFrame!==to){
     const t=clamp((performance.now()-when)/Math.min(850,Math.abs(to-from)*54))
     paperFrame=mix(from,to,t)
     if(t<1)request()
   }
   const closed=to===poses.at(-1)?40:1
   const frame=mix(closed,paperFrame,open)
   paper.draw(open>0?Math.round(frame):0)
 }
 get('#faq').addEventListener('click',event=>{
   if(!active||!(event.target as Element).closest('.u424-q'))return
   returning.querySelector('canvas')!.animate([
     {transform:'scaleX(-1)'},{transform:'translateY(-6%) scaleX(-1) rotate(-8deg)',offset:.38},{transform:'scaleX(-1)'}
   ],{duration:490,easing:'ease-in-out'})
 })
 document.fonts.ready.then(resize)
 window.addEventListener('resize',resize)
 window.addEventListener('pageshow',resize)

 // Keep the landing itself scroll-controlled. Only the nod plays on its own.
 let greetingFrame=0, queued=false, greeted=false
 function stopGreeting(){
   cancelAnimationFrame(greetingFrame)
   greetingFrame=0
   queued=false
   street.classList.remove('waving')
 }
 function greet(){
   if(!active||!bird.classList.contains('landed')||greetingFrame)return
   if(!fly.ready(53)){
     queued=true
     fly.warm()
     return
   }
   queued=false
   greeted=true
   street.classList.add('waving')
   const start=performance.now()
   function play(now:number){
     const frame=Math.floor((now-start)/48)
     if(frame>=20){
       fly.draw(52)
       stopGreeting()
       return
     }
     fly.draw(53+Math.max(0,frame))
     greetingFrame=requestAnimationFrame(play)
   }
   greetingFrame=requestAnimationFrame(play)
 }
 bird.addEventListener('click',greet)
 function reset(){
   stopGreeting()
   document.documentElement.classList.remove('moving')
   for(const el of [flight,bubble,plane,street,perch,...clouds,...ruffles])el.removeAttribute('style')
   for(const el of [van,world,orchard,fold,arc,chassis,...wheels])el.removeAttribute('style')
   bird.classList.remove('landed','enroute')
   paper.draw(0);courier.draw(0);fly.draw(0);shop.draw(0);post.draw(0);craft.draw(0);mail.reset()
   active=false
 }
 function landing(y:number){
   const {stage:s,street:r,hero:h,narrow,width}=geometry
   // Anchor the feet to the same point of the roof at all viewport sizes.
   const endSize=r.w*.306
   const xEnd=r.x+.03*r.w, yEnd=r.top+.27*r.h-.342*endSize
   const t=clamp(y/Math.max(h.h*.88,h.h-100))
   const shrink=ease(0,.94,t)
   let x=mix(s.x,xEnd,ease(.285,.949,t)), cy=mix(s.y,yEnd,t)
   let size=mix(s.w,endSize,shrink)
   if(narrow){
     // Leave on the left, then enter above the storefront without crossing either CTA.
     size=mix(s.w,endSize,ease(.015,.48,t))
     if(t<.365){
       x=mix(s.x,-s.w*.32,ease(.075,.365,t))
       cy=s.y+ease(0,.365,t)*s.w*.22
     }else{
       x=mix(width+endSize*.59,xEnd,ease(.365,.94,t))
       const tablet=width>800
       cy=mix(h.h+endSize*(tablet ? .105 : .22),yEnd,ease(tablet ? .736 : .49,.985,t))-Math.sin(ease(.54,.96,t)*Math.PI)*21
     }
   }else{
     x+=width*(.026*Math.sin(Math.PI*ease(0,.31,t))-.019*Math.sin(Math.PI*t))
     cy+=Math.sin(Math.PI*t)*h.h*.054
   }
   const settle=ease(.82,1,t)
   cy-=Math.sin(settle*Math.PI)*endSize*.09
   const dx=x-s.x,dy=cy-s.y
   const scale=size/s.w
   flight.style.translate=px(dx)+' '+px(dy)
   flight.style.scale=String(scale)
   bird.classList.toggle('enroute',t>.001)
   bird.classList.toggle('landed',t>=.999)
   bubble.style.transform='translate('+px(dx)+','+px(dy-.33*size)+')'
   const pose=Math.round(t*52)
   if(t>0){
      fly.warm(t>.78 ? 5 : 4)
      shop.warm()
   }
   if(t<.999){
     if(greetingFrame||queued)stopGreeting()
     if(t<.6)greeted=false
   } else if((queued||!greeted)&&y<r.top)greet()
   if(!greetingFrame)fly.draw(pose)
   for(const [i,el] of clouds.entries()){
     const far=i<3
     const u=ease(0,far ? .68 : .89,t)
     el.style.translate=px([-.07,.08,.06,.19,-.17][i]*width*u)+' '+px((far ? .22 : -.23)*h.h*u)
     el.style.scale=String(1+u*(far?-.22:.56))
   }
   ruffles.forEach(el=>el.style.opacity=String(1-ease(.015,.27,t)))
   plane.style.translate=px(220*t)+' '+px(-150*t)
   hero.style.setProperty('--dash',String(-y*.19))
   // Build the bakery before the bird reaches the roof.
   const build=ease(narrow ? .285 : .385,.864,t)
   shop.draw(t>0&&build<1?Math.max(1,Math.ceil(32*build)):0)
   const up=ease(.20,.48,t)
   street.style.setProperty('--back',px((1-build)*r.w*.14))
   street.style.setProperty('--depth',String(.84+.16*build))
   street.style.setProperty('--front',px((1-build)*r.w*.18))
   street.style.setProperty('--inked',String(ease(.12,.8,build)))
   street.style.opacity=String(up)
   perch.style.opacity=String(settle)
   perch.style.scale=String(.48+.52*settle)
   flight.style.rotate=deg(-5*Math.sin(2*Math.PI*t)+3*Math.sin(2*Math.PI*settle))
 }
 function road(y:number){
   const {height,road,width}=geometry
   const progress=clamp((height-road.y+y)/(height*.93))
   const span=Math.min(.95,(width/road.w*1440+152)/1680)
   const u=.5+(progress-.5)*span
   // Use the slope of the actual SVG road for the chassis and both wheel hubs.
   const distance=laneLength*u
   const pt=lane.getPointAtLength(distance), next=lane.getPointAtLength(distance+3)
   const angle=Math.atan2(next.y-pt.y,next.x-pt.x)
   van.style.transform='translate('+px(pt.x)+','+px(pt.y)+') rotate('+angle+'rad)'
   const suspension=Math.sin(distance/17)*.9+Math.cos(distance/9)*.42
   chassis.style.transform='translateY('+px(suspension)+') rotate('+deg(Math.sin(distance/28)*.95)+')'
   wheels.forEach(el=>el.style.transform='rotate('+distance/12+'rad)')
   world.style.transform='translateX('+px((.5-u)*60)+')'
   orchard.style.transform='translateX('+px((.5-u)*-24)+')'
   const enter=ease(.1,.74,progress)
   works.style.setProperty('--insetX',px((1-enter)*-.045*width))
 }
 function portfolio(y:number){
   const {gallery,height,plans}=geometry
   const start=(y+height-gallery.top)/height
   cards.forEach((el,i)=>{
     const t=1-ease(-.06+i*.045,.41+i*.045,start)
     el.style.setProperty('--fan',deg((i%2?14:-14)*t))
     el.style.setProperty('--twist',deg((i%2?6:-5)*t))
     el.style.setProperty('--paper',String(1-.12*t))
     el.style.setProperty('--pan',String((1-ease(.15,1.12,start))*.085+1))
   })
   rates.forEach((el,i)=>{
     const top=plans.top+plans.h/rates.length*(i+1)
     el.style.setProperty('--ruled',String(ease(0,.36,(y+height-top)/height)))
   })
 }
 function posted(y:number){
   const {height,width,steps:markers,mail}=geometry
   const start=handoffAt(mail,height)
   const end=width<=900?Math.max(start+145,mail.dest.y-height*.18):markers[markers.length-1]-height*.45
   return clamp((y-start)/Math.max(1,end-start))
 }
 function letter(y:number){
   const {height,steps:markers}=geometry
   const reading=y+height*.52
   const first=markers[0],last=markers[markers.length-1]
   const distance=Math.max(0,Math.min(last-first,reading-first))
   route.style.setProperty('--dashed',px(distance))
   markers.forEach((top,i)=>{
     const el=steps[i]
     el.classList.toggle('reached',reading>=top)
     el.classList.toggle('now',reading>=top&&(!markers[i+1]||reading<markers[i+1]))
     el.style.setProperty('--indent',px((1-ease(0,.40,(y+height-top)/height))*24))
   })
   const f=posted(y)
   post.warm()
   post.draw(1+Math.round(f*43))
   delivery.style.setProperty('--weight',String(.8+.2*f+.12*Math.sin(f*Math.PI)))
   delivery.classList.toggle('sent',f>.92)
 }
 function returnFlight(y:number){
   const {height,returnPath:p,width}=geometry
   const t=clamp((y+height-p.y)/(height*.9))
   const pt=arc.getPointAtLength(t*arcLength)
   const next=arc.getPointAtLength(t*arcLength+2)
   const sx=p.w/1440,sy=p.h/164
   const angle=Math.atan2((next.y-pt.y)*sy,(next.x-pt.x)*sx)
   const x=pt.x*sx+(width-p.w)/2
   fold.style.transform='translate('+px(x)+','+px((pt.y+14)*sy)+') translate(-50%,-50%) rotate('+(angle+.42)+'rad)'
   arc.style.strokeDashoffset=String(-130*t)
 }
 function reply(y:number){
   const {height,width,contact:note,roost,side,list,nest,stamp}=geometry
   const small=width<=900
   // Reconstruct the sticky FAQ column without reading layout on scroll.
   const pinned=Math.max(list.top,Math.min(y+146,list.top+list.h-side.h))
   const startX=small?width*.81:roost.x
   const startY=small?note.top-58:pinned+roost.y-side.top
   const startSize=small?106:roost.w
   const end=Math.min(note.top-102,geometry.pageHeight-height-12)
   const t=ease(Math.min(end-290,note.top-height*.99),end,y)
   const glide=ease(0,.68,t)
   const rise=Math.sin(Math.PI*glide)
   const x=mix(startX,nest.x,glide)+(small?-1:1)*rise*Math.min(width*.07,74)
   const cy=mix(startY,nest.y,glide)-rise*(small?18:65)
   const size=mix(startSize,nest.w*1.114,glide)
   perching.style.setProperty('--shade',String(1-glide))
   returning.style.transform='translate('+px(x)+','+px(cy-note.top)+') rotate('+deg(-rise*10)+') scale('+size/200+')'
   const frame=1+Math.round(31*t)
   courier.draw(frame)
   // At frame 21 the beak releases the seal. Continue its trajectory to the stamp.
   const u=ease(19.5/31,.965,t)
   const lift=68*(1-ease(.1,.82,t))
   const edge=Math.min(width-20,stamp.x+Math.min(82,width*.128))
   const lx=small?mix(mix(x+size*.224,edge,ease(0,.37,u)),stamp.x,ease(.78,1,u)):mix(x+size*.224,stamp.x,u)
   const drop=small?ease(.31,1,u):u
   const arcHeight=small?(width<=490&&height<=730?86:42):96
   const ly=mix(cy+size*.171,stamp.y+lift,drop)-Math.sin(Math.PI*u)*arcHeight
   const scale=mix(size*.37,stamp.w*.8,u)*(small?1-.27*Math.sin(Math.PI*u):1)
   finalNote.style.transform='translate('+px(lx)+','+px(ly-note.top)+') rotate('+deg(mix(39,-12,u))+') scale('+scale/200+')'
   finalNote.style.opacity=frame>20&&courier.ready(frame)?String(1-ease(.81,1,u)):'0'
   contact.style.setProperty('--air',String(-112*t))
   contact.style.setProperty('--wind',px(26*(1-t)))
   contact.style.setProperty('--lift',px(lift))
   draft.classList.toggle('stamped',t>.91)
 }
 // Keep the initial fetch small. Warm the first wing poses after the page is ready.
 setTimeout(()=>{if(active&&scrollY<geometry.hero.h)fly.warm(1)},950)
 let previous=-10000
 return function update(y:number,off:boolean){
    if(off){if(active)reset();previous=-10000;return}
    if(!active){document.documentElement.classList.add('moving');active=true;dirty=true}
    if(dirty){geometry=measure();dirty=false;previous=-10000}
    const {height,street:town,road:hill,works:gallery,price,flow}=geometry
    const changed=(lo:number,hi:number)=>Math.min(previous,y)<=hi&&Math.max(previous,y)>=lo
    if(y<town.top+town.h+100)landing(y)
    else if(greetingFrame||queued){stopGreeting();fly.draw(52)}
    if(changed(hill.top-height*1.2,hill.top+hill.h))road(y)
    if(changed(gallery.top-height,price.top+price.h))portfolio(y)
    if(changed(gallery.top-height*1.05,flow.top+flow.h)){
      if(y>geometry.mail.port.top-1.65*height&&y<price.top+20)craft.warm()
      if(y>geometry.mail.sim.top-1.6*height&&y<flow.top)paper.warm()
      const state=mail.update(y,height,geometry.width,geometry.mail,posted(y))
      craft.draw(state.plane)
      foldPaper(state.open)
    }
    if(y>flow.top-height*1.6&&y<flow.top+flow.h)letter(y)
    if(changed(geometry.returnPath.top-height*1.1,geometry.returnPath.y+height*.25))returnFlight(y)
    if(y>=geometry.faq.top-height*1.45){
      courier.warm()
      reply(y)
    }
    previous=y
 }
}
