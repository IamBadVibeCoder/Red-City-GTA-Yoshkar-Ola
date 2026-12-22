import test from 'node:test'
import assert from 'node:assert/strict'
import {soundtrack} from '../src/matinee-audio.js'

test('Музыка двух залов. Один буфер на визит, тишина при паузе, тревоге, выключении и уходе',t=>{
  const sources=new Set(),loops=[]
  const ctx={
    currentTime:0,
    createBuffer(ch,n,sr){
      assert.equal(ch,1)
      const pcm=new Float32Array(n)
      loops.push(pcm)
      return {duration:n/sr,getChannelData:()=>pcm}
    },
    createGain(){return {disconnect(){},connect(){},gain:{setTargetAtTime(){},cancelScheduledValues(){}}}},
    createBufferSource(){
      return {connect(gain){return gain},disconnect(){},playbackRate:{value:1,setTargetAtTime(v){this.value=v}},
        start(now,elapsed){
          assert.equal(this.loop,true)
          assert.equal(this.loopStart,0)
          assert.equal(this.loopEnd,this.buffer.duration)
          assert.ok(elapsed>=0&&elapsed<this.loopEnd)
          assert.equal(sources.size,0)
          sources.add(this)
        },
        stop(){assert.ok(sources.delete(this));this.onended()}}
    }
  }
  t.mock.method(globalThis,'fetch',()=>assert.fail('У этих залов музыка создаётся локально'))
  const sound={settings:{audio:true,music:true},ctx}
  const g={paused:false,room:{profile:{code:'sangrita66',barMusic:true}}}
  const advance=seconds=>soundtrack(sound,g,ctx.currentTime+=seconds)
  advance(.01)
  advance(.01)
  assert.equal(loops.length,1)
  const first=sound.cue.source
  for(let i=0;i<60;i++)advance(.53)
  assert.equal(sound.cue.source,first)
  g.dialogue={}
  advance(.01)
  assert.ok(sound.cue.volume<.14)
  g.dialogue=null
  for(const [object,k,off]of[[sound.settings,'music',false],[sound.settings,'audio',false],[g,'paused',true],[g.room,'alarm',true]]){
    object[k]=off
    advance(.01)
    assert.equal(sources.size,0)
    object[k]=!off
    advance(.3)
    assert.equal(sources.size,1)
    assert.equal(loops.length,1)
  }
  g.room.profile.code='smena66'
  advance(.01)
  advance(.01)
  assert.equal(loops.length,2)
  assert.equal(sources.size,1)
  g.room=null
  advance(.01)
  advance(.01)
  assert.equal(sources.size,0)
  assert.equal(sound.cueBuffer,null)
  assert.notEqual(loops[0].length,loops[1].length)
  for(const a of loops){
    assert.ok(a.length<=16*16000)
    const peak=a.reduce((n,x)=>Math.max(n,Math.abs(x)),0)
    assert.ok(peak>.1&&peak<.85)
    assert.ok(Math.abs(a[0]-a.at(-1))<.075)
  }
})
