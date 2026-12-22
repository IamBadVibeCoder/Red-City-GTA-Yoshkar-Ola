import assert from 'node:assert/strict'
import {test} from 'node:test'
import {mouthAt,motionTrack,speechPose} from '../src/voice-motion.js'
import {Soundscape} from '../src/sound.js'
import {Cast} from '../src/render/people.js'
import lib from '../public/actors-v6.json' with {type:'json'}

function recording(sampleRate=44100){
  const tone=Float32Array.from({length:sampleRate},(_,i)=>{
    const t=i/sampleRate
    return (t>.14&&t<.42||t>.57&&t<.8)?.32*Math.sin((t<.54?360:6800)*2*Math.PI*t):0
  })
  return {sampleRate,getChannelData:()=>tone}
}

test('Silence closes the jaw and fricatives are weaker than vowels at the same RMS',()=>{
  for(const sampleRate of [16000,22050,24000,44100,48000]){
    const buffer=recording(sampleRate)
    const samples=motionTrack(buffer)
    assert.equal(samples.length,300)
    assert.equal(motionTrack(buffer),samples)
    for(const t of [-1,0,.49,.52,1,1.3])assert.equal(mouthAt(samples,t).open,0)
    const a=mouthAt(samples,.25),s=mouthAt(samples,.72)
    assert.ok(a.open>.8&&s.open<.32)
    assert.ok(a.round>.75&&s.round<.14)
    assert.ok(mouthAt(samples,.128).open>0)
  }
})

test('Interrupt, repeat and output latency use the current audio clock, not the subtitle time',async()=>{
  const sound=new Soundscape({voice:true,audio:true})
  sound.master={}
  const ctx=sound.ctx={currentTime:7,outputLatency:.101,
    createBufferSource:()=>({connect(){},start(t){this.startAt=t},stop(){this.stopped=true}})}
  sound.cache.set('a',recording())
  sound.cache.set('b',recording(48000))
  await sound.speak({voice:'a'})
  const first=sound.current
  assert.equal(first.startAt,7)
  assert.equal(sound.voiceMotion().open,0)
  ctx.currentTime=7.15
  assert.equal(sound.voiceMotion().open,0)
  ctx.currentTime=7.33
  assert.ok(sound.voiceMotion().open>.8)
  const actor={speaking:true,speechClip:'a'}
  assert.ok(speechPose(sound.voiceMotion(),actor).open>.8)
  await sound.speak({voice:'b'})
  assert.ok(first.stopped)
  first.onended()
  assert.equal(sound.voiceMotion().clip,'b')
  ctx.currentTime+=.34
  assert.ok(sound.voiceMotion().open>.8)
  assert.equal(speechPose(sound.voiceMotion(),actor).open,0)
  ctx.currentTime+=1.1
  sound.current.onended()
  assert.equal(sound.speaking,false)
  assert.equal(sound.voiceMotion().open,0)
  await sound.speak({voice:'b'})
  assert.equal(sound.voiceMotion().open,0)
  sound.stopVoice()
  assert.equal(sound.voiceMotion(),undefined)
  await sound.speak({voice:'b'},()=>false)
  assert.equal(sound.voiceMotion(),undefined)
})

test('The correct actor articulates on all three levels and returns to rest after the recording',()=>{
  const cast=new Cast(lib)
  const samples=motionTrack(recording())
  for(const key of [{role:'Даня'},{appearance:'Соня',seated:.45},{variant:12,clerkName:'Консультант'},{variant:21,seated:.47}]){
    const actor={...key,x:0,z:0,yaw:0,speed:0,hp:100,speaking:true,speechClip:'a'}
    const model=cast.create(actor)
    const {bones,leg}=model.userData
    for(const seatLOD of [0,1,2]){
      actor.seatLOD=seatLOD
      for(const dt of [1/24,1/30,1/60]){
        for(const [clip,time,open] of [['a',.26,true],['a',.51,false],['b',.26,false],['a',1.42,false]]){
          cast.voiceMotion=mouthAt(samples,time,{clip})
          cast.pose(model,actor,time,dt)
          if(open)assert.ok(leg.jaw-bones.jaw.position.y>.007)
          else assert.equal(leg.jaw,bones.jaw.position.y)
        }
      }
    }
    cast.dispose(model)
  }
})

test('Playback survives unavailable PCM samples and the lips stay still',async()=>{
  const sound=new Soundscape({voice:true,audio:true})
  sound.master={}
  const src={connect(){},start(t){this.at=t},stop(){}}
  sound.ctx={currentTime:3,createBufferSource:()=>src}
  sound.cache.set('a',{getChannelData(){throw Error('PCM unavailable')}})
  await sound.speak({voice:'a'})
  assert.equal(src.at,3)
  assert.equal(sound.speaking,true)
  assert.equal(sound.voiceMotion().open,0)
  src.onended()
  assert.equal(sound.speaking,false)
})
