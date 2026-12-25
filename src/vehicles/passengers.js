import {shadePassenger} from '../render/window-light.js'
import {balance,restrain} from './restraints.js'
import {deckPoint} from './deck.js'
import {carAttention} from './attention.js'
import {fareAt} from '../fares.js'
import * as T from 'three'
import {driverVariant} from '../life/fleet.js'
import {angle,clamp} from '../life/math.js'
import {solveLimb} from '../render/people.js'
import {placeSeated,reactSeated,restHands} from '../render/seated.js'
import {cabinMount} from './cabin.js'
import {visibleWheel} from './column.js'
import {layout} from './seat-layout.js'

const projection=new T.Matrix4(),frustum=new T.Frustum(),bounds=new T.Box3()
function view(camera,body){
  body.updateWorldMatrix(true,false)
  projection.multiplyMatrices(camera.projectionMatrix,camera.matrixWorldInverse)
  frustum.setFromProjectionMatrix(projection.multiply(body.matrixWorld))
}
function inView({x,y,z}){
  bounds.min.set(x-.26,y-.08,z-.21)
  bounds.max.set(x+.26,y+.898,z+.194)
  if(frustum.intersectsBox(bounds))return true
  bounds.min.set(x-.197,y-.473,z-.65)
  bounds.max.set(x+.197,y+.21,z-.143)
  return frustum.intersectsBox(bounds)
}

export function seatPose(data,car,index){
  return layout(data,car,index,data.cabin?.mount||data.spec.eye||cabinMount(car))
}

