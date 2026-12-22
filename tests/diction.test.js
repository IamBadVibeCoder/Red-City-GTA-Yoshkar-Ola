import assert from 'node:assert/strict'
import {test} from 'node:test'
import {statSync} from 'node:fs'
import codes from '../src/diction.json' with {type:'json'}
import {articulate,cuesFor} from '../src/diction.js'
import {motionTrack,mouthAt} from '../src/voice-motion.js'

const clip='voices/d03-l2-1mrx9ov.mp3'
test('Each baked movement fits inside an existing recording, including after decoder padding',()=>{
  let labials=0,count=0
  for(const [id,encoded] of Object.entries(codes)){
    const name='voices/'+id+'.mp3'
    assert.ok(statSync(new URL('../public/'+name,import.meta.url)).size>500)
    const seconds=Buffer.from(encoded,'base64').readUInt16LE()*.001
    const base=cuesFor(name,seconds)
    const padded=cuesFor(name,seconds+.059)
    let last=-1
    assert.ok(base.length)
    for(const [i,{time,code}] of base.entries()){
      assert.ok(time>last&&time*.01<seconds&&code>=1&&code<=9,name)
      assert.equal(padded[i].time,time+5)
      assert.equal(padded[i].code,code)
      if(code===1)labials++
      count++
      last=time
    }
  }
  assert.ok(count>=34000&&labials>=2450)
})

test('Одинаковые формы на «м», «у» и «и» после декодирования с заполнением MP3 и без него',()=>{
  for(const shift of [0,.05]){
    const raw=new Uint8Array((201+100*shift)*3).fill(255)
    const timed=articulate(raw,clip,shift?2.064:2.00775)
    assert.equal(timed.offsetSeconds,shift)
    const pose=t=>mouthAt(timed,t+shift)
    for(const t of [.25,.49,.77]){
      assert.equal(pose(t).open,0)
      assert.equal(pose(t).round,0)
      assert.equal(pose(t).stress,1)
    }
    assert.ok(pose(.67).round>.99&&pose(.67).open<.48)
    assert.ok(pose(1.45).stretch>.85&&pose(1.45).round<.05)
    assert.ok(pose(.21).open>.94)
    assert.ok([...raw].every(v=>v===255))
  }
})

test('Чужая разметка не переходит при повторном использовании буфера',()=>{
  const length=48186
  const samples=Float32Array.from({length},(_,i)=>.36*Math.sin(2*Math.PI*320*i/24000))
  const buffer={sampleRate:24000,getChannelData:()=>samples}
  const marked=motionTrack(buffer,clip)
  assert.ok(marked.muscles)
  assert.equal(mouthAt(marked,.25).open,0)
  assert.equal(motionTrack(buffer,clip),marked)
  const original=motionTrack(buffer,'voices/new.mp3')
  assert.notEqual(marked,original)
  assert.ok(mouthAt(original,.25).open>.85)
  assert.equal(mouthAt(original,.25).stretch,0)
  const out=mouthAt(marked,1.45)
  assert.ok(out.stretch>.8)
  mouthAt(marked,2.4,out)
  assert.equal(out.stretch,0)
  assert.equal(out.open,0)
})
