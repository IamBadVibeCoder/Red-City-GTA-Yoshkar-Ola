// Bake the prefiltered city reflection that the renderer otherwise computes
// on every device. The palette is LDR, so it fits losslessly to within a
// half sRGB byte. Keep the GL row order by setting flipY=false at runtime.
import {chromium} from 'playwright'
import {stat} from 'node:fs/promises'
import {execFileSync} from 'node:child_process'
import assert from 'node:assert/strict'
const browser=await chromium.launch({executablePath:process.env.CHROMIUM,args:['--enable-unsafe-swiftshader','--disable-dev-shm-usage']})
try{
  const page=await browser.newPage()
  await page.goto((process.env.QA_URL||'http://127.0.0.1:5187')+'/credits.txt')
  const result=await page.evaluate(async()=>{
    const {bakeDome}=await import('/src/render/environment.js')
    const {WebGLRenderer,PMREMGenerator,Scene,DataUtils}=await import('/node_modules/three/build/three.module.js')
    const renderer=new WebGLRenderer()
    const texture=bakeDome(new Scene())
    const gen=new PMREMGenerator(renderer)
    const target=gen.fromEquirectangular(texture)
    const {width:w,height:h}=target
    const raw=new Uint16Array(w*h*4)
    renderer.readRenderTargetPixels(target,0,0,w,h,raw)
    const canvas=document.createElement('canvas')
    canvas.width=w;canvas.height=h
    const ctx=canvas.getContext('2d',{alpha:false}),out=ctx.createImageData(w,h)
    let sum=0,max=0,error=0,peak=0,clipped=0
    for(let i=0;i<raw.length;i++){
      if(i%4===3){out.data[i]=255;continue}
      const q=DataUtils.fromHalfFloat(raw[i])
      if(q>1.001||q<-.001)clipped++
      max=Math.max(q,max)
      sum+=q
      const value=255*(q<=.0031308?q*12.92:1.055*q**(1/2.4)-.055)
      out.data[i]=value
      const code=out.data[i]/255
      const err=Math.abs((code<.04045?code/12.92:((code+.055)/1.055)**2.4)-q)
      error+=err*err
      peak=Math.max(peak,err)
    }
    ctx.putImageData(out,0,0)
    const png=canvas.toDataURL()
    target.dispose();gen.dispose();texture.dispose();renderer.dispose()
    return {w,h,max,avg:sum/(w*h*3),rms:Math.sqrt(error/(w*h*3)),peak,clipped,png}
  })
  const {png,...info}=result
  console.log(info)
  assert.ok(info.avg>.05&&info.avg<.6)
  assert.equal(info.clipped,0)
  assert.ok(info.peak<.0046)
  const data=Buffer.from(png.split(',')[1],'base64')
  // The WebP muxer patches the RIFF size by seeking to byte four.
  // Streaming the encoded file leaves an invalid size on some builds.
  execFileSync('ffmpeg',['-v','error','-y','-i','pipe:0','-pix_fmt','bgra','-c:v','libwebp','-lossless','1','-compression_level','6','public/dome-v1.webp'],{input:data})
  console.log('Bytes',(await stat('public/dome-v1.webp')).size)
}finally{await browser.close()}
