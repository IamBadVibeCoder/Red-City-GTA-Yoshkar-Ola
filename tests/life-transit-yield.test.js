import test from 'node:test'
import assert from 'node:assert/strict'
import {vehicleWidth,vehicleLength} from '../src/life/math.js'
import {relayYield} from '../src/life/transit-yield.js'
import {junctionRoom} from '../src/life/junction.js'
import {collision,drive} from '../src/life/traffic.js'
import {readRoute,stepTransit} from '../src/life/transit.js'

function sweepAtBend(path,bus,life,driver,player){
  assert.ok(collision(bus,path[0],path[0].yaw,driver))
  assert.ok(relayYield(life,bus,player,path))
  const m=driver.manoeuvre
  assert.ok(m)
  for(let i=0;i<130&&driver.manoeuvre;i++){
    const {x,z}=driver
    drive(life,driver,player,1/30)
    assert.ok(Math.hypot(driver.x-x,driver.z-z)<.112)
    assert.ok(!life.cars.some(c=>c!==driver&&collision(driver,driver,driver.yaw,c)))
  }
  assert.ok(!driver.manoeuvre)
  assert.ok(!path.slice(0,2).some(p=>collision(bus,p,p.yaw,driver)))
  return m
}

test('Водитель рядом с длинным троллейбусом выезжает в свободную часть полосы, не сдавая на мотоциклиста',()=>{
  const {life,bus,cars,player}=queue(2)
  const pickup=Object.assign(cars[1],{variant:2,model:'pickup',x:-2.25001,z:-2.17})
  Object.assign(cars[2],{variant:1,bike:true,x:-2.6,z:2.86,parked:true})
  const path=[.004,.028,.131,.32,.61,1.12,1.81,2.7,3.8,5.1,6.6,8.2,10,12,14,16,18].map(t=>({x:-t*.32,z:-t,yaw:-t*.07}))
  const m=sweepAtBend(path,bus,life,pickup,player)
  assert.equal(m.dir,1)
  assert.ok(pickup.z< -9)
})

test('Упёршийся в соседний борт седан выравнивает колёса на малом ходу при смещении назад',()=>{
  const {life,bus,cars,player}=queue(2)
  const sedan=Object.assign(cars[1],{variant:0,model:'importSedan',z:2.3,yaw:-.04})
  sedan.x=-(vehicleWidth(bus)+vehicleWidth(sedan)*Math.cos(.04)+vehicleLength(sedan)*Math.sin(.04))*.5-.00004
  Object.assign(cars[2],{variant:0,model:'touring',x:-3.19,z:-1.81,yaw:.537})
  const path=[.004,.028,.131,.32,.61,1.12,1.81,2.7,3.8,5.1,6.6,8.2,10,12,14,16,18].map(t=>({x:t*.15,z:t*.73,yaw:t*.33}))
  const m=sweepAtBend(path,bus,life,sedan,player)
  assert.equal(m.dir,-1)
  assert.ok(Math.abs(sedan.yaw)<.01)
})

function queue(count=1) {
  const lights=[]
  const world={
    near:(x,z,r,key)=>key==='lights'?lights:[],
    nearest:()=>null,
    blocked:()=>false
  }
  const line=readRoute({ref:'T',path:[0,40,0,-165,75,-165,75,40],platforms:[[3,-115,'Северная']]})
  const bus={
    variant:4,transit:true,x:0,z:0,yaw:0,speed:0,hp:100,doorsOpen:false,
    line,next:line.stops[0],at:40,offset:0,stuck:0,nextLook:0,hold:0
  }
  const player={passenger:bus,x:0,z:0}
  const cars=[bus]
  for(let i=0;i<count;i++)cars.push({
    variant:0,x:0,z:-8.32-i*4.46,yaw:0,hp:100,speed:0,route:{},
  })
  const life={world,cars,people:[],rain:0,time:20,hooks:{}}
  const path=Array.from({length:60},(_,i)=>({x:0,z:-(i+1)*.3,yaw:0}))
  return {life,bus,cars,player,path,lights}
}

