import {test} from 'node:test'
import assert from 'node:assert/strict'
import {World} from '../src/geo/index.js'
import {point} from '../src/life/math.js'
import {heavySpecs} from '../src/vehicles/heavy-spec.js'
import data from '../public/data/world.json' with {type:'json'}
const w=new World(data)
const edge=n=>n.exit===true

test('OSM truck restrictions survive import and each lane fits the assigned class',()=>{
  const length=[0,0,0,0]
  for(const s of w.segments){
    assert.ok(Number.isInteger(s.freight)&&s.freight>=0&&s.freight<=3)
    if(!s.freight)continue
    length[s.freight]+=s.len
    const type=s.freight===1?heavySpecs.lorry:heavySpecs.tipper
    const clearance=Math.max(type.height,heavySpecs.bread.height)+.1
    assert.ok(s.r.drive&&!s.r.surface&&!s.r.passage)
    assert.ok(!['track','living_street','steps','path','footway'].includes(s.r.type))
    const offset=s.r.oneway?0:Math.min(2.1,s.r.width*.25)
    for(const dir of s.r.oneway?[1]:[-1,1]){
      const a=0,b=s.len
      for(let d=a;d<=b;d+=2.21){
        const {x,z}=point(s,d,dir*offset)
        assert.ok(!w.blocked(x,z,type.width*.5,0,true),s.id+' blocked')
        assert.ok(w.clearance(x,z,type.width*.5)>clearance,s.id+' ceiling')
      }
    }
  }
  for(const [id,street,weight] of [[786,'улица Карла Маркса',0],[8155,'Ленинский проспект',0],
    [8584,'улица Дружбы',1],[321,'улица Пушкина',2],[8026,'улица Карла Маркса',3]]){
    assert.equal(w.segments[id].r.name,street)
    assert.equal(w.segments[id].freight,weight)
  }
  assert.ok(length[1]>9000&&length[2]>210000&&length[3]>70000)
})
test('Each freight network connects to the city and allows forward progress to the map edge',()=>{
  for(const level of [1,2]){
    const all=w.segments.filter(s=>s.freight>=level),seen=new Set([all[0]])
    for(const s of seen)for(const n of [s.a,s.b]){
      for(const q of n.links)if(q.freight>=level)seen.add(q)
      if(edge(n))continue
      const dir=n===s.b?1:-1
      const incoming=dir<0&&s.r.oneway
      assert.ok(n.links.some(q=>{
        if(q===s||q.freight<level)return false
        const sign=n===q.a?1:-1
        if(q.r.oneway&&(incoming?sign>0:sign<0))return false
        return dir*sign*(s.dx*q.dx+s.dz*q.dz)>-.48
      }),'stranded '+s.id)
    }
    assert.equal(seen.size,all.length)
  }
})
