// All positions are in document pixels. Move the same letter from the aircraft
// through the price list to the simulator, then line up with the first post pose.
type Box={top:number,x:number,y:number,w:number,h:number}
type Bounds=(s:string)=>Box
const find=(s:string)=>document.querySelector<HTMLElement>(s)!
const clamp=(t:number)=>Math.max(0,Math.min(t,1))
const mix=(a:number,b:number,t:number)=>a+(b-a)*t
function smooth(a:number,b:number,x:number){
 const t=clamp((x-a)/(b-a))
 return t*t*(3-2*t)
}
const xy=(x:number,y:number)=>'translate('+x.toFixed(2)+'px,'+y.toFixed(2)+'px)'
export function measureMail(bounds:Bounds){
 const port=bounds('.harbor'), price=bounds('#price'),target=bounds('.parcel')
 const gutter=parseFloat(getComputedStyle(find('.price-title')).marginLeft)
 const trailInset=parseFloat(getComputedStyle(find('#price')).paddingTop)/2
 const left=price.x-price.w/2+gutter*.36
 const stamps=Array.from(document.querySelectorAll<HTMLElement>('.souvenir'),el=>{
   const row=el.closest('article')!.getBoundingClientRect()
   return {el,y:row.top+scrollY+(el.offsetTop||row.height*.5)}
 })
 const quiz=bounds('#quiz')
 const quizEdge=quiz.x+quiz.w/2
 const side=bounds('#flow .side'),flow=bounds('#flow .wrap')
 const box=bounds('.delivery')
 // The side column is sticky on wide screens, so use its normal document origin.
 const boxTop=box.top-side.top+flow.top
 return {port,trailInset,price,target,gutter,left,stamps,boxTop,
   origin:bounds('.passage').top,sim:bounds('#simulator'),quizEdge,quizBottom:quiz.top+quiz.h,sideEdge:side.x-side.w/2,
   dest:{x:box.x-box.w*.163,y:boxTop+box.h*.197,w:box.w*.54}}
}

export function handoffAt(data:ReturnType<typeof measureMail>,height:number){
 return Math.max(data.dest.y-height*.62,data.sim.top+195)
}