export function clearCrew(data){
  for(const seat of data.crew||[])if(seat)seat.cast.dispose(seat.actor)
  data.crew=null
}
function count(car,data){
  return clamp(Math.max((car.passengers||0)-(car.pendingSeats?0:car.waitingPassengers||0),
    (car.netSeats?.length||1)-1),0,data.heavy?1:3)
}
function vacant(car,index){
  if(car.netSeats?.[index])return false
  if(car.netSeats&&index>(car.passengers||0)-(car.pendingSeats?0:car.waitingPassengers||0))return true
  return !!(car.pendingSeats&1<<(index-1))
}
// The distant single mesh has only three silhouettes. Count occupied
// seats, not the last seat number, when a passenger leaves a gap.
export function visibleRiders(car){
  let n=car.transit?car.riders?.length||0:(car.passengers||0)-(car.waitingPassengers||0)
  if(car.netSeats)for(let i=1;i<car.netSeats.length&&n<3;i++){
    if(car.netSeats[i]&&(car.transit||i>(car.passengers||0)||car.pendingSeats&1<<(i-1)))n++
  }
  return clamp(Math.floor(n),0,3)
}
function resize(crew,n){
  while(crew.length>n){
    const seat=crew.pop()
    if(seat)seat.cast.dispose(seat.actor)
  }
}
function occupy(crew,i,pose,data,car,cast,time,dt,level,player,driver=false){
  const peer=!driver&&car.netSeats?.[crew===data.crew?i:i+1]
  const hero=driver?player?.car===car:peer?peer.local&&player?.passenger?.netRide:
    car.hired&&i===1&&player?.passenger===car
  const police=car.police&&!car.driven&&!car.borrowed&&!car.owned
  const identity=hero?{variant:driver?driverVariant(car):0,appearance:'Даня'}:driver?{variant:driverVariant(car)}:
    peer?{variant:peer.variant}:police?{variant:2}:fareAt(car.fares,i-(crew===data.crew?1:0))
  let seat=crew[i]
  if(seat&&(!!seat.person.police!==!!police||police&&seat.person.unit!==(car.unit||'dps')||seat.person.appearance!==identity.appearance||!driver&&seat.person.variant!==identity.variant)){
    seat.cast.dispose(seat.actor)
    seat=null
  }
  if(!seat){
    const person={x:car.x,z:car.z,yaw:0,speed:0,hp:100,seated:.47,seatLOD:level,
      ...identity}
    if(driver){
      person.motorist=true
      if(car.emergency&&!hero)person.crewVest=true
    }
    if(hero){person.outfit=player.outfit;person.barber=player.barber}
    if(police){person.police=true;person.unit=car.unit||'dps'}
    const actor=cast.create(person)
    data.body.add(actor)
    actor.userData.rig.castShadow=false
    crew[i]=seat={actor,person,cast}
  }
  const {actor,person}=seat
  actor.visible=true
  person.x=car.x
  person.z=car.z
  person.seatLOD=level
  if(hero){person.outfit=player.outfit;person.barber=player.barber}
  const place=driver?-1:i-(crew===data.crew?1:0)
  person.speaking=car.callFor>0&&car.cabinCall===place||
    (car.speakingSeat!=null?place===car.speakingSeat:!!(car.speaker&&car.speaker===person.appearance))
  person.speechClip=car.callFor>0&&car.cabinCall===place?car.callClip:car.speechClip
  person.inConversation=!!(car.speaker||car.speakingSeat!=null)
  person.distress=car.flinch>.13||car.fire||car.callFor>0
  carAttention(person,car,time,place,data.steer)
  if(person.tension>.33)person.distress=true
  person.expression=person.waveThrough>.25?'warm':null
  cast.pose(actor,person,time,dt)
  if(driver){
    pose.waveThrough=person.waveThrough
    pose.sweep=person.sweep
  }
  reactSeated(actor,person,dt)
  shadePassenger(actor,pose.x,place>0)
  if(!driver&&actor.userData.bones){
    const {torso,head}=actor.userData.bones
    torso.rotation.x+=.101
    head.rotation.x-=.085
  }
  if(car.flinch>0&&actor.userData.bones){
    const b=actor.userData.bones,side=pose.x>0?1:-1
    const recoil=Math.sin(Math.min(1,car.flinch)*Math.PI*.78)
    const lean=driver?.104:.278
    b.torso.rotation.x-=lean*recoil
    b.torso.rotation.z+=side*recoil*(driver?.044:.134)
    b.head.rotation.x+=.126*recoil
    if(!driver){
      const hand=side>0?'R':'L'
      b['arm'+hand].rotation.x+=.28*recoil
      b['fore'+hand].rotation.x+=1.03*recoil
    }
  }
  balance(seat,data,dt,driver)
  restrain(actor,pose)
  pose.scale/=actor.userData.rig.scale?.y||1
  placeSeated(actor,pose)
  // Resolve the lap after adjusting the leg lengths. Distant silhouettes
  // keep their cheaper pose; drivers and emergency gestures keep control.
  if(!driver&&level<2&&!(car.flinch>0)&&!person.distress){
    seat.gesture=clamp((seat.gesture||0)+dt*(person.speaking?4.7:-3.86),0,1)
    restHands(actor,seat.gesture)
  }
}

export function cabinOccupants(group,car,cast,time,dt,camera){
  const data=group?.userData.vehicle,cab=data?.cabin
  if(!cab||!cast||car.transit)return
  const n=count(car,data)
  data.driver.visible=false
  if(!n&&!cab.occupants)return
  const crew=cab.occupants??=[]
  resize(crew,n)
  if(camera&&n)view(camera,data.body)
  for(let i=0;i<n;i++){
    const driver=cab.hired&&i===0
    const pose=seatPose(data,car,driver?0:i+1)
    if(driver){
      // The detailed dashboard has a different column to the street LOD.
      // Put the actual driver's palms on that wheel, without a second
      // pair of first-person gloves floating between the two seats.
      const {position,rotation}=cab.wheel.parent
      pose.wheel=[position.x,position.y,position.z,cab.wheel.userData.gripRadius,rotation.x,cab.wheel.rotation.z]
    }
    if((!driver&&vacant(car,i+1))||(camera&&!inView(pose))){
      if(crew[i])crew[i].actor.visible=false
    }else occupy(crew,i,pose,data,car,cast,time,dt,i===0?0:1,undefined,driver)
  }
}

