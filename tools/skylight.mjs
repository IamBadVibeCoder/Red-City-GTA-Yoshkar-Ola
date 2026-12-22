import {chromium,webkit} from 'playwright'
import {mkdir,writeFile} from 'node:fs/promises'
import assert from 'node:assert/strict'
const dir='../red-city-qa/lighting/'+(process.argv[2]||'skylight')
await mkdir(dir,{recursive:true})
const web=process.env.WEBKIT,q=Number(process.env.Q??1)
const b=web?await webkit.launch({executablePath:web}):await chromium.launch({executablePath:process.env.CHROMIUM,args:['--enable-unsafe-swiftshader','--disable-dev-shm-usage']})
const p=await b.newPage({viewport:q?{width:1280,height:720}:{width:844,height:390},hasTouch:!q})
const errors=[]
p.setDefaultTimeout(155000)
p.on('pageerror',e=>errors.push(e.message))
p.on('console',e=>{if(e.type()==='error')errors.push(e.text().slice(-395))})
try{
  await p.goto('http://127.0.0.1:5187/qa.html?q='+q+'&shore'+(q?'':'&mobile=1'))
  await p.waitForFunction(()=>window.render)
  await p.evaluate(async()=>{
    window.forecast=(await import('/src/render/sky.js')).forecast
    const {tiles,streetImage}=await import('/src/atlas-preload.js')
    await Promise.all([...tiles,'meadow','rivers'].map(name=>streetImage(name).decoded))
    rc.terrain.meadow.update(s.player,rc.q,true)
    render()
  })
  const times=process.argv.slice(3).map(Number)
  for(const time of times.length?times:[978,770,890,1026,1102,1312,524]){
    const frame=await p.evaluate(time=>{
      s.minutes=time;s.weather=forecast(time)
      render()
      const canvas=rc.renderer.domElement
      return {url:canvas.toDataURL('image/jpeg',.965),weather:s.weather,error:rc.renderer.getContext().getError()}
    },time)
    assert.equal(frame.error,0)
    console.log(time,frame.weather.label)
    await writeFile(dir+'/q'+q+'-'+time+'.jpg',Buffer.from(frame.url.split(',')[1],'base64'))
  }
  assert.deepEqual(errors,[])
}finally{await b.close()}
