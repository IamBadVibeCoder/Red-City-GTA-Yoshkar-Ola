import {chromium} from 'playwright'
import {writeFile} from 'node:fs/promises'
import {tiles,columns,sheetURL} from '../src/atlas-preload.js'
const browser=await chromium.launch({executablePath:process.env.CHROMIUM,args:['--disable-gpu']})
try{
  const page=await browser.newPage()
  await page.goto((process.env.QA_URL||'http://127.0.0.1:5187')+'/credits.txt')
  const src=await page.evaluate(async({tiles,columns})=>{
    const canvas=document.createElement('canvas'),s=180
    canvas.width=columns*s
    canvas.height=Math.ceil(tiles.length/columns)*s
    const ctx=canvas.getContext('2d')
    ctx.imageSmoothingQuality='high'
    for(const [i,tile] of tiles.entries()){
      const pic=new Image()
      pic.src='./'+tile+'.webp'
      await pic.decode()
      ctx.drawImage(pic,i%columns*s,Math.floor(i/columns)*s,s,s)
    }
    return canvas.toDataURL('image/webp',.81)
  },{tiles,columns})
  if(!src.startsWith('data:image/webp'))throw Error('Missing WebP encoder')
  const bytes=Buffer.from(src.split(',')[1],'base64')
  await writeFile('public/'+sheetURL,bytes)
  console.log(sheetURL,bytes.length)
}finally{await browser.close()}
