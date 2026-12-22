import test from 'node:test'
import assert from 'node:assert/strict'
import {yieldToMerge,finishMerge,wavedThrough,honourOffer} from '../src/life/courtesy.js'
import {canDriveHome} from '../src/life/parking-move.js'
import {besideDoor,parkingScan,checkHandle} from '../src/life/parking-watch.js'
import {doorPoint} from '../src/life/door-room.js'
import {carAttention,busAttention,crossingLook} from '../src/vehicles/attention.js'
import {watching} from '../src/vehicles/road-watch.js'
import {indicatorOn,bothIndicators} from '../src/vehicles/flasher.js'

const car=(x=0,z=0)=>({x,z,hp:100,yaw:0,speed:0,turn:0,variant:0,brake:true,wait:.51,route:{}})
function scenario(c=car()){
  const p={x:-12,z:-16,hp:100,speed:0}
  const life={world:{blocked:()=>false},player:p,cars:[c],people:[],time:0}
  const n={motorist:true,variant:3},passenger={variant:4}
  function step(t){
    life.time=t
    crossingLook(c,life,p,t)
    carAttention(n,c,t,-1,0)
    carAttention(passenger,c,t,0,0)
  }
  return {c,life,n,passenger,step}
}

test('Жест прерывается выстрелом, поломкой или исчезновением второго участника',()=>{
  for(const event of ['shot','broken','removed','wanted']){
    const {life,c:b,step,n}=scenario(car(0,8))
    const c={...car(5,0),yaw:-Math.PI*.5,priority:.38}
    life.cars.push(c)
    assert.equal(yieldToMerge(life,c,{x:0,z:0},0,-1),true)
    step(.01)
    step(.25)
    step(.38)
    assert.ok(n.waveThrough>.76)
    assert.equal(honourOffer(life,b),true)
    if(event==='shot')life.shots={until:2}
    if(event==='broken')c.hp=0
    if(event==='removed')life.cars.pop()
    if(event==='wanted')life.wanted=2
    assert.equal(honourOffer(life,b),false)
    assert.equal(wavedThrough(b,life.time),undefined)
    assert.equal(b.letUntil,0)
    assert.equal(c.merging,false)
    Object.assign(c,{x:0,z:-2,turn:0,yaw:0,speed:1.55})
    finishMerge(life,c,.08)
    assert.ok(!c.thankFor)
    step(.52)
    step(.76)
    if(event!=='removed')assert.equal(n.waveThrough,0)
  }
})

test('У парковки не забирают людей с пересадки, с лавочки, с пробежки или из очереди',()=>{
  const n={walk:{},hp:100,gesture:'walk',shopping:1,commute:{toward:false}}
  assert.equal(canDriveHome(n,3),true)
  for(const [key,value]of Object.entries({
    connection:{},jog:{},leaveBus:{},waiting:{},embarked:true,bench:{},customer:true,commute:{toward:true},
    byWater:{},appearance:'Соня',handsUp:true,gesture:'flee',ground:-2.7,alarm:5.7,noRide:3.1,
  }))assert.equal(canDriveHome({...n,[key]:value},3),false,key)
})

test('Остановившийся пешеход у самой ручки машины тоже удерживает дверь',()=>{
  const {life,c}=scenario()
  const door=doorPoint(c,0,.7)
  const p={...door,hp:100}
  life.player=p
  assert.equal(besideDoor(life,c,null,door),p)
  p.ground=3.08
  assert.equal(besideDoor(life,c,null,door),null)
})

test('Водитель уступает с одной стороны, следит за пешеходом и убирает руку',()=>{
  for(const sign of [-1,1])for(const fps of [10,30,60]){
    const {life,n,step}=scenario()
    const foot={x:sign*2.9,z:-5,speed:1.55,hp:100,crossing:{phase:2,zebra:{}}}
    life.people.push(foot)
    let up=0,waves=0,previous=false,range=[0,0]
    for(let i=0;i<fps*14;i++){
      const t=i/fps
      step(t)
      if(t<.5)assert.equal(Math.sign(n.glance),sign)
      const raised=n.waveThrough>.45
      if(raised&&!previous)waves++
      if(raised){
        up++
        range[0]=Math.min(range[0],n.sweep)
        range[1]=Math.max(range[1],n.sweep)
      }
      previous=raised
    }
    assert.equal(waves,1)
    assert.ok(up/fps>.52&&up/fps<1)
    assert.ok(range[1]-range[0]>.144)
    assert.equal(n.waveThrough,0)
  }
})

