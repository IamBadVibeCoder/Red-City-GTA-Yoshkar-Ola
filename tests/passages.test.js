import test from 'node:test'
import assert from 'node:assert/strict'
import { World, along } from '../src/geo/index.js'
import { inspect, routesThrough } from '../tools/passages.mjs'
import data from '../public/data/world.json' with {type:'json'}
const world=new World(data)
test('Ураева, 4 — запад, север и восток в обоих направлениях, седан и фургон',()=>{
  const results=inspect(world,'local')
  assert.equal(results.four.length,12)
  assert.equal(results.passed,12)
  assert.equal(results.hits,0)
  assert.equal(results.four.filter(r=>r.hp!==100).length,0)
})
test('Ураева, 4 — арки имеют перекрытие, габарит фургона свободен на всём пути',()=>{
  const paths=routesThrough(world,true).filter(t=>t.dir===1)
  assert.equal(paths.length,3)
  for(const path of paths){
    const s=world.segments[path.id],m=along(s,s.len/2)
    assert.equal(world.clearance(m.x,m.z),3.8)
    for(let i=0;i<100;i++){
      const p=along(s,s.len*i/100)
      assert.equal(world.blocked(p.x,p.z,1.5),false)
    }
  }
})
import {Fixtures} from '../src/destruction.js'
test('Семёновка — секция рушится от попаданий или удара фургона, соседняя остаётся',()=>{
  const p={x:6136.60,z:-2320.58},next={x:6137.88,z:-2318.49}
  const fixtures=new Fixtures(world)
  fixtures.refresh(p)
  const hit=fixtures.at(p.x,p.z,.12)
  assert.ok(hit?.kind==='picket')
  const dx=hit.sin,dz=-hit.cos
  const origin={x:p.x-2*dx,y:1,z:p.z-2*dz},dir={x:dx,y:0,z:dz}
  const ray=fixtures.trace(origin,dir,4)
  assert.ok(ray?.o===hit)
  assert.equal(fixtures.damage(ray.o,39,dir),false)
  assert.equal(fixtures.damage(ray.o,39,dir),true)
  assert.equal(fixtures.at(p.x,p.z),null)
  assert.equal(fixtures.at(next.x,next.z)?.kind,'picket')
  const saved=fixtures.snapshot()
  fixtures.restore(saved)
  fixtures.refresh(p)
  assert.equal(fixtures.at(p.x,p.z),null)
  fixtures.restore()
  fixtures.refresh(p)
  assert.ok(fixtures.at(p.x,p.z))
  const car={variant:2,speed:9}
  assert.equal(fixtures.vehicle(car,origin.x,origin.z,hit.angle,car.speed),false)
  assert.equal(fixtures.at(p.x,p.z),null)
})
