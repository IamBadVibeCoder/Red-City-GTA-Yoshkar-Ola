import test from 'node:test'
import assert from 'node:assert/strict'
import {passSite,followTraffic} from '../src/life/pursuit-flow.js'
import {arrange} from '../tools/vehicles-priority.mjs'
import {passing} from '../src/life/passing.js'

test('Два наряда выбирают разные стороны. Для третьего места нет, при потере видимости план не действует',()=>{
  const {life,fleet}=arrange({count:4,units:3,lanes:2})
  const car={x:0,z:0,yaw:0,variant:0,driven:true}
  const p={...car,car,speed:13}
  Object.assign(life,{seen:true,wanted:5,time:1,player:p})
  for(const [i,c] of fleet.entries())Object.assign(c,{rank:i+1,z:15+i*8})
  const [a,b,c]=fleet
  const site=crew=>passSite(life,crew,p,-crew.z,14)
  assert.ok(site(a).x< -2)
  assert.ok(site(b).x>2)
  assert.equal(site(c),null)
  life.time+=.1
  assert.ok(site(a).x< -2)
  for(const state of [{search:21},{seen:false},{wanted:3}]){
    Object.assign(life,{search:0,seen:true,wanted:5},state)
    assert.equal(site(a),null)
  }
  Object.assign(life,{search:0,seen:true,wanted:5})
  a.siren=false
  assert.ok(site(c).x< -2)
})

test('Оба экипажа не могут одновременно закрыть передний просвет. Узкая улица не подходит для обгона',()=>{
  const {life,fleet:[a,b]}=arrange({count:4,units:2})
  const p={x:0,z:0,yaw:0,speed:14,car:{variant:0}}
  Object.assign(life,{seen:true,wanted:4,time:3})
  Object.assign(a,{x:-2.3,z:-8,rank:1})
  Object.assign(b,{x:2.3,z:-9,rank:2})
  assert.ok(passSite(life,a,p,8,15))
  assert.equal(passSite(life,b,p,9,15),null)
  life.world=arrange({count:2,width:2.92}).w
  assert.equal(passSite(life,b,p,-5,15),null)
})

test('Экипаж видит открытый между машинами коридор, сбрасывает скорость перед узким местом и держит строй',()=>{
  const {life,rows,fleet:[c]}=arrange({width:3.35})
  c.z=21
  for(const o of rows)passing(life,o,{x:o.x,z:-121},life.player)
  assert.ok(rows.every(o=>o.weave?.emergency))
  const blocked=followTraffic(life,c,null,.32,23,true)
  assert.ok(c.corridor)
  assert.ok(Math.abs(blocked.diff)<.02&&blocked.pace<15)
  for(const o of rows)o.x+=o.weave.shift
  const clear=followTraffic(life,c,null,.33,23,true)
  assert.ok(clear.pace>blocked.pace)
  assert.ok(Math.abs(clear.diff)<.02)
  const n={...c,z:11,speed:4,siren:true,police:true}
  life.cars=[c,n]
  const trailing=followTraffic(life,c,null,.02,25,true)
  assert.ok(!c.corridor&&trailing.pace<10)
  assert.ok(Number.isFinite(trailing.diff))
})

test('При встрече двух нарядов в тесноте задний ход выбирает только один водитель',()=>{
  const {life,fleet:[a,b]}=arrange({units:2})
  life.cars=[a,b]
  Object.assign(a,{z:0,speed:2.4})
  Object.assign(b,{z:-5.22,speed:1.75,yaw:Math.PI})
  for(const c of life.cars)followTraffic(life,c,null,0,9,true)
  assert.ok(!(a.reverse>life.time))
  assert.ok(b.reverse>life.time)
})
