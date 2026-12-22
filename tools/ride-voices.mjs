import {chromium,webkit} from 'playwright'
import {meterLines} from '../src/story/meter.js'
import {rideLines} from '../src/story/rides.js'
import assert from 'node:assert/strict'
const web=process.env.WEBKIT
const b=await (web?webkit:chromium).launch({executablePath:web||process.env.CHROMIUM})
const page=await b.newPage({viewport:{width:740,height:360},hasTouch:true,isMobile:true})
try{
  await page.goto((process.env.BASE_URL||'http://127.0.0.1:5187/')+'credits.txt')
  await page.evaluate(()=>{
    const button=document.createElement('button')
    button.textContent='Audio'
    button.onclick=()=>{window.ctx=new AudioContext();ctx.resume()}
    document.body.replaceChildren(button)
  })
  await page.locator('button').tap()
  await page.waitForFunction(()=>window.ctx?.state==='running')
  const results=await page.evaluate(async lines=>{
    let total=0,error=0,quietest=1
    for(const entry of lines){
      const response=await fetch('./'+entry.voice)
      if(!response.ok)throw Error(entry.voice)
      const buffer=await ctx.decodeAudioData(await response.arrayBuffer())
      const samples=buffer.getChannelData(0)
      let energy=0
      for(const x of samples)energy+=x*x
      quietest=Math.min(quietest,Math.sqrt(energy/samples.length))
      total+=buffer.duration
      if(entry.duration)error=Math.max(error,Math.abs(buffer.duration-entry.duration))
    }
    await ctx.close()
    return {count:lines.length,total,error,quietest}
  },[...Object.values(rideLines).flat(),...meterLines])
  console.log(results)
  assert.ok(results.count===65&&results.error<.18&&results.quietest>.016)
}finally{await b.close()}
