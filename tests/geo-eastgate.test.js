import {test} from 'node:test'
import assert from 'node:assert/strict'
import * as T from 'three'
import {World,along} from '../src/geo/index.js'
import {eastGate,eastPortals} from '../src/geo/bridge-gate.js'
import {District,building} from '../src/render/buildings.js'
import {bridgeGate,farBridgeGate} from '../src/render/bridge-gate.js'
import {DistrictBatch} from '../src/render/district-batch.js'
import data from '../public/data/world.json' with {type:'json'}

const w=new World(data)
test('All three archways align with mapped paths and have curved stone ceilings',()=>{
  assert.equal(w.sites.eastGate.id,10598)
  for(const i of [1122,49921,49922,49965,49966,49953,49954,29331]){
    const s=w.segments[i]
    for(let t=0;t<=s.len;t+=.129){
      const p=along(s,t)
      assert.ok(!w.blocked(p.x,p.z,.55),s.id+' '+t)
    }
  }
  for(const p of eastPortals){
    for(let t=p.back+.26;t<p.front;t+=.289){
      const c=eastGate.at(p.u,t)
      assert.ok(!w.blocked(c.x,c.z,.97))
      assert.ok(Math.abs(w.clearance(c.x,c.z,.001)-p.sill-p.r)<.002)
    }
    const mid=(p.back+p.front)/2
    for(const k of [-1,1]){
      const e=eastGate.at(p.u+k*p.r*.83,mid)
      const h=w.clearance(e.x,e.z,.025)
      assert.ok(h>p.sill&&h<p.sill+p.r*.6)
      assert.ok(w.solid(e.x,h+.13,e.z))
      assert.ok(!w.solid(e.x,h-.13,e.z))
      const q=eastGate.at(p.u+k*(p.r+.11),mid)
      assert.ok(w.blocked(q.x,q.z,.23))
    }
  }
  assert.ok(w.solid(eastGate.x,26,eastGate.z))
  assert.ok(!w.solid(eastGate.x,61,eastGate.z))
})
test('Eshkinina 10 retains the public door and routes both its entrance stair and switchback',()=>{
  const d=w.doors[1906],s=d.stairs
  const at=(u,v)=>({x:d.x+d.nz*u+d.nx*v,z:d.z-d.nx*u+d.nz*v})
  assert.equal(s.count,7)
  assert.equal(d.tenants[0].type,'library')
  for(let v=.839;v<=s.depth+.58;v+=.111){
    const p=at(0,v)
    assert.ok(!w.blocked(p.x,p.z,.8))
    if(v<s.depth){
      assert.ok(w.blocked(p.x,p.z,.58,0,true))
      assert.ok(!w.solid(p.x,1.5+w.floor(p.x,p.z),p.z))
    }
  }
  const exit=at(0,1.74)
  assert.equal(w.floor(exit.x,exit.z),s.height)
  let last=s.height
  const route=[[0,.806],[11.86,.806],[11.86,3.072],[3.1,3.072],[3.1,4.893]]
  for(let i=1;i<route.length;i++){
    const [x,z]=route[i-1],[u,v]=route[i]
    for(let j=0;j<=140;j++){
      const p=at(x+(u-x)*j/140,z+(v-z)*j/140)
      const y=w.floor(p.x,p.z)
      assert.ok(!w.blocked(p.x,p.z,.535),i+' '+j)
      assert.ok(y<=last+.002&&last-y<.011)
      last=y
    }
  }
  assert.equal(last,0)
})
test('Night accents stay off at noon and illuminate the same silhouette before and after midnight',()=>{
  for(const build of [bridgeGate,farBridgeGate]){
    const b=new DistrictBatch(),g=new T.Group()
    const update=build(b,w,g)||bridgeGate.lights(g)
    assert.ok(b.count>0&&b.pos.every(Number.isFinite))
    assert.ok(b.idx.length/3<(build===bridgeGate?16500:5500))
    update(720)
    assert.equal(g.children[0].visible,false)
    for(const minutes of [1185,77]){
      update(minutes)
      assert.equal(g.children[0].visible,true)
    }
  }
})
test('The high-rise, library, museum and adjacent gables use bounded finite geometry',()=>{
  for(const i of [13301,23118,13199,23653]){
    const counts=[]
    for(const detail of [false,true]){
      const d=new District(w)
      building(d,w.buildings[i],detail)
      let count=0
      for(const b of d.batches.values()){
        assert.ok(b.pos.every(Number.isFinite)&&b.tex.every(Number.isFinite))
        count+=b.idx.length/3
      }
      counts.push(count)
    }
    assert.ok(counts[0]>100&&counts[0]<counts[1]&&counts[1]<11000,i+' '+counts)
  }
})
