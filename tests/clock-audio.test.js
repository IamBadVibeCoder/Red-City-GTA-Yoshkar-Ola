import test from 'node:test'
import assert from 'node:assert/strict'
import {clockHours,clockMinutes,clockPhase} from '../src/geo/clock.js'
import {chimes,galleryChimes} from '../src/clock-audio.js'

test('Mechanical and bell cues run once across every tower performance regardless of frame time',()=>{
  for(const h of clockHours){
    const at=h*60
    assert.equal(clockPhase(at),0)
    assert.equal(clockPhase(at+clockMinutes),-1)
    for(const fps of [9,20,30,60]){
      const notes=[]
      let t=at-.5
      for(;t<at+clockMinutes+.5;){
        const next=t+.47/fps
        chimes(t,next,x=>notes.push(x))
        t=next
      }
      assert.equal(notes.filter(n=>n>0).length,8)
      assert.equal(notes.filter(n=>n===0).length,4)
      assert.equal(notes.filter(n=>n<0).length,23)
    }
  }
  for(const [a,b] of [[506,542],[546,541],[542.3,542.3],[Infinity,541],[1400,1410]]){
    chimes(a,b,()=>assert.fail('stale cue'))
  }
})

test('Ослик у галереи и собственная мелодия работают только днём по часам',()=>{
  for(let h=0;h<24;h++)for(const fps of [8,17,30,60]){
    const notes=[]
    for(let t=h*60-.12;t<h*60+2.6;t+=.47/fps)
      galleryChimes(t,t+.47/fps,x=>notes.push(x))
    if(h<8||h>22)assert.equal(notes.length,0)
    else{
      assert.equal(notes.filter(n=>n>0).length,7)
      assert.equal(notes.filter(n=>n===0).length,2)
      assert.equal(notes.filter(n=>n<0).length,16)
    }
  }
  for(const [a,b] of [[480.126,480.126],[780.025,780.7],[720.1,719.9]])
    galleryChimes(a,b,()=>assert.fail('stale cue'))
})
