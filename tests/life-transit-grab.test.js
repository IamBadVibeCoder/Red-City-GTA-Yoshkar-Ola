import {test} from 'node:test'
import assert from 'node:assert/strict'
import {Run} from '../src/run.js'
import {World,dist} from '../src/geo/index.js'
import records from '../public/data/world.json' with {type:'json'}
import {readyBus,approachPoint,examples} from '../tools/transit-scene.mjs'
import {takeTransit,transitGrab,transitExit} from '../src/life/transit-grab.js'
import {transitDoors,busModel} from '../src/life/transit-doors.js'
import {insideCar} from '../src/life/math.js'
import {publicLines,dispatchTransit} from '../src/life/transit.js'
import {cabinMount} from '../src/vehicles/cabin.js'
import {collectorTip} from '../src/vehicles/collectors.js'

const world=new World(records)
const run=(g,count,keys={})=>{for(let i=0;i<count;i++)g.step(1/30,keys)}
function game(runs){
  const voice=[]
  const g=new Run({world,mobile:true,settings:{quality:0,aim:true,auto:false},
    hint(text){this.message=text},sound:{fx(){},speak(a){voice.push(a)},stopVoice(){}}})
  g.started=true
  g.load(true,runs||{explore:{location:{x:915,z:84},minutes:906}})
  g.voice=voice
  if(!runs)g.life.reset()
  return g
}
function near(style,speed=0,number=3,index=0){
  const g=game()
  const args=readyBus(g,style,index,speed,number)
  return {g,p:g.player,...args}
}
function key(c){return busModel(c)||'trolley'}
function snapshot(g){
  g.save()
  return JSON.parse(JSON.stringify(g.runs))
}

for(const style of Object.keys(examples)){
  test('Водительский режим · '+style+' · снаружи, очередь, движение, выход и повторная посадка',()=>{
    const {g,c,p}=near(style)
    const start={x:c.x,z:c.z},line=c.line,pass=g.money
    assert.equal(key(c),style)
    assert.equal(g.rideTarget.vehicle===c,true)
    assert.equal(g.driverTarget.car===c,true)
    assert.match(g.driverTarget.label,/Угнать/)
    assert.equal(g.driveTransit(),true)
    assert.equal(g.money,pass)
    assert.equal(p.car===c,true)
    assert.ok(c.seized&&c.transit&&c.driven)
    assert.ok(!c.line)
    assert.ok(g.life.wanted)
    assert.equal(g.life.relief.line===line,true)
    assert.equal(c.riders.length,3)
    assert.equal(g.life.people.length,0)
    assert.equal(g.driverTarget,null)
    run(g,11,{gas:1})
    assert.equal(c.speed,0)
    assert.ok(c.busEvac?.exit>0&&c.busEvac.exit<1)
    assert.equal(c.riders.length,3)
    g.ride()
    assert.equal(p.car===c,true)
    const moments=[],variants=[]
    let previous=c.riders.length
    for(let i=0;i<240&&c.busEvac;i++){
      g.step(1/30,{gas:1})
      if(c.riders.length!==previous){
        moments.push(i);previous=c.riders.length
      }
      for(const n of g.life.people)if(n.leftBus>g.life.time&&!variants.includes(n.variant)){
        assert.ok(!insideCar(n,c,.1))
        assert.ok(!world.blocked(n.x,n.z,.18,n.ground))
        variants.push(n.variant)
      }
    }
    assert.ok(moments.length>=2)
    assert.equal(c.busEvac,null)
    assert.equal(c.riders.length,0)
    assert.ok([3,8,13].every(v=>variants.includes(v)),variants.join(','))
    assert.ok(!c.doorsOpen)
    assert.equal(g.life.nearTransit({...p,car:null}),null)
    run(g,32,{gas:1,steer:.12})
    assert.ok(c.speed>1&&dist(start,c)>.58)
    assert.equal(g.life.cars.filter(v=>v===c).length,1)
    assert.ok(cabinMount(c)[0]<-.5)
    assert.equal(g.player.passenger,null)
    g.changeView()
    assert.equal(g.inCabin,true)
    const backup=snapshot(g)
    const reload=game(backup)
    const m=reload.player.car
    assert.ok(m.seized&&m.transit&&m.driven)
    assert.equal(key(m),style)
    assert.equal(m.routeNumber,c.routeNumber)
    assert.equal(reload.life.wanted,g.life.wanted)
    assert.ok(!m.line)
    assert.equal(reload.inCabin,true)
    assert.equal(reload.player.passenger,null)
    reload.ride()
    assert.ok(!reload.player.car)
    assert.ok(!insideCar(reload.player,m,.21))
    assert.ok(m.parked)
    assert.equal(reload.driverTarget?.car===m,true)
    const parked=game(snapshot(reload))
    assert.ok(parked.borrowed?.seized)
    assert.equal(key(parked.borrowed),style)
    assert.match(parked.driverTarget.label,/За руль/)
    const before=parked.life.wanted
    assert.equal(parked.driveTransit(),true)
    assert.equal(parked.life.wanted,before)
    assert.ok(!parked.player.car.busEvac.driver)
  })
}

