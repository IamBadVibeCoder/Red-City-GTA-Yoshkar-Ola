import {chromium,webkit} from 'playwright'
import assert from 'node:assert/strict'
const web=process.env.WEBKIT
const b=web?await webkit.launch({executablePath:web}):await chromium.launch({executablePath:process.env.CHROMIUM})
const p=await b.newPage({viewport:{width:812,height:375},hasTouch:true,isMobile:true})
const failures=[],tracks=[]
p.on('pageerror',err=>failures.push(err.message))
p.on('response',r=>{if(r.url().includes('/music/'))tracks.push([r.url().split('/').pop(),r.status()])})
try{
  await p.goto('http://127.0.0.1:5187/credits.txt')
  await p.evaluate(async()=>{
    const {Soundscape}=await import('/src/sound.js')
    const {soundtrack}=await import('/src/matinee-audio.js')
    const audio=window.mix=new Soundscape({music:true,audio:true,voice:true})
    const start=document.createElement('button')
    start.innerText='Звук'
    start.style='position:fixed;top:24px;left:40px;padding:24px;font-size:26px'
    document.body.prepend(start)
    start.onclick=()=>audio.unlock()
    window.clubTest=async bpm=>{
      const duration=64*60/bpm
      const track={kind:'dance',bpm,duration,seconds:duration-.18}
      const game={room:{track},life:{}}
      const ctx=audio.ctx
      const tick=()=>soundtrack(audio,game,ctx.currentTime)
      const wait=ms=>new Promise(resolve=>setTimeout(resolve,ms))
      for(let attempts=0;attempts<252;attempts++){
        tick()
        if(audio.cue)break
        await wait(35)
      }
      if(!audio.cue)throw Error('Missing dance music')
      const cue=audio.cue,source=cue.source
      const meter=ctx.createAnalyser()
      meter.fftSize=2048
      audio.master.connect(meter)
      const wave=new Float32Array(2048)
      let minimum=1
      for(let i=0;i<18;i++){
        await wait(30)
        const time=ctx.currentTime-cue.origin
        track.seconds=time%duration
        tick()
        if(i>2){
          meter.getFloatTimeDomainData(wave)
          minimum=Math.min(minimum,Math.sqrt(wave.reduce((s,n)=>s+n*n,0)/wave.length))
        }
      }
      const loop=audio.cue===cue&&track.seconds<duration/2
      const period=source.loopEnd-source.loopStart
      audio.speaking=true;tick()
      const muted=audio.cue.volume
      audio.speaking=false;tick()
      const normal=audio.cue.volume
      game.room.alarm=true;tick()
      const alarm=!audio.cue
      game.room.alarm=false;track.seconds=7;tick()
      const restart=audio.cue.last-audio.cue.origin
      game.paused=true;tick()
      const paused=!audio.cue
      game.room=null;tick()
      audio.master.disconnect(meter)
      return {bpm,period,loop,minimum,muted,normal,alarm,restart,paused,padding:source.loopStart,clear:!audio.cueBuffer}
    }
    window.cinemaTest=async cue=>{
      const wait=ms=>new Promise(resolve=>setTimeout(resolve,ms))
      const context=audio.ctx
      const meter=context.createAnalyser()
      meter.fftSize=4096
      audio.master.connect(meter)
      const block=new Float32Array(meter.fftSize)
      const level=()=>{
        meter.getFloatTimeDomainData(block)
        return Math.sqrt(block.reduce((s,n)=>s+n*n,0)/block.length)
      }
      const screen={duration:36,remaining:30,cue}
      const game={cinema:{screen}}
      const tick=()=>soundtrack(audio,game,context.currentTime)
      for(let attempts=0;attempts<252;attempts++){
        tick()
        if(audio.cue)break
        await wait(35)
      }
      if(!audio.cue)throw Error('Missing audio '+cue)
      const clip=audio.cueBuffer.buffer
      const offset=audio.cue.last-audio.cue.origin
      await wait(370)
      const on=level()
      game.paused=true;tick()
      await wait(365)
      const off=level()
      game.paused=false;screen.remaining=14.75;tick()
      const restart=audio.cue.last-audio.cue.origin
      await wait(380)
      const back=level()
      game.cinema=null;tick()
      await wait(350)
      const end=level()
      audio.master.disconnect(meter)
      return {cue,duration:clip.duration,channels:clip.numberOfChannels,state:context.state,on,off,back,end,offset,restart,clear:!audio.cue&&!audio.cueBuffer}
    }
  })
  await p.locator('button').tap()
  await p.waitForFunction(()=>window.mix.ctx?.state==='running',undefined,{timeout:8500})
  for(const cue of ['matinee','trolley','umbrella']){
    const v=await p.evaluate(cue=>window.cinemaTest(cue),cue)
    console.log(JSON.stringify(v))
    assert.ok(v.clear&&v.channels===2&&Math.abs(v.duration-36)<.12)
    assert.ok(Math.abs(v.offset-6)<.04&&Math.abs(v.restart-21.25)<.04)
    assert.ok(v.on>.00025&&v.back>.00025&&v.off<.00005&&v.end<.00005)
  }
  for(const bpm of [120,100]){
    const r=await p.evaluate(bpm=>window.clubTest(bpm),bpm)
    console.log(JSON.stringify(r))
    assert.ok(r.clear&&r.loop&&r.alarm&&r.paused)
    assert.ok(Math.abs(r.period-64*60/bpm)<.0001)
    assert.ok(r.restart===7&&r.muted<r.normal&&r.minimum>.00015)
  }
  assert.deepEqual(tracks,['matinee','trolley','umbrella','club','karaoke'].map(x=>[x+'.mp3',200]))
  assert.deepEqual(failures,[])
}finally{await b.close()}
