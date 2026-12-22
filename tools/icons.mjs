import {readFile,writeFile} from 'node:fs/promises'
import {chromium} from 'playwright'
const browser=await chromium.launch({executablePath:process.env.CHROMIUM})
try{
  const tab=await browser.newPage()
  const src=await readFile('public/icon.svg','utf8')
  for(const size of [192,512]){
    const buffer=await tab.evaluate(async({src,size})=>{
      const c=document.createElement('canvas'),img=new Image()
      c.height=c.width=size
      const ctx=c.getContext('2d')
      ctx.fillStyle='#141619';ctx.fillRect(0,0,size,size)
      img.src='data:image/svg+xml;charset=utf-8,'+encodeURIComponent(src.replace('<svg ','<svg width="'+size+'" height="'+size+'" '))
      await img.decode()
      ctx.drawImage(img,.0625*size,.0625*size,size*.875,size*.875)
      return c.toDataURL('image/png').split(',')[1]
    },{src,size})
    await writeFile('public/red-'+size+'.png',Buffer.from(buffer,'base64'))
  }
}finally{await browser.close()}
