import {test} from 'node:test'
import assert from 'node:assert/strict'
import * as T from 'three'
import {World,along,dist} from '../src/geo/index.js'
import {targetFor} from '../src/geo/places.js'
import {District,building} from '../src/render/buildings.js'
import {bruges} from '../src/render/bruges.js'
import data from '../public/data/world.json' with {type:'json'}

const w=new World(data)
test('Брюгге · три сквозных проёма совпадают с пешими осями и арочными потолками',()=>{
  assert.deepEqual(w.sites.quayGates.map(q=>q.id),[49911,49906,49908])
  for(const gate of w.sites.quayGates){
    const s=w.segments[gate.id]
    assert.ok(s.r.passage&&!s.r.drive)
    const {front,back,frame,r,sill}=gate
    for(let i=0;i<80;i++){
      const d=(i+.5)*s.len/80,p=along(s,d)
      assert.ok(dist(p,frame.at(0,d-s.len))<1e-5)
      assert.equal(w.floor(p.x,p.z),0)
      assert.equal(w.blocked(p.x,p.z,.7),false)
      for(const u of [-.604,0,.604]){
        const v=frame.at(u,back+.182+(front-back-.364)*d/s.len)
        const y=sill+Math.sqrt(r*r-u*u)
        assert.ok(Math.abs(w.clearance(v.x,v.z,0)-y)<1e-5)
        assert.equal(w.solid(v.x,y-.047,v.z),false)
        assert.ok(w.solid(v.x,y+.048,v.z))
      }
    }
    for(const k of [-1,1]){
      const p=frame.at(r*k,(front+back)*.5)
      assert.ok(w.blocked(p.x,p.z,.13))
    }
  }
})

test('Брюгге · нет ложных стен и окон поперёк проходов на двух уровнях детализации',()=>{
  const front=new T.Group(),update=bruges(null,w,front)
  const mat=new T.MeshBasicMaterial({side:T.DoubleSide})
  const ray=new T.Raycaster()
  for(const detail of [false,true]){
    const g=new District(w),meshes=[]
    for(const b of w.buildings)if(b.quayRow||b.quayEnd||b.gatewayCollege)building(g,b,detail)
    let triangles=0
    for(const batch of g.batches.values()){
      const geo=batch.geometry()
      assert.ok(geo.attributes.position.array.every(Number.isFinite))
      triangles+=geo.index.count/3
      meshes.push(new T.Mesh(geo,mat))
    }
    assert.ok(triangles<(detail?45000:18000))
    for(const q of w.sites.quayGates){
      const {frame:f,back,front:outside}=q
      update(995,0,f.at(0,detail?0:100))
      const pieces=meshes.slice()
      front.traverseVisible(o=>{if(o.isMesh)pieces.push(o)})
      for(const u of [-.56,0,.56])for(const h of [.46,1.63,2.426]){
        const p=f.at(u,back-.28)
        ray.set(new T.Vector3(p.x,h,p.z),new T.Vector3(-f.s,0,f.c))
        ray.far=outside-back+3.46
        const hits=ray.intersectObjects(pieces,false)
        assert.ok(!hits.length,[q.id,u,h,detail,hits[0]?.distance])
      }
    }
    for(const m of meshes)m.geometry.dispose()
  }
  front.traverse(o=>{if(o.isMesh)o.geometry.dispose()})
  mat.dispose()
})

test('Брюгге · адрес кафе, доступ на верхнее крыльцо и общая дверь филиала на рынке',()=>{
  const d=w.doors[1963]
  assert.equal(d.tenants[0].name,'Простая еда')
  assert.equal(d.stairs.count,9)
  const dest=targetFor(w,{door:d,point:d,label:d.tenants[0].name},d)
  assert.ok(Math.abs(w.floor(dest.x,dest.z)-1.359)<.008)
  let prev=0
  for(let i=72;i>=6;i--){
    const p=d.stairs.at(0,i*.085),y=w.floor(p.x,p.z)
    assert.equal(w.blocked(p.x,p.z,.36,prev),false)
    assert.ok(Math.abs(prev-y)<.135)
    prev=y
  }
  assert.equal(prev,1.359)
  assert.equal(w.doors[2359].tenants.filter(t=>t.name==='Простая еда').length,1)
  assert.equal(w.doors[1417].b.addr,'Фестивальная улица, 75')
  assert.equal(w.doors[1417].tenants[0].name,'Детская школа искусств № 6')
})
