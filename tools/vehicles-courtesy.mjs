import * as T from 'three'
import {Cast} from '../src/render/people.js'
import {catalogue} from '../src/garage.js'
import {makeCar,poseCar,disposeCar} from '../src/vehicles/index.js'
import {seatPose,streetOccupants} from '../src/vehicles/passengers.js'
import {crossingLook} from '../src/vehicles/attention.js'
import library from '../public/actors-v6.json' with {type:'json'}
import assert from 'node:assert/strict'

// Fixed view through the windscreen. The right hand leaves the steering
// wheel once, returns to its rim, then follows a full turn of the wheel.
// Measure in local body space to account for the car's animated roll.
const camera=new T.PerspectiveCamera(88,2,.04,26)
const cast=new Cast(library)
function inspect(entry,variant,quality){
  const c={...entry.shape,x:0,z:0,yaw:0,driverVariant:variant,passengers:1,hp:100,speed:0,wait:.51,brake:true}
  const group=makeCar(c)
  const data=group.userData.vehicle
  const pose=seatPose(data,c,0)
  camera.position.set(0,pose.y+.44,pose.z-2.95)
  camera.lookAt(0,pose.y+.44,pose.z)
  camera.updateMatrixWorld()
  const p={x:1,z:5,hp:100},n={x:-3.1,z:-5,hp:100,crossing:{phase:1,zebra:{}}}
  const life={player:p,people:[n],cars:[c]}
  let grip=0,high=0,frames=0,sweep=0,steady=0,prev=null,base=null,snap=0
  let face=Infinity,extension=0,left=0,roof=Infinity
  for(let i=0;i<48;i++){
    const t=i/30
    c.wheelAngle=i>36?.461*Math.sin(.527*(i-36)):0
    n.x+=.053
    life.time=t
    crossingLook(c,life,p,t)
    poseCar(group,c,t)
    streetOccupants(group,c,cast,t,1/30,camera,quality)
    group.updateMatrixWorld(true)
    const {actor,person}=data.crew[0]
    const b=actor.userData.bones
    const [x,y,z,r,tilt,turn]=seatPose(data,c,0).wheel
    const eye=data.body.worldToLocal(b.gazeL.getWorldPosition(new T.Vector3()))
    if(person.waveThrough>.8)frames++
    for(const s of [-1,1]){
      const wrist=b[s<0?'handL':'handR']
      const a=(s===1?.286:Math.PI-.286)+turn
      const contact=data.body.worldToLocal(wrist.localToWorld(new T.Vector3(0,-.071,-.011)))
      const target=new T.Vector3(x+r*Math.cos(a),y+Math.cos(tilt)*r*Math.sin(a),z+Math.sin(tilt)*r*Math.sin(a))
      if(s===-1){
        left=Math.max(left,target.distanceTo(contact))
        continue
      }
      if(!person.waveThrough)grip=Math.max(grip,target.distanceTo(contact))
      if(i<36){
        if(prev)snap=Math.max(snap,contact.distanceTo(prev))
        prev=contact
      }
      if(!base)base=contact
      if(person.waveThrough>.6){
        high=Math.max(high,contact.y-base.y)
        sweep=Math.max(sweep,Math.abs(contact.x-base.x))
        extension=Math.max(extension,contact.z-base.z)
        face=Math.min(face,eye.distanceTo(contact))
        const hand=data.body.worldToLocal(wrist.localToWorld(new T.Vector3(0,-.17,-.018)))
        const ceiling={tipper:2.828,lorry:2.214,bread:2.015,cross:1.672}[c.model]||data.spec.height||[1.42,1.51,1.981][c.variant]
        roof=Math.min(roof,ceiling-hand.y)
      }
      if(i>=34&&!person.waveThrough&&actor.userData.grip==='wheel')steady++
    }
  }
  disposeCar(group)
  return [quality,variant,entry.key,frames,steady,...[left,grip,high,sweep,extension,face,snap,roof].map(h=>Math.round(h*1000))]
}

console.log('profile actor model raised rest leftErr_mm rightErr_mm lifted_mm sweep_mm towardBody_mm face_mm delta_mm roof_mm')
for(const quality of [0,2])for(const vehicle of catalogue)for(const variant of [2,3,14,25,30]){
  const row=inspect(vehicle,variant,quality)
  console.log(...row)
  if(!process.argv.includes('--report')){
    assert.ok(row[3]>8&&row[4]>10)
    assert.ok(row[5]<9&&row[6]<9)
    assert.ok(row[7]>144&&row[8]>56&&row[9]>16)
    assert.ok(row[10]>187&&row[11]<61&&row[12]>39)
  }
}
