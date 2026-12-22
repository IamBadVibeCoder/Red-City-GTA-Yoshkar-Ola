import {spruceRows} from '../src/geo/recreation.js'
import test from 'node:test'
import assert from 'node:assert/strict'
import {World} from '../src/geo/index.js'
import {forestTile,trackWood} from '../src/geo/wood.js'
import {treeGeometry} from '../src/render/grove.js'
import grove from '../src/render/grove.json' with {type:'json'}
import data from '../public/data/world.json' with {type:'json'}
const world=new World(data)

test('The four indexed tree models have finite normals, wind weights, UVs and heights',()=>{
  assert.equal(grove.length,4)
  for(const entry of grove){
    const g=treeGeometry(entry)
    g.computeBoundingBox()
    assert.ok(g.boundingBox.min.y<0&&g.boundingBox.max.y>9&&g.boundingBox.max.y<11)
    assert.ok(g.index.array.every(v=>v>=0&&v<g.attributes.position.count))
    for(const a of Object.values(g.attributes))assert.ok(a.array.every(Number.isFinite))
    assert.ok(g.attributes.bend.array.some(k=>k===0)&&g.attributes.bend.array.some(k=>k===1))
    assert.ok(g.attributes.uv.array.every(v=>v>=0&&v<=1))
    g.dispose()
  }
})
test('Park tree collisions match the render positions after travelling across the city and back',()=>{
  const {plants}=forestTile(world,0,-2)
  assert.ok(plants.length>10)
  const p=plants.find(q=>!world.blocked(q.x,q.z,.23))
  assert.ok(p)
  assert.equal(world.solid(p.x,1.3,p.z),false)
  for(const q of [p,{x:2381,z:-341},p]){
    trackWood(world,q)
    if(q!==p)continue
    for(const t of plants){
      assert.ok(world.blocked(t.x,t.z,.32))
      assert.ok(world.blocked(t.x,t.z,.92,0,true))
      assert.ok(world.solid(t.x,1.15,t.z))
      assert.ok(!world.trunks.hit(t.x,t.z,.02,11))
    }
    assert.equal(forestTile(world,0,-2).plants,plants)
  }
})

test('Memorial spruce rows occupy their actual trunks without closing the central avenue',()=>{
  assert.equal(spruceRows.length,16)
  for(const p of spruceRows){
    const {plants}=forestTile(world,Math.floor(p.x/128),Math.floor(p.z/128))
    assert.equal(plants.filter(t=>t.x===p.x&&t.z===p.z&&t.kind===3).length,1)
    trackWood(world,p)
    assert.ok(world.trunks.hit(p.x,p.z,.23,1))
  }
  for(let i=8;i<96;i++)assert.equal(world.trunks.hit(-166.3+i*.94,-342.8+i*.34,.57,1),false)
})
