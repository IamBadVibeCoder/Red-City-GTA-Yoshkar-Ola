import {test} from 'node:test'
import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import {Group,MeshLambertMaterial,Vector3} from 'three'
import {DistrictBatch} from '../src/render/district-batch.js'
import {Cast} from '../src/render/people.js'
import {facadeChunks} from '../src/render/shadow-range.js'

const library=JSON.parse(readFileSync(new URL('../public/actors-v6.json',import.meta.url)))
const pass=mesh=>{
  const g=mesh.geometry,old={...g.drawRange},r=g.userData.depthRange
  for(let i=0;i<2;++i){
    mesh.onBeforeShadow(null,mesh,null,null,g)
    assert.deepEqual(g.drawRange,{start:r.from,count:r.count})
    assert.ok(r.from+r.count<=g.index.count)
    mesh.onAfterShadow(null,mesh,null,null,g)
    assert.deepEqual(g.drawRange,old)
  }
}

test('Actor shadows keep one skeleton and restore the colour draw range across outfits and poses',()=>{
  const cast=new Cast(library,true)
  const n={role:'Даня',x:0,z:0,yaw:0,speed:0,hp:100}
  const model=cast.create(n),rig=model.userData.rig
  const bones=rig.skeleton
  for(const outfit of [null,{coat:4,shirt:2,jeans:1,boots:2}])for(let weapon=0;weapon<5;weapon++){
    n.outfit=outfit
    cast.pose(model,n,2,.016,weapon)
    const g=rig.geometry
    assert.equal(rig.skeleton,bones)
    assert.ok(g.userData.depthRange.count<4500)
    assert.ok(g.drawRange.count>54000)
    assert.ok(g.index.array.every(v=>v<g.attributes.position.count))
    for(const a of Object.values(g.attributes))assert.equal(a.count,g.attributes.position.count)
    pass(rig)
  }
  cast.dispose(model)
})
test('Each facade quad appears once in a bounded cell even when a cornice crosses the edge',()=>{
  const city=new Group(),batch=new DistrictBatch(),material=new MeshLambertMaterial()
  for(let i=0;i<500;i++){
    batch.box(0xcc0022,2*i,4,0,1.96,2,.36)
    batch.box(0xff7733,2*i,3,0,.2,.04,.05)
  }
  const main=batch.build(material,city,true)
  main.userData.ownMaterial=true
  const unique=new Set(),v=new Vector3()
  facadeChunks(city)
  assert.ok(city.children.length>5)
  assert.equal(city.children.filter(m=>m.userData.ownMaterial).length,1)
  for(const child of city.children){
    const g=child.geometry
    assert.ok(g.userData.depthRange.count<g.index.count)
    pass(child)
    for(let i=0;i<g.index.count;i+=6){
      const o=g.index.array[i]
      assert.ok(!unique.has(o))
      unique.add(o)
      for(let j=0;j<4;j++)assert.ok(g.boundingBox.containsPoint(v.fromBufferAttribute(g.attributes.position,o+j)))
    }
  }
  assert.equal(unique.size*6,main.geometry.index.count)
})
