import {quarter} from '../vehicles/attendants.js'
import * as T from 'three'
import {vehicleWidth} from '../life/math.js'
import {heavyFor} from '../vehicles/heavy-spec.js'
import {fuelType} from '../vehicles/fuel.js'
import {Batch} from './mesh.js'

// Coordinates local to a parked car. A ray across the quarter panel
// accounts for flared arches, open beds and the taper of imported cars.
const probeMat=new T.MeshBasicMaterial({side:T.DoubleSide})
const fittings=new T.MeshStandardMaterial({vertexColors:true,metalness:.29,roughness:.43,side:T.DoubleSide})
export function attachment(w,model){
  const c=w.car,p=w.station.point,nozzle=p.nozzle
  const dx=nozzle.x-c.x,dz=nozzle.z-c.z,co=Math.cos(c.yaw),si=Math.sin(c.yaw)
  const outlet=new T.Vector3(dx*co+dz*si,nozzle.y,dz*co-dx*si)
  const side=Math.sign(outlet.x)||1
  const z=quarter(c)
  const x=vehicleWidth(c)*.5
  const y=heavyFor(c)?1.056:c.variant===2?.985:c.model==='sport'?.739:.817
  let cap=new T.Vector3(side*x,y,z),hit=false
  if(model){
    const skin=new T.Mesh(model.userData.vehicle.body.geometry,probeMat)
    for(const dy of [0,-.076,.046,-.158,-.218]){
      const ray=new T.Raycaster(new T.Vector3(2*side,y+dy-.015,z),new T.Vector3(-side,0,0),0,2-x*.62)
      const point=ray.intersectObject(skin,false)[0]?.point
      if(!point)continue
      cap=point;cap.y+=.015
      hit=true;break
    }
  }
  const grip=cap.clone().add(new T.Vector3(.283*side,-.068,0))
  const bottom=grip.clone().lerp(outlet,.51)
  bottom.y=Math.max(.157,.617-.167*grip.distanceTo(outlet))
  const lead=new T.Vector3(grip.x+.058*side,grip.y-.156,grip.z+.094)
  // Carry the slack around the attendant's near shin before letting
  // it fall towards the dispenser. Keep the lead inside the service bay.
  const length=Math.abs(outlet.x-grip.x)
  const turn=grip.clone().lerp(outlet,Math.min(.62,.67/Math.max(.1,length)))
  turn.z=grip.z+.237
  turn.y=bottom.y
  bottom.x=turn.x+(outlet.x-turn.x)*.58
  bottom.y+=.129
  bottom.z=grip.z+.132+(outlet.z-grip.z)*.44
  const joint=new T.Vector3(outlet.x-side*.125,outlet.y-.211,outlet.z)
  const curve=new T.CatmullRomCurve3([grip,lead,turn,bottom,joint,outlet])
  return {hit,side,cap,outlet,curve}
}

function nozzle(w,model){
  const {cap,side,curve}=attachment(w,model)
  const batch=new Batch()
  const color={regular:0x148158,diesel:0x343d48,premium:0xd54d2e}[fuelType(w.car)]
  function block(tint,dx,dy,length,height,width,offset=0){
    batch.box(tint,cap.x+dx*side,cap.y+dy,cap.z+offset,length,height,width)
  }
  block(0x202126,.004,0,.033,.138,.136)
  block(0xbdc3bd,.052,0,.092,.032,.031)
  block(0x22262b,.11,.016,.046,.09,.078)
  block(color,.184,.023,.131,.086,.055)
  block(0x15191d,.174,-.042,.016,.073,.043)
  block(0x181b1e,.231,-.083,.129,.012,.038)
  block(0x2d3034,.278,-.029,.039,.127,.056)
  block(0xf0f0d7,.178,.028,.052,.034,.057)
  block(0x90979b,.298,-.089,.046,.054,.053)
  for(const s of [-1,1])block(color,.272,-.028,.044,.091,.005,s*.031)
  const mesh=new T.Mesh(batch.geometry(),fittings)
  const hose=new T.Mesh(new T.TubeGeometry(curve,24,.019,7,false),new T.MeshStandardMaterial({color:0x202126,roughness:.58}))
  mesh.add(hose)
  mesh.position.set(w.x,0,w.z)
  mesh.rotation.y=-w.yaw
  const grip=new T.Vector3(cap.x+.264*side,cap.y-.021,cap.z)
  grip.applyQuaternion(mesh.quaternion).add(mesh.position)
  return {mesh,grip,dispose(){
    mesh.removeFromParent()
    mesh.geometry.dispose()
    hose.geometry.dispose()
    hose.material.dispose()
  }}
}

export function linkHose(view,g){
  const active=g.filling
  if(view.pumpJob===active)return
  view.hose?.dispose()
  view.pumpJob=active
  view.hose=null
  if(!active)return
  view.hose=nozzle(active,view.cars.get(active.car))
  view.scene.add(view.hose.mesh)
}

export function pumpLens(w,cam){
  const c=w.car,p=w.station.point.nozzle
  const {cap}=attachment(w)
  const co=Math.cos(c.yaw),si=Math.sin(c.yaw)
  const end=new T.Vector3(c.x+cap.x*co-cap.z*si,cap.y,c.z+cap.x*si+cap.z*co)
  const target=end.clone().lerp(p,.473)
  const nose=w.station.point.yaw
  const dir=Math.cos(nose-c.yaw)<0?-1:1
  const depth=3.65-.267*w.time/w.duration
  cam.position.set(target.x-dir*Math.sin(nose)*depth,1.714,target.z+dir*Math.cos(nose)*depth)
  cam.lookAt(target)
  cam.fov=52
  return depth
}