test('Нет жеста из движущейся машины, на светофоре, через стену и при угрозе',()=>{
  for(const key of ['speed','blocked','signal','hidden','ground','threat','car','police']){
    const {life,c,n,step}=scenario()
    const foot={x:2.1,z:-5,hp:100,crossing:{phase:1,zebra:{}}}
    life.people.push(foot)
    if(key==='speed')c.speed=1.8
    if(key==='blocked')life.world.blocked=()=>true
    if(key==='signal')foot.crossing.zebra.signal=true
    if(key==='hidden')foot.hidden=true
    if(key==='ground')foot.ground=3.12
    if(key==='threat')life.shots={until:4}
    if(key==='car')c.driven=true
    if(key==='police')c.police=true
    for(let i=0;i<55;i++){step(i/30);assert.equal(n.waveThrough,0,key)}
  }
})

test('При подрезании пассажир поворачивается к источнику, водитель удерживает руль',()=>{
  for(const sign of [-1,1]){
    const {life,c,n,passenger,step}=scenario()
    c.speed=6.9
    const cut={...car(sign*4.77,-4.01),yaw:-sign*Math.PI*.5,speed:9.9}
    life.cars.push(cut)
    for(let i=0;i<16;i++)step(i/30)
    assert.equal(watching.get(c).source,cut)
    assert.ok(passenger.tension>.7&&n.tension>.49)
    assert.ok(passenger.glance*sign>.671&&passenger.leanTo*sign>.64)
    assert.ok(n.glance*sign<.61)
    assert.equal(n.waveThrough,0)
    for(let i=16;i<90;i++)step(i/30)
    assert.equal(passenger.tension,0)
    assert.equal(n.tension,0)
  }
})

test('Сирена сзади отражается в зеркалах, пассажиры видят её через боковое окно',()=>{
  const {life,c,n,passenger,step}=scenario()
  c.speed=7
  const van={...car(-1.9,13),siren:true,speed:13}
  life.cars.push(van)
  const rider={variant:2}
  for(let i=0;i<33;i++){
    step(i/30)
    busAttention(rider,c,i/30,{x:1,order:1},0)
  }
  assert.ok(n.glance<-.36&&n.glance>-.55)
  assert.ok(passenger.glance< -1.02&&rider.glance< -1.02)
  assert.equal(passenger.tension,0)
  for(let i=33;i<120;i++)step(i/30)
  assert.ok(Math.abs(n.glance)<.1)
})

test('Встречный на соседней полосе и проезд под мостом не считаются опасностью',()=>{
  for(const carB of [{...car(-3.2,-4),yaw:Math.PI,speed:8},{...car(-2,-4),yaw:1.5,speed:7.5,ground:3.58}]){
    const {life,c,n,step}=scenario()
    life.cars.push(carB)
    c.speed=9
    for(let i=0;i<78;i++){step(i/30);assert.equal(n.tension,0)}
  }
})

test('Из двора дают выехать вперёд и получают два полных мигания в ответ',()=>{
  for(const fps of [15,30,60]){
    const {life,c:b}=scenario(car(0,8))
    const c={...car(5,0),yaw:-Math.PI*.5,priority:.38}
    life.cars.push(c)
    assert.equal(yieldToMerge(life,c,{x:0,z:0},0,-1),true)
    assert.equal(wavedThrough(b,life.time).recipient,c)
    assert.ok(b.letUntil>1)
    c.turn=1;c.speed=2.3
    for(let i=0;i<fps*2;i++){life.time+=1/fps;finishMerge(life,c,1/fps);assert.ok(!bothIndicators(c))}
    Object.assign(c,{x:0,z:-2,turn:0,yaw:0})
    let count=0,last=false
    for(let i=0;i<fps*3;i++){
      life.time+=1/fps
      finishMerge(life,c,1/fps)
      const lit=indicatorOn(c,life.time)
      if(!last&&lit&&bothIndicators(c))count++
      last=lit
    }
    assert.equal(count,2)
    assert.equal(c.thankFor,0)
    assert.equal(wavedThrough(b,life.time),undefined)
  }
})

