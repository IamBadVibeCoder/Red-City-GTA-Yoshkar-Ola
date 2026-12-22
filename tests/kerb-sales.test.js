import {test} from 'node:test'
import assert from 'node:assert/strict'
import {Run} from '../src/run.js'
import {World} from '../src/geo/index.js'
import {attendants,behindGlass} from '../src/kerb-sales.js'
import {streetMenu,streetOrder} from '../src/indoors/refreshment.js'
import {Cast} from '../src/render/people.js'
import library from '../public/actors-v6.json' with {type:'json'}
import archive from '../public/data/world.json' with {type:'json'}

const world=new World(archive)
const make=()=>{
  const g=new Run({world,mobile:true,settings:{quality:0,aim:true},hint(){},
    sound:{fx(){},speak(){},stopVoice(){}}})
  g.load(true,null)
  return g
}
test('Nine serving hatches, seven separate front doors and no entry via the back of the van',()=>{
  const g=make(),p=g.player
  const list=attendants(g)
  assert.equal(list.length,9)
  assert.equal(new Set(list.map(n=>n.variant)).size,9)
  let opens=0
  g.ui={streetFood(d){assert.equal(g.interaction[2],d);opens++}}
  for(const n of list){
    const d=n.window,a=d.streetCounter||d
    const place=v=>Object.assign(p,{x:a.x+a.nx*v,z:a.z+a.nz*v,hp:65})
    place(1.23)
    assert.equal(g.interaction[1],'streetFood')
    g.action()
    assert.equal(g.room,null)
    place(-.18)
    assert.notEqual(g.interaction?.[1],'streetFood')
    if(d.foodTruck)assert.notEqual(g.interaction?.[2],d)
    else{
      Object.assign(p,{x:d.x+d.nx*.82,z:d.z+d.nz*.82})
      assert.equal(g.interaction[1],'door')
      assert.equal(g.interaction[2],d)
    }
  }
  assert.equal(opens,9)
})

test('Staff keep their distance, read out the order, duck and suspend the sale through nearby gunfire',()=>{
  const g=make(),p=g.player
  const cast=new Cast(library)
  for(const n of attendants(g)){
    const d=n.window,a=d.streetCounter||d,t=d.tenants[0]
    Object.assign(p,{x:a.x+a.nx,z:a.z+a.nz,hp:30})
    g.t+=10;g.life.time+=10
    const at=()=>behindGlass(g,1/30,()=>{})
    at()
    assert.equal(n.task.kind,'listen')
    const item=streetMenu(d)[0]
    g.money=0
    assert.equal(streetOrder(g,d,t,item.id),undefined)
    assert.equal(n.bought,0)
    g.money=1000
    const sale=streetOrder(g,d,t,item.id)
    assert.ok(sale.gained>0)
    assert.equal(g.subtitle.speaker,'Продавец')
    assert.ok(g.subtitle.voice)
    g.t+=.82
    at()
    assert.equal(n.task.kind,'offer')
    const model=cast.create(n)
    for(const seatLOD of [0,1,2]){
      cast.pose(model,{...n,seatLOD},g.t,1/30)
      assert.ok(model.userData.variant>=40)
      const geom=model.userData.rig.geometry
      assert.ok(geom.getAttribute('position').count>0)
      for(const value of geom.getAttribute('color').array)assert.ok(Number.isFinite(value))
    }
    cast.dispose(model)
    g.life.gunfire(p)
    for(let i=0;i<15;i++)at()
    assert.equal(n.crouch,1)
    assert.notEqual(g.interaction?.[1],'streetFood')
    assert.equal(streetOrder(g,d,t,item.id,true),undefined)
    assert.equal(g.money,1000-item.price)
    g.t+=6;g.life.time+=6
    for(let i=0;i<20;i++)at()
    assert.equal(n.crouch,0)
    assert.equal(g.interaction[1],'streetFood')
  }
})