export function streetOccupants(group,car,cast,time,dt,camera,quality,player){
  const data=group.userData.vehicle
  if(data.lounge?.panels.visible)visibleWheel(data,seatPose(data,car,0))
  else if(data.viewWheel)data.viewWheel.visible=false
  if(!data.driver||!cast)return
  const d=(car.x-camera.position.x)**2+(car.z-camera.position.z)**2
  const radius=quality===0?12:quality===1?17:20
  const empty=!car.driven&&(car.parked||car.uncrewed)
  const patrol=car.police&&!car.driven&&!car.borrowed&&!car.owned
  const inside=patrol&&(empty?car.policeAboard:car.pair?3:1)||0
  if(data.cabin||car.hp<=0||empty&&!inside&&!car.fares?.length||d>(radius+(data.crew?2:0))**2){
    if(data.crew)clearCrew(data)
    if(data.cabin)data.driver.visible=false
    return
  }
  data.driver.visible=false
  view(camera,data.body)
  const crew=data.crew??=[],n=patrol?(inside&2?2:1):1+count(car,data)
  resize(crew,n)
  for(let i=0;i<n;i++){
    const pose=seatPose(data,car,i)
    if((patrol?!(inside&1<<i):!i&&(empty||car.heroAtDoor||car.driverTrip?.progress>.34))||(i>0&&vacant(car,i))||!inView(pose)){
      if(crew[i])crew[i].actor.visible=false
      continue
    }
    if(!i&&d<(quality?8.6:5.7)**2&&!data.lounge?.panels.visible)visibleWheel(data,pose)
    const level=d<(quality?5.3:3.26)**2&&(quality||!i||i===1&&car.speaker)?0:d<(quality?11:8)**2?1:2
    occupy(crew,i,pose,data,car,cast,time,dt,level,player,i===0)
  }
}

const gradeAxis=new T.Vector3(1,0,0),rollAxis=new T.Vector3(0,0,1),axis=new T.Vector3(0,1,0),chassis=new T.Quaternion(),rotate=new T.Quaternion()
const smooth=(a,b,x)=>{
  const t=clamp((x-a)/(b-a),0,1)
  return t*t*(3-2*t)
}
const lerp=(a,b,k)=>a+(b-a)*k

const limbTarget=new T.Vector3(),limbScale=new T.Vector3(),limbTilt=new T.Quaternion(),tilt=new T.Euler()
const beforeArm=new T.Quaternion(),beforeForearm=new T.Quaternion(),beforeHand=new T.Quaternion()
const armNames=['armL','foreL','handL','armR','foreR','handR']
const holding=armNames.map(()=>new T.Quaternion())

function takeWheel(actor,b,placement,wheel,t){
  const k=smooth(.699,.97,t)
  if(!k||!wheel)return
  for(let i=0;i<6;i++)holding[i].copy(b[armNames[i]].quaternion)
  placement.wheel=wheel
  placeSeated(actor,placement)
  for(let i=0;i<6;i++)b[armNames[i]].quaternion.slerp(holding[i],1-k)
}

// A short gesture towards the occupant before taking the driver's seat.
// The arm is aimed at the chosen door even when forced to the far side.
function yieldArm(actor,r){
  const k=smooth(.021,.199,r.elapsed)*(1-smooth(r.yieldEnd-.158,r.yieldEnd,r.elapsed))
  if(!k)return
  const {bones:b,rig}=actor.userData,v=r.pose
  limbTarget.set(r.door.x-v.x,1.176,r.door.z-v.z).applyAxisAngle(axis,v.yaw).divide(rig.scale)
  const sign=limbTarget.x>=0?1:-1,name=sign===1?'R':'L'
  const arm=b['arm'+name],fore=b['fore'+name],hand=b['hand'+name]
  beforeArm.copy(arm.quaternion)
  beforeForearm.copy(fore.quaternion)
  beforeHand.copy(hand.quaternion)
  limbTilt.setFromEuler(tilt.set(.952,-sign*.44,sign*1.117))
  solveLimb(b.torso,arm,fore,hand,limbTarget,limbTilt,sign*.54,-1,.138)
  arm.quaternion.slerp(beforeArm,1-k)
  fore.quaternion.slerp(beforeForearm,1-k)
  hand.quaternion.slerp(beforeHand,1-k)
}

