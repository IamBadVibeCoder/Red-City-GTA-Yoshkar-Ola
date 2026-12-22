import {test} from 'node:test'
import assert from 'node:assert/strict'
import {PerspectiveCamera} from 'three'
import {Run} from '../src/run.js'
import {Graphics} from '../src/render/graphics.js'
import {World} from '../src/geo/index.js'
import {targetFor} from '../src/geo/places.js'
import {cardPlace,filled,frameStatus,startCard,stopCards} from '../src/postcards.js'
import shots from '../src/postcard-spots.json' with {type:'json'}
import archive from '../public/data/world.json' with {type:'json'}

globalThis.innerWidth=844
globalThis.innerHeight=390
const world=new World(archive)
const make=saved=>{
  const g=new Run({world,mobile:true,settings:{quality:0,aim:true},hint(){},
    sound:{fx(){},speak(){},stopVoice(){}}})
  g.load(true,saved)
  g.graphics=Object.assign(Object.create(Graphics.prototype),{world,camera:new PerspectiveCamera(55,innerWidth/innerHeight,.08,1200)})
  g.snapshot=()=>{g.stamp='mini';return 'photo'}
  return g
}
test('Real camera and route planner credit nine directions. Ordinary shots, failed attempts and repeats do not pay.',()=>{
  const g=make()
  const cash=g.money
  const p=g.player
  for(const [id,q] of Object.entries(shots)){
    const row=cardPlace(id),spot=targetFor(world,row,p)
    assert.ok(world.path(p,spot).length)
    assert.ok(startCard(g,id))
    assert.ok(g.travel(spot))
    assert.equal(g.interaction?.[1],'photo',id)
    g.action()
    g.graphics.lens(g)
    assert.deepEqual(frameStatus(g)?.status,'ready',id)
    g.cameraYaw+=Math.PI
    g.graphics.lens(g)
    assert.notEqual(frameStatus(g)?.status,'ready')
    g.cameraYaw-=Math.PI
    g.graphics.lens(g)
    g.shootPhoto()
    assert.equal(g.cards.book[id].pic,'mini')
    assert.equal(g.posts[0].card,id)
    assert.equal(startCard(g,id),false)
    const balance=g.money
    g.openCamera()
    g.graphics.lens(g)
    g.shootPhoto()
    assert.equal(g.money,balance)
  }
  assert.equal(filled(g),9)
  assert.ok(g.money>=cash+2250)
  assert.equal(g.photos.length,8)
  const restored=make(JSON.parse(JSON.stringify(g.runs)))
  assert.equal(filled(restored),9)
  assert.equal(restored.cards.book.arch.pic,'mini')
  assert.equal(startCard(restored,'transit'),true)
  stopCards(restored)
  assert.equal(restored.cards.active,false)
  assert.equal(restored.cards.focus,null)
  assert.equal(startCard(restored,'constructor'),false)
})

test('Street subjects need a real rider, clear view, working transit or active crew. Twelve unique frames grant one bonus.',()=>{
  const g=make(),p=g.player
  Object.assign(p,{x:868,z:-315,ground:0})
  g.graphics.camera.position.set(p.x,1.67,p.z)
  g.graphics.project=()=>({visible:true,x:innerWidth/2,y:innerHeight/2})
  g.life.cars.length=0
  g.life.scooters.length=0
  g.boats=[]
  g.minutes=750
  g.weather.rain=0
  const car={x:p.x,z:p.z-9,yaw:0,hp:100,transit:true,variant:4}
  g.life.cars.push(car)
  g.photo=true
  assert.ok(!frameStatus(g))
  startCard(g,'transit')
  assert.equal(frameStatus(g)?.id,'transit')
  const blocker={...car,z:p.z-5}
  g.life.cars.unshift(blocker)
  blocker.hp=0
  assert.notEqual(frameStatus(g)?.status,'ready')
  g.life.cars.shift()
  assert.equal(frameStatus(g)?.status,'ready')
  g.shootPhoto()
  g.life.cars.length=0
  g.photo=true
  g.life.scooters.push({...car,parked:true})
  assert.ok(!frameStatus(g))
  Object.assign(g.life.scooters[0],{parked:false,rider:{hp:78}})
  assert.equal(frameStatus(g)?.status,'ready')
  g.shootPhoto()
  Object.assign(p,{x:913,z:-326})
  g.graphics.camera.position.set(p.x,1.67,p.z)
  g.photo=true
  const boat={x:915,z:-344,active:false}
  g.boats=[boat]
  assert.ok(!frameStatus(g))
  for(const id of Object.keys(shots))g.cards.book[id]={at:100,pic:'mini'}
  boat.active=true
  assert.equal(frameStatus(g)?.status,'ready')
  const balance=g.money
  g.weather.rain=.91
  g.shootPhoto()
  assert.equal(g.money,balance+450+100+2400)
  assert.equal(filled(g),12)
  assert.equal(g.cards.active,false)
})

test('A stop plate behind the edge of its pole and a nearby bystander both block the view',()=>{
  const g=make(),p=g.player
  Object.assign(p,{x:868,z:-315,ground:0})
  g.graphics.camera.position.set(p.x,1.67,p.z)
  g.graphics.project=()=>({visible:true,x:innerWidth/2,y:innerHeight/2})
  g.life.cars=[{x:p.x,z:p.z-15,yaw:0,hp:100,transit:true,variant:4}]
  g.life.scooters=[]
  g.life.people=[]
  g.photo=true
  startCard(g,'transit')
  const board={kind:'stop',cos:1,sin:0,hp:45,x:p.x+.44,z:p.z-1}
  g.fixtures.objects.set('local',board)
  assert.equal(frameStatus(g)?.status,'obstructed')
  board.hp=0
  assert.equal(frameStatus(g)?.status,'ready')
  g.life.people=[{hp:77,x:p.x+.07,z:p.z-.82}]
  assert.equal(frameStatus(g)?.status,'obstructed')
  g.life.people[0].x+=.91
  assert.equal(frameStatus(g)?.status,'ready')
})
