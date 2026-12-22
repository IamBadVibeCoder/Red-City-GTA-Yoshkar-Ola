import { test } from 'node:test'
import assert from 'node:assert/strict'
import { World } from '../src/geo/index.js'
import { Life } from '../src/life/index.js'
import { makePerson } from '../src/life/people.js'
import { canEnter, makeView } from '../src/life/streaming.js'
import { response } from '../src/life/response.js'
import { gap } from '../src/life/math.js'
import { makeCar, poseCar, disposeCar, hurtCar, repairCar } from '../src/vehicles/index.js'

function town(stars,rolling=false,highway=false) {
  const world=new World({
    bounds:[-500,-3000,500,-3000,500,700,-500,700],buildings:[],areas:[],lights:[],
    roads:[
      {type:highway?'trunk':'primary',width:12,p:[0,690,0,500,0,280,0,100,0,0,0,-200,0,-450,0,-2980]},
      ...(highway?[]:[{type:'footway',width:2,p:[-7,690,-7,-2999]}]),
    ],
  })
  const hits=[],shots=[]
  const life=new Life(world,{quality:1,damage:n=>hits.push(n),policeShot:(n,q,hit)=>shots.push({n,q,hit})})
  life.cameraYaw=0
  life.refreshAt=Infinity
  const p={x:rolling?1.75:-7,z:0,speed:rolling?13:0,yaw:0,car:null,hidden:false,hp:100,armed:false}
  if(rolling){
    p.car={...p,variant:0,driven:true}
    life.cars.push(p.car)
  }else life.dispatchAt=Infinity
  life.report('mission',p,stars)
  if(!rolling)life.dispatchAt=Infinity
  const run=(seconds,check)=>{
    const seen=new Set(life.cars)
    for(let i=0;i<Math.round(seconds*30);i++){
      if(rolling)p.z=p.car.z-=p.speed/30
      life.update(1/30,p)
      if(check)for(const car of life.cars){
        if(!seen.has(car)){
          seen.add(car)
          check(car)
        }
      }
    }
  }
  function officer(unit,rank=0) {
    const road=world.nearest(-7,12,8,s=>s.r.type==='footway')
    const n=makePerson(life,road.s,road.t,1,2,true)
    Object.assign(n,{x:-7,z:12,unit,rank,yaw:0})
    life.people.push(n)
    return n
  }
  return {life,p,hits,shots,run,officer}
}

test('Stars scale the fleet and dispatch only from outside the forward view',()=>{
  let last=0
  for(const stars of [1,2,3,4,5]){
    const {life,p,run}=town(stars,true)
    const arrivals=[]
    run(9,c=>{
      assert.ok(canEnter(makeView(life,p,false),c))
      arrivals.push(c)
    })
    const units=life.cars.filter(c=>c.police&&!c.blockade)
    const blocks=life.cars.filter(c=>c.blockade)
    assert.equal(units.length,response[stars].cars)
    assert.ok(units.length>last)
    last=units.length
    assert.ok(arrivals.length>=units.length)
    assert.ok(units.every(c=>c.siren))
    assert.equal(blocks.length,+(stars>=3))
    if(stars>=3){
      assert.ok(units.some(c=>c.intercept))
      assert.ok(blocks[0].parked)
      assert.ok(life.people.some(n=>n.police&&n.patrol===blocks[0]))
    }
    if(stars>=4)assert.ok(units.some(c=>c.unit==='special'&&c.variant===2))
    if(stars===1)assert.equal(p.car.hp,100)
    life.dismiss()
    assert.ok(life.cars.every(c=>!c.blockade&&!c.siren))
  }
})

test('Unarmed arrest at one star and limited return fire at two stars',()=>{
  const a=town(1)
  a.p.armed=true
  a.life.report('shot',a.p,1,true)
  const officer=a.officer('beat')
  a.run(8)
  assert.equal(officer.weapon,0)
  assert.equal(a.hits.length+a.shots.length,0)
  assert.equal(a.life.arrest,1)
  const b=town(2)
  b.p.armed=true
  const dps=b.officer('dps')
  b.run(.35)
  assert.equal(dps.weapon,1)
  assert.equal(b.shots.length,0)
  b.life.report('shot',b.p,2,true)
  b.run(2)
  assert.ok(b.shots.length>=1)
  assert.ok(dps.focus)
})