// The leg nearest the centre console crosses first. Keep the other
// foot on the pavement for the push, then lift it above the door sill.
function crossSill(actor,b,seat,side,step,t,tight){
  const high=seat.y>.739,tall=seat.floor>.92
  limbScale.copy(actor.userData.rig.scale).multiplyScalar(actor.scale.y)
  for(const name of ['L','R']){
    const sign=name==='L'?-1:1,hip=b['thigh'+name]
    const trailing=sign===side
    const liftStart=trailing?(high?.205:.397-tight*.128):(high?.124:.251)
    const liftEnd=tall?.462:high?.505:.529-tight*.042
    const up=smooth(liftStart,liftEnd+(trailing?.056:0),t)
    const down=smooth(trailing?.69:.638,trailing?.913:.848,t)
    const floor=lerp((high?seat.floor+.16:Math.max(seat.floor+.027,.349))*up,seat.floor,down)
    const legroom=lerp(.058+(trailing?.131:.052)*step,seat.legroom,smooth(trailing?.544:.439,.935,t))
    const ankle=(floor-actor.position.y)/limbScale.y+.106
    limbTarget.set(hip.position.x+sign*.055,ankle,-(legroom+sign*.019)/limbScale.z)
    limbTilt.setFromEuler(tilt.set(0,-sign*.105,0))
    solveLimb(b.torso,hip,b['shin'+name],b['foot'+name],limbTarget,limbTilt,sign*.096,0,-1)
  }
}

// Reach for the pull on the inside of the articulated panel. The elbow
// stays below the wrist as the weight transfers from foot to seat.
function doorGrip(actor,b,unit,yaw,t){
  const k=smooth(.12,.286,t)*(1-smooth(.534,.783,t))
  if(!k||unit.portal.w<.66)return
  const {mesh,portal:p}=unit
  const sign=-p.side,name=sign===1?'R':'L'
  const arm=b['arm'+name],fore=b['fore'+name],hand=b['hand'+name]
  beforeArm.copy(arm.quaternion)
  beforeForearm.copy(fore.quaternion)
  beforeHand.copy(hand.quaternion)
  limbTarget.set(sign*.186,p.h-.124,p.w*.61)
    .applyQuaternion(mesh.quaternion).add(mesh.position)
    .sub(actor.position).applyAxisAngle(axis,-yaw).divide(limbScale)
  limbTilt.setFromEuler(tilt.set(.61,-sign*.338,sign*.122))
  solveLimb(b.torso,arm,fore,hand,limbTarget,limbTilt,sign*.163,-1,.471)
  arm.quaternion.slerp(beforeArm,1-k)
  fore.quaternion.slerp(beforeForearm,1-k)
  hand.quaternion.slerp(beforeHand,1-k)
}

// The simulation keeps a passenger's collision circle at the kerb
// until the door is shut. The visible skeleton crosses the sill under
// the moving car's transform. The same trajectory is reversible.
// Police use the same physical aperture and IK as a fare. Their street
// behaviour has its own timers and never occupies a passenger quest slot.
export function patrolTransfer(n,time){
  const c=n.patrol
  if(!c||!c.uncrewed||c.driven||c.borrowed||!c.hp||n.hp<=0||n.ragdoll||n.gesture==='down')return null
  const exiting=n.exitUntil>time,entering=!exiting&&n.enterAt>0
  if(!exiting&&!entering)return null
  const key=n.key
  const progress=entering?clamp((time-n.enterAt-.082)/.391,0,1):clamp((n.exitUntil-time)/.386,0,1)
  const driver=key===0
  const pose={x:n.x,z:n.z,ground:n.ground||0,y:0,yaw:n.yaw,hp:n.hp,gesture:'idle',speed:0,
    police:true,unit:n.unit,seated:progress>.08?.47:0,motorist:driver&&progress>.726}
  return {car:c,key,seat:0,driver,progress,entering,pose,groundYaw:n.yaw}
}

