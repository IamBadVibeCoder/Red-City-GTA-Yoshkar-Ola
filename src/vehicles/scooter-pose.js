import {pushBack} from '../life/two-wheel.js'
import { helmetFor } from './ride-mesh.js'
import { Euler, Quaternion, Vector3 } from 'three'

// All targets are in the same frame as the exported Blender assembly.
// Front tyre, forks and handlebars share the same pivot as both grips.
const pos=new Vector3(),orientation=new Quaternion(),euler=new Euler()
const oldFirst=new Quaternion(),oldMiddle=new Quaternion(),oldLast=new Quaternion()
const up=new Vector3(0,1,0),roll=new Vector3(0,0,1),axle=new Vector3(1,0,0)
const incline=new Quaternion()
export function pushOffset(s){
  return s.rider?(1-s.mount)*s.side*.51:0
}

export function poseScooter(group,n,t,solve,active=true){
  const leaving=n.unseated
  const s=n.scooter||leaving?.hold
  const {rig,bones:b,leg}=group.userData
  const motor=s?.kind==='motorcycle'
  const change=s?.handover
  const u=(leaving||change)?.progress??1
  helmetFor(group.userData,active&&motor&&(leaving?u<.471:!change||u>=.471),n.helmetPaint)
  if(!s||!active)return
  const bike=s.kind==='bicycle'
  const seat=motor||bike
  const speedway=s.model==='road',enduro=s.model==='enduro',trail=s.model==='trail'
  const height=bike?.89:speedway?.805:enduro?.859:.78
  const bend=seat?speedway?.48:trail?.39:motor?.295:.229:.088
  // Match the exact outgoing pose, then step away as the next rider
  // approaches the handlebars. The shared mesh stays on its tyres.
  const ease=f=>f<0?0:f>1?1:f*f*(3-2*f)
  const latch=leaving?1-ease((u-.021)/.326):change?ease((u-.468)/.381):1
  const scale=rig.scale,weight=s.mount*latch
  const side=pushOffset(s)
  const lean=s.lean*weight
  const grade=s.rimGrade??s.grade??0,lift=s.rimLift??s.deckLift??0
  const bob=.003*Math.sin(t*7.7+n.x)
  const speed=Math.min(1,Math.max(0,s.speed/4))
  const pivot=b.torso
  const blend=(base,goal)=>base+weight*(goal-base)
  // A stopped rider slides forward off the saddle or lowers one shoe
  // from the deck. Solve the hip height for this actor's actual leg
  // lengths so the planted foot reaches the road on shorter models too.
  const pushing=s.pushing||0
  const brace=!motor&&s.ai?(s.footDown||0):pushing
  const rest=seat?(height+.146+bob-.041*s.footDown)/scale.y:leg.root+(.122+bob-.023*speed)/scale.y
  const floor=leg.thighLength+leg.shinLength-b.thighL.position.y+.047/scale.y
  const target=rest+brace*Math.min(0,floor-rest)-(seat?.021*pushing:0)
  pivot.position.set(
    blend(pivot.position.x,-target*Math.sin(lean)+.006*Math.sin(t*.82)-.058*brace*(seat?1-pushing:1)),
    blend(pivot.position.y,target*Math.cos(lean)),
    blend(pivot.position.z,seat?bike?.16-.179*brace:.131:.033-.012*speed))
  orientation.setFromEuler(euler.set(-bend-.075*speed,(seat?0:-.15)-s.turn*.47,lean*1.11,'ZXY'))
  if(grade||lift){
    incline.setFromAxisAngle(axle,grade)
    orientation.premultiply(incline)
    pivot.position.multiply(scale).applyAxisAngle(axle,grade*weight).divide(scale)
    pivot.position.y+=lift*weight/scale.y
  }
  pivot.quaternion.slerp(orientation,weight)
  b.head.rotation.x+=weight*(bend+.038*speed-b.head.rotation.x)
  b.head.rotation.y+=weight*((seat?0:.13)-s.turn*.38-b.head.rotation.y)
  if(s.ai&&s.lookDoor)b.head.rotation.y+=s.lookDoor*latch
  function aim(a,b,c,amt,x,y,z){
    if(amt<=0)return
    if(amt<1){
      oldFirst.copy(a.quaternion)
      oldMiddle.copy(b.quaternion)
      oldLast.copy(c.quaternion)
    }
    if(grade||lift){
      pos.applyQuaternion(incline)
      pos.y+=lift
      orientation.premultiply(incline)
    }
    pos.z+=pushBack(s)
    pos.y-=.014
    solve(pivot,a,b,c,pos.divide(scale),orientation,x,y,z)
    if(amt<1){
      a.quaternion.slerp(oldFirst,1-amt)
      b.quaternion.slerp(oldMiddle,1-amt)
      c.quaternion.slerp(oldLast,1-amt)
    }
  }
  // Narrow upright bars let elbows drop back toward the ribcage.
  // While walking alongside the deck, the outer arm needs clearance.
  const tucked=seat?0:weight,elbowRoll=lean*tucked
  const cos=elbowRoll?Math.cos(elbowRoll):1,sin=elbowRoll?Math.sin(elbowRoll):0
  for(const sign of [-1,1]){
    const suffix=sign>0?'R':'L'
    if(seat){
      const planted=sign<0?s.footDown:pushing
      const angle=sign>0?s.crank:s.crank+Math.PI
      pos.set(sign*(bike?.133:.234),bike?.409+.164*Math.sin(angle):.399,
        bike?.148+.164*Math.cos(angle):.136)
      pos.y+=(.095-pos.y)*planted
      pos.z+=(.034-pos.z)*planted
      pos.x+=sign*(bike?.161:.094)*planted
      orientation.setFromEuler(euler.set(bike?.09*Math.sin(angle):-.093,sign*-.09,lean,'ZXY'))
    }else{
      pos.set(sign*.043,.263,sign>0?.202:-.067)
      if(sign<0){
        pos.x-=.203*brace
        pos.y-=.168*brace
        pos.z+=.1*brace
      }
      orientation.setFromEuler(euler.set(0,sign>0?-.44:.029,lean,'ZXY'))
    }
    // While backing up, stride follows actual wheel travel. Keep the
    // scooter rider's right shoe on the deck; seated riders alternate.
    if(pushing&&(seat||sign<0)){
      const step=-s.roll*2*Math.PI/(motor?.79:.94)+(sign>0?Math.PI:0)
      pos.z-=.14*Math.sin(step)*pushing
      pos.y+=.072*Math.max(0,-Math.cos(step))*pushing
    }
    pos.applyAxisAngle(roll,lean)
    aim(b['thigh'+suffix],b['shin'+suffix],b['foot'+suffix],weight,sign*(seat?.24:.18),0,-1)
    const hold=sign===s.side
    const grip=motor?.331:bike?.292:.234
    const handle=sign*(grip-(hold?.337*(1-weight):0))
    const neck=seat?(motor?-.47:-.39):-.412
    const bar=bike?(trail?1.018:1.112):motor?(enduro?1.124:speedway?.987:1.091):1.222
    const front=bike?(trail?-.402:-.332):motor?(enduro?-.332:speedway?-.417:-.343):-.249
    pos.set(handle,bar+.027,front-neck-.013).applyAxisAngle(up,-s.turn)
    pos.z+=neck
    pos.applyAxisAngle(roll,lean)
    pos.x+=side
    // Offset wrist from the grip by the length of the fingers.
    pos.z+=.057
    orientation.setFromEuler(euler.set(1.38,sign*.15-s.turn,sign*-.09,'YXZ'))
    const x=sign*(.91-.568*tucked),y=-.76-.24*tucked
    const hands=leaving?latch:change?ease((u-(sign===change.side?.413:.541))/.227):1
    aim(b['arm'+suffix],b['fore'+suffix],b['hand'+suffix],hands*(hold?1:s.mount),
      x*cos-y*sin,x*sin+y*cos,.36+.26*tucked)
  }
  if(leaving){
    const away=Math.sin(Math.PI*ease(u/.69))
    const lean=away*(leaving.stagger?.247:.148)*leaving.end.side
    pivot.rotation.z-=lean
    pivot.rotation.x+=away*(leaving.stagger?.277:.123)
    pivot.position.y-=away*(leaving.stagger?.217:.09)
    b.armL.rotation.z-=away*.762
    b.armR.rotation.z+=away*.762
  }else if(change){
    const reach=Math.sin(Math.PI*ease((u-.122)/.73))
    pivot.rotation.x-=.235*reach
    pivot.rotation.z-=change.side*.135*reach
    const leg=change.side>0?'R':'L'
    b['thigh'+leg].rotation.x+=reach*.721
    b['shin'+leg].rotation.x-=reach*.77
  }
}
