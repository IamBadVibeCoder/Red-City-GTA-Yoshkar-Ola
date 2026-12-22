import test from 'node:test'
import assert from 'node:assert/strict'
import {World} from '../src/geo/index.js'
import {Run} from '../src/run.js'
import {headless} from '../tools/journey/controls.js'
import {shoeSurface} from '../src/footfall.js'
import {climbGeometry} from '../src/geo/climb-geometry.js'
import {carTop,climbableCar} from '../src/vehicles/car-top.js'
import data from '../public/data/world.json' with {type:'json'}

const world=new World(data)
const garage=[130.35428,180.2659,.360193,-1.210603,'roof_12290']
const shop=[-949.81794,-36.63709,.954499,-.616297,'roof_19438']
const box=[-7955.92138,197.05703,.04835,-1.52245,'roof_10422']
const adjacent=[-2482.46552,1028.24581,2.50268,.93188,'roof_12317']
const rail=[-104.51014,4.47449,3.513026]

function start(save={}){
  const g=new Run({world,mobile:false,settings:{quality:0,auto:false},hint(){},edition:true,
    sound:{fx(){},speak(){},stopVoice(){}}})
  g.load(true,save)
  headless(g)
  g.nextSave=g.life.refreshAt=Infinity
  g.life.people.length=g.life.scooters.length=0
  g.life.cars=[g.car]
  return g
}
function place(g,x,z,yaw){
  Object.assign(g.player,{ground:0,y:0,vy:0,x,z,yaw})
  g.cameraYaw=yaw
  g.fixtures.refresh(g.player)
}
function park(g,[x,z,heading,yaw]){
  Object.assign(g.car,{x,z,yaw:heading,speed:0,parked:true,variant:0,cab:false,ground:0})
  place(g,x-Math.sin(yaw)*1.47,z+Math.cos(yaw)*1.47,yaw)
}
function jump(g,hz=30){
  const p=g.player
  g.input.jump()
  g.step(1/hz,{})
  const target=p.climb?.target
  for(let i=0;i<2*hz&&(p.climb||p.y);i++){
    const pose=p.climb
    if(pose){
      g.input.jump()
      assert.equal(pose,p.climb)
      assert.equal(g.rideTarget,null)
      assert.equal(g.interaction,null)
    }
    const {x,z,ground}=p
    g.step(1/hz,{})
    assert.ok(Math.hypot(p.x-x,p.z-z,p.ground-ground)<13/hz,JSON.stringify({x,z,ground,to:[p.x,p.z,p.ground],target:target?.id,phase:p.climb?.phase,hp:p.hp,ride:p.ride?.hero}))
  }
  assert.ok(!p.climb&&!p.y)
  return target?.id||target?.kind
}
function walk(g,n){
  for(let i=0;i<n;i++)g.step(1/30,{forward:1})
}
const distance=(p,q)=>Math.hypot(p.x-q.x,p.z-q.z)
test('Припаркованный автомобиль даёт опору для гаража, бокса в Руэме и мастерской',()=>{
  for(const [index,location] of [garage,shop,box].entries()){
    const g=start(),p=g.player
    park(g,location)
    const hz=[30,60,90][index]
    assert.equal(jump(g,hz),'car')
    assert.ok(p.ground>1.3)
    assert.equal(shoeSurface(g,p,p.x,p.z),'metal')
    assert.equal(jump(g,hz),location[4])
    assert.equal(shoeSurface(g,p,p.x,p.z),'stone')
    const y=p.ground
    assert.ok(y>2.8)
    walk(g,7)
    assert.equal(p.ground,y)
    g.cameraYaw+=Math.PI
    walk(g,59)
    for(let i=0;i<35;i++)g.step(1/30,{})
    assert.equal(p.ground,0)
    assert.equal(p.y,0)
    assert.ok(!p.support&&!p.descent)
    assert.ok(g.open(p.x,p.z))
  }
})
test('Прямой захват до 2,56 м с земли и отказ от слишком высокой стены',()=>{
  const g=start()
  place(g,-992.343,566.743,-2.202207)
  assert.equal(jump(g),'roof_7805')
  const h=start()
  place(h,129.89572,180.09319,-1.210603)
  assert.equal(jump(h),undefined)
  assert.equal(h.player.ground,0)
})
test('Козырёк магазина служит промежуточной опорой. Загрузка на нём и на крыше сохраняет уровень',()=>{
  let g=start()
  place(g,105.21411503,-1.48528633,-1.2368511)
  for(const id of ['awning_2133','roof_29785']){
    assert.equal(jump(g),id)
    const {x,z,ground}=g.player
    g.save()
    g=start(JSON.parse(JSON.stringify(g.runs)))
    assert.equal(g.player.support?.id,id)
    assert.equal(g.player.ground,ground)
    assert.deepEqual([g.player.x,g.player.z],[x,z])
  }
})
test('Уступ над козырьком чуть выше обычного шага доступен по кнопке прыжка',()=>{
  for(const id of [691,1070,952]){
    const g=start()
    const d=world.doors.find(v=>v.id===id)
    place(g,d.x+1.79*d.nx,d.z+1.79*d.nz,Math.atan2(-d.nx,d.nz))
    assert.equal(jump(g),'awning_'+id)
    const y=g.player.ground
    assert.equal(jump(g),'roof_'+d.b.id)
    assert.ok(g.player.ground-y>.24&&g.player.ground-y<.39)
  }
})
test('С машины на гараж, затем на соседнюю высокую крышу',()=>{
  const g=start()
  park(g,adjacent)
  assert.equal(jump(g),'car')
  assert.equal(jump(g),adjacent[4])
  walk(g,65)
  assert.equal(g.player.support?.id,adjacent[4])
  assert.equal(jump(g),'roof_22112')
})
test('Ограда, штакетник, скамья и низкая секция. Герой оказывается по другую сторону',()=>{
  for(const q of [rail,[201.97102,-53.73018,-2.800191],[-35.99,-99.1,1.570796],[15.66145,321.10486,.37726]]){
    const g=start(),p=g.player
    place(g,...q)
    const a={x:p.x,z:p.z}
    assert.match(jump(g),/^(fence|picket|bench|chain)_/)
    assert.ok(distance(a,p)>1)
    assert.equal(p.ground,0)
    assert.ok(g.open(p.x,p.z))
  }
})
test('Запрещено перелезать сквозь машину за забором или использовать разрушенную секцию',()=>{
  const g=start(),p=g.player
  place(g,...rail)
  Object.assign(g.car,{x:p.x+2.19*Math.sin(p.yaw),z:p.z-2.19*Math.cos(p.yaw),yaw:p.yaw+Math.PI*.5})
  assert.equal(jump(g),undefined)
  const target=climbGeometry(g,p.x,p.z,1).find(o=>o.id==='fence_-1048_51')
  target.fixture.hp=0
  g.life.cars.length=0
  assert.equal(jump(g),undefined)
})
test('Безопасная отмена при смещении опоры. Снимок во время подъёма остаётся на исходной стороне',()=>{
  const g=start()
  park(g,garage)
  const p=g.player,a={x:p.x,z:p.z}
  g.input.jump();walk(g,8)
  assert.ok(p.climb)
  g.save()
  const b=start(structuredClone(g.runs))
  assert.ok(distance(b.player,a)<.01)
  g.car.x+=1.3
  g.step(1/30,{})
  assert.ok(!p.climb&&!p.support&&g.open(p.x,p.z))
})
test('Крыша своей машины переживает перезагрузку, отъезд и пожар прекращают опору',()=>{
  let g=start()
  park(g,garage)
  assert.equal(jump(g),'car')
  g.save()
  g=start(structuredClone(g.runs))
  assert.equal(g.player.support?.car,g.car)
  const c=g.car
  assert.equal(climbableCar({...c,speed:4}),false)
  assert.equal(climbableCar({...c,bike:true}),false)
  assert.equal(climbableCar({...c,fire:true}),false)
  assert.equal(climbableCar({...c,transit:true}),false)
  c.speed=2
  g.step(1/30,{})
  assert.ok(!g.player.support)
  assert.ok(g.open(g.player.x,g.player.z))
})
test('Капот, крыша, багажник и продольный уклон имеют разные высоты',()=>{
  const s=carTop({x:0,z:0,variant:0,yaw:0,ground:0,grade:.05})
  assert.ok(s.height(0,0)>1.4)
  assert.ok(s.height(0,-1.8)<1)
  assert.ok(s.height(0,-1.8)>s.height(0,1.8))
})

test('От движения на машине до второго захвата с крыши кузова после полной остановки',()=>{
  const g=start(),p=g.player,c=g.car
  const [x,z,yaw,face,roof]=shop
  const u=Math.sin(yaw),v=-Math.cos(yaw)
  Object.assign(c,{x:x-u*2.15,z:z-v*2.15,yaw,model:'liftback',speed:0,parked:false,driven:true,
    variant:0,cab:false,ground:0,slide:0,wheelAngle:0,yawRate:0})
  place(g,c.x,c.z,yaw)
  p.car=c
  for(let i=0;i<60&&Math.hypot(c.x-x,c.z-z)>.43;i++)g.step(1/30,{gas:.43,steer:0})
  for(let i=0;i<32;i++)g.step(1/30,{gas:0,brake:1,handbrake:true,steer:0})
  assert.ok(Math.hypot(c.x-x,c.z-z)<.15)
  assert.equal(c.speed,0)
  g.ride()
  for(let i=0;i<50;i++)g.step(1/30,{})
  assert.ok(!p.car&&!p.ride)
  g.cameraYaw=face
  assert.equal(jump(g),'car')
  assert.equal(jump(g),roof)
})
