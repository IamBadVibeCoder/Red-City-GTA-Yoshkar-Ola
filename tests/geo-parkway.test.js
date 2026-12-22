import assert from 'node:assert/strict'
import {test} from 'node:test'
import * as T from 'three'
import {World,along,dist} from '../src/geo/index.js'
import {arcade} from '../src/geo/bruges-passages.js'
import {promenade,parkPoint,cycleAt} from '../src/geo/parkway.js'
import {District,building} from '../src/render/buildings.js'
import {parkway} from '../src/render/parkway.js'
import {Fixtures} from '../src/destruction.js'
import data from '../public/data/world.json' with {type:'json'}

const w=new World(data),park=w.sites.parkway

test('Воскресенский · три автомобильных пересечения свободны для обеих пешеходных дорожек',()=>{
  const f=new Fixtures(w)
  assert.equal(park.signs.size,6)
  assert.equal(park.lights.length+w.sites.innLights.length,37)
  assert.equal(park.arches.length,10)
  for(const off of [-1.56,-.63,0,2.4,3.1,3.804]){
    for(let i=0;i<2571;i++){
      const u=-310.66+i*.2,p=parkPoint(u,off>0?off+cycleAt(u)-3.092:off)
      f.refresh(p)
      assert.ok(!w.blocked(p.x,p.z,.356),[u,off])
      assert.ok(!f.at(p.x,p.z,.356),[u,off])
    }
  }
  for(const s of park.signs.values()){
    f.refresh(s)
    assert.equal(f.at(s.x,s.z,.105)?.kind,'sign')
  }
})

test('Воскресенский · места для отдыха остаются интерактивными и не попадают в посадки',()=>{
  const f=new Fixtures(w)
  assert.equal(park.seats.length,20)
  assert.equal(park.seats.filter(s=>s.mapped).length,3)
  assert.equal(park.seats.filter(s=>s.swing).length,4)
  for(const p of park.seats){
    f.refresh(p)
    const b=f.at(p.x,p.z,.085)
    assert.equal(b?.kind,'bench')
    assert.equal(b.angle,promenade.angle)
    assert.equal(w.near(p.x,p.z,1,'benches').filter(q=>dist(p,q)<.23).length,1)
    for(const k of [-.354,.354]){
      const q=parkPoint(p.u+k,p.v+.781)
      assert.ok(!w.blocked(q.x,q.z,.34)&&!f.at(q.x,q.z,.34))
      assert.ok(park.trees.every(t=>dist(q,t)>1.3))
    }
    if(!p.swing)continue
    for(const k of [-1,1]){
      const q=parkPoint(p.u+1.436*k,p.v)
      assert.ok(w.blocked(q.x,q.z,.11))
    }
    assert.ok(w.clearance(p.x,p.z,0)>2.17&&w.clearance(p.x,p.z,0)<2.21)
  }
  for(const t of [...park.trees,...park.shrubs])assert.ok(!w.retailWalk(t.x,t.z))
})

test('Брюгге · 26 размеченных мест во дворах за пешеходными воротами 3 и 4',()=>{
  const slots=w.parking.slice(7972,7998)
  assert.equal(slots.length,26)
  for(const p of slots){
    const c=Math.cos(p.yaw),s=Math.sin(p.yaw)
    for(const u of [-.91,.91])for(const v of [-2.29,0,2.29]){
      const x=p.x+u*c+v*s,z=p.z+u*s-v*c
      assert.ok(!w.blocked(x,z,.157,0,true))
      assert.ok(w.parkingLane(x,z))
    }
    // The bay beside a junction has a nearer perpendicular aisle at its rear.
    const lane=w.nearest(p.x+2.32*s,p.z-2.32*c,9)
    assert.ok([46327,46335,46336].includes(lane?.s.id))
  }
})

test('Воскресенский · офисы по официальным адресам не смешиваются с магазинами и танцевальной школой',()=>{
  assert.equal(w.doors[7538].tenants[0].name,'Акашево · коммерческая дирекция')
  assert.equal(w.doors[7538].b.addr,'Воскресенский проспект, 9')
  assert.equal(w.doors[7474].tenants[2].name,'Акашево · дирекция по персоналу')
  assert.equal(w.doors[7533].tenants[1].source,'export12')
  for(const t of w.prospect)assert.equal(t.type,'office')
  for(const d of [7539,7540]){
    const p=w.doors[d]
    assert.equal(p.tenants.length,0)
    assert.equal(p.theme,'office')
    assert.ok(p.estimated)
  }
})

test('Воскресенский · арка у № 15 свободна и в геометрии, и в физике',t=>{
  const f=arcade.frame,s=w.segments[arcade.id]
  assert.ok(s.r.passage&&!s.r.drive)
  for(let i=0;i<60;i++){
    const p=along(s,(i+.5)*s.len/60)
    assert.ok(dist(p,f.at(0,(i+.5)*s.len/60-s.len))<1e-4)
    assert.ok(!w.blocked(p.x,p.z,.615))
    assert.ok(Math.abs(w.clearance(p.x,p.z,0)-3.8)<.021)
  }
  const mat=new T.MeshBasicMaterial({side:T.DoubleSide}),ray=new T.Raycaster()
  for(const detail of [false,true]){
    const g=new District(w)
    for(const b of w.buildings)if(b.prospect)building(g,b,detail)
    parkway(g,1344,0,()=>true,detail)
    let triangles=0
    const meshes=[]
    for(const batch of g.batches.values()){
      const geo=batch.geometry()
      assert.ok(geo.attributes.position.array.every(Number.isFinite))
      triangles+=geo.index.count/3
      meshes.push(new T.Mesh(geo,mat))
    }
    assert.ok(triangles<(detail?59000:21400))
    t.diagnostic(JSON.stringify({detail,triangles}))
    for(const u of [-.548,0,.548])for(const h of [.46,1.63,2.426]){
      const p=f.at(u,arcade.back-.28)
      ray.set(new T.Vector3(p.x,h,p.z),new T.Vector3(-f.s,0,f.c))
      ray.far=arcade.front-arcade.back+3.46
      const hits=ray.intersectObjects(meshes,false)
      assert.ok(!hits.length,[u,h,detail,hits[0]?.distance])
    }
    for(const m of meshes)m.geometry.dispose()
  }
  mat.dispose()
})
