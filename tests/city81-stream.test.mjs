import test from 'node:test'
import assert from 'node:assert/strict'
import {Group,MeshBasicMaterial,Scene} from 'three'
import {AreaBatch} from '../src/render/area-surface.js'
import {Batch} from '../src/render/mesh.js'
import {Horizon,band} from '../src/render/visibility.js'

function sameGeometry(a,b){
  assert.deepEqual(a.boundingSphere,b.boundingSphere)
  assert.deepEqual(a.index.array,b.index.array)
  assert.deepEqual(Object.keys(a.attributes),Object.keys(b.attributes))
  for(const key of Object.keys(a.attributes)){
    const left=a.attributes[key],right=b.attributes[key]
    assert.equal(left.normalized,right.normalized)
    assert.equal(left.itemSize,right.itemSize)
    assert.deepEqual(left.array,right.array)
  }
}

test('Area triangles preserve holes, closing vertices and independently projected UVs on reuse',()=>{
  const shape={
    p:[-10,-7,11,-7,11,1,6,1,6,9,-10,9,-10,-7],
    holes:[[-8,-5,-8,0,-1,0,-1,-5,-8,-5],[1,1,1,4,3,4,3,1]]
  }
  const original=structuredClone(shape)
  const plain=new Batch(),stream=new AreaBatch()
  for(const batch of [plain,stream]){
    batch.horizontal(0x779944,shape,.08,4.7)
    batch.horizontal(0xdac682,shape,-.09,3.8)
  }
  assert.deepEqual(shape,original)
  sameGeometry(plain.geometry(),stream.geometry())
})

test('Large ground batches yield before publishing with Three.js normals, bounds and Uint32 indices intact',()=>{
  const batch=new AreaBatch(),target=new Group(),material=new MeshBasicMaterial()
  for(let i=0;i<16400;i++){
    const x=i*.28,z=3+(i%41)*.29,y=Math.sin(i)*.08
    batch.quad(0x898416,[x,y,z],[x+.25,y,z],[x+.25,y+.11,z+.55],[x,y,z+.45])
  }
  batch.idx.push(0,0,1)
  const reference=batch.geometry()
  assert.ok(reference.index.array instanceof Uint32Array)
  const steps=batch.buildSurface(material,target,false)
  let count=0,result
  while(!(result=steps.next()).done){
    count++
    assert.equal(target.children.length,0)
  }
  assert.ok(count>5)
  assert.equal(target.children.length,1)
  assert.equal(target.children[0],result.value)
  assert.equal(result.value.receiveShadow,true)
  assert.equal(result.value.castShadow,false)
  sameGeometry(reference,result.value.geometry)
})

test('Partial horizon cells stay hidden, resume without changing geometry and cancel on long moves',()=>{
  const trees=Array.from({length:1100},(_,i)=>({x:8+i%32*11,z:5+Math.floor(i/32)*10}))
  const world={
    near(x,z,r,field){
      if(x!==192||z!==192)return []
      if(field==='trees')return trees
      if(field==='areas')return [{type:'park',left:0,right:384,top:0,bottom:384,p:[0,0,384,0,384,384,0,384]}]
      return []
    }
  }
  const make=()=>{
    const h=new Horizon(new Scene(),world,band(250,300))
    h.plan({x:192,z:192},0)
    h.advance(0,false)
    assert.equal(h.cells.size,0)
    assert.equal(h.scene.children.length,0)
    assert.equal(h.pending.key,'0:0')
    return h
  }
  const moving=make(),old=moving.pending
  moving.plan({x:416,z:184},0)
  assert.equal(moving.pending,old)
  assert.equal(moving.queue[0].key,'0:0')
  let guard=200
  while(moving.queue.length&&guard-->0)moving.advance(0,false)
  assert.ok(guard>0)
  const full=new Horizon(new Scene(),world,band(250,300))
  full.plan({x:416,z:184},0)
  full.advance(Infinity,true)
  assert.equal(moving.scene.children.length,1)
  sameGeometry(moving.cells.get('0:0').children[0].geometry,full.cells.get('0:0').children[0].geometry)
  const jumped=make()
  jumped.plan({x:4600,z:0},0)
  assert.equal(jumped.pending,null)
  jumped.advance(Infinity,true)
  assert.equal(jumped.scene.children.length,0)
  assert.equal(jumped.cells.has('0:0'),false)
})