export function boardSeat(actor,n,group,r=n.ride){
  if(!r||!group)return
  if(!r.progress){
    actor.scale.setScalar(1)
    if(r.hero&&r.displaced)yieldArm(actor,r)
    return
  }
  const {car,key,progress:t}=r
  const data=group.userData.vehicle,opening=data.swing?.[key]?.portal||
    (r.trapped&&t===1&&{side:key&1?1:-1,end:0,w:1,edge:0})
  if(!opening)return
  const {bones:b,rig}=actor.userData
  const seat=seatPose(data,car,r.driver?0:r.seat+1)
  const c=Math.cos(car.yaw),s=Math.sin(car.yaw)
  const pose=r.pose||n,ox=pose.x-car.x,oz=pose.z-car.z,side=opening.side
  const sx=ox*c+oz*s,sz=oz*c-ox*s
  const bend=smooth(.11,.656,t),shift=smooth(.122,.82,t),settle=smooth(.59,1,t)
  const step=Math.sin(Math.PI*smooth(.168,.889,t))
  const pole=opening.end-Math.min(.25,opening.w*.249)
  const pivot=-side*1.61
  let facing=-side*(r.entering?1.5:.5)*Math.PI
  if((r.hero&&r.entering||n.police)&&Number.isFinite(r.groundYaw)){
    // Start from the last approach heading rather than snapping square
    // to the sill. Prefer turning around the rear edge of the opening.
    let turn=angle(car.yaw-r.groundYaw-pivot)
    if(!n.police&&turn*side>2.47)turn-=side*2*Math.PI
    facing=pivot+turn
  }
  const yaw=lerp(facing,pivot,smooth(0,.331,t))*(1-smooth(.467,.866,t))
  const x=lerp(sx,seat.x,shift)
  const approach=lerp(sz,Math.max(sz,opening.end+.067),smooth(0,.239,t))
  const tight=1-smooth(.481,.678,Math.abs(sx)-opening.edge)
  const leaf=data.swing?.[key]
  const narrow=1-smooth(.698,.976,leaf?.angle||1)
  const blocked=1-smooth(.62,.774,leaf?.room||1)
  const z=lerp(lerp(approach,pole,smooth(.146,.531,t)),seat.z,settle)+
    (narrow*.113+blocked*.243)*smooth(.031,.251,t)*(1-smooth(.39,.593,t))
  const high=seat.y>.739
  const y=lerp(.911*rig.scale.y,seat.y,bend)+(high?.098:.047)*step+
    (seat.floor>.92?.074*smooth(.142,.36,t)*(1-smooth(.48,.595,t)):0)
  const scale=lerp(1,seat.scale/rig.scale.y,bend)
  b.torso.rotation.x+=(r.driver?0:.101*settle)-.426*step
  b.head.rotation.x+=.161*step-(r.driver?0:.085*settle)
  b.torso.rotation.y-=.203*side*step
  b.torso.rotation.z-=.072*side*step
  const placement={x,y,z,scale,yaw}
  placeSeated(actor,placement)
  crossSill(actor,b,seat,side,step,t,tight)
  doorGrip(actor,b,data.swing?.[key],yaw,t)
  if(r.driver)takeWheel(actor,b,placement,seat.wheel,t)
  // A punctured tyre tilts the floor and wheel. Follow the chassis
  // only once weight starts leaving the pavement.
  const attach=smooth(.086,.522,t)
  chassis.identity().slerp(data.body.quaternion,attach)
  actor.position.applyQuaternion(chassis).addScaledVector(data.body.position,attach)
  // The next walking frame resets the torso but preserves the group's
  // Euler X/Z values. Keep chassis roll local to the skeleton so that a
  // cancelled exit cannot invert the walking direction on a southbound car.
  if(car.crossfall)chassis.premultiply(rotate.setFromAxisAngle(rollAxis,car.crossfall*attach))
  if(car.grade)chassis.premultiply(rotate.setFromAxisAngle(gradeAxis,car.grade*attach))
  rotate.setFromAxisAngle(axis,yaw)
  chassis.multiply(rotate).premultiply(rotate.invert())
  b.torso.position.multiply(rig.scale).applyQuaternion(chassis).divide(rig.scale)
  b.torso.quaternion.premultiply(chassis)
  actor.position.applyAxisAngle(axis,-car.yaw)
  actor.position.x+=car.x
  actor.position.z+=car.z
  actor.position.y+=.015
  deckPoint(actor.position,car)
  actor.rotation.y-=car.yaw
}
