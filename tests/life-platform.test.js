import test from 'node:test'
import assert from 'node:assert/strict'
import {Life} from '../src/life/index.js'
import {World} from '../src/geo/index.js'
import {gap,insideCar} from '../src/life/math.js'
import {makePerson,platformExchange,updatePerson} from '../src/life/people.js'
import {weatherGear} from '../src/life/leisure.js'
import {transitDoors} from '../src/life/transit-doors.js'

const dt=1/30

function curb(medium=true){
  const world=new World({
    bounds:[-120,-120,120,-120,120,120,-120,120],buildings:[],areas:[],
    roads:[{type:'primary',name:'А',width:7.6,p:[-2,100,-2,-100]},
      {type:'footway',width:3.3,p:[3.6,100,3.6,-100]}]
  })
  const life=new Life(world)
  const p=life.player={x:7,z:5,yaw:0,speed:0}
  const stop={x:3.78,z:0,name:'А'}
  const bus={transit:true,bus:true,shortBus:medium,routeNumber:medium?'2А':'24-П',
    x:0,z:0,yaw:0,hp:100,speed:0,variant:4,doorsOpen:true,hold:8,line:{ref:'А'},next:stop,
    riders:[{variant:14,hp:85,stops:1},{variant:31,hp:93,stops:2}]}
  life.cars.push(bus)
  const add=(x,z,variant)=>{
    const n=makePerson(life,world.segments[1],100-z,1,variant)
    Object.assign(n,{x,z,rest:24,waiting:stop,yaw:Math.PI})
    life.people.push(n)
    return n
  }
  let minimum=Infinity
  const tick=(frames=1)=>{
    for(let i=0;i<frames;i++){
      life.time+=dt
      for(const n of life.people){
        updatePerson(life,n,p,dt)
        weatherGear(life,n,dt)
        if(n.board||n.leaveBus)assert.ok(!insideCar(n,bus,.206))
      }
      life.people=life.people.filter(n=>!n.embarked)
      for(const n of life.people)for(const m of life.people)if(n!==m)minimum=Math.min(minimum,gap(n,m))
    }
    return minimum
  }
  return {life,bus,p,stop,tick,add}
}

test('Водитель видит один поднятый жест, ожидающие поворачиваются к табло своего рейса',()=>{
  const {life,bus,add,tick}=curb()
  const a=add(3.8,1,6),b=add(3.84,-1,9)
  bus.z=23;bus.speed=5;bus.doorsOpen=false
  const other=add(4,4,10)
  other.waiting={x:-62,z:0}
  tick(6)
  assert.equal(life.people.filter(n=>n.gesture==='wave').length,1)
  assert.ok(a.stopLook&&b.stopLook&&a.headPitch>0&&b.headPitch>0)
  assert.ok(!other.stopLook&&!a.reading&&!b.reading)
  const firstYaw=a.yaw
  bus.z=10
  tick(14)
  assert.notEqual(a.yaw,firstYaw)
  assert.equal(a.stopLook.bus,bus)
  tick(31)
  assert.equal(life.people.filter(n=>n.gesture==='wave').length,0)
  bus.doorsOpen=true
  tick()
  assert.equal(a.glance,0)
  assert.equal(b.headPitch,0)
  assert.ok(!b.stopLook)
})

