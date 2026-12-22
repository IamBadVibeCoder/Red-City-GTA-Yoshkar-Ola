import {test} from 'node:test'
import assert from 'node:assert/strict'
import {World} from '../src/geo/index.js'
import {Life} from '../src/life/index.js'
import {insideCar,gap} from '../src/life/math.js'

const dt=1/30
function curb(station=0,reverse=false){
  const world=new World({bounds:[-400,-400,400,-400,400,400,-400,400],buildings:[],areas:[],
    roads:[{type:'primary',name:'А',width:8,p:[-1.6,325,-1.6,-325]},
      {type:'footway',width:2.4,p:[3.8,325,3.8,-325]}]})
  const life=new Life(world)
  life.refreshAt=Infinity
  const stop={x:0,z:0,curb:{x:4.15,z:0},yaw:0,name:'Улица Советская'}
  const car={x:0,z:station,speed:0,yaw:reverse?Math.PI:0,hp:100,driven:true,owned:true,cab:true,variant:0}
  const p=life.player={x:0,z:station,speed:0,yaw:car.yaw,hp:100,car}
  life.cars.push(car)
  const n=life.customerAt(stop,7)
  function step(count=1){for(let i=0;i<count;i++)life.update(dt,p)}
  return {world,life,stop,car,p,n,step}
}

test('Водитель видит жест заказчика. Поворот и повторная передача координат сохраняют актёра',()=>{
  const {life,p,n,stop,step}=curb(13)
  assert.equal(life.people.length,1)
  assert.equal(n.gender,'f')
  assert.equal(gap(n,stop.curb),0)
  step(15)
  assert.equal(n.gesture,'wave')
  for(let i=0;i<80;i++){
    p.x=p.car.x=i*.011
    assert.equal(life.customerAt(structuredClone(stop),7),n)
    step()
  }
  assert.equal(life.people.length,1)
  assert.equal(gap(n,stop.curb),0)
  life.customerAt(null)
  assert.equal(n.roadRole,false)
  assert.equal(life.customer,null)
  assert.equal(life.people[0],n)
  step(32)
  assert.ok(gap(n,stop.curb)>.35)
})

test('Один и тот же заказчик обходит автомобиль, добирается до свободной двери и занимает кресло',()=>{
  for(const z of [-7,0,7])for(const reverse of [false,true]){
    const {life,n,car,step}=curb(z,reverse)
    assert.ok(life.taxiStop(car,1,[7]))
    life.customerAt(null)
    assert.equal(life.people[0],n)
    assert.equal(n.ride.seat,0)
    assert.equal(car.fares[0],n.variant)
    assert.ok(car.waitForFares<=7)
    let opened=false,seated=false
    for(let i=0;i<210&&!n.embarked;i++){
      const before={x:n.x,z:n.z}
      assert.equal(car.pendingSeats,1)
      assert.ok(car.waitForFares>0)
      step()
      if(n.ride?.progress>.55)seated=true
      if(car.pickupDoors[1])opened=true
      assert.equal(insideCar(n,car,.25),false)
      assert.ok(gap(before,n)<.14)
      assert.equal(life.customerLost,null)
    }
    assert.ok(opened&&seated&&n.embarked)
    assert.equal(life.people.length,0)
    assert.equal(life.customer,null)
    assert.deepEqual([car.passengers,car.pendingSeats,car.waitForFares],[1,0,0])
  }
})

test('Пассажир, напуганный до вызова двери или во время подхода, не появляется на месте заново',()=>{
  for(const invited of [false,true]){
    const {life,n,car,step,stop}=curb(4)
    if(invited){
      assert.ok(life.taxiStop(car,1,[7]))
      life.customerAt(null)
      step(8)
    }
    life.gunfire({x:4,z:-1})
    step()
    assert.equal(life.customerLost,'Пассажир испугался')
    if(!invited){
      assert.equal(life.customerAt(stop,7),n)
      assert.equal(life.taxiStop(car,1,[7]),false)
    }
    life.customerAt(null)
    life.taxiStop(car,0,[])
    step()
    assert.deepEqual(life.people,[n])
    assert.equal(n.gesture,'flee')
    assert.equal(n.ride??null,null)
    assert.equal(life.customerLost,null)
    assert.equal(life.customer,null)
    assert.deepEqual([car.passengers,car.pendingSeats,car.waitForFares],[0,0,0])
  }
})

test('Наезд до посадки отменяет ожидание, пока клиент лежит на улице',()=>{
  const {life,n,car,step,stop}=curb(3)
  Object.assign(car,{x:n.x,z:n.z,speed:8})
  step()
  assert.ok(n.hp<100&&n.gesture==='down')
  assert.equal(life.customerLost,'Пассажир пострадал')
  assert.equal(life.customerAt(stop,7),n)
  assert.equal(life.taxiStop(car,1,[7]),false)
  life.customerAt(null)
  assert.equal(life.people[0],n)
  assert.ok(n.hp<100)
})

test('Издалека и при перекрытых дверях посадка откладывается. У обычных заказов прежний сценарий',()=>{
  const {life,n,car,p}=curb(21)
  assert.equal(life.taxiStop(car,1,[7]),false)
  assert.equal(car.passengers,undefined)
  p.z=car.z=3
  const parked=[-1.96,1.96].map(x=>({...car,x,parked:true,owned:false,driven:false}))
  life.cars.push(...parked)
  assert.equal(life.taxiStop(car,1,[7]),false)
  assert.equal(life.customerLost,null)
  life.cars.splice(1)
  life.customerAt(null)
  assert.ok(life.taxiStop(car,1,['Соня']))
  const passenger=life.people.find(k=>k.ride)
  assert.notEqual(passenger,n)
  assert.equal(passenger.appearance,'Соня')
  assert.equal(car.waitForFares,2)
})
