import test from 'node:test'
import assert from 'node:assert/strict'
import {w,fixtures,walkers,stream,open,along,laneAt,headroom,dist} from '../tools/city41/access-core.mjs'
import {replay} from '../tools/city41/access-sim.mjs'
import {pavlenkoBends66,walkBends66} from '../src/geo/pavlenko-lanes66.js'
const {canFit}=await import('../src/life/road-space.js')
const {roofAt}=await import('../src/geo/climb-geometry.js')
const {District,building}=await import('../src/render/buildings.js')

function walk(a,b,id){
  const n=Math.max(1,Math.ceil(dist(a,b)/.067))
  for(let i=0;i<=n;i++){
    const p={x:a.x+(b.x-a.x)*i/n,z:a.z+(b.z-a.z)*i/n}
    stream(p)
    const h=w.floor(p.x,p.z)
    assert.ok(open(p,h)&&headroom(p,h,.33)>=1.82,[id,p.x,p.z].join(' '))
  }
}

test('Гаражи за Павленко, 11. Отсутствующий на старом контуре сквозной проход открыт до неба',async()=>{
  await walkers()
  const b=w.buildings[6512],lane=w.segments[91426]
  assert.equal(b.groundWings.length,2)
  assert.equal(b.volumes,b.groundWings)
  for(const id of [91425,91426,91427]){
    const s=w.segments[id]
    assert.ok(!s.r.drive&&s.a.links.includes(s)&&s.b.links.includes(s))
    walk(s.a,s.b,id);walk(s.b,s.a,id)
  }
  for(const [off,k]of [[1.14,0],[-1.14,1],[0,-1]]){
    const p=along(lane,lane.len/2,off)
    assert.equal(w.blocked(p.x,p.z,.12),k>=0)
    assert.equal(w.solid(p.x,1.63,p.z),k>=0)
    const roof=roofAt({world:w},p.x,p.z)
    assert.equal(roof?.id,k<0?undefined:'roof_6512_'+k)
  }
  for(const detail of [true,false]){
    const g=new District(w)
    building(g,b,detail)
    const roof=g.use('plain')
    assert.ok(g.use('workshop').idx.length>90&&roof.idx.length>=18)
    // Each roof triangle is entirely on one side of the open cut.
    for(let i=0;i<roof.idx.length;i+=3){
      const offset=roof.idx.slice(i,i+3).map(j=>
        (roof.pos[j*3+2]-lane.a.z)*lane.dx-(roof.pos[j*3]-lane.a.x)*lane.dz)
      assert.ok(offset.every(v=>v<-.65)||offset.every(v=>v>.65),offset.join(', '))
    }
  }
})

test('Остановочные знаки, перила и фонари остаются на месте, тротуары непрерывны',async()=>{
  await walkers()
  for(const [id,turns] of Object.entries(walkBends66)){
    const links=[w.segments[id],...w.segments.filter(s=>s.walkOrigin===Number(id))]
    assert.equal(links.length,turns.length+1)
    for(const [j,s]of links.entries()){
      assert.ok(s.a.links.includes(s)&&s.b.links.includes(s)&&!s.r.drive)
      if(j)assert.equal(links[j-1].b,s.a)
      walk(s.a,s.b,id);walk(s.b,s.a,id)
    }
  }
  for(const [x,z]of [[2551.8,-22.9],[2649.9,-356.3],[2995,260.4]]){
    assert.ok(w.stops.some(s=>s.x===x&&s.z===z))
    assert.ok(!w.blocked(x,z,.33))
  }
})

test('Улица Мичурина, выезд у Павленко, 38 и гаражи у Кирова. Габариты по оси и краям',async()=>{
  await walkers()
  const roads=new Set()
  for(const [,,,x,z] of pavlenkoBends66){
    const n=w.nodes.find(n=>n.x===x&&n.z===z)
    assert.ok(n)
    for(const s of n.links)if(s.r.drive)roads.add(s)
  }
  assert.ok(roads.has(w.segments[91336]))
  for(const s of roads){
    const steps=Math.ceil(s.len/.127),yaw=Math.atan2(s.dx,-s.dz)
    for(const dir of [-1,0,1]){
      const offset=dir?laneAt({world:w},s,dir):0
      for(let i=0;i<=steps;i++){
        const point=along(s,i*s.len/steps,offset)
        stream(point)
        assert.ok(canFit(w,{variant:2},point,yaw)&&!fixtures.at(point.x,point.z,1.05),s.id+' '+i)
      }
    }
  }
})

test('Улицы Кирова и Мира. Повороты в узких междурядьях с очередью на въезде и без неё',()=>{
  const junctions=[[32408,1,32398],[32409,-1,32399],[32401,-1,32400],[32401,-1,32411],
    [32401,1,32406],[32406,-1,32401],[32405,1,32574],[32576,1,32407],[92002,-1,92001],
    [44039,-1,44037],[44034,1,44035],[44035,1,44036],[44036,1,44037],[44036,1,44041]]
  for(const [i,d,next] of junctions){
    const s=w.segments[i],{x,z}=d>0?s.b:s.a
    for(const kind of ['sedan','van'])for(const queue of [true,false]){
      const attempt=replay([i,d,next,x,z,'yard',kind],kind,queue,false,false,18)
      assert.ok(attempt.initialFit&&attempt.ok&&attempt.stall<4,JSON.stringify(attempt))
    }
  }
})
