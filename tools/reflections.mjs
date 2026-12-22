import {chromium,webkit} from 'playwright'
import {writeFile,mkdir} from 'node:fs/promises'
import assert from 'node:assert/strict'
const web=process.env.WEBKIT,q=Number(process.env.Q||0)
const dest='../red-city-qa/pond/'+(process.argv[2]||'tuning')+'-'+(web?'wk':'ch')+q
await mkdir(dest,{recursive:true})
const b=web?await webkit.launch({executablePath:web}):await chromium.launch({executablePath:process.env.CHROMIUM,args:['--enable-unsafe-swiftshader','--disable-dev-shm-usage']})
const p=await b.newPage({viewport:q?{width:1088,height:612}:{width:844,height:390},hasTouch:!q})
const errors=[]
p.setDefaultTimeout(75000)
p.on('pageerror',e=>errors.push(e.message))
p.on('console',e=>{if(e.type()==='error')errors.push(e.text().slice(-520))})
try{
  await p.goto('http://127.0.0.1:5187/qa.html?q='+q+'&pos=1227.4,-45.77,-.61,.156,977&mobile=1')
  await p.waitForFunction(()=>window.render)
  await p.evaluate(async()=>{
    const {forecast}=await import('/src/render/sky.js')
    window.inspect=(args={})=>{
      const r=rc.renderer,pass=rc.rainlight
      if(args.yaw!=null)s.cameraYaw=args.yaw
      if(args.t!=null)s.t=args.t
      if(args.min!=null){s.minutes=args.min;s.weather=forecast(s.minutes)}
      if(args.move!=null){
        const [x,z]=args.move
        Object.assign(s.player,{x,z})
        rc.terrain.update(s.player,s.t,s.weather.wet,true,s.cameraYaw)
      }
      window.render()
      const target=pass.target,{width:w,height:h}=target
      const pixels=new Uint8Array(w*h*4)
      r.readRenderTargetPixels(target,0,0,w,h,pixels)
      const canvas=document.createElement('canvas')
      canvas.width=w;canvas.height=h
      const ctx=canvas.getContext('2d')
      // The WebGL target stores linear light with a lower-left origin.
      const display=ctx.createImageData(w,h)
      for(let i=0;i<pixels.length;i+=4){
        const k=(h-1-Math.floor(i/(4*w)))*4*w+i%(4*w)
        for(let j=0;j<3;j++)display.data[k+j]=Math.round(255*Math.pow(pixels[i+j]/255,.4545))
        display.data[k+3]=255
      }
      ctx.putImageData(display,0,0)
      const pond=pass.pond
      return {jpg:r.domElement.toDataURL('image/jpeg',.965),reflection:canvas.toDataURL(),w,h,err:r.getContext().getError(),
        updates:pond?.updates,calls:pond?.calls,triangles:pond?.triangles,draws:rc.film.stats.calls}
    }
  })
  async function shot(key,args){
    const {jpg,reflection,...metrics}=await p.evaluate(args=>inspect(args),args)
    assert.equal(metrics.err,0)
    await writeFile(dest+'/'+key+'.jpg',Buffer.from(jpg.split(',')[1],'base64'))
    await writeFile(dest+'/'+key+'.png',Buffer.from(reflection.split(',')[1],'base64'))
    console.log(key,JSON.stringify(metrics))
    return metrics
  }
  const start=await shot('start',{t:1})
  const same=await shot('same',{t:1.04})
  assert.equal(same.updates,start.updates)
  const pan=await shot('turn',{t:1.08,yaw:-1.254})
  if(q===0)assert.equal(pan.updates,start.updates+1)
  if(!process.env.SHORT){
    await shot('sun',{t:4,yaw:-.088,min:972})
    await shot('rain',{t:7,yaw:-.43,min:1048})
    await shot('dark',{t:9,yaw:-.42,min:1223})
    await shot('yard',{t:12,move:[2437,-477],yaw:1.88,min:1026})
    await shot('square',{t:14,move:[1070,-271],yaw:2.412,min:938})
  }
  assert.deepEqual(errors,[])
}finally{await b.close()}
