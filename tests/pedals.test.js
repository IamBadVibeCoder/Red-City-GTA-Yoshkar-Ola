import assert from 'node:assert/strict'
import {test} from 'node:test'
import {headless} from '../tools/journey/controls.js'

test('Headless keyboard and overlapping braking contacts retain the direction of the press',()=>{
  const car={speed:3}
  const g={settings:{},player:{car}}
  headless(g)
  const input=g.input
  input.keys.add('KeyS')
  assert.equal(input.read().gas,-1)
  assert.equal(input.read().pedalStop,false)
  input.keys.clear()
  for(const key of ['brake','gas']){
    for(const id of [1,2])input.points.set(id,{key,brakeFor:car})
    assert.equal(input.brakingPedal,key)
    car.speed=0
    input.points.delete(1)
    assert.equal(input.read().pedalStop,true)
    input.clear()
    assert.equal(input.read().pedalStop,false)
  }
})

test('Dedicated brake only decelerates at every speed, including on bicycles',()=>{
  const car={speed:0}
  const g={settings:{separateReverse:true},player:{car}}
  headless(g)
  const input=g.input
  for(const speed of [-9,-.05,0,.01,4,36]){
    car.speed=speed
    input.holds.set(1,'brake')
    assert.equal(input.read().gas,0)
    assert.equal(input.read().pedalStop,true)
    input.clear()
  }
  input.holds.set(2,'reverse')
  assert.equal(input.read().gas,-1)
  input.clear()
  input.keys.add('KeyS')
  assert.equal(input.read().gas,-1)
  assert.equal(input.read().pedalStop,false)
  input.clear()
  g.player={scooter:{}}
  input.holds.set(1,'brake')
  assert.equal(input.read().gas,0)
  assert.equal(input.read().pedalStop,true)
  input.clear()
  input.holds.set(2,'reverse')
  assert.equal(input.read().gas,-1)
  assert.equal(input.read().pedalStop,false)
})

test('Keyboard R is opt-in and requires a fresh press after braking or coasting forward',()=>{
  let reloads=0,nudges=0
  const g={settings:{keyboardReverse:true},player:{car:{speed:6}},ui:{},hint(){nudges++},reload(){reloads++}}
  headless(g)
  const {input}=g
  const key=code=>input.onKey({code,target:{matches(){return false}},preventDefault(){}})
  key('KeyR')
  assert.equal(input.read().gas,0)
  key('KeyS')
  g.player.car.speed=0
  key('KeyR')
  assert.equal(input.read().pedalStop,true)
  assert.equal(input.read().gas,0)
  input.keys.delete('KeyS')
  assert.equal(input.read().gas,0)
  key('KeyR')
  assert.equal(input.read().gas,-1)
  g.player.car.speed=-1
  key('ArrowDown')
  assert.equal(input.read().pedalStop,true)
  input.keys.delete('ArrowDown')
  assert.equal(input.read().gas,0)
  assert.equal(reloads,0)
  assert.equal(nudges,2)
  g.player.car=null
  key('KeyR')
  assert.equal(reloads,1)
  key('KeyS')
  assert.equal(input.read().forward,-1)
})

test('A brake on a hybrid computer cancels reverse held on the other input device',()=>{
  const g={settings:{separateReverse:true,keyboardReverse:true},player:{car:{speed:0}},ui:{},hint(){}}
  headless(g)
  const {input}=g
  input.holds.set(21,'reverse')
  assert.equal(input.read().gas,-1)
  input.onKey({code:'KeyS',target:{matches(){return false}},preventDefault(){}})
  assert.equal(input.holdingPedal,true)
  input.keys.delete('KeyS')
  assert.equal(input.read().gas,0)
  input.holds.set(35,'brake')
  input.onKey({code:'KeyR',target:{matches(){return false}},preventDefault(){}})
  input.holds.delete(35)
  assert.equal(input.read().gas,0)
})
