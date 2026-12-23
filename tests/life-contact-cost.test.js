import assert from 'node:assert/strict'
import test from 'node:test'
import {openStep,walk} from '../src/life/people.js'
import {insideCar} from '../src/life/math.js'
import {collision,moveCar} from '../src/life/traffic.js'

const player={x:30,z:30}
const street=()=>({time:0,cars:[],people:[],hooks:{},world:{blocked:()=>false}})

test('Шаг использует измеренную высоту под ногой, в том числе в подземном переходе',()=>{
  const life=street(),point=Object.freeze({x:0,z:-.05})
  const p={x:0,z:0,yaw:0,ground:0}
  for(const height of [-.21,0,.24]){
    let queries=0
    life.world.floor=()=>{queries++;return height}
    assert.equal(openStep(life,p,point,player),true)
    queries=0
    assert.ok(walk(life,p,player,1/30,0,1.5))
    assert.equal(p.ground,height)
    assert.equal(queries,1)
  }
  life.world.floor=()=>.75
  assert.equal(openStep(life,p,point,player),false)
  assert.equal(walk(life,p,player,1/30,0,1.5),false)
  assert.equal(p.ground,.24)
})

test('Дальний угол длинного автобуса и высота пассажира учитываются при проверке габаритов',()=>{
  const yaw=.37,car={x:0,z:0,ground:5,variant:4,bus:true,yaw}
  const x=1.58*Math.cos(yaw)+6.43*Math.sin(yaw)
  const z=1.58*Math.sin(yaw)-6.43*Math.cos(yaw)
  assert.ok(insideCar({x,z,ground:5},car,.32))
  assert.ok(!insideCar({x,z,ground:5},car,0))
  assert.ok(!insideCar({x,z,ground:0},car,.32))
  assert.ok(!insideCar({x,z,swimming:true},car,.32))
})

test('Длинные машины сохраняют зазор при манёвре и могут проехать одна над другой',()=>{
  const bus={x:0,z:0,ground:0,variant:4,bus:true,yaw:0}
  const other={...bus,z:12.15}
  assert.ok(collision(bus,bus,0,other))
  other.ground=4
  assert.ok(!collision(bus,bus,0,other))
  other.ground=0
  other.z=12.69
  assert.ok(!collision(bus,bus,0,other))
  assert.ok(collision(bus,bus,0,other,.48))
})

test('При движении кузов не переносит служебные поля проверки в состояние автомобиля',()=>{
  const life=street(),car={x:0,z:0,variant:0,ground:0,yaw:0,speed:3}
  const before=Object.keys(car)
  life.people.push({x:0,z:-2.61,hp:100,ground:0})
  assert.equal(moveCar(life,car,player,1/30,3,0),false)
  assert.equal(car.z,0)
  life.people[0].ground=5
  assert.equal(moveCar(life,car,player,1/30,3,0),true)
  assert.equal(car.z,-.1)
  assert.deepEqual(Object.keys(car),[...before,'brake'])
})
