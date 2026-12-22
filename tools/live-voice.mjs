import {webkit,chromium} from 'playwright'
import assert from 'node:assert/strict'
const wk=process.env.WEBKIT
const url=process.env.BASE_URL||'http://127.0.0.1:4187/'
const b=wk?await webkit.launch({executablePath:wk}):await chromium.launch({
  executablePath:process.env.CHROMIUM,args:['--enable-unsafe-swiftshader','--use-angle=swiftshader','--disable-dev-shm-usage']})
const p=await b.newPage({viewport:{width:812,height:375},hasTouch:true,isMobile:true})
const failures=[],voices=[]
p.on('pageerror',err=>failures.push(err.message))
p.on('response',resp=>{
  const file=new URL(resp.url()).pathname
  if(file.startsWith('/voices/'))voices.push([file,resp.status()])
})
p.setDefaultTimeout(75000)
try{
  if(process.env.ISOLATE)await p.route('**/*',route=>{
    const ref=new URL(route.request().url())
    if(ref.origin===new URL(url).origin||['data:','blob:'].includes(ref.protocol))return route.continue()
    failures.push('external '+ref.hostname)
    return route.abort()
  })
  await p.addInitScript(()=>{
    localStorage.setItem('red-city-prefs',JSON.stringify({auto:false,quality:0,audio:true,voice:true}))
    // Observe Web Audio decode and playback without replacing the graph.
    window.spoken=[]
    const clips=new WeakSet()
    const proto=BaseAudioContext.prototype
    const decode=proto.decodeAudioData
    proto.decodeAudioData=function(...args){
      const promised=decode.apply(this,args)
      promised.then(buffer=>clips.add(buffer),()=>{})
      return promised
    }
    const start=AudioBufferSourceNode.prototype.start
    AudioBufferSourceNode.prototype.start=function(...args){
      const result=start.apply(this,args)
      const buffer=this.buffer
      if(buffer&&clips.has(buffer)){
        const samples=buffer.getChannelData(0)
        let total=0
        for(let i=0;i<samples.length;i++)total+=samples[i]*samples[i]
        window.spoken.push({duration:buffer.duration,rms:Math.sqrt(total/samples.length),state:this.context.state})
      }
      return result
    }
  })
  await p.goto(url)
  await p.locator('#story').tap()
  await p.waitForFunction(()=>window.spoken.length>0)
  await p.locator('#answers button').first().tap()
  await p.waitForFunction(()=>window.spoken.length>1)
  const played=await p.evaluate(()=>window.spoken)
  console.log(voices,played)
  assert.ok(voices.length>=2)
  assert.ok(voices.every(row=>row[1]===200))
  assert.ok(played.every(o=>o.duration>.4&&o.rms>.001&&o.state==='running'))
  assert.deepEqual(failures,[])
}finally{await b.close()}
