// Create an original repeating 3.724 m × 4.8 m gravel and sleeper texture.
// No external image files or remote browser requests.
import {chromium} from 'playwright'
import {writeFileSync} from 'node:fs'

const browser=await chromium.launch({executablePath:process.env.CHROMIUM})
try{
  const page=await browser.newPage()
  const image=await page.evaluate(()=>{
    let seed=910735
    const rnd=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296)
    const canvas=document.createElement('canvas'),c=canvas.getContext('2d')
    const w=canvas.width=448,h=canvas.height=576
    const fill=(color,x,z,a,b)=>{c.fillStyle=color;c.fillRect(x,z,a,b)}
    const gradient=(x,y,u,v,...tones)=>{
      const g=c.createLinearGradient(x,y,u,v)
      tones.forEach((f,i)=>g.addColorStop(i/(tones.length-1),f))
      return g
    }
    fill('#665c53',0,0,w,h)
    for(let i=0;i<19524;i++){
      const x=rnd()*(w+12)-6,z=rnd()*(h+12)-6
      const scale=rnd()*6+2.6
      const base=49+rnd()*105,red=base+rnd()*23,blue=base-10+rnd()*11
      c.save()
      c.translate(x,z);c.rotate(rnd()*Math.PI)
      fill('rgba(32,26,21,.47)',1,1,scale,scale*.76)
      fill('rgb('+red+','+base+','+blue+')',0,0,scale,scale*.71)
      fill('rgba(228,211,198,.34)',0,0,scale*.9,.87)
      c.restore()
    }
    const fade=gradient(0,0,w,0,'#49331819','#221f1a5a','#372c2279','#352d225d','#43332217')
    fill(fade,0,0,w,h)
    for(let i=0;i<8;i++){
      const z=36+i*72
      fill('#211c19ae',63,z-15,326,36)
      fill(gradient(0,z-16,0,z+16,'#c6b7a5','#837464','#786758','#5e5048'),62,z-16,324,32)
      fill(gradient(0,z-16,0,z+16,'#b3a28b','#736354','#887869','#695b52'),69,z-14,310,25)
      for(let j=0;j<175;j++){
        fill(rnd()<.5?'#58514770':'#b8a89273',65+rnd()*310,z+rnd()*23-13,1+rnd()*8,rnd()*1.7)
      }
      for(const x of [133,315]){
        fill('#362a21',111+x-133,z-13,44,28)
        fill('#64402c',x-21,z-12,42,24)
        for(const k of [-12,12]){
          fill('#331f11',x+k-4,z-6,9,13)
          fill('#927869',x+k-4,z-6,7,9)
          fill('#654a37',x+k-3,z-5,6,6)
        }
      }
    }
    for(const x of [133,315]) {
      fill(gradient(x-29,0,x+29,0,'#482b1900','#4b2b1c67','#34261d9c','#4f302281','#481a0a13'),x-29,0,58,h)
      fill('#654225',x-8,0,16,h)
      fill('#382c23',x-7,0,14,h)
      fill(gradient(x-4,0,x+4,0,'#b19b7c','#b9ac9d','#ac9b8e','#6d5440'),x-4,0,8,h)
    }
    return canvas.toDataURL('image/webp',.88).split(',')[1]
  })
  writeFileSync(new URL('../../public/ballast.webp',import.meta.url),Buffer.from(image,'base64'))
}finally{await browser.close()}
