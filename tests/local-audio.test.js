import test from 'node:test'
import assert from 'node:assert/strict'
import {localSource,listen,mixNearby} from '../src/local-audio.js'
import {Soundscape} from '../src/sound.js'
import {attemptLine} from '../src/life/chatter.js'

const tone=()=>({value:0,setTargetAtTime(v){this.value=v},setValueAtTime(v){this.value=v}})
function game(){
  const nodes=()=>({connect(d){return d},pan:tone(),frequency:tone(),gain:tone(),Q:tone()})
  const g={t:0,goal:{id:'phones',x:0,z:0},player:{x:1,z:0},world:{blocked:()=>false}}
  const a=new Soundscape({voice:true,audio:true})
  const clips=[]
  a.note=(...v)=>clips.push(v)
  a.master=nodes()
  a.ctx={createStereoPanner:nodes,createBiquadFilter:nodes,createGain:nodes,currentTime:0,sampleRate:48000}
  return {a,g,p:g.player,clips,step:t=>mixNearby(a,g,a.ctx.currentTime=g.t=t)}
}

test('Входящее у погибшего. Привязка сигнала, выход за радиус, возврат, ответ',()=>{
  const {p,a,g,clips,step}=game()
  p.x=2400
  step(0);step(8)
  assert.equal(clips.length,0)
  p.x=2
  step(9)
  assert.deepEqual(clips.map(v=>v[0]),[739,988,1175,988])
  const bus=a.ringer
  assert.ok(clips.every(v=>v[6]===bus.input))
  assert.ok(bus.ear.pan.value<0)
  g.cameraYaw=Math.PI;p.x=11
  step(9.1)
  assert.ok(bus.ear.pan.value>0&&bus.input.gain.value<.4)
  p.x=26
  step(9.2)
  assert.equal(bus.input.gain.value,0)
  step(29)
  assert.equal(clips.length,4)
  p.x=2;step(31)
  const another=a.ringer
  assert.equal(clips.length,8)
  g.goal=null
  step(31.1)
  assert.equal(another.input.gain.value,0)
  g.goal={id:'phones',x:0,z:0}
  g.room={}
  step(55)
  assert.equal(clips.length,8)
})

test('Окна, стены и кабина. Сначала слышен собеседник, затем он остаётся на улице',()=>{
  const {g,p}=game(),n={x:-1,z:0},car={x:1,z:0,speed:0}
  const talk=localSource(n,'greetings')
  g.settings={streetChat:false}
  assert.equal(listen(g,talk),0)
  assert.ok(listen(g,localSource(n,'talk'))>.8)
  g.settings.streetChat=true
  const near=listen(g,talk)
  assert.ok(near>.7)
  p.car=car
  assert.equal(listen(g,talk),0)
  car.glassOut=1
  const soft=listen(g,talk)
  assert.ok(soft>.1&&soft<near*.5)
  car.speed=15
  assert.equal(listen(g,talk),0)
  car.glassOut=0
  for(const event of ['lost','inspect','question','cordon','blockade','traffic','witness','danger','enemy'])
    assert.equal(listen(g,localSource(n,event)),0,event)
  for(const event of ['pursuit','police','refuel','papers','cleared'])
    assert.ok(listen(g,localSource(n,event))>.6,event)
  p.car=null;p.passenger=car
  assert.equal(listen(g,talk),0)
  assert.equal(listen(g,localSource({...n,voiceCar:car},'commute')),.94)
  assert.equal(listen(g,localSource({...n,voiceCar:{x:-2,z:0}},'crash')),0)
  p.passenger=null;p.car={bike:true}
  assert.equal(listen(g,talk),near)
  n.x=-4
  g.t=2;g.world.blocked=()=>true
  assert.ok(listen(g,talk)<.12)
})

test('При переключении салона во время загрузки звука отложенная речь не начинается',async t=>{
  const {a,g,p}=game()
  const origin={...localSource({x:1,z:1},'greetings'),game:g}
  let source=false
  a.ctx.createBufferSource=()=>{source=true}
  const load=Promise.withResolvers()
  a.ctx.decodeAudioData=async()=>load.promise
  t.mock.method(globalThis,'fetch',async()=>({arrayBuffer:async()=>new ArrayBuffer(16)}))
  const spoke=a.speak({voice:'sample'},null,origin)
  p.car={}
  load.resolve({})
  await spoke
  assert.equal(source,false)
  assert.equal(a.current,null)
  assert.equal(a.speaking,false)
})

test('Толпа даёт договорить паре. Новые окрики ограничены по человеку и записи',()=>{
  const lines=[]
  const l={player:{x:0,z:0},time:0,speakAt:0,hooks:{say:(n,m)=>lines.push(m)}}
  const person=gender=>({gender,x:3,z:-2})
  const m=person('m'),f=person('f')
  assert.ok(attemptLine(l,m,'greetings',0))
  l.time=3.2
  assert.ok(attemptLine(l,f,'greetings',0))
  for(let i=6;i<22;i++){
    l.time=i
    assert.ok(!attemptLine(l,person('m'),'traffic',0))
  }
  l.time=23
  assert.equal(attemptLine(l,m,'traffic',1),false)
  assert.equal(attemptLine(l,person('m'),'greetings',0),false)
  assert.ok(attemptLine(l,person('m'),'traffic',0))
  l.time=30
  assert.ok(attemptLine(l,f,'talk',0,true))
  l.time=42
  assert.ok(attemptLine(l,person('m'),'witness',1))
  assert.deepEqual(lines.map(l=>l.event),['greetings','greetings','traffic','talk','witness'])
  l.time=121
  assert.ok(attemptLine(l,m,'greetings',0))
})
