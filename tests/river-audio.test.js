import test from 'node:test'
import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import {Run} from '../src/run.js'
import {Soundscape} from '../src/sound.js'
import {World} from '../src/geo/index.js'
import {boarding,boardTour} from '../src/boating.js'
import {restoreWater} from '../src/swimming.js'
import {mixRiver,warmRiver} from '../src/water-sound.js'
import data from '../public/data/world.json' with {type:'json'}

const world=new World(data)
const river=readFileSync(new URL('../public/river-v1.bin',import.meta.url))
const channelLengths=[147735,118188,57771]
function createSound(){
  const sound=new Soundscape({audio:true})
  const starts=[]
  const param=()=>({value:0,setTargetAtTime(v,t,lag){
    assert.ok(Number.isFinite(v)&&v>=0&&Number.isFinite(t)&&lag>0)
    this.value=v
  }})
  const node=()=>({connect(dest){this.to=dest;return dest}})
  const ctx=sound.ctx={state:'running',currentTime:0,
    createGain:()=>({...node(),gain:param()}),
    createStereoPanner:()=>({...node(),pan:param()}),
    createBuffer(channels,length,hz){
      assert.equal(channels,1);assert.equal(hz,22050)
      const pcm=new Float32Array(length)
      return {length,getChannelData:()=>pcm}
    },
    createBufferSource:()=>({...node(),playbackRate:param(),
      start(t){this.at=t;starts.push(this)},
      stop(t){this.until=t;this.onended?.()}})}
  sound.master=ctx.createGain()
  sound.stopVoice=sound.speak=()=>{}
  const fx=sound.fx.bind(sound)
  sound.fx=(name,action)=>{
    if(['stroke','splash','hull'].includes(name))fx(name,action)
  }
  return {ctx,sound,starts}
}
async function begin(t,explore){
  const audio=createSound(),{ctx,sound}=audio
  t.mock.method(globalThis,'fetch',async()=>new Response(river))
  await warmRiver(sound)
  const g=new Run({world,mobile:true,settings:{quality:0,auto:false},hint(){},sound})
  g.load(true,{explore})
  const run=(frames,keys={},hz=30)=>{
    for(let i=0;i<frames;i++){
      ctx.currentTime+=1/hz
      g.step(1/hz,keys)
      mixRiver(sound,g,ctx.currentTime)
    }
  }
  return {...audio,g,run}
}
test('Пакет реки загружается у воды один раз и переживает потерю сети и неправильный размер',async t=>{
  const {ctx,sound}=createSound()
  const f=t.mock.method(globalThis,'fetch',async()=>{
    if(f.mock.callCount()===0)throw Error('offline')
    if(f.mock.callCount()===1)return new Response(river.subarray(0,-1))
    return new Response(river)
  })
  mixRiver(sound,{player:{x:1,z:2},world:{layers:{water:{at:()=>[]}}}},0)
  assert.equal(f.mock.callCount(),0)
  const s={player:{swimming:true}}
  sound.settings.audio=false
  mixRiver(sound,s,0)
  assert.equal(f.mock.callCount(),0)
  sound.settings.audio=true
  mixRiver(sound,s,0)
  await Promise.all([warmRiver(sound),warmRiver(sound)])
  assert.equal(f.mock.callCount(),1)
  assert.ok(!sound.riverData)
  ctx.currentTime=16
  await warmRiver(sound)
  assert.ok(!sound.riverData)
  ctx.currentTime=32
  await warmRiver(sound)
  assert.equal(sound.riverData.byteLength,river.byteLength-8)
  assert.equal(sound.riverClips.size,0)
  assert.equal(f.mock.callCount(),3)
})
test('Брасс и кроль · чередование рук, отсутствие повторов, движения нет в покое',async t=>{
  const {g,run,starts,sound}=await begin(t,{location:{x:910,z:-180,yaw:0},view:0,swimming:true})
  assert.ok(g.player.swimming)
  run(40)
  assert.equal(starts.length,0)
  run(180,{forward:1})
  const pulls=starts.splice(0)
  assert.ok(pulls.length>=3&&pulls.length<=5)
  assert.ok(pulls.every(h=>!h.loop&&h.buffer.length===19845))
  run(154,{forward:1,sprint:true})
  const fast=starts.filter(h=>h.buffer.length===11466)
  assert.ok(fast.length>=8)
  for(const [i,x] of fast.entries()){
    if(!i)continue
    assert.ok(x.to.to.pan.value*fast[i-1].to.to.pan.value<0)
    assert.notEqual(fast[i-1].buffer,x.buffer)
    assert.ok(x.at-fast[i-1].at>.48)
  }
  run(20)
  starts.length=0
  run(90)
  assert.equal(starts.length,0)
  assert.ok(g.player.swimming&&!sound.riverMix)
})
test('На катамаране шум корпуса, след и педали реагируют на газ, накат, паузу и задний ход',async t=>{
  const {g,run,starts,sound,ctx}=await begin(t,{location:boarding,money:900})
  g.action()
  run(145)
  assert.equal(g.player.boat.launch,1)
  assert.deepEqual(starts.filter(n=>!n.loop).map(n=>n.buffer.length),[17199])
  const first=starts.filter(n=>n.loop)
  assert.deepEqual(first.map(n=>n.buffer.length),channelLengths)
  run(23,{gas:1})
  const mix=sound.riverMix
  const soft=mix.wake.volume.value
  run(70,{gas:1})
  assert.ok(mix.chain.volume.value>.02&&mix.wake.volume.value>soft)
  run(20)
  assert.equal(mix.chain.volume.value,0)
  assert.ok(mix.bow.volume.value>0&&mix.wake.volume.value>0)
  assert.equal(starts.length,4)
  mixRiver(sound,{paused:true},ctx.currentTime)
  assert.equal(sound.riverMix,null)
  for(const n of first)assert.ok(n.until-ctx.currentTime<.1)
  run(120,{gas:-1})
  assert.ok(g.player.speed<0&&sound.riverMix.chain.volume.value>.01)
  sound.settings.audio=false
  run(1)
  assert.equal(sound.riverMix,null)
  const before=starts.length
  run(50,{gas:1})
  assert.equal(starts.length,before)
  sound.settings.audio=true
  run(30,{gas:1})
  assert.ok(sound.riverMix)
  run(48,{handbrake:true})
  assert.equal(sound.riverMix,null)
  assert.ok(starts.slice(1).every(s=>s.loop))
})
test('Перехваченный катамаран НПС использует звук привода вместо гребка',async t=>{
  const {g,run,starts,sound}=await begin(t,{location:boarding,money:2100,minutes:960})
  const b=g.boats[1]
  restoreWater(g,{swimming:true,location:{x:b.x+2.36*Math.cos(b.yaw),z:b.z+2.36*Math.sin(b.yaw),yaw:b.yaw-Math.PI/2}})
  g.cameraYaw=g.player.yaw
  run(1)
  assert.ok(boardTour(g,true))
  for(let i=0;i<200&&g.player.boat?.change;i++)run(1)
  starts.length=0
  run(95,{gas:1})
  assert.ok(g.player.boat?.tour&&!g.player.boat.guest)
  assert.ok(sound.riverMix)
  assert.deepEqual(starts.map(n=>n.buffer.length),channelLengths)
})
test('Восемнадцать записей · сглаженные границы, нормальные уровни и сшивка петель',async t=>{
  const {sound,ctx}=createSound()
  t.mock.method(Math,'random',()=>.01)
  t.mock.method(globalThis,'fetch',async()=>new Response(river))
  await warmRiver(sound)
  for(let i=0;i<6;i++){
    ctx.currentTime+=1;sound.fx('stroke')
    ctx.currentTime+=1;sound.fx('stroke',{speed:2,depth:1,view:0,side:1})
    ctx.currentTime+=1;sound.fx('splash')
    ctx.currentTime+=1;sound.fx('hull')
  }
  mixRiver(sound,{player:{boat:{speed:2,crank:1}}},ctx.currentTime)
  assert.equal(sound.riverClips.size,18)
  for(const buffer of sound.riverClips.values()){
    const x=buffer.getChannelData(0)
    const rms=Math.sqrt(x.reduce((s,n)=>s+n*n,0)/x.length)
    assert.ok(rms>.055&&rms<.09)
    assert.ok(x.every(n=>Math.abs(n)<.999))
    if(channelLengths.includes(buffer.length))assert.ok(Math.abs(x[0]-x.at(-1))<.12)
    else assert.ok(!x[0]&&!x.at(-1))
  }
})