test('У двухдверных автобусов приоритет выхода, затем люди заходят по одному без пересечения',()=>{
  for(const medium of [true,false]){
    const {life,bus,p,add,tick}=curb(medium)
    const [front,rear]=transitDoors(bus)
    const first=add(3.77,-front-1,4)
    const second=add(3.67,-rear,18)
    const third=add(3.49,-rear+1.48,23)
    const spare=add(5.47,-front,17)
    platformExchange(life,bus,p)
    assert.equal(first.board.enter.z,-front)
    assert.equal(second.board.enter.z,-rear||0)
    const leaver=life.people.find(n=>n.leaveBus)
    assert.equal(leaver.variant,14)
    assert.equal(leaver.hp,85)
    assert.equal(second.board.waitFor,leaver)
    assert.equal(third.board.before,second)
    assert.ok(!spare.board)
    const x=second.x
    tick(11)
    assert.ok(second.x<=x&&gap(second,second.board.enter)>1.18)
    assert.ok(leaver.x>2.32)
    assert.ok(tick(167)>=.698)
    assert.ok(first.embarked&&second.embarked&&third.embarked)
    assert.deepEqual(bus.riders.map(q=>q.variant),[31,4,18,23])
    assert.equal(bus.riders[0].stops,1)
    assert.equal(bus.riders.length+life.people.length,6)
    assert.ok(!leaver.leaveBus&&leaver.x>2.5)
  }
})

test('Человек не материализуется в игроке или столбе, если перекрыты обе двери',()=>{
  const {life,bus,p,tick}=curb()
  const [front,rear]=transitDoors(bus)
  Object.assign(p,{x:1.93,z:-front})
  life.hooks.fixture=(x,z)=>Math.hypot(x-1.91,z+rear)<.42
  platformExchange(life,bus,p)
  tick(10)
  assert.equal(life.people.length,0)
  assert.equal(bus.riders.length,2)
  assert.equal(bus.riders[0].stops,0)
  p.x=5
  platformExchange(life,bus,p)
  assert.equal(life.people.length,1)
  assert.equal(life.people[0].variant,14)
  assert.equal(life.people[0].z,-front)
})

test('Очередь расходится при угрозе, а вошедший пассажир не дублируется на улице',()=>{
  const {life,bus,p,add,tick}=curb()
  const [front,rear]=transitDoors(bus)
  const a=add(2.07,-front,13)
  const b=add(3.77,-rear,10)
  platformExchange(life,bus,p)
  tick(2)
  assert.equal(a.embarked,true)
  assert.ok(b.board)
  life.wanted=2
  life.gunfire(p)
  tick(16)
  assert.ok(!b.board&&b.alarm>life.time)
  assert.ok(life.people.includes(b)&&!life.people.includes(a))
  assert.equal(bus.riders.filter(r=>r.variant===13).length,1)
  assert.ok(!bus.riders.some(r=>r.variant===10))
})

test('Пассажир выбирает обход урны по пути ко входу',()=>{
  const {life,bus,p,add,tick}=curb()
  bus.riders=[]
  const [front]=transitDoors(bus)
  const bin={kind:'bin',x:3.74,z:-front}
  life.hooks.fixture=(x,z,r)=>Math.hypot(x-bin.x,z-bin.z)<r+.31?bin:null
  const n=add(5.32,-front,22)
  platformExchange(life,bus,p)
  assert.ok(n.board?.via)
  let near=Infinity
  for(let i=0;i<165&&!n.embarked;i++){
    tick()
    near=Math.min(near,gap(n,bin))
  }
  assert.ok(near>.57)
  assert.ok(n.embarked)
  assert.equal(bus.riders[0].variant,22)
})

test('Пассажир с выбранным направлением смотрит на чужой маршрут, пропускает его и садится в свой',()=>{
  const {life,bus,p,stop,tick,add}=curb()
  const n=add(3.84,.17,9)
  n.preferredStop={...stop}
  n.gesture='call'
  bus.z=19;bus.speed=4;bus.doorsOpen=false
  tick(6)
  assert.equal(n.gesture,'call')
  assert.equal(n.stopLook?.bus,bus)
  bus.z=0;bus.speed=0;bus.doorsOpen=true
  bus.lastPlatform=stop
  bus.riders=[]
  platformExchange(life,bus,p)
  assert.ok(!n.board)
  bus.lastPlatform=n.preferredStop
  platformExchange(life,bus,p)
  assert.equal(n.board?.bus,bus)
  tick(140)
  assert.ok(n.embarked)
  assert.equal(bus.riders.length,1)
  assert.equal(bus.riders[0].variant,9)
})
