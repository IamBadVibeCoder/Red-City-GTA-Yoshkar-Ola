import {test} from 'node:test'
import assert from 'node:assert/strict'
import {PerspectiveCamera,Vector3} from 'three'
import {Cast} from '../src/render/people.js'
import {makeCar,poseCar,disposeCar} from '../src/vehicles/index.js'
import {seatPose,streetOccupants} from '../src/vehicles/passengers.js'
import {restrain} from '../src/vehicles/restraints.js'
import library from '../public/actors-v6.json' with {type:'json'}
import profiles from '../src/vehicles/restraints.json' with {type:'json'}

test('A shoulder and lap restraint can be worn on either side by each clothed actor',()=>{
  const cast=new Cast(library)
  const p={appearance:'Даня',seatLOD:0,hp:100,x:0,z:0,yaw:0}
  const keys=Object.keys(library.facePivots)
  assert.deepEqual(Object.keys(profiles),keys)
  for(const name of keys)for(const s of [-1,1]){
    const actor=cast.create(p),data=actor.userData
    data.skin=name
    restrain(actor,{x:s*.35})
    const belt=data.belt
    assert.ok(belt.visible&&belt.parent===data.bones.torso)
    const {position:a}=belt.geometry.attributes
    assert.ok(a.array.every(Number.isFinite))
    assert.ok(belt.geometry.index.count<930)
    // Fit over all sampled garment cross-sections, including the lap.
    for(const hip of [false,true]){
      const row=profiles[name][(s<0?1:3)+(hip?1:0)]
      for(let j=0;j<17;j++){
        const i=(hip?21*12:0)+j*12+6
        const x=(a.getX(i)+a.getX(i+1))/2,z=(a.getZ(i)+a.getZ(i+1))/2
        if(!j)assert.ok(x*s<0)
        if(j===16)assert.ok(x*s>0)
        assert.ok(z<row[j]*.001-.004,name+' garment penetration '+s+'/'+j)
      }
    }
    data.lod=2;restrain(actor,{x:s*.35})
    assert.equal(belt.visible,false)
    data.lod=1;restrain(actor,{x:s*.35})
    assert.equal(data.belt,belt)
    assert.equal(belt.visible,true)
    cast.dispose(actor)
  }
})

test('Through load transfer a driver holds the rim, passengers lean and settle without a lingering tilt',()=>{
  const cast=new Cast(library)
  const c={x:0,z:0,yaw:0,hp:100,speed:14,driven:true,variant:0,passengers:3,fares:['Соня',4,7],wheelAngle:0}
  const player={car:c,barber:{cut:1},outfit:{coat:1}}
  const camera=new PerspectiveCamera(88,2,.04,26)
  const group=makeCar(c)
  const data=group.userData.vehicle
  camera.position.set(0,1.204,-2)
  camera.lookAt(0,1.012,0)
  camera.updateMatrixWorld()
  const step=i=>{
    poseCar(group,c,i/30)
    streetOccupants(group,c,cast,i/30,1/30,camera,2,player)
    group.updateMatrixWorld(true)
  }
  let worst=0
  try{
    step(0)
    for(let i=1;i<=86;i++){
      if(i<=13){c.yaw+=.037;c.speed-=.41;c.brake=true;c.wheelAngle=.389}
      else{c.brake=false;c.wheelAngle=0}
      step(i)
      const [driver,passenger]=data.crew
      const {bones}=driver.actor.userData
      if(i===13){
        assert.ok(passenger.pitch>driver.pitch&&driver.pitch>.036)
        assert.ok(passenger.roll>driver.roll&&driver.roll>.013)
      }
      if(i===86){
        assert.ok(Math.max(Math.abs(passenger.pitch),Math.abs(passenger.roll))<.001)
      }
      const [x,y,z,r,tilt,turn]=seatPose(data,c,0).wheel
      for(const s of [-1,1]){
        const wrist=bones[s<0?'handL':'handR']
        const a=(s===1?.286:Math.PI-.286)+turn
        const actual=data.body.worldToLocal(wrist.localToWorld(new Vector3(0,-.071,-.011)))
        const desired=new Vector3(x+r*Math.cos(a),y+Math.cos(tilt)*r*Math.sin(a),z+Math.sin(tilt)*r*Math.sin(a))
        worst=Math.max(worst,actual.distanceTo(desired))
      }
    }
    assert.ok(worst<.006,'Palm drift '+worst)
  }finally{disposeCar(group)}
})
