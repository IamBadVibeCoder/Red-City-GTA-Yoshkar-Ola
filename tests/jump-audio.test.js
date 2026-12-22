import test from 'node:test'
import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import {Scene} from 'three'
import {World} from '../src/geo/index.js'
import {Run} from '../src/run.js'
import {headless} from '../tools/journey/controls.js'
import {BootTrails} from '../src/render/boot-trails.js'
import {playStep,shoeSurface} from '../src/footfall.js'
import {barStep} from '../src/pull-up.js'
import data from '../public/data/world.json' with {type:'json'}

const world=new World(data)
const avenue={x:652.683751274198,z:661.618222888761,ground:0,yaw:-2.7485014415908027}
const soles=readFileSync(new URL('../public/steps-v1.bin',import.meta.url)).subarray(8)

function start(pos=avenue){
  const hits=[],fx=[]
  const ctx={state:'running',currentTime:1,
    createBuffer(channels,length,hz){
      const samples=new Float32Array(length)
      return {hz,getChannelData:()=>samples}
    },
    createGain(){return {gain:{},connect(dest){this.dest=dest}}},
    createBufferSource(){return {playbackRate:{},connect(node){this.node=node},
      start(time){
        const id=[...sound.steps].find(([,b])=>b===this.buffer)[0]
        hits.push({time,primary:this.node.dest===sound.master,floor:Math.floor(id/6),
          pitch:this.playbackRate.value,gain:this.node.gain.value,y:g.player.y})
      }}}
  }
  const sound={settings:{audio:true},ctx,soles,master:{},speak(){},stopVoice(){},fx(name){fx.push(name)}}
  const g=new Run({world,mobile:false,settings:{quality:0,auto:false},edition:true,hint(){},sound})
  g.load(true,{})
  headless(g)
  g.life.cars.length=g.life.people.length=g.life.scooters.length=0
  g.weather.wet=0
  const p=g.player
  Object.assign(p,pos)
  g.cameraYaw=p.yaw
  g.fixtures.refresh(p)
  const tick=(hz=30,keys={})=>{g.t+=1/hz;ctx.currentTime+=1/hz;g.go(1/hz,keys)}
  return {g,p,sound,ctx,tick,hits,fx,main:()=>hits.filter(h=>h.primary)}
}

test('С места обе фазы слышны один раз, повторное нажатие в воздухе не создаёт ещё один удар',()=>{
  const {g,p,tick,main}=start()
  for(let i=0;i<5;i++)tick()
  assert.equal(main().length,0)
  for(let j=1;j<=2;j++){
    g.input.jump()
    g.input.jump()
    assert.equal(main().length,(j-1)*2)
    for(let i=0;i<38;i++){
      tick()
      if(p.y>0)g.input.jump()
    }
    const sounds=main()
    assert.equal(sounds.length,2*j)
    const [push,land]=sounds.slice(-2)
    assert.ok(push.pitch>1.1&&land.pitch<.91)
    assert.ok(push.gain<land.gain)
    assert.equal(land.y,0)
    assert.ok(land.time-push.time>.70&&land.time-push.time<.81)
  }
})

test('Через бордюр на Ленинском · слышны асфальт и камень, бег не перекрывает ни один контакт',()=>{
  for(const hz of [30,60,90]){
    const {g,p,sound,ctx,tick,main}=start()
    const marks=new BootTrails(new Scene())
    const foot=()=>marks.contact(g,p,p.x,p.z,1,0,true)
    assert.equal(shoeSurface(g,p,p.x,p.z),'tar')
    playStep(sound,'tar',5.65,0,true)
    g.input.jump()
    for(let i=0;i<hz;i++){
      tick(hz,{forward:1,sprint:true})
      if(!p.y)break
      foot()
      assert.equal(main().length,2)
    }
    assert.equal(p.y,0)
    assert.equal(shoeSurface(g,p,p.x,p.z),'stone')
    assert.deepEqual(main().map(x=>x.floor),[0,0,1])
    // Even a long stall between the physics contact and render must
    // not replay a normal running footfall on top of the landing.
    ctx.currentTime+=.48
    foot()
    assert.equal(main().length,3)
    g.t+=.21
    foot()
    assert.equal(main().length,4)
  }
})

test('Дождь добавляет брызги к обеим фазам. Без звука и в спящем контексте нет и фоновых слоёв',()=>{
  const {g,tick,sound,ctx,hits}=start()
  g.weather.wet=1
  const jump=()=>{g.input.jump();for(let i=0;i<33;i++)tick()}
  sound.settings.audio=false
  jump()
  sound.settings.audio=true
  ctx.state='suspended'
  jump()
  assert.equal(hits.length,0)
  ctx.state='running'
  jump()
  assert.equal(hits.filter(x=>x.floor===10).length,2)
  assert.equal(hits.filter(x=>x.primary).length,2)
})

test('Соскок с турника звучит один раз, высота влияет на силу касания',()=>{
  const {g,p,main}=start()
  for(const h of [0,.16,.75]){
    p.pullUp={phase:'release',bar:{height:2.4,ground:0},seconds:0,startHeight:h,startHand:1,startWeight:0}
    for(let i=0;i<14;i++)barStep(g,1/30)
  }
  const fx=main()
  assert.equal(fx.length,2)
  assert.ok(fx[1].gain>fx[0].gain)
})

test('При входе с берега в реку слышен всплеск плавания без удара о землю',()=>{
  const {g,p,tick,hits,fx}=start({x:1139.67,z:1622.13,yaw:-.0698,ground:0})
  const keys={forward:1,sprint:true}
  let previous
  for(let i=0;i<195&&!p.swimming;i++){
    previous={x:p.x,z:p.z,ground:p.ground}
    tick(30,keys)
  }
  assert.ok(p.swimming)
  Object.assign(p,previous,{swimming:false,y:.05,vy:-5})
  fx.length=0
  tick(30,keys)
  assert.ok(p.swimming)
  assert.deepEqual(fx,['splash'])
  assert.equal(hits.length,0)
  g.input.jump()
  assert.equal(p.vy,0)
})