test('Водители передают просьбу освободить проезд по затору, двигаются только с проверкой габаритов',()=>{
  const {life,bus,cars,player,path}=queue(5)
  const before=cars.map(c=>[c.x,c.z])
  const lead=cars.at(-1)
  assert.ok(relayYield(life,bus,player,path))
  assert.equal(lead.manoeuvre.dir,1)
  assert.ok(cars.slice(0,-1).every(c=>!c.manoeuvre))
  assert.deepEqual(cars.map(c=>[c.x,c.z]),before)
  for(let i=0;i<120&&lead.manoeuvre;i++){
    const {x,z}=lead
    drive(life,lead,player,1/30)
    assert.ok(Math.hypot(lead.x-x,lead.z-z)<=3.35/30+1e-8)
    assert.ok(!cars.some(c=>c!==lead&&collision(lead,lead,lead.yaw,c)))
  }
  assert.ok(!lead.manoeuvre&&lead.z<before.at(-1)[1]-2)
  assert.ok(relayYield(life,bus,player,path))
  assert.equal(cars.at(-2).manoeuvre.dir,1)
})

test('Участники миссии и личная машина не подчиняются просьбе об объезде',()=>{
  for(const flags of [
    {owned:true},{driven:true},{transit:true},{chase:true},{parked:true},
    {pullOff:true},{uncrewed:true},{hp:0},{siren:true},{police:true}
  ]){
    const {life,bus,cars,player,path}=queue(3)
    life.wanted=2
    Object.assign(cars.at(-1),flags)
    assert.equal(relayYield(life,bus,player,path),false,JSON.stringify(flags))
    assert.ok(cars.every(c=>!c.manoeuvre))
  }
})

test('За время манёвра водитель успевает затормозить перед человеком, вышедшим перед машиной',()=>{
  const {life,bus,cars,player,path}=queue()
  const front=cars[1]
  assert.ok(relayYield(life,bus,player,path))
  const pedestrian={x:0,z:front.z-3.1,hp:100}
  life.people.push(pedestrian)
  for(let i=0;i<60&&front.manoeuvre;i++)drive(life,front,player,1/30)
  assert.equal(front.speed,0)
  assert.ok(front.brake&&!front.manoeuvre)
  assert.ok(front.z-pedestrian.z>=2.21+.32)
})

test('Автобус и соседи не воспринимают ожидание разрешающего сигнала как затор',()=>{
  const {life,bus,cars,player,path,lights}=queue()
  lights.push({x:0,z:-11.2,axisYaw:0})
  assert.equal(relayYield(life,bus,player,path),false)
  assert.ok(!cars[1].manoeuvre)
  cars.pop()
  bus.speed=2
  for(let i=0;i<325;i++){
    stepTransit(life,bus,player,1/30)
    life.time+=1/30
    assert.ok(bus.z>=-2.1&&!bus.doorsOpen&&!bus.sweep)
  }
  assert.equal(bus.speed,0)
  assert.ok(bus.redHold)
  for(let i=0;i<154;i++){
    stepTransit(life,bus,player,1/30)
    life.time+=1/30
  }
  assert.ok(!bus.redHold&&bus.speed>3&&bus.z<-11.2)
})

test('На зелёный троллейбус пересекает путь автобуса на красный, если тот стоит за стоп-линией',()=>{
  function cross(redHold,x=10.4){
    const {life,bus,cars,player}=queue(0)
    Object.assign(player,{passenger:null,hidden:true,x:100})
    const line=readRoute({ref:'cross',platforms:[[-90,-14,'Западная']],path:[40,-10,-110,-10,-110,30,40,30]})
    const other={...bus,x,z:-10,yaw:-Math.PI/2,at:40-x,redHold,line,targetOffset:0,next:line.stops[0]}
    cars.unshift(other)
    for(let i=0;i<142;i++){
      stepTransit(life,bus,player,1/30)
      assert.ok(!collision(bus,bus,bus.yaw,other))
      life.time+=1/30
    }
    return bus.at
  }
  assert.ok(cross(true)>58)
  assert.ok(cross(false)<42)
  assert.ok(cross(true,5.8)<43)
})

