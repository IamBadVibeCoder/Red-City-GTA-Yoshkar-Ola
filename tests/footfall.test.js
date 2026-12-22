import {test} from 'node:test'
import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import {createHash} from 'node:crypto'
import {Scene} from 'three'
import {footAt,shoeSurface,stepping,soleWave,playStep,warmSteps} from '../src/footfall.js'
import {BootTrails} from '../src/render/boot-trails.js'

test('Forward and backward gait alternate heels across frame rates',()=>{
  for(const fps of [8,12,24,30,45,60,90,120,165]){
    for(const dir of [-1,1]){
      const feet=[],dt=1/fps
      let phase=.23
      for(let j=0;j<fps*10;j++){
        phase=(phase+dir*dt*1.7+1)%1
        const hit=footAt(phase,.409,dt*1.7,dir===-1)
        if(hit)feet.push(hit)
      }
      assert.equal(feet.length,34)
      feet.slice(1).forEach((f,i)=>assert.equal(f,-feet[i]))
    }
  }
  assert.equal(footAt(.03,.46,0,false),0)
  for(const prop of ['scooter','car','passenger','rail','seated','boat','swimming','y','pullUp','ragdoll'])
    assert.equal(stepping({speed:1.55,[prop]:1}),false)
  assert.equal(stepping({speed:0}),false)
  assert.equal(stepping({speed:-1.6}),true)
})

test('Surface determines impacts independently of whether it is raining',()=>{
  const game={world:{nearest:()=>null},player:{speed:1.5}}
  const floor=()=>shoeSurface(game,game.player,0,0)
  assert.equal(floor(),'grass')
  const road={drive:true,width:3.5}
  game.world.nearest=()=>({d:1,s:{r:road}})
  assert.equal(floor(),'tar')
  for(const [a,b] of [['stones','stone'],['earth','earth'],['wood','wood'],['gravel','grit']]){
    road.surface=a
    assert.equal(floor(),b)
  }
  game.room={}
  assert.equal(floor(),'tile')
  game.room.home={}
  assert.equal(floor(),'wood')
  const sounds=new Set()
  for(const label of ['tar','tile','grass','earth','wood','grit','stone','wet']){
    for(let i=0;i<3;i++){
      const data=soleWave(label,i)
      assert.ok(data.every(v=>Number.isFinite(v)&&Math.abs(v)<1))
      assert.ok(data.reduce((s,n)=>s+n*n,0)>1.4)
      assert.ok(Math.abs(data.at(-1))<.0001)
      sounds.add(data.slice(20,25).join(','))
    }
  }
  assert.equal(sounds.size,24)
})

test('Do not layer crowd noise on every NPC stride or when the sound is off',()=>{
  const clips=[],ctx={state:'running',currentTime:3,createGain:()=>({gain:{},connect(){}}),
    createBufferSource:()=>({playbackRate:{},connect(){},start(t){clips.push(t)}}),
    createBuffer:()=>({getChannelData:()=>new Float32Array(6000)})}
  const audio={settings:{audio:false},ctx}
  const play=hero=>playStep(audio,'stone',2.2,.72,hero,3,.12)
  play(true);assert.equal(clips.length,0)
  audio.settings.audio=true
  for(let n=0;n<10;n++)play(false)
  assert.equal(clips.length,2)
  play(true);play(true)
  assert.equal(clips.length,4)
  assert.equal(clips[1],3.016)
  ctx.currentTime+=.3
  play(true)
  assert.equal(clips.length,6)
})

test('Wet footprints share a bounded batch, expire and never cross modes or vehicle cabins',()=>{
  const p={x:1,z:2,speed:1.5,yaw:.71},scene=new Scene(),batch=new BootTrails(scene)
  const game={weather:{wet:1},t:.11,player:p,world:{nearest:()=>({d:.6,s:{r:{width:3.5}}})}}
  const stomp=(n=p)=>batch.contact(game,n,1,2,-1,0,true)
  batch.update(game)
  stomp({...p,car:{}})
  assert.equal(batch.count,0)
  for(let i=0;i<321;i++)stomp()
  assert.equal(batch.count,52)
  assert.equal(scene.children.length,1)
  assert.equal(batch.batch.geometry.drawRange.count,312)
  game.t+=6
  batch.update(game)
  assert.equal(batch.batch.visible,false)
  game.weather.wet=0
  stomp()
  assert.equal(batch.batch.visible,false)
  game.player={...p}
  batch.update(game)
  assert.equal(batch.count,0)
})