test('Водитель и пассажир. Проезд за деньги через переднюю дверь остаётся на маршруте',()=>{
  const {g,c,p}=near('vector')
  const money=g.money
  assert.ok(g.driverTarget)
  g.ride()
  assert.equal(p.passenger===c,true)
  assert.ok(!p.car&&!c.seized)
  assert.equal(g.money,money-40)
  assert.equal(g.life.wanted,0)
  assert.equal(transitGrab(g),null)
  run(g,3)
  const restored=game(snapshot(g))
  assert.equal(restored.player.passenger?.line?.ref,c.line.ref)
  assert.equal(restored.driverTarget,null)
  assert.equal(restored.money,money-40)
})

test('У движущегося автобуса сначала тормозит водитель, захват возможен только по новой близкой команде',()=>{
  const {g,c,p}=near('vega',7)
  const start={x:c.x,z:c.z}
  assert.match(g.driverTarget.label,/Остановить/)
  assert.equal(g.driveTransit(),false)
  assert.equal(g.life.wanted,0)
  assert.ok(!c.seized&&!p.car)
  run(g,6)
  assert.ok(c.speed>0&&c.speed<7)
  assert.ok(dist(c,start)>.4)
  run(g,49)
  assert.equal(c.speed,0)
  assert.equal(takeTransit(g,c),false)
  Object.assign(p,approachPoint(c))
  assert.equal(g.driveTransit(),true)
  assert.equal(p.car===c,true)
})

test('Дверь. Из-под кузова, из-за спинки, из соседней машины, сквозь ограду и с другой высоты доступа нет',()=>{
  const {g,c,p}=near('nefaz')
  for(const [along,right] of [[4.8,0],[4.8,-1.92],[0,2.1],[-4.8,1.94],[4.65,4.7]]){
    Object.assign(p,approachPoint(c,along,right))
    assert.equal(g.driverTarget,null)
  }
  Object.assign(p,approachPoint(c),{ground:2.6})
  assert.equal(g.driverTarget,null)
  p.ground=0
  g.life.hooks.fixture=()=>true
  assert.equal(g.driverTarget,null)
  g.life.hooks.fixture=()=>false
  assert.ok(g.driverTarget)
  p.car=g.car
  assert.equal(g.driverTarget,null)
})

test('Служба. Изъятую машину не предлагают, через интервал диспетчер выпускает другую на тот же маршрут',()=>{
  const {g,c,p}=near('trolley')
  const line=c.line,life=g.life
  assert.ok(publicLines.includes(line))
  life.serviceLines=[line]
  g.driveTransit()
  life.people.length=0
  life.view={road:110,roadEdge:205,at:p,yaw:0,initial:true}
  life.nextBus=0
  dispatchTransit(life,p)
  assert.ok(!life.cars.some(q=>q.line===line))
  life.time+=19
  dispatchTransit(life,p)
  assert.equal(life.cars.filter(q=>q.line===line).length,1)
  assert.equal(c.line,null)
  assert.equal(life.relief,null)
})