test('У сужения водитель мотоцикла учитывает ширину кузова, легковушка ждёт свободного проезда',async()=>{
  const {followRoad}=await import('../src/life/motorcycles.js')
  const {blankScooter,link}=await import('../src/life/scooter-motion.js')
  const car=(bike,offset)=>{
    const {life}=queue(0)
    life.player={x:22,z:14}
    life.random=()=>.5
    life.world.blocked=(x,z,r)=>x-r< -1.05
    const obstacle={model:'importLux',variant:0,speed:0,yaw:Math.PI,x:offset,z:-13,parked:true,hp:100}
    const proxy={variant:bike?1:0,model:bike?undefined:'importSedan',x:0,z:0,yaw:0,bike,
      speed:6,style:1,hp:100,nextLook:0,wait:0,bias:0,
      route:{cap:8,points:[{x:0,z:-33,limit:9}],end:true}}
    const s=blankScooter(proxy,14,'road')
    const n={hp:100}
    if(bike){
      life.cars=[obstacle]
      link(s,n,{walking:false})
      s.ai={sim:Object.assign(Object.create(life),{people:[]}),proxy}
      life.people.push(n)
    }else life.cars=[obstacle,proxy]
    for(let i=0;i<240&&proxy.z> -23;i++){
      if(bike)followRoad(life,s,1/30)
      else drive(life,proxy,life.player,1/30)
      assert.ok(!collision(proxy,proxy,proxy.yaw,obstacle))
      life.time+=1/30
    }
    return proxy
  }
  assert.ok(car(true,1.63).z< -22)
  assert.ok(car(true,.57).z> -13)
  assert.ok(car(false,1.63).z> -13)
})

test('Велосипедист у бампера отходит с велосипедом за границу полосы',async()=>{
  const {blankScooter,link}=await import('../src/life/scooter-motion.js')
  const {giveWay}=await import('../src/life/yield.js')
  const {insideCar}=await import('../src/life/math.js')
  const {life,bus,cars,player,path}=queue()
  const front=cars[1]
  const s=blankScooter({x:.32,z:front.z-2.59},42,'trail')
  const n={hp:100}
  link(s,n,{walking:false})
  s.ai={}
  life.player=player
  life.people.push(n)
  relayYield(life,bus,player,path)
  assert.equal(s.ai.request.car,front)
  for(let i=0;i<80;i++){
    const prev=s.x
    giveWay(life,s,1/30)
    assert.ok(Math.abs(s.x-prev)<.042)
    assert.ok(!insideCar(s,front,.32))
    assert.equal(n.x,s.x)
    life.time+=1/30
  }
  assert.ok(s.x>2&&s.walking)
  assert.ok(relayYield(life,bus,player,path))
  assert.equal(front.manoeuvre.dir,1)
})

