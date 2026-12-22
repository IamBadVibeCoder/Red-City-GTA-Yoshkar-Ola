import {chromium} from 'playwright'
import {writeFile} from 'node:fs/promises'
const b=await chromium.launch({executablePath:process.env.CHROMIUM,args:['--enable-unsafe-swiftshader']})
try{
  const p=await b.newPage()
  p.on('console',m=>{if(m.type()==='error')throw new Error(m.text())})
  await p.goto('http://127.0.0.1:5187/credits.txt')
  const output=await p.evaluate(async()=>import('/tools/hair-samples.js').then(m=>m.samples()))
  if(!output.startsWith('data:image/webp'))throw Error('WebP export failed')
  const buf=Buffer.from(output.split(',').pop(),'base64')
  await writeFile('public/styles.webp',buf)
  console.log('styles',buf.length)
}finally{await b.close()}
