import {test} from 'node:test'
import assert from 'node:assert/strict'
import {World} from '../src/geo/index.js'
import {stage,stageAt,stageLocal} from '../src/geo/landing-stage.js'
import {quayLevel,rims,toes,rim,toe} from '../src/geo/quay-surface.js'
import {railSpans,lamps} from '../src/geo/quay.js'
import {climbHint} from '../src/parkour.js'
import {Run} from '../src/run.js'
import {headless} from '../tools/journey/controls.js'
import data from '../public/data/world.json' with {type:'json'}

const world=new World(data)
const {high,angle,half}=stage
const toRiver=angle-Math.PI-.078
const framed=stageAt(-12.55,high+.873)
const at=(x,z)=>({x,z})
const spanPoint=(s,d,side)=>at(s.a.x+s.dx*d+s.dz*side,s.a.z+s.dz*d-s.dx*side)

function play(q,yaw,mobile=true,save){
  const g=new Run({world,mobile,settings:{quality:0,auto:false},hint(){},edition:true,
    sound:{fx(){},speak(){},stopVoice(){}}})
  g.load(true,save||{explore:{location:{...q,yaw,ground:world.floor(q.x,q.z)},view:yaw}})
  headless(g)
  g.nextSave=g.life.refreshAt=Infinity
  g.life.people.length=g.life.cars.length=g.life.scooters.length=0
  g.fixtures.refresh(g.player)
  assert.ok(Math.hypot(g.player.x-q.x,g.player.z-q.z)<.001)
  return g
}
function vault(g,yaw,hz=30,forward=0){
  const p=g.player
  g.cameraYaw=yaw
  p.nextClimbHint=0
  assert.equal(climbHint(g),'vault')
  g.input.jump()
  g.step(1/hz,{forward})
  assert.equal(p.climb?.kind,'vault')
  const id=p.climb.target.id
  for(let i=0;p.climb&&i<2*hz;i++){
    const {x,z,ground}=p
    g.step(1/hz,{forward})
    assert.ok(Math.hypot(p.x-x,p.z-z,p.ground-ground)<12/hz)
  }
  assert.ok(!p.climb&&!p.y&&!p.swimming&&!p.support)
  assert.ok(g.open(p.x,p.z))
  assert.ok(Math.abs(p.ground-world.floor(p.x,p.z))<.001)
  return id
}

test('Секция у катамаранов с кадра игрока · прыжок на плиту и обратно после загрузки',()=>{
  let g=play(framed,toRiver)
  assert.equal(vault(g,toRiver),'embank_square_3')
  let p=g.player
  assert.ok(stageLocal(p.x,p.z).d<high-.18&&p.ground<-.04)
  g.save()
  g=play(p,angle,false,structuredClone(g.runs))
  assert.equal(g.player.ground,p.ground)
  assert.equal(vault(g,angle,60),'embank_square_3')
  p=g.player
  assert.equal(p.ground,0)
  assert.ok(stageLocal(p.x,p.z).d>high+.81)
})

test('Упор в перила не заменяет прыжок, зажатый стик не мешает перелезть в обе стороны',()=>{
  for(const u of [-12.55,14]){
    const g=play(stageAt(u,high+1),angle-Math.PI),p=g.player
    for(const dir of [-1,1]){
      const facing=g.cameraYaw=dir<0?angle-Math.PI:angle
      for(let i=0;i<30;i++)g.step(1/30,{forward:1,sprint:true})
      const {d}=stageLocal(p.x,p.z)
      assert.ok(dir*(d-high-.35)<-.44)
      assert.match(vault(g,facing,30,1),/^embank_square_/)
      assert.ok(dir*(stageLocal(p.x,p.z).d-high-.35)>.44)
    }
  }
})

test('Поручни лестницы · боковой прыжок сохраняет отметку плиты, включая нижнюю часть',()=>{
  for(const side of [-1,1])for(const d of [5.66,11,16.9]){
    const yaw=angle+side*Math.PI/2
    const g=play(stageAt(side*(half-.61),d),yaw)
    const h=g.player.ground
    assert.match(vault(g,yaw),/^embank_steps_/)
    assert.ok(Math.abs(stageLocal(g.player.x,g.player.z).u)>half+.45)
    assert.ok(Math.abs(g.player.ground-h)<.001)
    assert.match(vault(g,yaw+Math.PI),/^embank_steps_/)
  }
})

