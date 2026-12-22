import {chromium} from 'playwright'
import {writeFile} from 'node:fs/promises'
const b=await chromium.launch({executablePath:process.env.CHROMIUM,args:['--disable-gpu']})
try{
  const p=await b.newPage()
  await p.goto('http://127.0.0.1:5187/credits.txt')
  for(const kind of ['brick','stone','paving','garden','glazing','district']){
    if(process.argv.length>2&&!process.argv.slice(2).includes(kind))continue
    const output=await p.evaluate(async name=>name==='district'?import('/tools/district-texture.js').then(m=>m.draw()):import('/tools/town-textures.js').then(m=>m.draw(name)),kind)
    if(!output.startsWith('data:image/webp'))throw Error(kind)
    const buf=Buffer.from(output.split(',').pop(),'base64')
    await writeFile('public/town-'+kind+'.webp',buf)
    console.log(kind,buf.length)
  }
}finally{await b.close()}
