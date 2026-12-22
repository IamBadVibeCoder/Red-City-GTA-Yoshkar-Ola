import {chromium} from 'playwright'
import {writeFile} from 'node:fs/promises'
const browser=await chromium.launch({executablePath:process.env.CHROMIUM,args:['--disable-gpu']})
try{
  const page=await browser.newPage()
  await page.goto((process.env.QA_URL||'http://127.0.0.1:5187')+'/credits.txt')
  const src=await page.evaluate(async()=>import('/tools/workshop-texture.js').then(m=>m.draw()))
  if(!src.startsWith('data:image/webp'))throw Error('Missing WebP encoder')
  const bytes=Buffer.from(src.split(',')[1],'base64')
  await writeFile('public/town-workshop.webp',bytes)
  console.log('town-workshop.webp',bytes.length)
}finally{await browser.close()}
