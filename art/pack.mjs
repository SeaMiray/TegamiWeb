import sharp from 'sharp'
for(const id of ['poppo','cloud','letter','coin','shop','post']){
 const img=sharp('.research/'+id+'.png')
 await img.clone().webp({quality:id==='poppo'?91:85}).toFile('public/images/'+id+'.webp')
 if(id==='poppo')await img.clone().resize(820).webp({quality:87}).toFile('public/images/poppo-sm.webp')
}
for(let i=1;i<=12;i++){
 const image=sharp('.research/wing'+i+'.png')
 await image.webp({quality:84}).toFile('public/images/wing'+i+'.webp')
}
