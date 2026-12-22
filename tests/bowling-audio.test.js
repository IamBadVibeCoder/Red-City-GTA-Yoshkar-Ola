import {test} from 'node:test'
import assert from 'node:assert/strict'
import {laneWave} from '../src/bowling-audio.js'
import {Soundscape} from '../src/sound.js'

function context(sampleRate){
  const events=[]
  return {sampleRate,events,createBuffer(_,n){
    const wave=new Float32Array(n)
    return {getChannelData:()=>wave}
  },createBufferSource(){
    return {playbackRate:{},connect(){},start(){events.push(this)}}
  }}
}

test('Lane roll, wall returns and pin cascades have headroom and decay to silence',()=>{
  for(const rate of [22050,44100,48000,96000]){
    const ctx=context(rate)
    let spare
    for(const n of [0,1,2,7,10]){
      const wave=laneWave(ctx,n).getChannelData(0)
      assert.ok(Math.abs(wave.length/rate-(n?.49:1.98))<1/rate)
      assert.equal(Math.abs(wave.at(-1)),0)
      let energy=0,peak=0
      for(const x of wave){energy+=x*x;peak=Math.max(peak,Math.abs(x))}
      assert.ok(peak>.25&&peak<.82)
      assert.ok(Math.sqrt(energy/wave.length)>.024)
      if(n===1)spare=energy
      if(n===10)assert.ok(energy>spare*1.7)
    }
  }
})

test('Lane effects respect mute and reuse buffers by the number of fallen pins',()=>{
  const sound=new Soundscape({audio:false})
  sound.ctx=context(44100)
  sound.fx('bowl')
  sound.fx('pins',5)
  assert.equal(sound.ctx.events.length,0)
  sound.settings.audio=true
  for(const n of [0,1,5,10,5,0])sound.fx(n?'pins':'bowl',n)
  const ev=sound.ctx.events
  assert.equal(ev.length,6)
  assert.equal(ev[0].buffer,ev[5].buffer)
  assert.equal(ev[2].buffer,ev[4].buffer)
  assert.notEqual(ev[1].buffer,ev[3].buffer)
  assert.equal(ev[0].playbackRate.value,1)
})
