import test from 'node:test'
import assert from 'node:assert/strict'
import {Run} from '../src/run.js'
import {World,dist} from '../src/geo/index.js'
import {targetFor} from '../src/geo/places.js'
import data from '../public/data/world.json' with {type:'json'}

const world=new World(data)
const game=()=>new Run({world,edition:true,mobile:true,settings:{quality:0,aim:true,auto:false},
  hint(){},sound:{fx(){},speak(){},stopVoice(){}}})

test('На каждой остановке можно сразу сделать шаг, не попав в знак или в полосу движения',()=>{
  const g=game()
  g.load(true,null)
  assert.ok(world.stops.length>=509)
  for(const point of world.stops){
    const q=targetFor(world,{point,type:'stop',label:point.name},g.player)
    assert.ok(g.travel(q),point.name)
    g.step(1/30,{})
    const p=g.player,label=point.name+' '+point.x+' '+point.z
    assert.ok(dist(p,q)<6,label)
    assert.ok(g.open(p.x,p.z),label)
    const lane=world.nearest(p.x,p.z,24,s=>s.r.drive)
    assert.ok(!lane||lane.d>lane.s.r.width*.5+.32,label)
    for(let i=0;i<8;i++){
      const a=i*Math.PI/4
      assert.ok(g.open(p.x+.17*Math.sin(a),p.z+.17*Math.cos(a)),label)
    }
  }
})

test('Старое сохранение внутри знака исправляется один раз, с сохранением денег и ориентации',()=>{
  const g=game()
  const stop=world.stops.find(s=>s.name==='Улица Транспортная'&&s.x===-1925.6)
  g.fixtures.refresh(stop)
  assert.equal(g.fixtures.at(stop.x,stop.z,.28)?.kind,'stop')
  g.load(true,{explore:{location:{x:stop.x,z:stop.z,yaw:1.04},money:7131}})
  assert.equal(g.money,7131)
  assert.equal(g.player.yaw,1.04)
  assert.ok(g.open(g.player.x,g.player.z))
  assert.ok(dist(stop,g.player)>.7)
  const first={...g.runs.explore.location}
  g.load(true,g.runs)
  assert.ok(dist(g.player,first)<.01)
  assert.equal(g.money,7131)
})
