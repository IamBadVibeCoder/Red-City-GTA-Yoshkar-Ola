import {test} from 'node:test'
import assert from 'node:assert/strict'
import {Run} from '../src/run.js'
import {World} from '../src/geo/index.js'
import {besideRoad} from '../src/life/people.js'
import {makeView} from '../src/life/streaming.js'
import {gap} from '../src/life/math.js'
import {driverBeats} from '../src/story/driver.js'
import map from '../public/data/world.json' with {type:'json'}

const world=new World(map),dt=1/30
function step(g,frames,keys={}){for(let i=0;i<frames;i++)g.step(dt,keys)}
function pickUp(){
  const g=new Run({world,mobile:true,settings:{quality:0,aim:true,auto:false},hint(){},
    sound:{fx(){},speak(){},stopVoice(){}}})
  const {x,z}=driverBeats.find(s=>s.id==='d03-g1')
  g.load(false,{story:{campaign:{version:2,id:'d03-g1',choices:{}},driving:true,car:{x,z,yaw:1.894}}})
  const life=g.life
  life.people.length=life.scooters.length=life.cars.length=life.trains.length=0
  life.cars.push(g.car)
  life.player=g.player
  life.refreshAt=life.lotNext=Infinity
  g.stage=()=>{}
  step(g,1)
  assert.equal(g.dialogue.id,'d03-l1')
  assert.equal(life.people.length,1)
  const n=life.people[0]
  assert.equal(n.appearance,'Соня')
  g.advance(0);g.advance();g.advance()
  assert.equal(g.goal.kind,'enter')
  assert.equal(g.car.pendingSeats,1)
  return [g,n]
}

test('A quick dialogue skip and full throttle wait only for the person still approaching',()=>{
  const [g,n]=pickUp()
  const {life,car:c}=g
  step(g,10,{gas:1})
  assert.equal(c.speed,0)
  assert.equal(c.pendingSeats,1)
  assert.ok(c.waitForFares>0&&c.waitForFares<2)
  assert.ok(n.ride?.entering)
  step(g,51,{gas:1})
  assert.equal(c.pendingSeats,0)
  assert.ok(!life.people.includes(n))
  assert.equal(c.waitForFares,0)
  assert.deepEqual(c.fares,['Соня'])
  assert.ok(c.speed>0&&c.speed<3)
})

test('Leaving before a companion boards keeps the same actor on the pavement and the seat reserved',()=>{
  const [g,n]=pickUp()
  const {life,car:c}=g
  g.ride()
  assert.ok(!g.player.car&&g.player.ride?.hero)
  step(g,12)
  assert.equal(life.people[0],n)
  assert.equal(c.pendingSeats,1)
  assert.ok(n.ride?.entering&&!n.embarked)
  step(g,26)
  g.ride()
  assert.equal(g.player.car,c)
  step(g,68)
  assert.equal(life.people.length,0)
  assert.equal(c.passengers,1)
  assert.equal(c.waitForFares,0)
  assert.deepEqual(c.fares,['Соня'])
  assert.ok(!c.pickupDoors.some(Boolean))
})

test('A cancelled pickup reverses the doorstep in place, during the walk or a half-completed step',()=>{
  for(const time of [2,33,45]){
    const [g,n]=pickUp()
    const {life,car:c}=g
    step(g,time)
    const at={x:n.x,z:n.z},progress=n.ride.progress
    life.taxiStop(c,0,[])
    assert.equal(life.people[0],n)
    assert.equal(gap(n,at),0)
    assert.equal(c.passengers,0)
    assert.equal(c.pendingSeats,0)
    if(progress>0){
      assert.ok(!n.ride.entering)
      assert.equal(n.ride.progress,progress)
    }
    step(g,36)
    assert.equal(life.people.length,1)
    assert.equal(life.people[0],n)
    assert.ok(!n.ride&&!n.embarked)
    assert.ok(!c.pickupDoors.some(Boolean))
  }
})

test('A companion takes cover from enemy fire without reporting a crime by the driver',()=>{
  const [g,n]=pickUp()
  const {life,car:c}=g
  life.gunfire(c)
  step(g,7)
  assert.ok(n.crouch>.1&&n.speed>2.7)
  assert.ok(!life.wanted&&!life.pending&&!n.call)
  step(g,41)
  assert.ok(!life.people.includes(n))
  assert.equal(c.pendingSeats,0)
  assert.equal(c.waitForFares,0)
  assert.ok(!life.wanted&&!life.pending)
})

test('A separate civilian can still witness a crime during a pickup and summon a patrol',()=>{
  const [g,n]=pickUp()
  const {life,car:c}=g
  const bystander=besideRoad(life,c,21)
  Object.assign(bystander,{x:c.x-2.6,z:c.z-2.95,yaw:1.49})
  life.people.push(bystander)
  assert.ok(life.report('shot',c,2))
  assert.ok(bystander.call>life.time&&!n.call)
  assert.equal(life.pending.stars,2)
  step(g,6)
  assert.ok(n.crouch>.1)
  assert.equal(bystander.gesture,'call')
  step(g,59)
  assert.equal(life.wanted,2)
  assert.ok(!life.pending&&!life.people.includes(n))
  assert.equal(c.pendingSeats,0)
})

test('A car already being pursued can leave. A visible passenger waits for the car to stop',()=>{
  const [g,n]=pickUp()
  const {life,car:c,player:p}=g
  life.report('mission',p,2,true)
  step(g,12,{gas:1})
  assert.equal(c.waitForFares,0)
  assert.ok(c.speed>1.65)
  assert.equal(c.pendingSeats,1)
  assert.ok(n.ride?.rescue&&life.people.includes(n))
  const prior={x:c.x,z:c.z}
  for(const v of [c,p]){
    v.x+=38*Math.sin(c.yaw)
    v.z-=38*Math.cos(c.yaw)
    v.speed=0
  }
  life.cameraYaw=c.yaw+Math.PI
  life.view=makeView(life,p,false)
  life.update(dt,p)
  assert.ok(life.people.includes(n))
  assert.equal(c.pendingSeats,1)
  Object.assign(c,prior)
  Object.assign(p,prior)
  life.view=makeView(life,p,false)
  for(let i=0;i<105;i++)life.update(dt,p)
  assert.ok(!life.people.includes(n))
  assert.equal(c.pendingSeats,0)
  assert.deepEqual(c.fares,['Соня'])
})
