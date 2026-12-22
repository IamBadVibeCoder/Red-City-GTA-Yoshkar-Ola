import test from 'node:test'
import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import {soundtrack} from '../src/matinee-audio.js'

function auditorium(t){
  const starts=[],stops=[],requests=[]
  const screen={remaining:36,duration:36,cue:'trolley'}
  const g={cinema:{screen},paused:false}
  const sound={settings:{audio:true,music:true},ctx:{
    currentTime:0,
    decodeAudioData(bytes){
      assert.ok(bytes.byteLength>440000)
      const duration=bytes.byteLength<460000?32.04:bytes.byteLength>520000?38.436:36
      return Promise.resolve({duration})
    },
    createBufferSource(){
      return {disconnect(){},connect(gain){return gain},playbackRate:{value:1,setTargetAtTime(v){this.value=v}},
        start(now,elapsed){starts.push({now,elapsed})},stop(now){stops.push({now})}}
    },
    createGain(){
      return {disconnect(){},connect(){},gain:{setTargetAtTime(){},cancelScheduledValues(){}}}
    }
  }}
  let disconnected=false
  t.mock.method(globalThis,'fetch',async path=>{
    requests.push(path)
    if(disconnected)return {ok:false}
    const bytes=readFileSync(new URL('../public/'+path,import.meta.url))
    return new Response(bytes)
  })
  const step=async now=>{
    sound.ctx.currentTime=now
    soundtrack(sound,g,now)
    await new Promise(resolve=>setImmediate(resolve))
  }
  return {g,sound,screen,starts,stops,requests,step,offline:value=>{disconnected=value}}
}

test('A cinema and a puppet show resume at their own projection times and stop immediately when leaving',async t=>{
  const {g,sound,screen,starts,stops,requests,step}=auditorium(t)
  await step(0)
  screen.remaining=34
  await step(2)
  assert.deepEqual(starts,[{now:2,elapsed:2}])
  screen.remaining=32
  g.paused=true
  await step(4)
  assert.equal(sound.cue,null)
  g.paused=false
  await step(22)
  assert.equal(starts.at(-1).elapsed,4)
  const old=sound.cue.source
  screen.cue='umbrella'
  screen.remaining=33
  await step(25)
  await step(25.01)
  old.onended()
  assert.equal(sound.cueBuffer.key,'umbrella')
  assert.equal(starts.at(-1).elapsed,3)
  assert.ok(sound.cue)
  screen.cue='unknown'
  await step(25.03)
  await step(25.1)
  g.cinema=null
  await step(26)
  assert.equal(sound.cueBuffer,null)
  assert.equal(sound.cue,null)
  assert.deepEqual(requests,['./music/trolley.mp3','./music/umbrella.mp3','./music/matinee.mp3'])
  assert.equal(stops.length,4)
})

test('A short network failure does not rewind the film, duplicate the cue or retry on every frame',async t=>{
  const {sound,screen,step,requests,starts,offline}=auditorium(t)
  offline(true)
  await step(0)
  for(let i=1;i<=30;i++)await step(i/30)
  assert.equal(requests.length,1)
  offline(false)
  screen.remaining=29
  await step(7)
  await step(7.05)
  assert.equal(requests.length,2)
  assert.equal(starts.at(-1).elapsed,7)
  screen.remaining=17.6
  await step(22)
  assert.equal(starts.at(-1).elapsed,18.4)
  sound.settings.music=false
  await step(24)
  assert.equal(sound.cue,null)
})
test('Music wraps on the beat, ducks for a voice and cannot overlap a pursuit',async t=>{
  const {sound,g,requests,step,starts}=auditorium(t)
  g.cinema=null
  const track={kind:'dance',bpm:120,duration:32,seconds:31.94}
  g.room={track}
  await step(1)
  await step(1.04)
  const {source}=sound.cue
  assert.ok(source.loop)
  assert.ok(Math.abs(source.loopEnd-source.loopStart-32)<1e-8)
  assert.ok(Math.abs(starts[0].elapsed-31.97453)<.0001)
  track.seconds=.09
  await step(1.19)
  assert.equal(sound.cue.source,source)
  sound.speaking=true
  await step(1.21)
  assert.equal(sound.cue.volume,.239)
  g.life={wanted:1}
  await step(1.25)
  assert.equal(sound.cue,null)
  g.life.wanted=0
  g.room.alarm=true
  await step(1.29)
  assert.equal(sound.cue,null)
  g.room={track:{kind:'dance',bpm:100,duration:38.4,seconds:17.2}}
  await step(7)
  await step(7.04)
  assert.ok(Math.abs(sound.cue.source.loopEnd-sound.cue.source.loopStart-38.4)<1e-8)
  assert.deepEqual(requests,['./music/club.mp3','./music/karaoke.mp3'])
  assert.equal(starts.length,2)
  g.room=null
  await step(7.09)
  assert.equal(sound.cueBuffer,null)
})