test('Над перилами луч камеры свободен, на уровне пояса остаётся контакт',()=>{
  for(const [u,d,h] of [[-12.55,high+.35,1.1055],[14,high+.35,1.1055],[half,11,.986],[-half,6,.986]]){
    const {x,z}=stageAt(u,d),y=world.floor(x,z)
    assert.ok(world.blocked(x,z,.33,y))
    assert.ok(world.blocked(x,z,.31,y,false,y+h-.17))
    assert.ok(!world.blocked(x,z,.31,y,false,y+h+.17))
    assert.ok(world.solid(x,y+h-.17,z))
    assert.ok(!world.solid(x,y+h+.17,z))
  }
})

test('Откосы вдоль площади и Брюгге · высота соответствует обеим граням видимой плиты',()=>{
  for(let i=1;i<rims.length;i++){
    const a=rims[i-1],b=rims[i],c=toes[i],d=toes[i-1]
    for(const [p,q,y] of [[b,c,(2*rim+toe)/3],[d,c,(rim+2*toe)/3]]){
      const x=(a.x+p.x+q.x)/3,z=(a.z+p.z+q.z)/3
      assert.ok(Math.abs(quayLevel(x,z)-y)<1e-6,'face '+i)
    }
  }
})

test('Брюгге · спуск за ограду, сохранение на бетоне и обратный подъём к прогулочной дорожке',()=>{
  const s=railSpans[5],start=spanPoint(s,19,.76),yaw=Math.atan2(-s.dz,-s.dx)
  let g=play(start,yaw,false)
  assert.match(vault(g,yaw),/^embank_bruges_/)
  for(let i=0;i<27;i++)g.step(1/30,{forward:1})
  const p=g.player
  assert.ok(p.ground<-.91&&p.ground> -2.3)
  assert.ok(world.blocked(p.x,p.z,.33,p.ground,true))
  g.save()
  g=play(p,yaw,true,structuredClone(g.runs))
  g.cameraYaw=yaw+Math.PI
  for(let i=0;i<45;i++)g.step(1/30,{forward:1})
  assert.match(vault(g,g.cameraYaw),/^embank_bruges_/)
  assert.equal(g.player.ground,0)
})

test('Не проходит сквозь фонарь у кромки, на закрытый понтон или вертикальную стенку',()=>{
  const l=lamps[3],g=play(at(l.x+Math.sin(l.angle)*.95,l.z-Math.cos(l.angle)*.95),l.angle+Math.PI)
  const {x,z}=g.player
  g.cameraYaw=Math.atan2(l.x-x,z-l.z)
  g.input.jump()
  g.step(1/30,{})
  assert.ok(!g.player.climb)
  const h=play(stageAt(0,stage.back+.72),angle+Math.PI)
  h.input.jump()
  h.step(1/30,{})
  assert.ok(!h.player.climb)
  const wall=stageAt(stage.left+.75,11)
  const k=play(wall,angle-Math.PI/2)
  k.input.jump()
  k.step(1/30,{})
  assert.ok(!k.player.climb)
})

test('Набережная Брюгге · с плиты можно войти в воду и вернуться к тем же перилам',()=>{
  const s=railSpans[5],start=spanPoint(s,19,.76),yaw=Math.atan2(-s.dz,-s.dx)
  const g=play(start,yaw,false),p=g.player
  vault(g,yaw)
  const runForward=n=>{for(let i=0;i<n;i++)g.step(1/30,{forward:1,sprint:true})}
  runForward(63)
  assert.ok(p.swimming,JSON.stringify([p.x,p.z,p.ground]))
  g.cameraYaw=yaw+Math.PI
  runForward(150)
  assert.ok(!p.swimming&&p.ground<0&&p.ground>-.4,JSON.stringify([p.x,p.z,p.ground]))
  assert.match(vault(g,g.cameraYaw),/^embank_bruges_/)
  assert.equal(p.ground,0)
})
