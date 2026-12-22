import {test} from 'node:test'
import assert from 'node:assert/strict'
import {Run} from '../src/run.js'
import {World} from '../src/geo/index.js'
import {trackWood} from '../src/geo/wood.js'
import {testDrive} from '../tools/vehicles-drive.mjs'
import {inspectCar} from '../tools/inspect-car.mjs'
import {collect,offers} from '../src/cab-desk.js'
import points from '../src/cab-stops.json' with {type:'json'}
import data from '../public/data/world.json' with {type:'json'}

const world=new World(data)
const make=()=>new Run({world,mobile:true,settings:{quality:0,aim:true,auto:false},
  hint(){},sound:{fx(){},speak(){},stopVoice(){}}})
test('Presenting documents resolves the stop once, issues a receipt and restores free travel',()=>{
  const g=make()
  for(const money of [2200,20,0]){
    assert.deepEqual(inspectCar(g,1,money),['stop','approach','offer'])
    assert.equal(g.canTravel,false)
    assert.equal(g.interaction[1],'papers')
    assert.equal(g.money,money)
    assert.equal(collect(g,offers(g)[0]),false)
    g.action()
    assert.equal(g.life.inspection.phase,'check')
    assert.equal(g.interaction,null)
    assert.equal(g.life.answerInspection(g.player),false)
    for(let i=0;i<145;i++)g.step(1/30,{})
    assert.equal(g.life.inspection,null)
    assert.equal(g.canTravel,true)
    assert.equal(g.life.wanted,0)
    assert.equal(g.money,Math.max(0,money-80))
    assert.equal(g.fines.length,1)
    assert.equal(g.fines[0].reason,'Повреждена остановка')
    assert.equal(g.fines[0].amount,Math.min(80,money))
    const after=make()
    after.load(true,structuredClone(g.runs))
    assert.equal(after.money,g.money)
    assert.deepEqual(after.fines,g.fines)
    assert.ok(!after.life.inspection)
  }
})
test('The acute fork approaching Novy Leskhoz leaves room for a wet turn past the lighting column',()=>{
  const a={x:606.16,z:5186.44},b={...points.find(p=>p.name==='Новый Лесхоз'),radius:8,kind:'stop'}
  const result=testDrive(world,{a,b,path:world.path(a,b)},{rain:1,fixtures:true,onRoad:(e,c)=>trackWood(world,c)})
  assert.ok(result.length>1400)
  assert.ok(result.ok)
  assert.equal(result.peak,0)
  assert.equal(result.hp,100)
  assert.equal(result.shifts,0)
})
