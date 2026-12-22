import {test} from 'node:test'
import assert from 'node:assert/strict'
import {Run} from '../src/run.js'
import {World,dist} from '../src/geo/index.js'
import {quotation,requestCab,boardCab,skipCab,cancelCab,expressFee,skipPrice,stepCab,atCab,ridePrice} from '../src/hire.js'
import data from '../public/data/world.json' with {type:'json'}
import stops from '../src/cab-stops.json' with {type:'json'}

const world=new World(data)
const square=stops.find(q=>q.name==='Патриаршая площадь')
const park=stops.find(q=>q.name.startsWith('Центральный парк'))
function game(saved=null,free=true){
  const g=new Run({world,mobile:true,settings:{quality:0,aim:true,auto:false},hint(){},sound:{fx(){},speak(){},stopVoice(){}}})
  g.load(free,saved)
  return g
}
function frames(g,n){
  for(let i=0;i<n;i++)g.step(1/30,{})
}
function wait(g){
  for(let i=0;g.hire.approach&&i<240;i++)g.step(1/30,{})
  assert.equal(g.hire.approach,0)
  const c=g.hire.car
  Object.assign(g.player,{x:c.x+1.6*Math.cos(c.yaw),z:c.z+1.6*Math.sin(c.yaw)})
  assert.ok(atCab(g))
  assert.equal(g.rideTarget.vehicle,c)
  assert.equal(g.interaction[1],'board-cab')
}

test('Taxi price uses the actual road journey and cancellation preserves the wallet, marker and personal car',()=>{
  const g=game(),money=g.money,car=g.car
  g.pin={x:111,z:322,label:'Дом'}
  const a=quotation(g,square),b=quotation(g,park)
  assert.ok(a.course.length>dist(a.from,a.to)+100)
  assert.equal(a.price,ridePrice(a.course.length))
  assert.ok(b.price>a.price)
  assert.ok(requestCab(g,a))
  assert.equal(g.canTravel,false)
  assert.ok(!requestCab(g,b))
  assert.equal(g.money,money)
  assert.ok(cancelCab(g))
  assert.equal(g.pin.label,'Дом')
  assert.equal(g.money,money)
  assert.equal(g.car,car)
  assert.equal(g.canTravel,true)
  assert.ok(!g.life.cars.some(c=>c.hired))
})

test('Unpaid call and moving taxi both resume. Neither boarding nor the express fee can be charged twice',()=>{
  let g=game()
  const q=quotation(g,square),money=g.money
  assert.ok(requestCab(g,q))
  frames(g,12);g.save()
  g=game(structuredClone(g.runs))
  assert.equal(g.money,money)
  wait(g)
  g.action()
  const car=g.hire.car
  assert.equal(g.player.passenger,car)
  assert.notEqual(car,g.car)
  assert.equal(g.player.car,null)
  assert.ok(!boardCab(g))
  assert.equal(g.money,money-q.price)
  assert.ok(!cancelCab(g))
  g.changeView();frames(g,150)
  assert.ok(dist(g.player,q.from)>4)
  assert.equal(g.inCabin,true)
  g.save()
  const old=structuredClone(g.runs)
  const at=old.explore.location
  assert.equal(old.explore.transit,undefined)
  g=game(old)
  assert.equal(g.money,money-q.price)
  assert.equal(g.inCabin,true)
  assert.equal(g.player.passenger,g.hire.car)
  assert.equal(g.hire.car.passengers,1)
  assert.ok(dist(g.player,at)<.01)
  assert.equal(g.interaction[1],'skip-cab')
  const before=g.minutes
  assert.ok(skipCab(g))
  assert.ok(!skipCab(g))
  assert.equal(g.money,money-q.price-expressFee)
  assert.equal(g.player.passenger,null)
  assert.ok(g.minutes>before)
  assert.ok(dist(g.player,square)<18)
  assert.ok(!world.blocked(g.player.x,g.player.z,.34))
  const reloaded=game(structuredClone(g.runs))
  assert.equal(reloaded.money,g.money)
  assert.ok(!reloaded.hire&&!reloaded.player.passenger)
  assert.ok(dist(reloaded.player,g.player)<.1)
})

