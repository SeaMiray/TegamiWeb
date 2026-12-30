// Generate the social card from the site's local fonts and original 3D artwork.
import {chromium} from 'playwright'
import {readFile} from 'node:fs/promises'
const read=async(path,type)=>'data:'+type+';base64,'+(await readFile('public/'+path)).toString('base64')
const cloud=await read('images/cloud.webp','image/webp')
const browser=await chromium.launch({channel:process.env.BROWSER||'msedge'})
try{
 const page=await browser.newPage({viewport:{width:1200,height:630}})
 await page.setContent(`<!DOCTYPE html><html lang="ja"><meta charset="utf-8">
 <style>
 @font-face{font-family:Maru;src:url(${await read('fonts/maru.woff2','font/woff2')})}
 html,body{height:100%}body{margin:0;background:linear-gradient(#a6ddfc,#d4f1ff);color:#102946;font:38px Maru;overflow:hidden}
 header{position:absolute;top:80px;left:76px;display:flex;gap:14px;align-items:center}
 h1{position:absolute;left:73px;top:183px;margin:0;font:76px/1.34 Maru;letter-spacing:-.055em}
 svg,.cloud,.poppo{position:absolute}
 .cloud{width:350px}
 .poppo{width:560px;top:32px;right:7px;filter:drop-shadow(0px 24px 12px #386b9d20)}
 </style>
 <img class="cloud" src="${cloud}" style="left:-95px;bottom:-160px"/>
 <img class="cloud" src="${cloud}" style="right:-92px;bottom:-130px"/>
 <img class="cloud" src="${cloud}" style="left:480px;top:-84px;width:245px"/>
 <svg width="1200" height="630" fill="none">
 <path d="M-36 439C58 624 277 494 399 516S563 604 611 492C656 380 514 418 579 494S890 552 971 321" stroke="#5488a8" stroke-width="3" stroke-dasharray="8 14" stroke-linecap="round"/>
 <path d="M294 397Q385 379 494 390" stroke="#fa5136" stroke-width="10" stroke-linecap="round"/>
 <path d="M680 145l-21-19m42 5-10-29m36 28 6-26" stroke="#fffdf6" stroke-width="8" stroke-linecap="round"/>
 </svg>
 <header><img width="75" src="${await read('mark.svg','image/svg+xml')}"/>てがみウェブ</header>
 <h1>ホームページを、<br/>もっと気軽に。</h1>
 <img class="poppo" src="${await read('images/poppo.webp','image/webp')}"/>
 </html>`)
 await page.evaluate(()=>document.fonts.ready)
 await page.screenshot({path:'public/share.jpg',quality:93})
}finally{await browser.close()}