test('A special team fires in bursts, reloads, respects cover and stops firing as contact breaks',()=>{
  const {life,officer,p,shots,hits,run}=town(5)
  const n=officer('special',1)
  p.armed=true
  run(.5)
  assert.equal(shots.length,0)
  assert.equal(n.weapon,3)
  assert.ok(n.armor>0&&n.focus&&n.crouch>0)
  let reload=false
  for(let i=0;i<170;i++){
    run(.1)
    if(n.reloading&&n.loadProgress>.1)reload=true
  }
  assert.ok(reload)
  assert.ok(shots.length>15)
  assert.ok(hits.length)
  const count=shots.length
  const seen={...life.lastSeen}
  p.hidden=true
  p.z=-22
  run(5)
  assert.equal(shots.length,count)
  assert.ok(!n.focus)
  assert.ok(life.search>0)
  assert.deepEqual(life.lastSeen,seen)
  life.dismiss()
  assert.equal(n.weapon,0)
  const shield=town(4)
  const car={x:-7,z:6,yaw:0,hp:100,variant:0}
  shield.life.hooks.shield=()=>({x:-6.5,z:7.8,y:.83,car})
  const guard=shield.officer('patrol')
  shield.p.armed=true
  shield.run(3.2)
  assert.equal(guard.weapon,2)
  assert.ok(car.hp<100&&car.dents.length)
  assert.equal(shield.hits.length,0)
})

test('An armed officer checks the line for pedestrians and keeps a suspect hidden behind a building safe',()=>{
  const {life,officer,p,shots,run}=town(4)
  p.armed=true
  const n=officer('special')
  life.people.push({...n,z:6,police:false,rest:90,noticeAt:90})
  run(3.6)
  assert.equal(shots.length,0)
  life.people.pop()
  run(1.7)
  assert.ok(shots.length)
  assert.ok(gap(n,p)>8)
  const count=shots.length
  const blocked=life.world.blocked.bind(life.world)
  life.world.blocked=(x,z,r)=>Math.abs(z-6)<1||blocked(x,z,r)
  run(3)
  assert.equal(shots.length,count)
  assert.ok(life.search>0)
})

test('A protected van has its own near and roadside meshes, flashers and finite armour',()=>{
  const base={variant:2,x:0,z:0,yaw:0,hp:100,speed:0,color:0x283241}
  const car={...base,armor:35,unit:'special',police:true,siren:true}
  const a=makeCar(base),b=makeCar(car)
  const v=b.userData.vehicle
  assert.notEqual(a.userData.vehicle.body.geometry,v.body.geometry)
  assert.notEqual(a.userData.vehicle.roadside.geometry,v.roadside.geometry)
  poseCar(b,car,.21,1)
  assert.ok(v.lamps.groups.some(p=>p.key==='blue'&&p.on))
  assert.ok(v.pools.lights.some(p=>p.mode==='wash'&&p.last>0))
  hurtCar(car,.9,0,20,'shot',.78)
  assert.ok(car.hp>80&&car.armor<35)
  hurtCar(car,.9,0,20,'crash',.78)
  assert.ok(car.hp<80)
  repairCar(car)
  assert.equal(car.armor,35)
  disposeCar(a)
  disposeCar(b)
})

test('A cruiser alone cannot arrest a driver on a highway without pavements',()=>{
  const {life,p,hits,run}=town(1,true,true)
  run(2.4)
  const c=life.cars.find(c=>c.police)
  assert.ok(c)
  p.car.speed=p.speed=0
  Object.assign(c,{speed:0,x:p.x,z:p.z+6,yaw:0,exitCheck:life.time+4})
  run(3.55)
  assert.equal(life.arrest,0)
  assert.equal(life.people.length,0)
  run(2)
  assert.ok(life.people.some(n=>n.patrol===c&&n.police&&n.ground===0))
  run(6.6)
  assert.equal(life.arrest,1)
  assert.equal(hits.length,0)
})
