// One SVG follows the step markers. Its three paper faces fold into a plane
// once the letter clears the final line of copy.
type Stop = {x:number, top:number, w:number, h:number}
const mix=(a:number,b:number,t:number)=>a+(b-a)*t
const clamp=(n:number)=>Math.max(0,Math.min(n,1))
const ease=(n:number)=>{const t=clamp(n);return t*t*(3-2*t)}

export function createReturn(){
 const svg=document.querySelector<SVGSVGElement>('.postroute')!
 const trail=svg.querySelector('path')!
 const plane=document.querySelector<SVGSVGElement>('.fold')!
 const seal=plane.querySelector('g')!
 const faces=Array.from(plane.querySelectorAll('polygon'))
 const original=trail.getAttribute('d')!
 const viewBox=svg.getAttribute('viewBox')!
 const wings=faces.map(el=>el.getAttribute('points')!.split(/[ ,]/).map(Number))
 const flat=[[4,5,70,5,70,47,4,47],[4,5,37,29,70,5,37,28],[37,29,70,5,37,29,37,29]]
 let lastFold=-1, length=0, size=1
 function crease(t:number){
   if(lastFold===t)return
   lastFold=t
   seal.style.opacity=String(1-ease(t*2))
   faces.forEach((el,i)=>{
     el.setAttribute('points',wings[i].map((v,j)=>mix(flat[i][j],v,t).toFixed(2)).join(' '))
   })
 }
 function reset(){
   crease(1)
   plane.removeAttribute('style')
   trail.removeAttribute('style')
   trail.setAttribute('d',original)
   svg.setAttribute('viewBox',viewBox)
 }
 function measure(band:Stop,origin:number){
   const {w,h}=band
   const x=(u:number)=>origin+(w-origin)*u
   // Coordinates are CSS pixels, including in the single-column phone layout.
   svg.removeAttribute('viewBox')
   trail.setAttribute('d',[
     'M',origin,0,
     'C',origin,h*.93,x(.56),h*.87,x(.48),h*.34,
     'C',x(.42),-h*.06,x(.30),h*.47,x(.58),h*.58,
     'S',x(.88),h*.28,w+65,h*.54
   ].join(' '))
   length=trail.getTotalLength()
   size=parseFloat(getComputedStyle(plane).width)
 }
 function update(reading:number,h:number,band:Stop,stops:number[],origin:number){
   const first=stops[0], last=stops[stops.length-1]
   const t=ease((reading-band.top)/(.48*h+band.h*.58))
   const distance=t*length
   const pt=trail.getPointAtLength(distance)
   const next=trail.getPointAtLength(distance+1)
   const turn=Math.atan2(next.y-pt.y,next.x-pt.x)+.42
   const small=band.w<=900
   const leaf=(small?34:44)/size
   const launch=ease((reading-band.top+band.h*.36)/(band.h*.5))
   const appear=ease((reading-first+24)/52)
   const bob=Math.sin((reading-first)/52)
   const tilt=mix(-.14+bob*.13,turn,ease(t*9))
   const x=reading<band.top?origin:pt.x
   const cy=reading<band.top?Math.max(first,reading)-band.top:pt.y
   crease(launch)
   plane.style.opacity=String(appear)
   plane.style.transform='translate('+x+'px,'+cy+'px) translate(-50%,-50%) rotate('+tilt+'rad) scale('+mix(leaf,1,launch)+')'
   trail.style.strokeDashoffset=String(-110*t)
   // Extend the route to meet the cloud path without an extra layout spacer.
   return Math.max(0,Math.min(band.top-last,reading-last))
 }
 return {measure,update,reset}
}
