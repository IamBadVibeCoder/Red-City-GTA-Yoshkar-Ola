import {test} from 'node:test'
import assert from 'node:assert/strict'
import * as T from 'three'
import {prepareLandmark,localSites,sources} from '../src/render/landmark-source.js'
import {restoreFacade} from '../src/render/prefetch.js'
import {DistrictBatch} from '../src/render/district-batch.js'
import {projectSurface} from '../src/render/town-materials.js'
import {facadeChunks} from '../src/render/shadow-range.js'
import {World} from '../src/geo/index.js'
import data from '../public/data/world.json' with {type:'json'}

const world=new World(data),sites=structuredClone(localSites(world))
test('Отдельный поток не изменяет геометрию, цвет, развёртку, тени и точки крепления циферблатов',()=>{
  let bytes=0
  for(const [key,build] of Object.entries(sources)){
    const payload=prepareLandmark(key,sites)
    const transfer=Object.values(payload.arrays).map(a=>a.buffer)
    bytes+=transfer.reduce((n,b)=>n+b.byteLength,0)
    const copy=structuredClone(payload,{transfer})
    const mat=new T.MeshBasicMaterial()
    const worker=restoreFacade(copy,mat)
    const root=new T.Group(),batch=new DistrictBatch(),faces=[]
    build(batch,world,new T.Group(),(walls,style=false)=>{
      faces.push({style,faces:walls.map(([w,...args])=>[[w.x,w.z,w.angle],...args])})
    })
    const mesh=batch.build(mat,root,true)
    projectSurface(mesh,4.05,key==='apostles'?'clock':true)
    if(!['cathedral','theatre'].includes(key))facadeChunks(root,Infinity)
    const sync=root.children[0].geometry
    assert.deepEqual(copy.clocks,faces,key)
    assert.equal(worker.geometry.index.count,sync.index.count,key)
    assert.deepEqual(worker.geometry.userData.depthRange,sync.userData.depthRange,key)
    for(const a of ['color','normal','uv','position','index']){
      const other=a==='index'?sync.index:sync.getAttribute(a)
      const current=a==='index'?worker.geometry.index:worker.geometry.getAttribute(a)
      assert.equal(current.normalized,other.normalized)
      assert.ok(Buffer.from(current.array.buffer,current.array.byteOffset,current.array.byteLength)
        .equals(Buffer.from(other.array.buffer,other.array.byteOffset,other.array.byteLength)),key+' '+a)
    }
    assert.ok(worker.geometry.boundingSphere.radius>5)
    assert.ok(worker.geometry.boundingSphere.radius<340)
    sync.dispose();worker.geometry.dispose();mat.dispose()
  }
  assert.ok(bytes<9e6)
})
test('Вид на Брюгге. Дальний и ближний планы и вечерние окна не меняются при переносе фасада в фон',async()=>{
  const {bruges,verges,prepareQuay}=await import('../src/render/bruges.js')
  const get=payload=>{
    const group=new T.Group()
    const update=bruges(null,world,group,null,payload)
    return player=>{
      update(992,15,player,.86)
      const meshes=[]
      group.traverse(o=>{
        if(!o.isMesh)return
        const g=o.geometry,mat=o.material
        meshes.push({arrays:[...Object.values(g.attributes),g.index].map(a=>Buffer.from(a.array.buffer,a.array.byteOffset,a.array.byteLength)),
          visible:o.parent.visible,tint:mat.emissive?.getHex()})
      })
      return meshes
    }
  }
  const prepared=prepareQuay(verges(world))
  assert.equal(prepared.length,4)
  const a=get(),b=get(structuredClone(prepared))
  for(const [x,z] of [[1521,90],[1228,-46],[1224,-102],[1195,35],[1146,133]]){
    const original=a({x,z}),updated=b({x,z})
    assert.equal(updated.length,original.length)
    for(let i=0;i<original.length;i++){
      assert.equal(original[i].visible,updated[i].visible)
      assert.equal(original[i].tint,updated[i].tint)
      original[i].arrays.forEach((v,j)=>assert.ok(v.equals(updated[i].arrays[j])))
    }
  }
})

test('Патриаршая площадь сохраняет свет и границы теней при подготовке в фоне',async()=>{
  const {pavingPlan,preparePaving,installPaving,square}=await import('../src/render/patriarch-paving.js')
  const payload=preparePaving(structuredClone(pavingPlan(world)))
  assert.equal(payload.length,2)
  const transfer=payload.flatMap(mesh=>Object.values(mesh.arrays).map(a=>a.buffer))
  assert.ok(transfer.reduce((n,a)=>n+a.byteLength,0)<4e6)
  const before=new T.Group(),after=new T.Group()
  const b=new DistrictBatch(),base=new T.MeshLambertMaterial()
  const light=square(b,world,before)
  b.build(base,before,true)
  facadeChunks(before,Infinity)
  const update=installPaving(after,base,structuredClone(payload,{transfer}))
  for(let i=0;i<2;i++){
    const a=before.children[i],b=after.children[i]
    assert.equal(a.castShadow,b.castShadow)
    assert.equal(a.receiveShadow,b.receiveShadow)
    assert.deepEqual(a.geometry.userData.depthRange,b.geometry.userData.depthRange)
    assert.deepEqual(a.geometry.index.array,b.geometry.index.array)
    for(const k of Object.keys(a.geometry.attributes)){
      assert.deepEqual(a.geometry.attributes[k].array,b.geometry.attributes[k].array)
      assert.ok(b.geometry.attributes[k].array.every(Number.isFinite))
    }
  }
  for(const time of [423,426,900,1070,1234]){
    light(time);update(time)
    assert.deepEqual(before.children[0].material.color,after.children[0].material.color)
  }
})