test('Узкий поворот у Звёздного — встречные троллейбусы проходят по очереди',async()=>{
  const {wireAnchor}=await import('../src/life/transit.js')
  const {life,bus,player,cars}=queue(0)
  life.world.nearest=()=>({s:{r:{width:6,drive:true}}})
  const bend=readRoute({ref:'left',platforms:[],path:[
    0,0,1.1,5.8,3.4,10.7,-18.2,26,-23.6,29.7,-73.6,63.8,-110,0
  ]})
  const reverse=readRoute({ref:'right',platforms:[],path:[
    -73.6,63.8,-23.6,29.7,-18.2,26,3.4,10.7,6.9,13.2,10.7,15.5,55,31,75,90
  ]})
  const place=(c,line,at,speed)=>{
    Object.assign(c,wireAnchor(life.world,line,at),{line,at,speed,next:{at:at+70},offset:1.23,targetOffset:1.23})
    return c
  }
  const other=place({...bus},reverse,54,10.4)
  place(bus,bend,10.3,0)
  cars.push(other)
  for(let i=0;i<740&&bus.at<50;i++){
    for(const c of cars){
      const {x,z}=c
      stepTransit(life,c,player,1/30)
      assert.ok(Math.hypot(c.x-x,c.z-z)<.59)
    }
    assert.ok(!collision(bus,bus,bus.yaw,other))
    life.time+=1/30
  }
  assert.ok(bus.at>=50&&other.at>67,JSON.stringify([bus.at,other.at]))
})

test('Отъехавшая от хвоста троллейбуса машина ждёт завершения манёвра на развороте М11',()=>{
  const {life,bus,cars,player}=queue()
  const car=Object.assign(cars[1],{variant:2,x:-2.25,z:5.15,wait:2})
  const goal={x:-2.25,z:-5}
  bus.stuck=1
  junctionRoom(life,car,goal,player)
  assert.ok(!car.manoeuvre)
  bus.stuck=0
  junctionRoom(life,car,goal,player)
  assert.equal(car.manoeuvre?.dir,1)
})

test('На развороте М11 у вокзала мотоциклист даёт кроссоверу сдать назад от носа троллейбуса',()=>{
  const {life,bus,cars,player}=queue(2)
  const suv=Object.assign(cars[1],{variant:1,model:'importSuv',x:-3.101674,z:-3.070077,yaw:.477074})
  Object.assign(cars[2],{variant:0,model:'liftback',x:5.356649,z:2.778869,yaw:-.932543})
  const proxy={variant:1,bike:true,x:-3.273811,z:-.289799,yaw:1.459413,hp:100,speed:0,route:{}}
  const rider={x:proxy.x,z:proxy.z,hp:100,scooter:{ai:{proxy}}}
  life.people.push(rider)
  const path=[
    [-.000991,-.009308,-.00135],[-.007123,-.065179,-.009462],[-.02969,-.30551,-.044469],
    [-.072902,-.748668,-.109299],[-.179029,-1.425839,-.20919],[-.472391,-2.570811,-.380726],
    [-1.018559,-3.944634,-.591152],
  ].map(([x,z,yaw])=>({x,z,yaw}))
  assert.ok(collision(bus,path[0],path[0].yaw,suv))
  assert.ok(relayYield(life,bus,player,path))
  assert.ok(proxy.manoeuvre&&!suv.manoeuvre)
  for(let attempt=0;attempt<4&&!suv.manoeuvre;attempt++){
    for(let i=0;i<130&&proxy.manoeuvre;i++){
      drive({...life,people:[]},proxy,player,1/30)
      assert.ok(!cars.some(c=>collision(proxy,proxy,proxy.yaw,c)))
      rider.x=proxy.x;rider.z=proxy.z
      life.time+=1/30
    }
    assert.ok(!proxy.manoeuvre)
    assert.ok(relayYield(life,bus,player,path))
  }
  assert.equal(suv.manoeuvre?.dir,-1)
})

test('На повороте у Тарханова самокатчик в метре от бампера замечает запрос водителя',async()=>{
  const {blankScooter,link}=await import('../src/life/scooter-motion.js')
  const {life,bus,cars,player,path}=queue()
  const front=cars[1]
  const unit=blankScooter({x:.03,z:front.z-3.1},37,'go')
  const rider={hp:100}
  link(unit,rider,{walking:true})
  unit.ai={}
  life.player=player
  life.people.push(rider)
  relayYield(life,bus,player,path)
  assert.equal(unit.ai.request?.car,front)
})