test('Водители расходятся у двери. Обе штанги остаются на проводах при смене водителя',()=>{
  const {g,c}=near('trolley')
  const rods=[-1,1].map(side=>{
    const pivot={x:side*.264,y:3.22,z:-.58}
    const tip=collectorTip(world,c,side,pivot)
    return {side,pivot,tip,start:tip.y}
  })
  assert.ok(g.driveTransit())
  function attached(){
    assert.ok(c.wireContact)
    for(const [i,{side,pivot,tip,start}] of rods.entries()){
      collectorTip(world,c,side,pivot,tip,1/30)
      const contact=c.wireContact.tips[i]
      assert.ok(!tip.pending&&Number.isFinite(tip.score)&&Math.abs(tip.y-start)<.01)
      assert.equal(tip.wireX,contact.wireX)
      assert.equal(tip.wireZ,contact.wireZ)
    }
  }
  attached()
  const a=c.busEvac
  assert.ok(Math.abs(a.waiting.z+a.front)>.71)
  run(g,11)
  attached()
  for(let i=0;i<55&&a.driver;i++)run(g,1)
  assert.ok(!a.driver&&a.approach===0&&a.enter===0)
  run(g,7)
  assert.ok(a.approach>0&&a.approach<1&&a.enter===0)
  run(g,14)
  assert.ok(a.approach===1&&a.enter>0)
  attached()
})

test('Перекрытые пути высадки. Задние двери заняты, люди по одному выходят спереди. Закрыто всё — водитель может отъехать',()=>{
  for(const all of [false,true]){
    const {g,c}=near('nefaz',0,2)
    const blocked=approachPoint(c,transitDoors(c)[1],1.89)
    g.life.hooks.fixture=(x,z)=>Math.hypot(x-blocked.x,z-blocked.z)<.62
    assert.equal(g.driveTransit(),true)
    assert.ok(c.busEvac.out.every(m=>m.door===transitDoors(c)[0]))
    if(all)g.life.hooks.fixture=()=>true
    run(g,265)
    assert.equal(c.busEvac,null)
    if(all){
      assert.ok(c.riders.length)
      assert.ok(!transitExit(g,c))
      g.ride()
      assert.equal(g.player.car===c,true)
    }else assert.equal(c.riders.length,0)
  }
})

test('Попутчики ждут в той же машине. Сохранение и возврат за руль не подменяют экипаж',()=>{
  for(const other of [false,true]){
    const {g,c,p}=near('trolley')
    const ride=other?{...g.car,owned:false,borrowed:true}:g.car
    if(other)g.life.cars.push(ride)
    Object.assign(ride,approachPoint(c,-15,0),{yaw:c.yaw,parked:true,passengers:1,fares:[3]})
    Object.assign(g,{fareCar:ride,fares:[3],passengers:1})
    assert.equal(g.driveTransit(),true)
    assert.ok(p.car.seized)
    assert.equal(p.car.passengers,0)
    assert.equal(g.fareCar===ride,true)
    const restored=game(snapshot(g))
    const fare=restored.fareCar
    assert.equal(!!fare.borrowed,other)
    assert.equal(fare.passengers,1)
    assert.deepEqual(fare.fares,[3])
    assert.equal(restored.player.car.passengers,0)
    assert.equal(restored.player.car===fare,false)
    restored.ride()
    Object.assign(restored.player,approachPoint(fare,.48,-1.598))
    assert.equal(restored.nearCar===fare,true)
    restored.ride()
    assert.equal(restored.player.car===fare,true)
    assert.equal(fare.passengers,1)
    assert.deepEqual(fare.fares,[3])
  }
})
