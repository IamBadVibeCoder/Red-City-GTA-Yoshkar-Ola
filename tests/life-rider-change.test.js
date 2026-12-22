import test from 'node:test'
import assert from 'node:assert/strict'
import {World} from '../src/geo/index.js'
import {Life} from '../src/life/index.js'
import {makePerson} from '../src/life/people.js'
import {ridingZone} from '../src/life/scooter-map.js'
import {blankScooter,link} from '../src/life/scooter-motion.js'
import {twoWheel} from '../src/life/two-wheel.js'
import {gap} from '../src/life/math.js'
import {Run} from '../src/run.js'

function scene(model='city',speed=4.5){
  const road=model in twoWheel&&twoWheel[model].kind==='motorcycle'
  const w=new World({bounds:[-240,-240,240,-240,240,240,-240,240],buildings:[],areas:[],
    roads:[{type:road?'primary':'footway',drive:road,width:8,p:[0,80,0,-80]}]})
  const lines=[]
  const l=new Life(w,{say:(n,line)=>lines.push(line)})
  l.refreshAt=l.nextFoot=l.lotNext=Infinity
  const p=l.player={x:1.55,z:0,yaw:-Math.PI*.5,speed:0,hp:100,ground:0}
  const n=makePerson(l,w.segments[0],80,1,7)
  const s=blankScooter({x:0,z:0,yaw:0},550,model)
  link(s,n,ridingZone(w,s))
  s.ai={cruise:4.7}
  s.speed=n.speed=speed
  l.scooters.push(s)
  l.people.push(n)
  function tick(dt=1/30,gas=1){
    const value=l.rideScooter(p,{gas},dt)
    l.update(dt,p)
    return value
  }
  return {w,l,p,n,s,tick,lines}
}

test('Перехват шести моделей сохраняет технику, оставляет владельца и возвращает управление после анимации',()=>{
  for(const model in twoWheel)for(const dt of [1/24,1/30,1/60]){
    const {w,l,p,n,s,tick}=scene(model)
    const from={...p}
    assert.equal(l.nearRider(p),s)
    assert.equal(l.nearScooter(p),null)
    assert.ok(l.takeScooter(p,s))
    assert.ok(l.pending?.event==='theft'&&l.wanted===0)
    assert.equal(p.scooter,s)
    assert.equal(s.ai,null)
    assert.equal(n.scooter,null)
    assert.ok(!l.leaveScooter(p))
    assert.ok(!l.takeScooter(p,s))
    assert.ok(gap(from,p)<.01)
    let steps=0
    while(s.handover&&steps++<90){
      const a={...p},b={...n}
      tick(dt)
      assert.ok(gap(a,p)<dt*4.6)
      assert.ok(gap(b,n)<dt*4.6)
      assert.equal(s.speed,0)
      assert.ok(gap(n,p)>.781)
      assert.ok(!w.blocked(n.x,n.z,.29))
    }
    assert.ok(!s.handover&&!n.unseated&&n.call>l.time)
    assert.ok(gap(n,p)>.9)
    assert.equal(l.scooters.length,1)
    assert.equal(l.people[0],n)
    for(let i=0;i<1.17/dt;i++)tick(dt)
    assert.ok(s.speed>0&&gap(from,p)>1)
    assert.equal(l.wanted,1)
  }
})

test('Нет мгновенной звезды за потерявшего равновесие водителя, прохожий сообщает, патруль реагирует сразу',()=>{
  for(const witness of ['alone','police','civil']){
    const {w,l,p,s,tick}=scene('road',8.4)
    if(witness!=='alone'){
      const m=makePerson(l,w.segments[0],75,1,3)
      Object.assign(m,{x:1,z:4.12,yaw:0,police:witness==='police'})
      l.people.push(m)
    }
    assert.ok(l.takeScooter(p,s))
    assert.equal(l.wanted,witness==='police'?1:0)
    assert.equal(!!l.pending,witness==='civil')
    for(let i=0;i<62;i++)tick(1/30,0)
    assert.equal(l.wanted,witness==='alone'?0:1)
  }
})

test('За оградой, под мостом, при нехватке места или на большой скорости перехват недоступен',()=>{
  const {p,n,l,s}=scene('trail')
  l.hooks.fixture=(x,z,r)=>Math.abs(x-.432)<r
  assert.equal(l.nearRider(p),null)
  l.hooks.fixture=x=>x<-.53
  assert.equal(l.nearRider(p),null)
  l.hooks.fixture=null
  p.ground=3
  assert.equal(l.nearRider(p),null)
  p.ground=0
  s.speed=24
  assert.equal(l.takeScooter(p,s),false)
  s.speed=1
  assert.equal(l.nearRider(p),s)
  s.x=12
  assert.equal(l.takeScooter(p,s),false)
  assert.equal(s.rider,n)
  assert.ok(!l.wanted&&!l.pending)
})

