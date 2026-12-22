import test from 'node:test'
import assert from 'node:assert/strict'
import {World} from '../src/geo/index.js'
import {Life} from '../src/life/index.js'
import {stopReference} from '../src/life/signals.js'
import {collision,drive,makeCar} from '../src/life/traffic.js'
import {approachBox,boxAt} from '../src/life/junction.js'
import map from '../public/data/world.json' with {type:'json'}

const w=new World(map)

test('На пересечении с двумя односторонними проездами водитель видит ближний светофор и освобождает середину',()=>{
  new Life(w)
  const find=(x,z)=>w.lights.find(q=>q.x===x&&q.z===z)
  const a=find(2164,971.8),b=find(2178.4,977)
  assert.ok(a&&b&&a.phase===b.phase)
  const d=Math.hypot(a.x-b.x,a.z-b.z),u=(b.x-a.x)/d,v=(b.z-a.z)/d
  const forward=stopReference(a,u,v,13)
  assert.ok(forward>7&&forward<11)
  assert.equal(stopReference(b,u,v,13+d),Infinity)
  assert.ok(stopReference(b,-u,-v,13)<12)
  assert.equal(stopReference(a,-u,-v,13+d),Infinity)
  assert.ok(stopReference(a,-v,u,13)<11)
  assert.ok(stopReference(b,v,-u,13)<11)
})

function street(width=7.6){
  const world=new World({bounds:[-120,-120,120,-120,120,120,-120,120],buildings:[],areas:[],
    roads:[{type:'residential',name:'А',width,p:[0,80,0,0,0,-80]},
      {type:'residential',name:'Б',width,p:[-80,0,0,0,80,0]}]})
  const life=new Life(world)
  life.time=7
  life.player={x:22,z:5,hidden:true}
  return life
}

test('Водитель оставляет место застрявшему поперёк тесного проезда и трогается после освобождения',()=>{
  const life=street()
  const [a,b]=life.world.segments
  const c=makeCar(life,a,a.len-12,1,1)
  c.route.box=boxAt(a,1,b,1,{x:1.9,z:0},0)
  const other={x:-1,z:.3,yaw:Math.PI*.5,variant:0,hp:100,speed:0}
  life.cars=[c,other]
  assert.ok(approachBox(life,c)<8)
  other.x=13
  assert.equal(approachBox(life,c),Infinity)
})

test('Перед левым поворотом грузовик пропускает обгоняющий справа автобус, затем поворачивает',()=>{
  const life=street(13.4)
  const [s]=life.world.segments
  const c=makeCar(life,s,s.len-7,1,2)
  Object.assign(c,{model:'tipper',speed:2.4,style:1,priority:.48})
  c.route.freight=2
  c.route.points.push({x:c.x,z:.6,turn:-1,limit:4.4},{x:-10,z:-1.6,turn:-1,limit:4.4})
  const bus={x:c.x+2.84,z:c.z-.12,yaw:c.yaw,speed:6,transit:true,variant:4,hp:100}
  life.cars=[c,bus]
  const dt=1/30
  for(let i=0;i<188;i++){
    life.time+=dt
    drive(life,c,life.player,dt)
    if(i===0)assert.ok(c.accel<0)
    bus.z-=dt*bus.speed
    assert.ok(!collision(c,c,c.yaw,bus))
  }
  assert.ok(c.z<1)
  assert.ok(c.yaw<0)
})
