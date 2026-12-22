import {test} from 'node:test'
import assert from 'node:assert/strict'
import {walkThrough,coffeePath} from '../tools/vehicles-walk.mjs'
import {World} from '../src/geo/index.js'
import {coffeeLevel,coffeeSteps as t} from '../src/geo/coffee-pier.js'
import {Life} from '../src/life/index.js'
import {makePerson,updatePerson,walk} from '../src/life/people.js'
import {weatherGear} from '../src/life/leisure.js'
import {dryWalk,waterPost} from '../src/life/shore-watch.js'
import {riverStep} from '../src/life/river-pursuit.js'
import {hardObstacle} from '../src/life/scooter-map.js'
import {pierPassage} from '../src/life/pier.js'
import {yawTo,gap} from '../src/life/math.js'
import map from '../public/data/world.json' with {type:'json'}

const world=new World(map),dt=1/30
const flight=world.nearest(2279,-1226.2,8,g=>g.r.coffeePier).s
const p={x:2270,z:-1225,yaw:0,speed:0}

test('Both visitors pass along the actual flight, pause off the through line and take the dry route back',()=>{
  const life=new Life(world)
  Object.assign(life,{player:p,time:0})
  const pair=[makePerson(life,flight,1,1,0),makePerson(life,flight,4,1,1)]
  life.people.push(...pair)
  const visits=new Set(),back=new Set(),picture=new Set()
  for(let i=0;i<1250;i++){
    life.time+=dt
    for(const n of pair){
      updatePerson(life,n,p,dt)
      weatherGear(life,n,dt)
      if(n.cameraLift>.96&&n.reading)picture.add(n)
      if(n.ground<0){
        assert.ok(!world.blocked(n.x,n.z,.28,n.ground)&&dryWalk(world,n.x,n.z,n.ground))
        assert.ok(Math.abs(coffeeLevel(n.x,n.z)-n.ground)<.001)
      }
      if(n.byWater?.until&&!visits.has(n)){
        visits.add(n)
        assert.ok(!pierPassage(world,n))
        assert.ok(t.landing.local(n.x,n.z).u>2.8)
        assert.equal(n.ground,t.bottom)
      }
      if(!n.ground&&visits.has(n))back.add(n)
    }
    assert.ok(gap(...pair)>.697)
    if(back.size===2)break
  }
  assert.equal(visits.size,2)
  assert.equal(picture.size,1)
  assert.equal(back.size,2)
})

test('All 17 steps have tread support and prevent entry of two-wheel traffic',()=>{
  const life=new Life(world)
  for(let i=1;i<=t.n;i++){
    const q=t.stairs.at(t.start+t.step*(i-.135),0)
    assert.ok(Math.abs(coffeeLevel(q.x,q.z,true)-i*t.bottom/t.n)<.00001)
    assert.ok(dryWalk(world,q.x,q.z,world.floor(q.x,q.z)))
    assert.equal(hardObstacle(life,q.x,q.z,.33,world.floor(q.x,q.z)),true)
    assert.ok(pierPassage(world,q))
    assert.ok(world.blocked(q.x,q.z,.3,0,true))
  }
})

test('Passing someone walking the same way up the stairs leaves the shoulders clear',()=>{
  // These walks caught a slower person within 90 cm. Waiting for the
  // predicted crossing alone left the two figures brushing shoulders.
  for(const seed of [1189347,1191202,1196025]){
    const a=walkThrough(world,coffeePath,{speed:1.65,seed})
    assert.ok(a.near&&a.moved)
    assert.equal(a.touched,0)
    assert.equal(a.invalid,0)
    assert.ok(a.maxStep<.14&&a.unlevel<.004)
  }
})

test('A patrol can use the two turns to approach the pier and watches a swimmer from shore',()=>{
  const end=t.landing.at(5.3,-1.7)
  for(const side of [-3,0,3]){
    const life=new Life(world)
    Object.assign(life,{player:p,time:0})
    const start=t.stairs.at(-3,side)
    const n=Object.assign(makePerson(life,flight,2,1,1,true),start,{ground:world.floor(start.x,start.z)})
    life.people.push(n)
    for(const target of [end,start]){
      for(let i=0;i<256&&gap(n,target)>.4;i++){
        life.time+=dt
        const aim=riverStep(world,n,target)
        walk(life,n,p,dt,yawTo(n,aim),2.8)
        assert.ok(Math.abs(n.ground-world.floor(n.x,n.z))<.001&&!world.blocked(n.x,n.z,.28,n.ground))
      }
      assert.ok(gap(n,target)<.4)
      if(target===end){
        const swimmer={...t.landing.at(4,-11),swimming:true}
        const post=waterPost(life,n,swimmer)
        assert.equal(coffeeLevel(post.x,post.z),t.bottom)
        assert.ok(!world.blocked(post.x,post.z,.37,t.bottom))
      }
    }
  }
})
