import test from 'node:test'
import assert from 'node:assert/strict'
import {World,dist} from '../src/geo/index.js'
import {formerMedical,medicalPorches} from '../src/geo/medical65.js'
import {edge} from '../src/geo/blocks.js'
import {closedAt} from '../src/geo/opening-hours.js'
import {District} from '../src/render/buildings.js'
import {gradedBuilding} from '../src/render/grade-buildings.js'
import {updatedEntrance} from '../src/room-snapshot.js'
import data from '../public/data/world.json' with {type:'json'}

const w=new World(data),b=w.buildings[29860]

test('Медицинская, 11. Пять подъездов со двора, пять проёмов в торговом ряду и две общие двери',()=>{
  assert.equal(b.levels,9)
  assert.equal(b.doors.length,10)
  assert.equal(medicalPorches.length,5)
  for(const [j,[i,u,id]] of medicalPorches.entries()){
    const d=w.doors[id]
    assert.equal(d.porch.stairNo,j+1)
    assert.equal(d.b,b)
    assert.ok(dist(d,edge(b.p,i).point(u,.956))<.002)
    assert.ok(d.nz<-.99&&d.previousPorch.z< -767)
  }
  const shop=[9304,9247,7518,9305,2180].map(id=>w.doors[id])
  assert.deepEqual(shop.map(d=>d.tenants.map(t=>t.name)),[
    ['Йола-маркет','Сернурский сырзавод'],['Медведевское'],['Плёс'],['Здравсити'],['Ozon','Магнит']
  ])
  for(const d of shop){
    assert.equal(d.b,b)
    assert.ok(d.nz>.99)
    const p={x:d.x+d.nx*.82,z:d.z+d.nz*.82}
    assert.ok(!w.blocked(p.x,p.z,.38,w.floor(p.x,p.z)),d.id)
    assert.ok(w.floor(p.x,p.z)>.17)
  }
  assert.ok(Math.abs(dist(shop[1],shop[2])-11.208)<.02)
  const closed=(n,h,m=0,i=0)=>closedAt({day:3,minutes:h*60+m},shop[n],shop[n].tenants[i])
  assert.ok(!closed(0,12,59)&&closed(0,13,5)&&!closed(0,13,30))
  assert.ok(!closed(2,8)&&closed(2,20)&&closed(3,8)&&!closed(3,9))
  assert.ok(closed(4,8,35)&&!closed(4,8,35,1))
})

test('У сохранения с Плёсом и Ozon меняется только расположение входа',()=>{
  for(const [id,[x,z,name,type]] of formerMedical){
    const d=w.doors[id],data={location:{x,z},money:7510,inventory:{'Зефир':2}}
    assert.equal(updatedEntrance(w,data),data)
    const moved=updatedEntrance(w,{...data,interior:{x,z,id,name,type}})
    assert.deepEqual([moved.interior.id,moved.interior.name,moved.interior.type],[id,name,type])
    assert.ok(dist(d,moved.interior)<.01)
    assert.ok(dist(d,moved.location)<1.21)
    assert.equal(moved.money,data.money)
    assert.deepEqual(moved.inventory,data.inventory)
    assert.equal(updatedEntrance(w,moved),moved)
  }
})

test('Медицинская, 11. Тёмная и красная полосы над дверями, без дубликатов типовых вывесок',()=>{
  for(const detail of [false,true]){
    const g=new District(w)
    gradedBuilding(g,b,detail)
    const batches=[...g.batches.values()]
    assert.ok(batches.some(q=>q.pos.length>180))
    for(const q of batches)for(const v of [q.pos,q.rgb,q.tex])assert.ok(v.every(Number.isFinite))
    if(detail){
      const names=g.signs.map(v=>v[0].toLocaleLowerCase())
      for(const s of ['плёс','м  магнит','здравсити','йола-маркет','медведевское','сырзавод','быт химий кевыт']){
        assert.equal(names.filter(n=>n===s).length,1,s)
      }
    }
  }
})