test('Сохранение прямо в момент смены владельца восстанавливает ровно одну машину и не удерживает ссылку на маршрут',()=>{
  for(const model of Object.keys(twoWheel)){
    const {p,l,s,w}=scene(model)
    assert.ok(l.takeScooter(p,s))
    const record=JSON.parse(JSON.stringify(l.saveScooter(p)))
    assert.equal(record.model,model)
    assert.equal(record.stolen,true)
    assert.ok(!record.handover&&!record.ai&&!record.rider)
    const life=new Life(w)
    const driver={...p,scooter:null}
    assert.equal(life.restoreScooter(driver,record),true)
    assert.equal(driver.scooter.model,model)
    assert.equal(driver.scooter.stolen,true)
    assert.equal(life.restoreScooter(driver,record),false)
    assert.equal(life.scooters.length,1)
  }
})

test('Самокаты игрока едут 32 км/ч, плата за прокат списывается только при посадке на свободный',()=>{
  for(const rented of [false,true]){
    const {p,l,s,tick}=scene('go')
    if(rented){
      s.rider=null;s.parked=true;s.ai=null;s.speed=0
      l.people=[]
    }
    let saves=0
    const g={life:l,player:p,money:61,enemies:[],sound:{fx(){}},save(){saves++},hint(){},
      rideBike:Run.prototype.rideBike,rideTarget:{kind:'bike',vehicle:s}}
    Run.prototype.ride.call(g)
    assert.equal(g.money,rented?31:61)
    assert.equal(!!l.pending,!rented)
    assert.equal(saves,1)
    assert.equal(p.scooter,s)
    assert.equal(s.rental,rented)
    for(let i=0;i<5*30;i++)tick()
    assert.equal(p.speed*3.6,32)
    assert.equal(g.money,rented?31:61)
  }
})

function approach(model,speed,otherSpeed,yaw,offset=0){
  const sceneData=scene(model,speed),{s,p,n,l}=sceneData
  s.rider=n.scooter=s.ai=null
  l.people=[]
  Object.assign(p,{x:0,z:0})
  link(s,p,ridingZone(l.world,s))
  p.speed=s.speed=speed
  const drops=[]
  l.hooks.knockdown=(_,impact)=>drops.push(impact)
  const car={x:offset,z:-(twoWheel[model].nose+.222+2.245),variant:3,police:true,hp:100,yaw,speed:otherSpeed}
  l.cars.push(car)
  return {...sceneData,car,drops}
}

test('At walking speed or with a small speed difference a touch does not cause a fall or a police response',()=>{
  for(const [model,speed,ahead] of [['go',1.8,0],['trail',2.45,0],['classic',3,0],['road',13.5,12],['enduro',21,20.5]]){
    const {l,s,p,drops}=approach(model,speed,ahead,0)
    const v=l.rideScooter(p,{gas:1},1/30)
    assert.ok(v>0&&v<3.65,model+' '+v)
    assert.equal(drops.length,0)
    assert.equal(l.wanted,0)
    assert.equal(l.pending,null)
    assert.equal(p.scooter,s)
    assert.equal(s.speed,ahead*.938)
  }
})

test('Closing speed with a patrol is directional. An incoming car can unseat a stationary rider without issuing stars',()=>{
  for(const [speed,otherSpeed,yaw,stars] of [[0,12,Math.PI,0],[1.3,17,Math.PI,0],[12,4,0,1],[9,9,Math.PI,2]]){
    const {l,p,s,drops}=approach('road',speed,otherSpeed,yaw)
    const v=l.rideScooter(p,{},1/30)
    assert.ok(Math.abs(v-(speed-otherSpeed*Math.cos(yaw)))<.03,v)
    assert.equal(drops.length,1)
    assert.equal(p.scooter,null)
    assert.ok(s.parked)
    assert.equal(l.wanted,stars)
  }
})

test('A sideways, glancing contact is assessed against the side of the door',()=>{
  const {p,l,s,car,drops}=approach('road',14,7,0)
  Object.assign(car,{x:1.142,z:-.1})
  s.yaw=.07
  const v=l.rideScooter(p,{},1/30)
  assert.ok(Math.abs(v-14*Math.sin(.07))<.01,v)
  assert.equal(drops.length,0)
  assert.equal(l.wanted,0)
  assert.equal(p.scooter,s)
})

test('A low-speed stop in front of a pedestrian does not count as an injury, unlike an actual impact',()=>{
  for(const speed of [2.4,6.1]){
    const {p,l,s,n}=approach('city',speed,0,0)
    l.cars=[]
    Object.assign(n,{x:0,z:-1.153,police:true})
    l.people=[n]
    const v=l.rideScooter(p,{},1/30)
    assert.ok(v>0)
    assert.equal(l.wanted,speed>4?3:0)
    assert.equal(n.hp<100,speed>4)
    if(speed>4)assert.ok(n.ragdoll&&s.parked&&!p.scooter)
    else assert.equal(p.scooter,s)
  }
})
