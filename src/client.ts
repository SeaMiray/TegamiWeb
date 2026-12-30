import {createJourney} from './journey'
const get = <T extends HTMLElement=HTMLElement>(selector:string)=>document.querySelector<T>(selector)!
const root=document.documentElement
const header=get('header'), menu=get('.menu'), stage=get('.stage')
const media=matchMedia('(prefers-reduced-motion: reduce)')
const reduced=()=>media.matches||root.classList.contains('still')
const pause=get('.pause')
function motion(still:boolean){
 root.classList.toggle('still',still)
 pause.setAttribute('aria-pressed',String(still))
 pause.setAttribute('aria-label',still?'動きを再開':'動きを止める')
 stage.style.removeProperty('--mx')
 stage.style.removeProperty('--my')
 render()
}
pause.onclick=()=>{
 motion(!root.classList.contains('still'))
 try{localStorage.setItem('motion',reduced()?'off':'on')}catch{}
}
function expand(open:boolean){
 menu.setAttribute('aria-expanded',String(open))
 header.classList.toggle('expanded',open)
}
menu.onclick=()=>{
 const open=!header.classList.contains('expanded')
 expand(open)
 if(open)get('nav a').focus({preventScroll:true})
}
// Keep native lazy loading on normal visits. Anchor jumps can skip entire sections.
function prepareImages(){
 document.querySelectorAll<HTMLImageElement>('main img[loading="lazy"]').forEach(image=>{
   if(!image.complete)image.loading='eager'
 })
}
if(location.hash)prepareImages()
window.addEventListener('hashchange',prepareImages)
document.addEventListener('click',e=>{
 const target=e.target as Element
 if(!target.closest('.menu'))expand(false)
 if(target.closest('a[href^="#"]'))prepareImages()
})
document.addEventListener('keydown',e=>{
 if(e.key==='Escape'&&header.classList.contains('expanded')){expand(false);menu.focus()}
})
header.addEventListener('focusout',e=>{if(!header.contains(e.relatedTarget as Node))expand(false)})
const links=Array.from(document.querySelectorAll<HTMLAnchorElement>('nav a'))

let pending=false
let last=scrollY, previousTime=0
const journey=createJourney(enqueue)
function enqueue(){if(!pending){pending=true;requestAnimationFrame(render)}}
function render(time=performance.now()){
 pending=false
 const y=scrollY
 header.classList.toggle('pinned',y>48)
 for(const link of links){
   const rect=get(link.hash).getBoundingClientRect()
   if(rect.top<=125&&rect.bottom>125)link.setAttribute('aria-current','location')
   else link.removeAttribute('aria-current')
 }
 const dt=Math.min(56,Math.max(8,time-previousTime))
 previousTime=time
 last=(reduced()||Math.abs(y-last)>innerHeight*.65)?y:last+(y-last)*(1-Math.exp(-dt/48))
 if(Math.abs(y-last)>.35)enqueue()
 else last=y
 journey(last,reduced())
}
window.addEventListener('scroll',enqueue,{passive:true})
window.addEventListener('resize',enqueue)
media.addEventListener('change',enqueue)
try{motion(localStorage.getItem('motion')==='off')}catch{render()}
get('.hero').addEventListener('pointermove',e=>{
 if(e.pointerType!=='mouse'||reduced())return
 stage.style.setProperty('--mx',(e.clientX/innerWidth-.5)*31+'px')
 stage.style.setProperty('--my',(e.clientY/innerHeight-.5)*27+'px')
})
// Each pose is rendered with the same pivot and a 5.57 / 5 camera overscan.
const bird=get('.bird'), frame=get<HTMLImageElement>('.sequence')
const poses:HTMLImageElement[]=[]
let preparing:Promise<boolean>|undefined
function prepare(){
 if(!preparing)preparing=Promise.all(Array.from({length:12},(_,i)=>{
   const img=new Image()
   poses[i]=img
   img.src='./images/wing'+(i+1)+'.webp'
   return img.decode()
 })).then(()=>true).catch(()=>false)
 return preparing
}
let flapping=false
async function flap(cycles:number){
 if(flapping||reduced())return
 flapping=true
 if(!await prepare()){flapping=false;return}
 const start=performance.now()
 let last=-1
 function draw(now:number){
   const progress=(now-start)/830
   if(progress>=cycles||reduced()||scrollY>innerHeight){
     bird.classList.remove('playing')
     flapping=false
     return
   }
   const index=Math.round((1-Math.cos(progress*2*Math.PI))*6)-1
   if(index!==last){
     if(index>=0)frame.src=poses[index].src
     bird.classList.toggle('playing',index>=0)
     last=index
   }
   requestAnimationFrame(draw)
 }
 requestAnimationFrame(draw)
}
bird.addEventListener('pointerenter',e=>{if(e.pointerType==='mouse'&&!reduced())prepare()})
let timer=0, count=0
get('.bird').onclick=()=>{
 const bubble=get('.greeting')
 bubble.textContent=['お手紙です！','ポッポといいます。','もう一周、行ってきます！'][count++%3]
 clearTimeout(timer)
 timer=window.setTimeout(()=>bubble.textContent='',2100)
 if(!bird.classList.contains('landed'))void flap(2)
}
const message=get<HTMLTextAreaElement>('#message'),copy=get<HTMLButtonElement>('#copy'),notice=get('#notice')
const info=notice.innerText
const update=()=>{copy.disabled=!message.value.trim();notice.textContent=info}
const consultation=get<HTMLAnchorElement>('[data-draft]')
consultation.addEventListener('click',()=>{
 if(!message.value.trim()){
   message.value=consultation.dataset.draft!
   update()
 }
})
message.addEventListener('input',update)
// History traversal can restore textarea values after the initial script runs.
window.addEventListener('pageshow',()=>requestAnimationFrame(update))
update()
copy.onclick=async()=>{
 try{
   await navigator.clipboard.writeText(message.value)
   notice.textContent='コピーしました。下の窓口からお送りください。'
   get('.destinations').scrollIntoView({block:'nearest'})
 }
 catch{message.select();notice.textContent='選択した文章を端末のコピー機能でコピーしてください。'}
}
