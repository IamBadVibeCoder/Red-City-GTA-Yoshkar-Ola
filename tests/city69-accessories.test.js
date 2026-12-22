import test from 'node:test'
import assert from 'node:assert/strict'
import {World} from '../src/geo/index.js'
import {makeRoom} from '../src/indoors/index.js'
import data from '../public/data/world.json' with {type:'json'}

const w=new World(data)
test('Small specialist stores retain individual layouts where surveyed. Other counters have a clear aisle',()=>{
  let fitted=0
  const keep=[]
  for(const d of w.doors)for(const t of d.tenants){
    if(t.type!=='tobacco'&&t.type!=='e-cigarette')continue
    const r=makeRoom(d,t)
    try{
      assert.ok(r.profile?.code,t.name)
      if(r.profile.code!=='accessories69'){
        keep.push(d.id)
        continue
      }
      fitted++
      for(const to of [r.exit,r.counter])for(let n=0;n<=40;n++){
        const z=r.start.z+(to.z-r.start.z)*n/40
        assert.ok(!r.blocked(0,z,.41),d.id+' '+z)
      }
      assert.equal(r.blocked(0,r.counter.z-1),true)
      assert.equal(r.blocked(r.clerk.x,r.clerk.z,.295),false)
      let triangles=0
      for(const m of r.scene.children)if(m.isInstancedMesh){
        assert.ok(m.instanceMatrix.array.every(Number.isFinite))
        triangles+=m.count*(m.geometry.index?.count??m.geometry.attributes.position.count)/3
      }
      assert.ok(triangles>400&&triangles<17500,String(triangles))
      if(d.id===9359){
        assert.equal(t.name,'Smoking Shop')
        assert.equal(r.profile.evidence,'analogue')
        assert.ok(r.width<5.4&&r.depth<6.55&&!r.profile.double)
      }
    }finally{r.dispose()}
  }
  for(const id of [1429,1697,2396,8015,8030,8060,8067,8143,8891,8894,8911])
    assert.ok(keep.includes(id))
  assert.ok(fitted>=30)
})
