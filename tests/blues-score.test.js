import test from 'node:test'
import assert from 'node:assert/strict'
import {updateScore} from '../src/blues/score.js'

function device(){
  const param=()=>({setTargetAtTime(v){this.value=v},setValueAtTime(){},linearRampToValueAtTime(){},exponentialRampToValueAtTime(){}})
  const port={connect(next){return next},disconnect(){this.closed=true}}
  const ctx={currentTime:0,createGain:()=>({...port,gain:param()}),createOscillator:()=>({...port,
    frequency:param(),start(){},stop(t){this.off=t}})}
  return {settings:{music:true,audio:true},ctx,master:port}
}

test('The score follows a scene across dialogue lines and fades on skip, pause or mute',()=>{
  const sound=device(),g={film:{key:'m_1_01-g0',first:true}}
  updateScore({},g)
  updateScore(sound,g)
  const cue=sound.score,high=cue.target
  assert.equal(cue.name,'rain')
  sound.speaking=true
  sound.ctx.currentTime=.46
  updateScore(sound,g)
  assert.equal(sound.score,cue)
  assert.ok(cue.target<high)
  updateScore(sound,{})
  assert.equal(sound.score,null)
  for(const s of cue.sources)assert.ok(s.off>.46&&s.off<1.2)
  for(const s of cue.sources)s.onended()
  assert.ok(cue.bus.closed)
  for(const [key,name] of [['m_1_01-g5','home'],['m_5_03-g1','chase'],['m_4_05-g2','tape'],['m_5_05-g1','morning']]){
    updateScore(sound,{film:{key}})
    assert.equal(sound.score.name,name)
  }
  updateScore(sound,{...g,paused:true})
  assert.equal(sound.score,null)
  sound.settings.music=false
  updateScore(sound,g)
  assert.equal(sound.score,null)
})
test('FPV follows throttle, survives the music switch and respects the audio switch',()=>{
  const s=device()
  s.settings.music=false
  updateScore(s,{drone:{}})
  const cue=s.score,f=cue.motors[0].frequency,base=f.value
  updateScore(s,{drone:{vx:15}})
  assert.equal(cue.motors.length,2)
  assert.ok(f.value>base)
  s.settings.audio=false
  updateScore(s,{drone:{vx:15}})
  assert.equal(s.score,null)
  for(const motor of cue.motors)assert.ok(motor.off<.2)
})
