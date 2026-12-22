import test from 'node:test'
import assert from 'node:assert/strict'
import {World,along,dist} from '../src/geo/index.js'
import {Fixtures} from '../src/destruction.js'
import {cases,sweep} from '../tools/city41/access-transit.mjs'
import data from '../public/data/world.json' with {type:'json'}

const world=new World(data,{consume:true})
test('Маршруты у сужений и поворотов не проходят сквозь ограды, фонари и светофоры',()=>{
  const fixtures=new Fixtures(world)
  assert.equal(new Set(cases.map(p=>p[2])).size,20)
  for(const row of cases){
    const [,ref,id,start]=row,key=ref+' '+start+' '+id
    const [,x,z]=id.split('_')
    fixtures.refresh({x:x/10,z:z/10})
    // Removing a fixture from the index must not make a route pass.
    assert.ok(fixtures.objects.get(id)?.hp>0,key)
    for(const preview of [true,false]){
      const report=sweep(world,row,{preview,margin:.04})
      assert.ok(report.complete&&report.n>80,key)
      assert.deepEqual(report.hits,[],key)
      if(id.startsWith('barrier_'))assert.equal(report.lifts[id],1,key)
    }
  }
})

test('У автовокзала 3-П проходит с открытой створкой и не срезает угол через тумбу',()=>{
  const gates=cases.filter(row=>row[2].startsWith('barrier_'))
  assert.equal(gates.length,2)
  for(const row of gates){
    for(const speed of [3,11.3])for(const hz of [15,60]){
      const report=sweep(world,row,{speed,hz,margin:.04})
      assert.equal(report.complete,true)
      assert.equal(report.lifts[row[2]],1)
      assert.deepEqual(report.hits,[])
    }
  }
})

test('У перенесённых щитов Мосолова и светофора Анциферова сохраняются ключи повреждений',()=>{
  const fixtures=new Fixtures(world)
  const s=world.segments[42456],keys=['light_-15451_-13810']
  let previous
  for(let i=0;i<4;i++){
    const p=along(s,6+i*2.52,s.r.width*.5+.55)
    fixtures.refresh(p)
    const key='fence_'+Math.round(p.x*10)+'_'+Math.round(p.z*10)
    keys.push(key)
    const panel=fixtures.objects.get(key)
    assert.ok(panel&&dist(p,panel)>1.5&&dist(p,panel)<1.9)
    if(previous)assert.ok(Math.abs(dist(panel,previous)-2.52)<.001)
    assert.equal(fixtures.at(panel.x,panel.z,.2),panel)
    previous=panel
  }
  fixtures.refresh({x:-1545.1,z:-1381})
  const signal=fixtures.objects.get(keys[0])
  assert.ok(signal&&dist(signal,{x:-1545.1,z:-1381})>1.3)
  assert.equal(signal.signal.x,-1540.6)
  assert.equal(signal.signal.z,-1375.8)
  const saved=keys.map((key,i)=>[key,i*6])
  fixtures.restore(saved)
  for(const [key,hp] of saved){
    const [,x,z]=key.split('_')
    fixtures.refresh({x:x/10,z:z/10})
    assert.equal(fixtures.objects.get(key)?.hp,hp,key)
  }
  assert.deepEqual(fixtures.snapshot(),saved)
})