function recorder(){
  const hits=[]
  const ctx={state:'running',currentTime:1,
    createBuffer(channels,length,hz){
      const samples=new Float32Array(length)
      return {length,hz,getChannelData:()=>samples}
    },
    createGain(){return {gain:{},connect(dest){this.dest=dest}}},
    createBufferSource(){return {playbackRate:{},connect(node){this.node=node},
      start(time){hits.push({time,gain:this.node.gain.value,pitch:this.playbackRate.value,buf:this.buffer})}}}}
  return {ctx,hits,settings:{audio:true}}
}

const stepData=readFileSync(new URL('../public/steps-v1.bin',import.meta.url))
test('Покрытия и вода · 66 разных звуков, нет перегруза, щелчков и пауз перед ударом',async t=>{
  const audio=recorder()
  const f=t.mock.method(globalThis,'fetch',async()=>new Response(stepData))
  const wave=new Set()
  await Promise.all([warmSteps(audio),warmSteps(audio)])
  assert.equal(f.mock.callCount(),1)
  t.mock.method(Math,'random',()=>.1)
  for(const kind of ['tar','stone','tile','wood','metal','grass','grit','sand','earth','carpet','wet']){
    const used=new Set()
    for(let i=0;i<8;i++){
      audio.ctx.currentTime+=.29
      playStep(audio,kind,5.65,0,true,0,.03,i%2?1:-1)
      const {buf,pitch,gain}=audio.hits.at(-1),x=buf.getChannelData(0)
      assert.equal(buf.hz,22050)
      assert.equal(buf.length,6615)
      assert.ok(pitch>=.96&&pitch<1.12&&gain>0&&gain<.19)
      const energy=Math.sqrt(x.reduce((s,n)=>s+n*n,0)/x.length)
      assert.ok(energy>.05&&energy<.09,kind+' '+energy)
      assert.ok(x.every(n=>Math.abs(n)<.995))
      assert.ok(Math.abs(x[0])<.001&&Math.abs(x.at(-1))<.001)
      assert.ok(x.slice(0,800).some(n=>Math.abs(n)>.03),kind)
      wave.add(createHash('sha256').update(x).digest('hex'))
      used.add(buf)
    }
    assert.equal(used.size,6,kind)
  }
  assert.equal(wave.size,66)
  assert.equal(audio.steps.size,66)
})

test('Утерянный или повреждённый пакет не блокирует игру, после загрузки звуки заменяются',async t=>{
  const audio=recorder()
  let request=0
  t.mock.method(globalThis,'fetch',async()=>{
    if(!request++)throw Error('offline')
    return new Response(request===2?new Uint8Array(stepData.byteLength):stepData)
  })
  audio.settings.audio=false
  await warmSteps(audio)
  assert.equal(request,0)
  audio.settings.audio=true
  await warmSteps(audio)
  playStep(audio,'tar',1.5,0,true)
  assert.equal(audio.hits.length,1)
  await warmSteps(audio)
  assert.equal(audio.soles,undefined)
  await warmSteps(audio)
  assert.equal(audio.steps.size,0)
  audio.ctx.currentTime+=.6
  playStep(audio,'tar',5.65,.93,true)
  assert.equal(audio.hits.length,3)
  assert.equal(audio.hits[1].buf.length,6615)
  assert.ok(audio.hits[1].gain>audio.hits[0].gain)
  audio.ctx.currentTime+=.5
  playStep(audio,'stone',2,.4,false,8)
  playStep(audio,'carpet',2,.88,true)
  assert.equal(audio.hits.length,4)
  audio.ctx.state='suspended'
  audio.ctx.currentTime+=.5
  playStep(audio,'tar',2,.4,true)
  assert.equal(audio.hits.length,4)
})
