// Bundle consecutive Cycles renders. The sheet boundaries also bound image decoding.
import sharp from 'sharp'
import {mkdir} from 'node:fs/promises'
const out='public/motion'
await mkdir(out,{recursive:true})
const sets={
  paper:[[16,304],[16,304],[8,304]],
  courier:[[16,320],[16,320]],
  listen:[[16,240]],
  bow:[[16,288]],
  hello:[[20,344]],
  plane:[[16,404],[16,404],[16,404]],
  fly:[[12,720],[12,628],[12,492],[16,344]],
  shop:[[16,464],[16,464]],
  post:[[16,456],[16,456],[12,456]]
}
for (const [name,ranges] of Object.entries(sets)) {
  if(process.argv.length>2&&!process.argv.includes(name))continue
  if(name==='plane')await sharp('.research/animation/plane15.png').resize(404).webp({quality:88}).toFile('public/images/airmail.webp')
  let start=1
  for(const [length,edge] of ranges) {
    for(const size of (name==='fly'&&edge>500?[edge,414]:[edge])) {
      const label=name+start+(size===edge?'':'-sm')
      const cells=[]
      for(let index=0;index<length;index++){
        const png='.research/animation/'+name+(index+start)+'.png'
        const data=await sharp(png).resize(size,size).png().toBuffer()
        cells.push({input:data,left:index%4*size,top:Math.floor(index/4)*size})
      }
      let {size:bytes}=await sharp({create:{width:size*4,height:size*length/4,channels:4,background:'#00000000'}})
       .composite(cells).webp({quality:82,alphaQuality:80,effort:5}).toFile(out+'/'+label+'.webp')
      console.log(label,bytes)
    }
    start+=length
  }
}
