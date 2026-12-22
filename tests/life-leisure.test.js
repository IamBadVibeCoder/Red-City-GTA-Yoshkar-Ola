import test from 'node:test'
import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import {World} from '../src/geo/index.js'
import {Life} from '../src/life/index.js'
import {makePerson} from '../src/life/people.js'
import {Fixtures} from '../src/destruction.js'
import {gap} from '../src/life/math.js'
import {crowd,places} from '../tools/vehicles-city.mjs'

const world=new World(JSON.parse(readFileSync(new URL('../public/data/world.json',import.meta.url))))
const dt=1/30

test('People sit only on solid benches and do not duplicate or turn their legs through a seat when greeted',()=>{
  const {life,player,fixtures}=crowd(world,places[3])
  const seats=life.people.filter(n=>n.bench)
  assert.equal(seats.length,2)
  const n=seats[0],{o,front}=n.bench
  assert.ok(seats[1].bench.o!==o)
  assert.ok(o.hp>0&&n.seated>0)
  assert.equal(o,fixtures.at(n.x,n.z))
  assert.equal(o.angle,n.yaw)
  assert.ok(n.variant>=24)
  Object.assign(player,{x:front.x+o.sin*.59+o.cos*.41,z:front.z-o.cos*.59+o.sin*.41})
  const at={x:n.x,z:n.z}
  assert.ok(life.talk(n))
  assert.equal(n.yaw,o.angle)
  assert.ok(Math.abs(n.glance)>.2)
  for(let i=0;i<45;i++)life.update(dt,player)
  assert.ok(gap(at,n)<.001&&n.seated)
  o.hp=0
  for(let i=0;i<14;i++)life.update(dt,player)
  assert.ok(!n.bench&&!n.seated)
  assert.ok(life.people.includes(n))
})
test('Rain makes visitors leave benches, lift canopies and stow them on danger',()=>{
  const {life,player}=crowd(world,places[0])
  const seats=life.people.filter(n=>n.bench)
  assert.ok(seats.length)
  life.rain=1
  for(let i=0;i<61;i++)life.update(dt,player)
  for(const n of seats)assert.ok(!n.bench&&!n.seated)
  const walkers=life.people.filter(n=>n.umbrella>.96)
  assert.ok(walkers.length>=3&&new Set(walkers.map(n=>n.shade)).size>1)
  for(const n of walkers){
    n.alarm=life.time+2
    n.threat=player
  }
  life.update(dt,player)
  assert.ok(walkers.every(n=>!n.umbrella&&!n.reading))
})

test('Bus queues check their phones, morning park visitors run, closed benches stay empty',()=>{
  const morning=crowd(world,places[4],0,0,490)
  assert.ok(morning.life.people.some(n=>n.jog))
  const stop=crowd(world,places[5])
  let reading=false
  for(let i=0;i<360;i++){
    stop.life.update(dt,stop.player)
    if(stop.life.people.some(n=>n.waiting&&n.reading))reading=true
  }
  assert.ok(reading)
  const night=crowd(world,places[4],0,0,104)
  assert.ok(!night.life.people.some(n=>n.bench||n.jog))
  const rain=crowd(world,places[4],0,.95,490)
  assert.ok(!rain.life.people.some(n=>n.bench||n.jog))
})

function path(benches=[]){
  const area=new World({bounds:[-88,-88,88,-88,88,88,-88,88],areas:[],buildings:[],benches,
    roads:[{type:'footway',width:3.2,p:[-33,0,33,0]}]})
  const fixtures=new Fixtures(area),player={x:-3,z:17,hp:100,yaw:0,speed:0}
  fixtures.refresh(player)
  const life=new Life(area,{quality:0,fixture:(x,z,r)=>fixtures.at(x,z,r)})
  life.refreshAt=Infinity
  function person(x,dir){
    const p=makePerson(life,area.segments[0],x+33,dir,2)
    p.walk.offset=0
    Object.assign(p,{z:0,pace:1.28,nextChat:Infinity})
    life.people.push(p)
    return p
  }
  return {life,player,person,fixtures}
}
test('Two walkers on a collision course pass one another and resume their original routes',()=>{
  const {life,player,person}=path()
  const a=person(-4,1),b=person(4,-1)
  let distance=Infinity
  for(let i=0;i<30*9;i++){
    life.update(dt,player)
    distance=Math.min(distance,gap(a,b))
  }
  assert.ok(distance>.69)
  assert.ok(a.x>5&&b.x< -5)
  assert.ok(Math.abs(a.z)<.09&&Math.abs(b.z)<.09)
})
test('Detour uses the actual width and rotation of an intact bench before returning to a footway',()=>{
  for(const angle of [0,.71,Math.PI*.5]){
    const {life,player,person,fixtures}=path([{x:0,z:0,angle}])
    const p=person(-6,1)
    assert.equal(fixtures.at(0,0)?.kind,'bench')
    for(let i=0;i<30*12;i++){
      life.update(dt,player)
      assert.ok(!fixtures.at(p.x,p.z,.259))
    }
    assert.ok(p.x>6&&Math.abs(p.z)<.11)
  }
})
test('A walker approaches a free bench from the front, sits, then stands when it starts to rain',()=>{
  const {life,player,person}=path([{x:0,z:1.65,angle:0}])
  const p=person(-5,1),states=new Set()
  life.populated=true
  life.refreshAt=0
  for(let i=0;i<30*13;i++){
    const from={x:p.x,z:p.z}
    if(i===270)life.rain=.55
    life.update(dt,player)
    assert.ok(gap(from,p)<.12)
    if(p.bench)states.add(p.bench.phase)
    if(i===0)life.refreshAt=Infinity
  }
  assert.deepEqual([...states],['walk','turn','sit','rest','rise'])
  assert.ok(!p.bench&&!p.seated)
})

test('Transit indicates the stop, cancels while doors are open and signals its departure',()=>{
  const {life,player}=crowd(world,places[5])
  let bus,departed=false
  const indicated=new Set()
  for(let i=0;i<30*36;i++){
    life.update(dt,player)
    for(const c of life.cars)if(c.transit){
      if(c.turn===1)indicated.add(c)
      if(c.doorsOpen){
        assert.equal(c.turn,0)
        if(!bus&&c.stopName==='Патриаршая площадь')bus=c
      }else if(c===bus&&c.turn===-1&&c.speed>.54){
        departed=true
      }
    }
    if(departed)break
  }
  assert.ok(bus&&indicated.has(bus)&&departed)
})

test('Sightseers raise their phones facing the river, and lower them for a conversation',()=>{
  for(const quality of [1,2]){
    const {life,player}=crowd(world,places[1],quality)
    for(let i=0;i<42;i++)life.update(dt,player)
    const n=life.people.find(n=>n.cameraLift===1)
    assert.ok(n?.viewUntil>life.time)
    const dx=Math.sin(n.yaw),dz=-Math.cos(n.yaw)
    assert.ok(n.reading&&world.wet(n.x+dx*20,n.z+dz*20))
    Object.assign(player,{x:n.x+dz,z:n.z-dx})
    assert.ok(life.talk(n))
    for(let i=0;i<25;i++)life.update(dt,player)
    assert.ok(!n.reading&&!n.cameraLift)
  }
})