test('Пешеход, самокат и машина успевают проскочить у двери, водитель ждёт',()=>{
  for(const type of ['ped','scooter','car','player']){
    const {life,c}=scenario()
    c.parkingMove={taken:false}
    const door=doorPoint(c,0,.7),r={door,car:c}
    const n={...door,yaw:1.57,speed:.83,hp:100}
    const speed=type==='ped'?1.39:type==='car'?6.31:5.18
    const q={x:door.x,z:door.z+.923*speed,yaw:0,speed,hp:100}
    if(type==='scooter')q.scooter={speed}
    if(type==='player')life.player=q
    else if(type==='car')life.cars.push(Object.assign(q,{variant:1}))
    else life.people.push(q)
    life.people.push(n)
    assert.equal(besideDoor(life,c,n,door),q)
    for(let i=0;i<33;i++){
      life.time+=1/30
      assert.equal(checkHandle(life,n,r,1/30),true,type)
      assert.ok(!c.pickupDoors)
    }
    q.z-=16
    for(let i=0;i<19;i++){life.time+=1/30;checkHandle(life,n,r,1/30)}
    assert.equal(checkHandle(life,n,r,1/30),false)
    assert.equal(n.glance,0)
  }
})

test('Перед поворотом из кармана машина пропускает велосипед ещё до касания колеса',()=>{
  const {life,c}=scenario()
  const status=c.parkingMove={}
  const road={length:10,path:[{...c,at:0},{...c,z:-10,at:10,yaw:1.5}],s:{dx:0,dz:-1},dir:1}
  const job={status,car:c,road,space:{yaw:0},began:0,at:0,phase:'start'}
  const bike={x:5,z:-3.2,yaw:-Math.PI/2,speed:5.6,scooter:{kind:'bike'},hp:100}
  life.people.push(bike)
  assert.ok(parkingScan(life,job))
  assert.ok(status.look>.7&&status.shoulder>.53)
  bike.x=-14
  life.time+=.67
  assert.ok(!parkingScan(life,job))
  assert.ok(status.look>.12)
})

test('Жест в адрес водителя героя. Машина в потоке сама тормозит на выезде, действия игрока не меняются',async()=>{
  const {assistDriveway}=await import('../src/life/courtesy.js')
  const {life,c:b}=scenario(car(0,8))
  const host={r:{type:'residential',drive:true,width:6},dx:0,dz:-1}
  const join={x:-1.5,z:0,links:[host]}
  const minor={r:{type:'service',drive:true,width:4},a:{x:28,z:0},b:join}
  life.world.nearest=x=>({s:x>1?minor:host})
  life.world.near=()=>[]
  Object.assign(b,{speed:2.6,wait:0,brake:false})
  const c={...car(5,0),yaw:-Math.PI*.5,driven:true,turn:1}
  life.cars.push(c)
  life.player.car=c
  const keep={...c}
  const back={...car(0,13),speed:5}
  life.cars.push(back)
  assert.equal(assistDriveway(life,b,c),false)
  life.cars.pop()
  life.world.near=()=>[join]
  assert.equal(assistDriveway(life,b,c),false)
  life.world.near=()=>[]
  assert.equal(assistDriveway(life,b,c),true)
  assert.equal(wavedThrough(b,life.time),undefined)
  assert.ok(b.letUntil>2.36)
  b.speed=0
  assert.equal(wavedThrough(b,1.12).recipient,c)
  assert.deepEqual(c,keep)
})
