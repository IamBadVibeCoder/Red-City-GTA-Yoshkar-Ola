import {test} from 'node:test'
import assert from 'node:assert/strict'
import * as T from 'three'
import {w,walkers,open,along,stream} from '../tools/city41/access-core.mjs'
const {District,building}=await import('../src/render/buildings.js')
const {silhouette}=await import('../src/render/visibility.js')
const {HorizonBatch}=await import('../src/render/horizon-roofs.js')
await walkers()

const ids=[12150,12887],corridor=w.segments[93066]
test('Зарубина, 42 и 44. Вход во двор открыт на тротуаре, над проходом остаются квартиры',()=>{
  const [a,b]=ids.map(i=>w.buildings[i])
  assert.deepEqual(a.p.slice(0,4),[-1202.3,-233.2,-1189.4,-243.4])
  assert.deepEqual(b.p.slice(8),[-1189.4,-243.4,-1202.3,-233.2])
  assert.equal(w.doors[1431].b,a)
  assert.deepEqual(w.doors[1431].tenants.map(t=>t.name),['Ozon','Сайт покупок'])
  assert.deepEqual(a.doors.map(d=>d.id),[1431,1432,6000,6001,6002,6003,7492,7549])
  assert.deepEqual(b.doors.map(d=>d.id),[6126])
  for(const id of [93065,93066,93067]){
    const s=w.segments[id]
    assert.ok(s.a.links.includes(s)&&s.b.links.includes(s))
    assert.ok(!s.r.drive&&!s.indoor)
    for(const offset of [-.9,-.45,0,.45,.9]){
      const n=Math.ceil(s.len/.08)
      for(let j=0;j<=n;j++){
        const p=along(s,s.len*j/n,offset)
        stream(p)
        assert.ok(open(p,0),[s.id,j,offset].join(' '))
        assert.equal(w.solid(p.x,1.81,p.z),false)
        if(s===corridor&&j>12&&j<n-12){
          assert.equal(w.solid(p.x,4.2,p.z),true)
          assert.equal(w.clearance(p.x,p.z,.33),3.72)
        }
      }
    }
  }
  for(const d of [1.71,-1.71]){
    const p=along(corridor,6,d)
    assert.ok(w.blocked(p.x,p.z,.33))
    assert.ok(w.solid(p.x,1.44,p.z))
  }
})

test('Оба фасада не перекрывают вид и движение через проход при смене детализации',()=>{
  const material=new T.MeshBasicMaterial({side:T.DoubleSide})
  const s=corridor
  for(const detail of [true,false,'far']){
    const g=new District(w)
    if(detail==='far'){
      const batch=new HorizonBatch()
      for(const id of ids)silhouette(batch,w.buildings[id])
      g.batches.set('far',batch)
    }else for(const id of ids)building(g,w.buildings[id],detail)
    const meshes=[]
    for(const [name,q] of g.batches){
      assert.ok(q.pos.every(Number.isFinite),name)
      if(!q.idx.length)continue
      const geometry=new T.BufferGeometry()
      geometry.setAttribute('position',new T.Float32BufferAttribute(q.pos,3))
      geometry.setIndex(new T.Uint32BufferAttribute(q.idx,1))
      const m=new T.Mesh(geometry,material)
      m.name=name
      meshes.push(m)
    }
    const hit=(p,y,dir,max)=>{
      const ray=new T.Raycaster(new T.Vector3(p.x,y,p.z),new T.Vector3(...dir),0,max)
      return ray.intersectObjects(meshes,false)[0]
    }
    for(const off of [-.88,0,.88])for(const dir of [1,-1]){
      const p=along(s,dir>0?-2:s.len+2,off),axis=[dir*s.dx,0,dir*s.dz]
      for(const y of [.5,1.77,2.52]){
        const block=hit(p,y,axis,s.len+4)
        assert.ok(!block,[detail,off,dir,y,block?.object.name,block?.distance].join(' '))
      }
      assert.ok(hit(p,4.8,axis,3.6))
    }
    for(const dir of [-1,1]){
      const p=along(s,s.len*.5,.15*dir)
      const wall=hit(p,1.63,[-dir*s.dz,0,dir*s.dx],2)
      assert.ok(wall&&wall.distance>1.24&&wall.distance<1.38)
      if(detail!=='far'){
        const ceiling=hit(p,1.72,[0,1,0],3)
        assert.ok(ceiling&&Math.abs(ceiling.distance-2)<.01)
      }
    }
    for(const m of meshes)m.geometry.dispose()
  }
  material.dispose()
})
