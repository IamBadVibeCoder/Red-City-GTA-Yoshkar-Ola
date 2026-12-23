import test from 'node:test'
import assert from 'node:assert/strict'
import {World,dist} from '../src/geo/index.js'
import {edge} from '../src/geo/blocks.js'
import {Run} from '../src/run.js'
import {warmRooms} from '../src/venue-loader.js'
import {District,building} from '../src/render/buildings.js'
import data from '../public/data/world.json' with {type:'json'}

const world=new World(data),front=world.doors[2042],east=world.doors[2040]
const b=front.b,wall=edge(b.p,15),origin=wall.point(wall.length/2)
const u=(x,z)=>(x-origin.x)*wall.nz-(z-origin.z)*wall.nx
const point=(x,d)=>wall.point(wall.length/2+x,d)
const hall=east.tenants.find(t=>t.name==='Эссен')
await warmRooms()

test('Кирова, 6. Свободный проход под порталом со стороны парковки',()=>{
  assert.equal(front.b,east.b)
  assert.equal(front.tenants.length,29)
  assert.ok(front.arcadeEntry===hall)
  assert.equal(b.doors.flatMap(d=>d.tenants).filter(t=>t===hall).length,1)
  for(const x of [81.5,83,85,87,88.5]){
    for(let i=0;i<78;i++){
      const p=point(x,.5+i*.225)
      assert.ok(!world.blocked(p.x,p.z,.41),JSON.stringify(p))
      assert.ok(world.retailWalk(p.x,p.z,.17),JSON.stringify(p))
    }
  }
  for(const x of [79,91.6]){
    const p=point(x,13)
    assert.ok(world.blocked(p.x,p.z,.31))
  }
})

test('У главного входа есть рама и навес. Вывеска кинотеатра у левого крыла',()=>{
  for(const detail of [true,false]){
    const group=new District(world)
    building(group,b,detail)
    const super8=group.signs.find(([text])=>text==='Super')
    assert.ok(super8&&u(super8[1],super8[3])< -30)
    const p=group.batches.get('plain').pos
    let letters=0
    for(let i=0;i<p.length;i+=3){
      const x=u(p[i],p[i+2])
      if(x>60&&x<80&&p[i+1]>15.5)letters++
    }
    assert.ok(letters>60)
  }
})

test('Из галереи и отдела можно вернуться к той же двери после сохранения',()=>{
  const game=(saved={})=>{
    const g=new Run({world,mobile:true,settings:{quality:0,auto:false},hint(){},sound:{fx(){},speak(){},stopVoice(){}}})
    g.load(true,saved)
    g.day=1;g.minutes=820
    return g
  }
  for(const d of [front,east]){
    const g=game()
    Object.assign(g.player,{x:d.x+d.nx*1.35,z:d.z+d.nz*1.35,ground:0,car:null})
    assert.equal(g.interaction?.[2]?.id,d.id)
    g.visit(d,hall)
    assert.equal(g.room.directory.length,72)
    g.save()
    const resumed=game(JSON.parse(JSON.stringify(g.runs)))
    assert.equal(resumed.door?.id,d.id)
    assert.ok(resumed.tenant===hall)
    const shop=resumed.room.portals.find(q=>q.tenant?.name==='Slavia')
    Object.assign(resumed.player,{x:shop.x,z:shop.z,ground:shop.ground})
    resumed.action()
    assert.ok(resumed.tenant===shop.tenant)
    resumed.save()
    const inside=game(JSON.parse(JSON.stringify(resumed.runs)))
    assert.equal(inside.lobby?.door?.id,d.id)
    inside.leave()
    assert.ok(inside.tenant===hall)
    inside.leave()
    assert.ok(!inside.room&&dist(inside.player,d)<4)
    assert.ok(!world.blocked(inside.player.x,inside.player.z,.34))
  }
})
