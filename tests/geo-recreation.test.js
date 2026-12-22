import {test} from 'node:test'
import assert from 'node:assert/strict'
import {World,contains,dist} from '../src/geo/index.js'
import {gamePoint,petrovFence,recreationClearance} from '../src/geo/recreation.js'
import {District} from '../src/render/buildings.js'
import {recreation} from '../src/render/recreation.js'
import data from '../public/data/world.json' with {type:'json'}
import catalogue from '../src/geo/recreation.json' with {type:'json'}

const world=new World(data)
const {recreation:items,playYards:yards}=world.sites
test('Playgrounds respect the source polygons, station markers and parking aisles',()=>{
  assert.equal(world.sourceSha256,catalogue.source)
  const original=items.filter(p=>!p.court)
  assert.equal(original.length,614)
  assert.equal(new Set(original.filter(p=>p.ref).map(p=>p.ref)).size,77)
  const fields=new Set(),grounds=new Set()
  for(const p of items){
    assert.ok(world.layers.recreation.at(p.x,p.z).includes(p))
    assert.ok(recreationClearance(world,p.x,p.z))
    if(p.area<0)continue
    const a=world.areas[p.area],field=p.width>8
    assert.equal(a.type,field?'pitch':'playground')
    assert.ok(contains(p.x,p.z,a))
    assert.ok(!world.parkingLane(p.x,p.z,.41))
    for(const k of [-.5,.5])for(const j of [-.5,.5]){
      const q=gamePoint(p,k*p.width,j*p.depth)
      assert.ok(contains(q.x,q.z,a),p.kind+' outside a'+a.id)
    }
    if(field)fields.add(a.id)
    else grounds.add(a.id)
  }
  assert.equal(fields.size,102)
  assert.equal(grounds.size,145)
  assert.equal(yards.length,68)
  assert.equal(items.filter(p=>p.area===2473).length,13)
  assert.equal(world.parking.filter(p=>dist(p,world.areas[2473])<52).length,31)
  for(const p of [...world.trees,...world.benches])if(p.yard!=null){
    assert.ok(contains(p.x,p.z,world.areas[p.yard]))
    assert.ok(!world.blocked(p.x,p.z,.37))
    assert.ok(!world.parkingLane(p.x,p.z,.49))
  }
})

test('Petrova 20 has two clear entrances and a five metre fence resolved at physical height',()=>{
  const p=items.find(q=>q.kind==='petrov')
  for(const [x,z,u,v] of petrovFence){
    const q=gamePoint(p,(x+u)*.5,(z+v)*.5)
    assert.ok(world.blocked(q.x,q.z,.23))
    assert.ok(world.solid(q.x,4.87,q.z))
    assert.ok(!world.solid(q.x,5.15,q.z))
    assert.ok(!world.blocked(q.x,q.z,.23,0,false,5.3))
  }
  for(const k of [-1,1]){
    for(let d=0;d<13;d+=.18){
      const q=gamePoint(p,k*14.55,k*d)
      assert.ok(!world.blocked(q.x,q.z,.88))
      assert.ok(recreationClearance(world,q.x,q.z,.18))
    }
  }
})

test('Every occupied tile produces finite geometry at both levels of detail',t=>{
  const tiles=new Set([...items,...yards].map(p=>Math.floor(p.x/128)+','+Math.floor(p.z/128)))
  for(const detail of [false,true]){
    let total=0,peak=0
    for(const key of tiles){
      const [i,j]=key.split(',').map(Number)
      const g=new District(world)
      const within=(x,z)=>Math.floor(x/128)===i&&Math.floor(z/128)===j
      recreation(g,i*128+64,j*128+64,within,detail)
      let n=0
      for(const batch of g.batches.values()){
        assert.ok(batch.pos.every(Number.isFinite))
        assert.ok(batch.rgb.every(Number.isFinite))
        assert.ok(batch.tex.every(Number.isFinite))
        assert.ok(batch.idx.every(k=>k>=0&&k*3<batch.pos.length))
        n+=batch.idx.length/3
      }
      assert.ok(n>0)
      total+=n
      peak=Math.max(peak,n)
    }
    t.diagnostic(JSON.stringify({detail,tiles:tiles.size,total,peak}))
  }
})
