import {test} from 'node:test'
import assert from 'node:assert/strict'
import {Run} from '../src/run.js'
import {World} from '../src/geo/index.js'
import {doorPoint} from '../src/life/door-room.js'
import {blankScooter} from '../src/life/scooter-motion.js'
import {transitDoors} from '../src/life/transit-doors.js'
import {boardingTarget} from '../src/boarding-target.js'
import data from '../public/data/world.json' with {type:'json'}

const world=new World(data)
function kerb(story=false,d=1.52,along=0,s=1.04,alongBike=0){
  const g=new Run({world,mobile:true,settings:{quality:0,aim:true,auto:false},hint(){},
    sound:{fx(){},speak(){},stopVoice(){}}})
  const campaign={version:2,id:'d17-g1',choices:{witness:0,bargain:0,pass:0}}
  g.load(!story,{story:{campaign}})
  const {player:p,life,car:c}=g
  life.cars.length=life.people.length=life.scooters.length=0
  Object.assign(c,{x:2450.92,z:-480.78,yaw:1.894,speed:0})
  life.cars.push(c)
  life.refreshAt=life.lotNext=Infinity
  life.player=p
  Object.assign(p,doorPoint(c,0,d,along),{y:0,ground:0})
  const scooter=blankScooter(doorPoint(c,0,s,alongBike),21)
  life.scooters.push(scooter)
  assert.equal(g.nearBike?.id,21)
  assert.equal(g.nearCar===c,true)
  return g
}

test('Водила 12. У ручки двери F выбирает такси, дорожка через ряд проката не списывает аренду',()=>{
  const g=kerb(true)
  assert.equal(g.goal.id,'d17-g1')
  const cash=g.money
  for(let i=0;i<3;i++){
    assert.equal(g.rideTarget.kind,'car')
    assert.match(g.rideTarget.label,/Сесть/)
    assert.notEqual(g.interaction?.[1],'bike')
  }
  g.ride()
  assert.equal(g.player.car===g.car,true)
  assert.equal(g.money,cash)
  assert.ok(!g.player.scooter)
})

test('У одного бордюра в свободном режиме можно выбрать самокат и вернуться к двери машины',()=>{
  const g=kerb()
  const cash=g.money
  const p=g.player
  assert.equal(g.rideTarget.kind,'bike')
  assert.match(g.rideTarget.label,/30 ₽/)
  assert.equal(g.interaction[0],g.rideTarget.label)
  Object.assign(p,doorPoint(g.car,0,.7))
  assert.equal(g.rideTarget.kind,'car')
  Object.assign(p,doorPoint(g.car,0,1.52))
  g.ride()
  assert.equal(p.scooter?.id,21)
  assert.equal(g.rideTarget,null)
  assert.equal(g.money,cash-30)
})

test('Даже в миссии прокат доступен, если персонаж стоит возле самого самоката',()=>{
  const g=kerb(true,1.58,0,1.54)
  assert.equal(g.rideTarget.kind,'bike')
  g.ride()
  assert.equal(g.player.scooter?.id,21)
})

test('Самокат на линии подхода к передней двери личного автомобиля не перехватывает посадку с кормы',()=>{
  const g=kerb(true,1.5,-1.7,1.2,-1)
  assert.equal(g.rideTarget.kind,'car')
  g.ride()
  assert.equal(g.player.car===g.car,true)
})

test('Учитываются двери автобуса и троллейбуса. Явная заявка на маршрут получает приоритет',()=>{
  for(const bus of [{routeNumber:'2'},{bus:true,routeNumber:'3'},{bus:true,shortBus:true,routeNumber:'6-П'},{bus:true,shortBus:true,routeNumber:'24-П'}]){
    Object.assign(bus,{yaw:Math.PI/2,x:2450.92,z:-480.78})
    for(const door of new Set(transitDoors(bus))){
      const p={x:bus.x+door,z:bus.z+1.93}
      const bike=blankScooter({...p,x:p.x+1.22},7)
      const g={world,player:p,enemies:[],life:{nearTransit:()=>bus},nearBike:bike}
      const first=boardingTarget(g)
      assert.equal(first.kind,'bus')
      assert.equal(first.vehicle,bus)
      assert.match(first.label,/40 ₽/)
      bike.x=p.x+.2
      assert.equal(boardingTarget(g).kind,'bike')
      g.life.requested={number:bus.routeNumber}
      assert.equal(boardingTarget(g).kind,'bus')
      g.life.nearTransit=()=>null
      assert.equal(boardingTarget(g).kind,'bike')
    }
  }
})
