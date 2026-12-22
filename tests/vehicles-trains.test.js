import test from 'node:test'
import assert from 'node:assert/strict'
import {Scene} from 'three'
import {Trains} from '../src/vehicles/trains.js'
import {createTrains,updateTrains} from '../src/life/trains.js'

// A fixture with the station alignment permits rendering checks without
// a canvas, a WebGL context, or loading every OSM building.
function fixture(){
  const scene=new Scene()
  const stock=new Trains(scene)
  const trains=createTrains({sites:{station:true},rails:[[-265,1817,-621.2,1369.5,-1000,894]]})
  const life={trains,cars:[],people:[],hooks:{},quality:1,time:0,player:{x:-614,z:1363}}
  const train=trains[0]
  const advance=seconds=>{
    for(let i=0;i<30*seconds;i++){
      life.time+=1/30
      updateTrains(life,life.player,1/30)
    }
    stock.update(life,life.time,.1)
  }
  return {scene,stock,life,train,advance}
}

test('Rolling stock reuses geometry, reverses lamps and unloads safely outside the visible range',()=>{
  const {scene,stock,life,train,advance}=fixture()
  advance(25)
  const [a,b]=stock.models,g=stock.data.geometries
  assert.equal(scene.children.length,2)
  assert.equal(a.body.geometry,b.body.geometry)
  assert.equal(a.body.visible,true)
  assert.equal(a.lights.geometry,g.front)
  assert.equal(b.lights.geometry,g.back)
  assert.equal(a.board.geometry,g.inbound)
  assert.equal(a.root.rotation.y,-train.coaches[0].yaw)
  for(const part of Object.values(g)){
    assert.ok(part.attributes.position.array.every(Number.isFinite))
    assert.ok(part.index.array.every(i=>i<part.attributes.position.count))
  }
  const lamp=stock.data.windows.emissive.r
  stock.update(life,life.time,1)
  assert.ok(stock.data.windows.emissive.r>lamp)
  const arrival=life.player
  life.player={x:arrival.x+162,z:arrival.z}
  stock.update(life,life.time)
  assert.equal(a.body.visible,false)
  assert.equal(a.middle.visible,true)
  assert.ok(g.middle.index.count<g.body.index.count/5)
  life.player={x:2200,z:-201}
  stock.update(life,life.time)
  assert.ok(scene.children.every(n=>!n.visible))
  advance(159)
  life.player=arrival
  stock.update(life,life.time)
  assert.equal(a.lights.geometry,g.back)
  assert.equal(b.lights.geometry,g.front)
  assert.equal(b.board.geometry,g.outbound)
  assert.equal(scene.children.length,2)
  let removed=0
  g.body.addEventListener('dispose',()=>removed++)
  stock.dispose()
  assert.equal(removed,1)
  assert.equal(scene.children.length,0)
  assert.equal(stock.data,null)
})

test('Only the platform side opens, then all doors close before the train departs',()=>{
  const {stock,train,advance}=fixture()
  advance(25)
  for(const [i,actor] of stock.models.entries()){
    const data=actor.doors
    assert.equal(data.progress,1)
    for(const leaf of data.leaves){
      const offset=data.geometry.attributes.position.getZ(leaf.first)-data.base[leaf.first*3+2]
      const expected=leaf.side===train.coaches[i].side?.641*leaf.opening:0
      assert.ok(Math.abs(offset-expected)<1e-5)
    }
  }
  advance(30)
  assert.ok(train.speed>0)
  assert.ok(stock.models.every(n=>n.doors.progress===0))
  stock.dispose()
})

test('Packed Blender railcar retains face winding, flat normals, colours, UVs and vertex order',async()=>{
  const {railMesh}=await import('../src/vehicles/trains.js')
  const {default:m}=await import('../src/vehicles/railbus.json',{with:{type:'json'}})
  const {Batch}=await import('../src/render/mesh.js')
  const {Color}=await import('three')
  const {p,f}=m,b=new Batch(),c=new Color()
  for(let i=0;i<f.length;i+=4){
    c.setHex(f[i])
    const offset=b.pos.length/3
    for(let j=1;j<=3;j++){
      const n=f[i+j]*3
      b.vertex(p[n],p[n+1],p[n+2],c)
    }
    b.idx.push(offset,offset+1,offset+2)
  }
  const legacy=b.geometry(),packed=railMesh(m)
  assert.deepEqual(packed.index.array,legacy.index.array)
  for(const name of ['position','normal','uv','color']){
    assert.deepEqual(packed.attributes[name].array,legacy.attributes[name].array)
  }
  assert.deepEqual(packed.boundingSphere,legacy.boundingSphere)
  legacy.dispose();packed.dispose()
})