export function mailRun(){
 const night=find('.night'),coast=find('.coast'),port=find('.harbor'),sky=find('.vapor')
 const plane=find('.aircraft'),cargo=find('.cargo'),canopy=find('.cargo svg')
 const hills=find('.distant'),foam=find('.foam'),tide=find('.tide'),boat=find('.boat')
 const price=find('#price'),box=find('.delivery')
 function reset(){
   for(const el of [plane,cargo,canopy,sky,hills,foam,tide,boat])el.removeAttribute('style')
   box.classList.remove('waiting')
 }
 function update(y:number,h:number,w:number,data:ReturnType<typeof measureMail>,postProgress:number){
   const {port:p,origin,gutter,price:rates,left,stamps,sim,dest,target:end}=data
   const mobile=w<=900,compactCoast=w<=800
   const phase=clamp((y+h-origin)/(h+p.top-origin))
   night.style.setProperty('--lunar-x',(phase-.4)*w*.16+'px')
   night.style.setProperty('--lunar-y',(1-phase)*p.h*.16+'px')
   night.style.setProperty('--turn',(phase-.4)*27+'deg')
   night.style.setProperty('--light',String(.53+.47*phase))
   const duration=h*.88+p.h*.31
   const takeoff=p.top-h*1.02
   const t=clamp((y-takeoff)/duration)
   const u=clamp((y+h-p.top)/(h+p.h))
   const xAt=(t:number)=>w*(1.13-1.31*t)
   const yAt=(t:number)=>p.h*((compactCoast ? .275 : .342)+.075*Math.sin(t*3*Math.PI))
   const bank=Math.sin(t*Math.PI)
   plane.style.transform=xy(xAt(t),yAt(t))+' translate(-50%,-50%) scale('+(.44+.56*bank)+')'
   sky.style.clipPath='inset(0 0 0 '+clamp(xAt(t)/w)*100+'%)'
   port.style.setProperty('--light',String(.58+.42*bank))
   coast.style.setProperty('--beam',(-9+24*u)+'deg')
   hills.style.transform=xy((.5-u)*68,0)
   tide.style.transform=xy((u-.5)*89,0)
   foam.style.transform=xy((u-.5)*-125,0)
   boat.style.transform=xy((compactCoast?760:454)+u*(compactCoast?212:255),279+5*Math.sin(u*10))+' rotate('+Math.sin(12*u)*6+'deg)'
   const release=.643
   const drop=takeoff+release*duration
   const releaseY=p.top+yAt(release)+p.h*.217
   const laneStart=rates.top+12
   const laneEnd=sim.top-(mobile?38:46)
   const begin=Math.max(drop+120,laneStart-.48*h)
   const finish=Math.max(begin+125,laneEnd-.50*h)
   const drift=clamp((y-begin)/(finish-begin))
   const unfold=smooth(drop,begin,y)
   const swing=Math.sin(drift*5*Math.PI)
   const letter=Math.min(125,gutter*(mobile?1:1.09))
   let size=mix(Math.min(w*.184,124),letter,unfold)
   let x=mix(xAt(release),left,unfold)+swing*gutter*(mobile ? .075 : .112)
   let cy=mix(releaseY,laneStart,unfold)+(laneEnd-laneStart)*drift
   let tilt=6*swing+9
   let opacity=smooth(drop-12,drop+8,y)
   // Finish the approach before a visitor can scroll the question into focus.
   const arrive=Math.max(finish+94,Math.min(sim.top-94,end.y-.50*h))
   const land=smooth(finish,arrive,y)
   const height=laneEnd-rates.top+data.trailInset
   price.style.setProperty('--trail-end',height+'px')
   for(const [i,s] of stamps.entries()){
     const stamped=smooth(s.y+letter*.79,s.y+letter*1.18,cy)
     s.el.style.setProperty('--stuck',String(.002+.998*stamped+.21*Math.sin(stamped*Math.PI)))
     s.el.style.setProperty('--tilt',((i===1?7:-6)+(1-stamped)*-24)+'deg')
   }
   if(y>finish){
     // Cross above the title on phones. At larger widths round its left edge.
     if(mobile){
       x=mix(left,end.x,smooth(0,.82,land))
       cy=mix(laneEnd,end.y,smooth(.45,1,land))-14*Math.sin(Math.PI*land)
     }else{
       const edge=Math.max(35,(rates.x-rates.w/2)*.52)
       x=mix(mix(left,edge,smooth(0,.19,land)),end.x,smooth(.71,1,land))
       cy=mix(laneEnd,end.y,land)
     }
     const corner=mobile?letter:mix(letter,Math.min(letter,data.sideEdge*.89),smooth(0,.2,land))
     size=mix(corner,end.w,smooth(.74,1,land))
     tilt=mix(9,-5,land)
   }
   // Keep the letter alongside the answer panel until it clears the last option.
   // Tall tablets use the same lane as phones; no viewport-sized horizontal jump.
   const handoff=handoffAt(data,h)
   const exit=Math.max(arrive,Math.min(sim.top-60,handoff-280))
   const z=smooth(exit,handoff,y)
   if(z>0){
     if(mobile){
       const gap=w-data.quizEdge
       const lane=data.quizEdge+Math.min(gap*.52,62)
       const pass=Math.min(98,Math.max(55,gap*1.12))
       x=mix(mix(end.x,lane,smooth(0,.16,z)),dest.x,smooth(.80,1,z))
       cy=mix(end.y,data.quizBottom+46,smooth(.09,.82,z))
       cy=mix(cy,dest.y,smooth(.82,1,z))
       size=mix(mix(end.w,pass,smooth(.01,.15,z)),dest.w,smooth(.84,1,z))
     }else{
       const lane=data.sideEdge*.55
       const pass=Math.min(110,Math.max(62,data.sideEdge*.94))
       x=mix(mix(end.x,lane,smooth(0,.36,z)),dest.x,smooth(.74,1,z))
       cy=mix(end.y,dest.y,smooth(.12,.86,z))
       size=mix(mix(end.w,pass,smooth(0,.34,z)),dest.w,smooth(.74,1,z))
     }
     tilt=mix(-5,2,z)+Math.sin(z*Math.PI*2)*12
   }
   const waiting=z<1&&postProgress===0
   box.classList.toggle('waiting',waiting)
   if(!waiting)opacity=0
   cargo.style.opacity=String(opacity)
   cargo.style.transform=xy(x,cy-origin)+' rotate('+tilt+'deg) scale('+size/160+')'
   const open=smooth(drop,begin-.1*(begin-drop),y)*(1-smooth(finish-38,finish+12,y))
   canopy.style.transform='rotate(-8deg) scaleY('+open+') scaleX('+Math.sqrt(open)+')'
   return {plane:1+Math.round(47*t),open:smooth(.80,1,land)*(1-smooth(0,.17,z))}
 }
 return {update,reset}
}
