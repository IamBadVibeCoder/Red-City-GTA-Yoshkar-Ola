import test from 'node:test'
import assert from 'node:assert/strict'
import {Fixtures} from '../src/destruction.js'
function gate(kind,hp){
  const sim=new Fixtures({})
  const o={kind,x:0,z:0,angle:0,sin:0,cos:1,id:'a',hp}
  sim.objects.set('a',o)
  return {sim,o}
}
test('Low speed stops at a gate, impacts break it, obstruction is removed and state survives',()=>{
  const {sim,o}=gate('barrier',38)
  const car={variant:0,speed:1}
  assert.ok(sim.at(1,0))
  assert.equal(sim.vehicle(car,0,1.7,0,1),true)
  assert.equal(o.hp,38)
  assert.equal(sim.vehicle(car,0,1.7,0,11),false)
  assert.equal(o.hp,0)
  assert.equal(sim.at(0,0),null)
  assert.equal(sim.vehicle(car,0,1.7,0,1),false)
  const other=new Fixtures({})
  other.restore(JSON.parse(JSON.stringify(sim.snapshot())))
  assert.equal(other.history.get('a'),0)
})
test('Ray blocked by intact glass, misses above or behind, passes after damage',()=>{
  const {sim,o}=gate('glass',18)
  const d={x:0,y:0,z:-1},p={x:.4,y:1.55,z:9}
  assert.equal(sim.trace(p,d,10).o,o)
  assert.equal(sim.trace({...p,y:3},d,10),null)
  assert.equal(sim.trace(p,{...d,z:1},10),null)
  assert.equal(sim.trace(p,d,6),null)
  sim.damage(o,24,d)
  assert.equal(sim.trace(p,d,10),null)
})
