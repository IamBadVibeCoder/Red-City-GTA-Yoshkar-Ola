import {test} from 'node:test'
import assert from 'node:assert/strict'
import {makeCar,poseCar,disposeCar} from '../src/vehicles/index.js'
import {streetOccupants,seatPose} from '../src/vehicles/passengers.js'
import {Batch} from '../src/render/mesh.js'
import {bucket} from '../src/vehicles/upholstery.js'
import {selection} from '../tools/seat-fit.mjs'
import {fit} from '../tools/backrest-fit.mjs'

test('Headrests clear hair, rear knees clear the seat in front, shoulders never pass through the back',()=>{
  let poses=0
  for(const entry of selection.filter(e=>['cab','van','cross','importLux','lorry','executive'].includes(e.key))){
    for(const job of [['Соня','Лида','Тоня'],[2,6,5]]){
      const r=fit(entry,job),p=r.peaks
      poses+=r.poses
      assert.ok(p.head<10&&p.back<15&&p.break<0&&p.knees<0,JSON.stringify(r))
    }
  }
  assert.equal(poses,220)
})

test('Upholstery fits exterior geometry budget and stitched rows stay in one finite batch',()=>{
  for(const full of [true,false])for(const rear of [true,false])for(const large of [true,false]){
    const b=new Batch()
    bucket(b,{x:-.37,y:.5,z:-.15},0x302d22,rear,large,full)
    const n=b.idx.length/3
    if(full)assert.ok(n>180&&n<1150,n)
    else assert.equal(n,60)
    for(const a of [b.pos,b.rgb,b.tex])assert.ok(a.every(Number.isFinite))
    assert.ok(b.idx.every(i=>i>=0&&i<b.pos.length/3))
  }
})

test('An in-car scene keeps the detailed seats with the doors shut, then restores the original body',()=>{
  for(const entry of selection){
    const c={...entry.shape,x:0,z:0,yaw:0,driven:true,hp:100,speed:5,passengers:1}
    const group=makeCar(c)
    const d=group.userData.vehicle
    try{
      poseCar(group,c,0)
      const source=d.body.geometry
      c.speaker='Соня';c.wheelAngle=.34
      poseCar(group,c,.09)
      streetOccupants(group,c,null,.09,.09)
      assert.ok(d.lounge?.panels.visible,entry.key)
      const [x,y,z,r,tilt,turn]=seatPose(d,c,0).wheel
      assert.deepEqual(d.viewWheel.position.toArray(),[x,y,z])
      assert.equal(d.viewWheel.scale.x,r)
      assert.equal(d.viewWheel.rotation.z,turn)
      assert.equal(d.viewWheel.rotation.x,tilt)
      poseCar(group,c,.13,0,true)
      streetOccupants(group,c,null,.13,.04)
      assert.ok(!d.lounge.panels.visible&&!d.viewWheel.visible,entry.key)
      delete c.speaker
      poseCar(group,c,.17)
      assert.equal(d.body.geometry,source,entry.key)
    }finally{disposeCar(group)}
  }
})
