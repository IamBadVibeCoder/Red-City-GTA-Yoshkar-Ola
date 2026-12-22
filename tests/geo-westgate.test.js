import {test} from 'node:test'
import assert from 'node:assert/strict'
import * as T from 'three'
import {World,along} from '../src/geo/index.js'
import {westPortal,bellPortal,apartmentPortal} from '../src/geo/shore-churches.js'
import {District,building} from '../src/render/buildings.js'
import {resurrectionChurch,trinityChurch,farResurrection,farTrinity} from '../src/render/shore-churches.js'
import {DistrictBatch} from '../src/render/district-batch.js'
import data from '../public/data/world.json' with {type:'json'}

const w=new World(data)
test('Riverbank paths through both former solid towers and the Trinity belfry are continuous',()=>{
  assert.equal(w.sites.resurrection.id,23783)
  assert.equal(w.sites.trinity.id,8930)
  for(const id of [1823,1824,72855,72859,72867,92979,92980,47523]){
    const s=w.segments[id]
    for(let i=0;i<=100;i++){
      const p=along(s,i*s.len*.01)
      assert.ok(!w.blocked(p.x,p.z,.49),id+' '+i)
    }
  }
  for(const portal of [westPortal,bellPortal,apartmentPortal]){
    const {x,z,at}=portal.frame
    assert.ok(!w.blocked(x,z,.729))
    assert.ok(Math.abs(w.clearance(x,z,.001)-portal.sill-portal.r)<.001)
    assert.ok(!w.solid(x,portal.sill+.338,z))
    assert.ok(w.solid(x,portal.sill+portal.r+.092,z))
    for(const k of [-1,1]){
      const p=at(k*(portal.r+.216),0)
      assert.ok(w.blocked(p.x,p.z,.225))
      assert.ok(w.solid(p.x,1.53,p.z))
    }
  }
  const walls=w.buildings.flatMap(b=>b.bankWalls||[])
  assert.equal(walls.length,8)
  for(const q of walls){
    const p=q.at(q.len*.5,0)
    assert.ok(w.blocked(p.x,p.z,.19))
    assert.ok(w.solid(p.x,q.h-.114,p.z))
  }
})
test('Landmark approaches retain both doors, and both church levels of detail are finite',()=>{
  for(const [id,near,far] of [[1978,resurrectionChurch,farResurrection],[1232,trinityChurch,farTrinity]]){
    const d=w.doors[id]
    assert.equal(d.tenants[0].type,'place_of_worship')
    for(let t=.836;t<4.2;t+=.152){
      const x=d.x+t*d.nx,z=d.z+t*d.nz
      assert.ok(!w.blocked(x,z,.75),id+' '+t)
    }
    const counts=[]
    for(const make of [near,far]){
      const batch=new DistrictBatch(),group=new T.Group()
      const light=make(batch,w,group)||make.lights(group)
      assert.ok(batch.pos.every(Number.isFinite)&&batch.tex.every(Number.isFinite))
      counts.push(batch.idx.length/3)
      light(1285)
      assert.ok(group.children[0].visible)
      light(720)
      assert.ok(!group.children[0].visible)
    }
    assert.ok(counts[0]<15000&&counts[1]<counts[0]*.45,counts)
  }
})
test('All western bank tile variants preserve finite coordinates and a bounded triangle budget',()=>{
  for(const b of w.buildings.filter(b=>b.shoreHouse||b.bankWalls)){
    for(const detailed of [true,false]){
      const g=new District(w)
      building(g,b,detailed)
      let count=0
      for(const m of g.batches.values()){
        assert.ok(m.pos.every(Number.isFinite)&&m.tex.every(Number.isFinite),b.id)
        count+=m.idx.length/3
      }
      assert.ok(count>0&&count<(detailed?8100:4800),b.id+' '+count)
    }
  }
})
