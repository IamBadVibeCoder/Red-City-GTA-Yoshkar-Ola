import test from 'node:test'
import assert from 'node:assert/strict'
import {catalogue} from '../src/garage.js'
import {makeCar,poseCar,disposeCar} from '../src/vehicles/index.js'
import {repairCar} from '../src/vehicles/damage.js'

const car=(entry)=>({...entry.shape,hp:100,x:0,z:0,yaw:0,speed:0,driven:true,owned:true})
const windowY=(data,index)=>data.glass.geometry.attributes.position.getY(index)

test('Only the approached pane slides down in all garage vehicles and the original glass returns on departure',()=>{
  for(const entry of catalogue){
    const c=car(entry),g=makeCar(c),other=makeCar(car(entry))
    const data=g.userData.vehicle,shared=other.userData.vehicle.glass.geometry
    let time=0
    const step=()=>poseCar(g,c,time+=1/30)
    for(const side of [-1,1]){
      const key=side<0?0:1
      c.inspectorSide=side
      step()
      const pane=data.pane
      assert.equal(pane.key,key)
      assert.equal(pane.source,shared)
      assert.notEqual(pane.copy,shared)
      const index=pane.indices[0],top=shared.attributes.position.getY(index)
      assert.ok(windowY(data,index)<top)
      for(let i=0;i<16;i++)step()
      assert.equal(pane.amount,1)
      const y=windowY(data,index)
      assert.ok(y>pane.corners[1][1]&&y<pane.corners[1][1]+.05,entry.key)
      const previous=shared.attributes.position,now=pane.copy.attributes.position
      for(let i=0;i<previous.count;i++){
        if(pane.indices.includes(i))continue
        assert.equal(previous.getY(i),now.getY(i))
      }
      assert.equal(shared.attributes.position.getY(index),top)
      c.inspectorSide=0
      for(let i=0;i<20;i++)step()
      assert.equal(data.pane,null)
      assert.equal(data.glass.geometry,shared)
    }
    disposeCar(other)
    disposeCar(g)
  }
})

test('Bullet damage, repairs, a swinging door and disposal cannot revive a previous pane',()=>{
  for(const entry of catalogue.filter(e=>['cab','van','importSedan','lorry','tipper'].includes(e.key))){
    const c=car(entry),g=makeCar(c),data=g.userData.vehicle
    c.inspectorSide=-1
    let t=0
    const step=()=>poseCar(g,c,t+=.1)
    step()
    const {source,copy}=data.pane
    let freed=0
    copy.addEventListener('dispose',()=>freed++)
    c.glassOut=1<<4
    c.hp=84
    c.damageRevision=1
    step()
    assert.equal(freed,1)
    assert.notEqual(data.pane.source,source)
    c.glassOut|=1
    c.damageRevision++
    step()
    assert.equal(data.pane,null)
    assert.notEqual(data.glass.geometry,source)
    repairCar(c)
    step()
    assert.equal(data.pane.source,source)
    c.pickupDoors=[1,0,0,0]
    step()
    assert.equal(data.pane,null)
    c.pickupDoors[0]=0
    for(let i=0;i<5;i++)step()
    assert.ok(data.pane)
    data.pane.copy.addEventListener('dispose',()=>freed++)
    disposeCar(g)
    assert.equal(freed,2)
  }
})
