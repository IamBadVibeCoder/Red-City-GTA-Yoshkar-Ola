import test from 'node:test'
import assert from 'node:assert/strict'
import {World,along} from '../src/geo/index.js'
import {tyreSurface} from '../src/geo/tyre-surface.js'
import {shoeSurface} from '../src/geo/shoe-surface.js'
import {testDrive} from '../tools/vehicles-drive.mjs'
import data from '../public/data/world.json' with {type:'json'}
const w=new World(data)
const {flats,west,walk}=w.sites.semLots
const shop=w.segments[87468]
test('ЖК Семейный · граф проездов сохраняет выход на западную дорожку и обе стороны магазина',()=>{
  assert.equal(west.b,walk.a)
  assert.equal(west.a,shop.b)
  assert.equal(walk.r.type,'footway')
  assert.equal(walk.r.drive,false)
  assert.ok(west.len>100&&walk.len>100&&shop.len>119)
  assert.equal(w.nodes[west.b.id],west.b)
  assert.equal(w.network.component[flats.b.id],w.network.main)
  for(const s of [west,walk,shop,flats,w.segments[87467],...flats.b.links]){
    assert.ok(s.a.links.includes(s)&&s.b.links.includes(s))
    for(let u=0;u<s.len;u+=.34){
      const p=along(s,u)
      assert.ok(!w.structural(p.x,p.z,s.r.width*.5+.52),s.id+' '+u)
      assert.ok(w.layers.segments.at(p.x,p.z).includes(s))
    }
  }
})
test('Молодёжная · на парковках колёса и обувь попадают на твёрдое покрытие',()=>{
  for(const [s,t,d,material] of [[shop,26,6.1,'tar'],[shop,91,-6.1,'tar'],[shop,91,-10,'stone'],
    [west,44,-6,'tar'],[flats,70,6,'tar'],[w.segments[87358],54,-4,'tar']]){
    const p=along(s,t,d)
    assert.equal(w.courtSurface(p.x,p.z),material)
    assert.equal(shoeSurface({world:w},{ground:0},p.x,p.z),material)
    assert.equal(tyreSurface(w,p.x,p.z),'paved')
  }
})
test('Молодёжная · проезд водителя между дворами, магазинами и улицей',()=>{
  const fail=[]
  for(const [start,end] of [[87482,87468],[87468,west.id],[87468,52350],
    [52351,flats.id],[27238,flats.id],[27238,52352],[87416,west.id],[87468,87418]]){
    for(const [i,j] of [[start,end],[end,start]]){
      const s=w.segments[i],t=w.segments[j]
      const a=along(s,s.len*.49),b={...along(t,t.len*.56),radius:5},path=w.path(a,b)
      const r=testDrive(w,{a,b,path},{variant:i===start?0:2,rain:i===start?0:1,fixtures:true})
      if(!r.ok||r.peak!==0)fail.push([i,j,r.peak,r.reason])
    }
  }
  assert.deepEqual(fail,[])
})
