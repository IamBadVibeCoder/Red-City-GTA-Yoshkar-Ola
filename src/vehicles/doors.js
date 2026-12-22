import * as T from 'three'
import { Batch } from '../render/mesh.js'
import { paintMat, glassMat } from './materials.js'
import { specs } from './handling.js'
import {coachDoor} from './coach-doors.js'
import {opening} from './doorways.js'
import {vehicleWidth} from '../life/math.js'

// Doors are needed only during a stop. A single articulated assembly
// carries its inner trim, sill, glass and handle about the hinge.
function door(car,key,portal) {
  const side=key&1?1:-1
  const front=key<2
  const {hinge,w,h,top,low,edge}=portal
  const body=car.color??specs[car.variant||0].color
  const group=new T.Group()
  const b=new Batch(),g=new Batch()
  b.box(body,0,(low+h)/2,w*.5,.087,h-low,w)
  b.box(0x171b1f,-side*.05,(h+low+.054)/2,w*.5,.023,h-low-.054,w*.95)
  b.box(0x373436,-side*.08,h-.145,w*.5,.072,.054,w*.65)
  b.box(0x939597,side*.048,h-.128,w-.185,.027,.039,.159)
  b.box(0x161b1f,side*.05,low+.047,w*.5,.018,.062,w)
  b.box(0x15191a,0,h,w*.5,.096,.043,w)
  const a=front?.357:0, d=front?w-.041:w-.131
  function at(u,y) {
    return [-side*.111*y,h+(top-h)*y,u]
  }
  b.quad(body,at(0,0),at(.066,0),at(a+.064,1),at(a,1))
  b.quad(0x0f1315,at(w,0),at(w-.047,0),at(d-.046,1),at(d,1))
  b.box(body,-side*.112,top,(a+d)*.5,.047,.034,d-a)
  const opaque=new T.Mesh(b.geometry(),paintMat)
  opaque.castShadow=opaque.receiveShadow=true
  group.add(opaque)
  if(!(car.glassOut & 1<<key)) {
    g.quad(0x344248,at(.066,0),at(w-.047,0),at(d-.046,1),at(a+.064,1))
    group.add(new T.Mesh(g.geometry(),glassMat))
  }
  group.position.set(side*(edge+.023),0,hinge)
  return group
}

// Limit the sweep of the latch edge, including the raised trim.
// The wing mirror is much closer to the pivot than the latch.
function swingAngle(car,key,p){
  const max=key<2?1.064:1.238
  const room=car.doorMargins?.[key]
  if(!room)return max
  const width=vehicleWidth(car)*.5+room-Math.abs(p.mesh.position.x)-.026
  const distance=Math.hypot(p.portal.w,.073)
  if(width>=distance)return max
  return Math.min(max,Math.asin(width/distance)-Math.atan2(.073,p.portal.w))
}

export function poseDoors(data,car,dt) {
  if(!car.pickupDoors&&!data.swing)return
  data.swing??=[]
  for(let i=0;i<4;i++){
    const target=car.pickupDoors?.[i]&&Math.abs(car.speed)<1.9?1:0
    if(!target&&!data.swing[i])continue
    if(!data.swing[i]) {
      const portal=opening(data,i)
      if(!portal)continue
      const mesh=portal.edgeCurve?coachDoor(data,portal):door(car,i,portal)
      data.body.add(mesh)
      data.swing[i]={mesh,portal,progress:0}
      if(portal.edgeCurve&&data.deformed)data.damage=null
    }
    const p=data.swing[i]
    if(p.room!==car.doorMargins?.[i]||!p.angle){
      p.room=car.doorMargins?.[i]
      p.angle=swingAngle(car,i,p)
    }
    const dismount=car.driverTrip?.displaced&&car.driverTrip.key===i
    const speed=car.police&&car.uncrewed?5.36:dismount?4.264:2.81
    p.progress=T.MathUtils.clamp(p.progress+(target?speed:-3.67)*dt,0,1)
    p.mesh.visible=p.progress>0
    if(p.portal.edgeCurve)p.mesh.children[1].visible=!(car.glassOut&1<<i)
    p.mesh.rotation.y=(i&1?1:-1)*p.angle*p.progress*p.progress*(3-2*p.progress)
  }
}

export function disposeDoors(data){
  for(const unit of data.swing||[])unit?.mesh.traverse(o=>o.geometry?.dispose())
}
