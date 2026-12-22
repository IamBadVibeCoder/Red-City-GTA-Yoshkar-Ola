import * as T from 'three'
import {Cast} from '../src/render/people.js'
import {pathToFileURL} from 'node:url'
import {catalogue} from '../src/garage.js'
import {makeCar,poseCar,disposeCar} from '../src/vehicles/index.js'
import {seatPose,streetOccupants} from '../src/vehicles/passengers.js'
import library from '../public/actors-v6.json' with {type:'json'}
const camera=new T.PerspectiveCamera(88,2,.04,26)
const cast=new Cast(library)
export function inspect(entry,barber){
  const c={...entry.shape,x:0,z:0,yaw:0,driven:true,hp:100,speed:5,passengers:3}
  const group=makeCar(c)
  const data=group.userData.vehicle
  const pose=seatPose(data,c,0)
  camera.position.set(0,pose.y+.44,pose.z-2.95)
  camera.lookAt(0,pose.y+.44,pose.z)
  camera.updateMatrixWorld()
  const roof={tipper:2.828,lorry:2.214,bread:2.015,cross:1.672}[c.model]||data.spec.height||[1.42,1.51,1.981,1.49][data.variant]
  let palm=0,head=-1,boot=0,eyes=0
  for(const angle of [0,.45,-.45]){
    c.wheelAngle=angle
    poseCar(group,c,3)
    streetOccupants(group,c,cast,3+angle,1/30,camera,2,angle||barber?{car:c,barber}:null)
    group.updateMatrixWorld(true)
    const driver=data.crew[0].actor
    const {bones}=driver.userData
    const [x,y,z,r,tilt,turn]=seatPose(data,c,0).wheel
    for(const s of [-1,1]){
      const wrist=bones[s<0?'handL':'handR']
      const a=(s===1?.286:Math.PI-.286)+turn
      const contact=data.body.worldToLocal(wrist.localToWorld(new T.Vector3(0,-.071,-.011)))
      const target=new T.Vector3(x+r*Math.cos(a),y+Math.cos(tilt)*r*Math.sin(a),z+Math.sin(tilt)*r*Math.sin(a))
      palm=Math.max(palm,target.distanceTo(contact))
    }
    const eye=data.body.worldToLocal(bones.gazeL.getWorldPosition(new T.Vector3()))
    if(!angle)eyes=eye.y
    for(const [index,seat] of data.crew.entries()){
      const {rig}=seat.actor.userData
      rig.skeleton.update()
      rig.computeBoundingBox()
      const box=rig.boundingBox.clone().applyMatrix4(rig.matrix).applyMatrix4(seat.actor.matrix)
      head=Math.max(head,box.max.y)
      boot=Math.max(boot,Math.abs(box.min.y-seatPose(data,c,index).floor))
    }
  }
  disposeCar(group)
  return [entry.key,roof-head,eyes,palm,boot]
}
export const selection=[...catalogue,{shape:{variant:3,police:true},key:'police'},{shape:{variant:2,police:true,model:'patrolVan'},key:'patrolVan'}]
if(process.argv[1]&&pathToFileURL(process.argv[1]).href===import.meta.url){
console.log('model\tclearance_mm\teye_mm\twrist_error_mm\tsole_error_mm')
for(const entry of selection){
  const [key,...v]=inspect(entry)
  console.log(key,...v.map(k=>Math.round(k*1000)))
}
}