test('Too little cash, police, deadline and a late stop do not cause a debit or a second cab',()=>{
  const g=game(),q=quotation(g,square)
  g.money=q.price-1
  assert.ok(!requestCab(g,q))
  g.money=q.price
  g.life.wanted=1
  assert.ok(!requestCab(g,q))
  g.life.wanted=0;g.remaining=15
  assert.ok(!requestCab(g,q))
  g.remaining=0
  assert.ok(requestCab(g,q))
  wait(g);g.ride()
  assert.equal(g.money,0)
  assert.equal(skipCab(g),false)
  frames(g,50)
  assert.ok(g.player.passenger)
  g.ride()
  frames(g,100)
  assert.ok(!g.hire&&!g.player.passenger)
  assert.equal(g.money,0)
  assert.ok(dist(g.player,square)>200)
})

test('Story mode allows a passenger ride without advancing the first mission or relocating the owned taxi',()=>{
  const g=game(null,false)
  for(let n=0;g.dialogue&&n<20;n++)g.advance(g.dialogue.choice?0:undefined)
  const id=g.goal.id,own={x:g.car.x,z:g.car.z}
  const q=quotation(g,park)
  assert.ok(requestCab(g,q),q.error)
  wait(g)
  assert.ok(boardCab(g))
  assert.ok(skipCab(g))
  assert.equal(g.goal.id,id)
  assert.ok(dist(own,g.car)<.1)
  const replay=game(structuredClone(g.runs),false)
  assert.equal(replay.goal.id,id)
  assert.equal(replay.money,g.money)
})

test('Driver travels the actual network to Patriarch Square with traffic, without an express surcharge',()=>{
  const g=game(),q=quotation(g,square),money=g.money
  assert.ok(requestCab(g,q))
  wait(g)
  g.ride()
  for(let i=0;i<30*185&&g.hire;i++)g.step(1/30,{})
  assert.equal(!!g.hire,false)
  assert.equal(g.player.passenger,null)
  assert.equal(g.money,money-q.price)
  assert.ok(dist(g.player,square)<18)
})

test('An airport quote survives a blocked kerb and only one unpaid call consumes the draft',()=>{
  const g=game({explore:{location:{x:2583.48,z:1086.62,yaw:1.6},money:83295}})
  frames(g,24)
  const airport=data.places.find(p=>p.name==='Аэропорт')
  const target=g.hireDraft={x:airport.x,z:airport.z,label:airport.name}
  const pin=g.pin={x:123,z:24,label:'Личная метка'}
  const q=quotation(g,target)
  assert.ok(q.course.length>9500)
  assert.ok(q.price>350)
  const obstacle={...q.from,variant:0,hp:100,parked:true}
  g.life.cars.push(obstacle)
  assert.equal(requestCab(g,q),false)
  assert.equal(g.hireDraft,target)
  assert.equal(g.pin,pin)
  assert.equal(g.money,83295)
  g.life.cars.pop()
  assert.ok(requestCab(g,q))
  assert.equal(requestCab(g,q),false)
  assert.equal(g.hireDraft,null)
  assert.equal(g.life.cars.filter(c=>c.hired).length,1)
  assert.deepEqual(g.hire.target,target)
  assert.equal(g.money,83295)
  const loaded=game(structuredClone(g.runs))
  assert.deepEqual(loaded.hire.target,target)
  assert.equal(loaded.hire.price,q.price)
  assert.equal(loaded.money,83295)
  assert.ok(cancelCab(loaded))
  assert.deepEqual(loaded.pin,pin)
})

test('A stranded passenger can opt into a free skip on this ride only, even after reloading',()=>{
  let g=game()
  const q=quotation(g,square)
  g.money=q.price
  assert.ok(requestCab(g,q))
  wait(g)
  assert.ok(boardCab(g))
  assert.equal(g.money,0)
  // Hold the hired car still without freezing the passenger simulation.
  g.hire.driver.step=()=>{}
  const stalled=seconds=>{for(let i=0;i<seconds*30;i++)stepCab(g,1/30)}
  stalled(34)
  assert.equal(skipPrice(g.hire),expressFee)
  assert.equal(skipCab(g),false)
  stalled(2)
  assert.ok(g.player.passenger)
  assert.equal(skipPrice(g.hire),0)
  assert.match(g.interaction[0],/бесплатно/)
  g=game(structuredClone(g.runs))
  assert.equal(skipPrice(g.hire),0)
  assert.ok(skipCab(g))
  assert.equal(g.money,0)
  assert.equal(g.hire,null)
  assert.equal(skipPrice(g.hire),expressFee)
  assert.ok(dist(g.player,square)<18)
})
