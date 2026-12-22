// Build the mobile base mips offline, preserving the aspect of every UV
// island. Canvas filters in premultiplied alpha to avoid halos on leaves.
import {chromium} from 'playwright'
import {writeFile,mkdir,stat} from 'node:fs/promises'
import {mobileTiles} from '../src/mobile-atlas.js'
const browser=await chromium.launch({executablePath:process.env.CHROMIUM,args:['--disable-gpu']})
try{
  const page=await browser.newPage()
  await page.goto((process.env.QA_URL||'http://127.0.0.1:5187')+'/credits.txt')
  await mkdir('public/mobile',{recursive:true})
  let before=0,after=0
  for(const [name,[width,height]] of Object.entries(mobileTiles)){
    const path=name+'.webp'
    const result=await page.evaluate(async({path,width,height})=>{
      const image=new Image()
      image.src='./'+path
      await image.decode()
      if(image.width*height!==image.height*width||image.width<=width)throw Error('Aspect ratio '+path)
      const canvas=document.createElement('canvas')
      canvas.width=width;canvas.height=height
      const ctx=canvas.getContext('2d')
      ctx.imageSmoothingQuality='high'
      ctx.drawImage(image,0,0,width,height)
      return canvas.toDataURL('image/webp',path==='spec-gloss.webp'?.954:.917)
    },{path,width,height})
    if(!result.startsWith('data:image/webp'))throw Error('Missing WebP encoder')
    const bytes=Buffer.from(result.split(',')[1],'base64')
    await writeFile('public/mobile/'+path,bytes)
    const original=(await stat('public/'+path)).size
    console.log(path,original,bytes.length)
    before+=original;after+=bytes.length
  }
  console.log({before,after})
}finally{await browser.close()}
