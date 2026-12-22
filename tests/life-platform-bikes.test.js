import test from 'node:test'
import assert from 'node:assert/strict'
import {World} from '../src/geo/index.js'
import {Life} from '../src/life/index.js'
import {ridersState} from '../src/life/bus-riders.js'
import {saveTransit,resumeTransit} from '../src/life/transit.js'
import {Fixtures} from '../src/destruction.js'
import {platformPace,atWheel,crossingAtDoor} from '../src/life/platform-bikes.js'
import {exchangeStreet} from '../tools/vehicles-platform-scene.mjs'
import city from '../public/data/world.json' with {type:'json'}

test('A queue uses only its own pavement and level while the actual door is active',()=>{
  const life={time:1,people:[]}
  const bus={bus:true,shortBus:false,routeNumber:'21К',x:0,z:0,yaw:0,hp:100,exchangeAt:2,lastPlatform:{}}
  const bike={x:2.6,z:2.2,speed:3.7,yaw:0,kind:'bicycle'}
  const pace=changes=>platformPace(life,bus,{...bike,...changes},0,-1)
  assert.equal(pace({}),0)
  assert.ok(pace({z:6})>0&&pace({z:6})<5)
  for(const changes of [{x:-2.1},{x:1.04},{x:7},{ground:-2.8},{ground:3.2},{z:-4}]){
    assert.equal(pace(changes),Infinity)
  }
  assert.equal(platformPace(life,bus,bike,1,0),Infinity)
  life.time=3
  assert.equal(pace({}),Infinity)
  const n={leaveBus:{bus}}
  life.people.push(n)
  assert.equal(pace({}),0)
  bus.seized=true
  assert.equal(pace({}),Infinity)
  assert.ok(atWheel(bike,{x:2.72,z:1.2}))
  assert.equal(atWheel(bike,{x:3.22,z:1.2}),false)
  assert.equal(atWheel(bike,{x:2.67,z:3.57}),false)
  // Player-owned two-wheelers are not delayed or controlled by this rule.
  life.scooters=[{...bike,z:1}]
  assert.equal(crossingAtDoor(life,bus),false)
  life.scooters[0].ai={}
  assert.equal(crossingAtDoor(life,bus),false)
  bus.seized=false
  assert.equal(crossingAtDoor(life,bus),true)
  life.scooters[0].ai.proxy={}
  assert.equal(crossingAtDoor(life,bus),false)
})

const world=new World(city)
test('An open door remains available on reload but each passenger alights at most once',()=>{
  const {tick,bus}=exchangeStreet(world,new Fixtures(world),{site:0,dir:1,distance:2.4})
  const save=()=>JSON.parse(JSON.stringify(saveTransit({passenger:bus})))
  const pending=save()
  assert.equal(pending.exchanged,false)
  for(let i=0;i<24;i++)tick()
  const inside=ridersState(bus)
  assert.ok(inside.leaving===bus.riders[0]&&inside.exit>=.82&&inside.exit<.952)
  for(let i=0;i<130;i++)tick()
  const served=save()
  assert.equal(served.open,true)
  assert.equal(served.exchanged,true)
  assert.ok(served.riders.every(r=>r[0]!==4))
  const legacy={...pending}
  delete legacy.exchanged
  for(const sample of [served,pending,legacy]){
    const life=new Life(world,{quality:1})
    life.refreshAt=Infinity
    life.minutes=480
    const p={x:bus.x,z:bus.z,yaw:bus.yaw,speed:0}
    assert.ok(resumeTransit(life,p,sample))
    life.update(.12,p)
    if(!sample.exchanged)assert.equal(ridersState(p.passenger).leaving?.variant,4)
    for(let i=0;i<33;i++)life.update(1/30,p)
    assert.ok(p.passenger.doorsOpen)
    if(sample.exchanged){
      assert.deepEqual(saveTransit(p).riders,sample.riders)
      assert.equal(life.people.length,0)
    }else{
      assert.deepEqual(saveTransit(p).riders,[[5,1,100]])
      assert.equal(life.people.filter(n=>n.variant===4).length,1)
    }
  }
})

test('Through 48 live exchanges, both groups cross in order and the rider continues on the pavement',()=>{
  let stepped=0,looks=0
  for(const site of [0,1])for(const dir of [1,-1])for(const model of ['city','go'])for(const distance of [2.4,4.3,6.6,7.8,9.4,12.5]){
    const {tick,metrics,bike,rider}=exchangeStreet(world,new Fixtures(world),{site,model,dir,distance})
    const at=[site,dir,model,distance].join(' / ')
    for(let i=0;i<30*13;i++){
      const {x,z,roll}=bike
      tick()
      assert.ok(Math.hypot(bike.x-x,bike.z-z)<.17,at)
      if(bike.roll<roll){
        assert.ok(rider.speed<0,at)
        assert.equal(rider.gesture,'walk',at)
        stepped++
      }
      if(Math.abs(bike.lookDoor)>.42)looks++
      assert.equal(metrics.clips,0,at)
      assert.ok(bike.rider===rider,at)
    }
    assert.ok(metrics.yielded>0,at)
    assert.equal(metrics.waiting,2,at)
    assert.equal(metrics.aboard,2,at)
    assert.equal(metrics.left,1,at)
    assert.ok(metrics.progress>1,at)
    assert.ok(metrics.closest>.695,at)
  }
  assert.ok(stepped>0)
  assert.ok(looks>0)
})
