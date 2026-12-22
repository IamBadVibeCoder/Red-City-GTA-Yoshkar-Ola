import {domesticEye} from './seat-frame.js'
import {busModel,transitPilot} from '../life/transit-doors.js'
import {armature} from './driver-hands.js'
import {instruments} from './instruments.js'
import {Batch} from '../render/mesh.js'
import {heavyFor,heavyEye} from './heavy-spec.js'
import {ridingSeat} from './bus-interior.js'
import {windshield,streaks} from './windshield.js'
import {fitMirrors} from './mirrors.js'
import {driverSeat} from './dashboard.js'
import * as T from 'three'
import {importInterior} from './import-shape.js'
import {styleOf} from './handling.js'

// Same local frame as the chassis. A bus passenger rides in the first
// bay behind the driver rather than in the driving position.
const busEyes={midCab:[.058,1.908,.303],lineCab:[.052,2.01,.131],stepCab:[.072,1.828,.354],nefaz:[.167,1.881,-2.712],vega:[.167,1.885,-1.768],vector:[.102,1.939,-.62]}
export {eye as cabinMount}
function eye(car){
  if(car.seized){
    const pilot=transitPilot(car)
    return [pilot.x,pilot.y+.744,pilot.z+.013]
  }
  return standardMount(car)
}
function standardMount(car){
  if(importInterior[styleOf(car)])return importInterior[car.model].eye
  if(car.bus)return busEyes[busModel(car)]
  return domesticEye(car.variant,styleOf(car))
}
export function cabinEye(car,out=new T.Vector3()){
  if(heavyFor(car))return heavyEye(car,out)
  const [side,y,z]=eye(car)
  // Move only the viewer across the centre console. All dashboard and
  // steering geometry remains anchored to the driver's left-hand seat.
  const x=car.hired?-side:side
  const a=car.yaw||0,c=Math.cos(a),s=Math.sin(a)
  return out.set(car.x+x*c-z*s,y+.015,car.z+z*c+x*s)
}

export function cutAway(source,cuts){
  const g=source.clone()
  const idx=source.index.array,kept=[]
  let next=0
  for(const [a,b] of cuts){
    for(let i=next;i<a;i++)kept.push(idx[i])
    next=b
  }
  for(let i=next;i<idx.length;i++)kept.push(idx[i])
  g.setIndex(kept)
  return g
}

function makeCabin(data,car){
  const root=new T.Group()
  const screen=windshield(data.detailed)
  data.body.add(root)
  const glazing=data.glass.material
  const mount=eye(car)
  const mat=new T.MeshStandardMaterial({vertexColors:true,side:T.DoubleSide,roughness:.71,metalness:.057})
  const controls=data.variant===4?ridingSeat(root,data,car,standardMount(car),mat):driverSeat(root,data,car,mount,mat)
  if(car.seized){
    // Keep passenger fixtures in their original positions. Align the
    // driving controls with the same rim seen by people on the pavement.
    const pilot=transitPilot(car)
    const base=new T.Group()
    base.position.set(pilot.x,pilot.y+.351,pilot.z-.388)
    base.rotation.x=-.819
    base.scale.setScalar(1.191)
    root.add(base)
    const hands=armature(base,mat)
    const z=pilot.z-.674,y=pilot.y+.421
    const gauge=instruments(root,{old:!car.bus},pilot.x,y,z,.441)
    const update=controls.update
    const trim=new Batch()
    trim.box(0x1d282e,pilot.x,y,z-.039,.498,.198,.069)
    trim.box(0x263139,pilot.x,y+.107,z+.014,.516,.024,.145)
    trim.box(0x273337,-.396,y-.147,z-.039,1.545,.309,.077)
    // The lip runs beside the instrument recess. It must not cross the
    // two needles and mask the dial centres when the driver looks down.
    const left=pilot.x-.256,right=pilot.x+.256
    trim.box(0x192530,(left-1.11)*.5,y+.012,z-.039,left+1.11,.02,.137)
    trim.box(0x192530,(right+.361)*.5,y+.012,z-.039,.361-right,.02,.137)
    trim.box(0x101b23,0,y+.004,z-.017,.272,.098,.116)
    trim.box(0x273236,0,y-.157,z+.018,.332,.234,.046)
    for(let i=0;i<8;i++){
      trim.box(0x10191e,-.977,y-.025*i,z+.01,.186,.018,.026)
      trim.box(i<4?0x243841:0x1b2b34,.254,y-.034*i,z+.013,.142,.03,.046)
    }
    for(let i=0;i<4;i++){
      trim.box(0x0e171c,-.247,y-.057*i,z+.007,.089,.048,.052)
      trim.box([0x458461,0xe39c30,0x40545e,0xb74938][i],-.247,y-.057*i+.011,z+.036,.055,.006,.008)
    }
    trim.build(mat,root,false,false)
    controls.update=(c,t,night,minutes,dt)=>{
      update(c,t,night,minutes,dt)
      const turn=data.busPeople?.turn??0
      hands(turn)
      gauge.update(c,t,night,minutes,dt)
    }
    controls.hands=hands
    controls.gauge=gauge
  }
  const mirror=data.variant===4?null:fitMirrors(root,data,car,mount,mat)
  const dispose=()=>{
    if(mirror){mirror.surface.map=null;mirror.target?.dispose()}
    const mats=new Set([mat])
    root.traverse(o=>{if(o.geometry)o.geometry.dispose();if(o.material)mats.add(o.material)})
    for(const m of mats){m.map?.dispose();m.dispose()}
  }
  return {root,glazing,screen,mount,mat,mirror,dispose,hired:!!car.hired,...controls}
}

export function endCabin(data,leave){
  const cab=data.cabin
  if(cab.source)data.body.geometry=cab.source
  if(!leave)return
  for(const seat of cab.occupants||[])if(seat)seat.cast.dispose(seat.actor)
  data.glass.material=cab.glazing
  if(data.doors)data.doors.mesh.visible=true
  cab.masked?.dispose()
  cab.screen.dispose()
  cab.root.removeFromParent()
  cab.dispose?.()
  data.cabin=null
}

export function interior(data,car,time,night,minutes,dt){
  const cab=data.cabin??=makeCabin(data,car)
  const shape=data.body.geometry
  const cuts=shape.userData.cabinCuts
  if(cuts?.length){
    if(cab.source!==shape||cab.damage!==data.damage){
      cab.masked?.dispose()
      cab.masked=cutAway(shape,cuts)
      cab.source=shape
      cab.damage=data.damage
    }
    data.body.geometry=cab.masked
  }
  data.glass.material=cab.screen
  if(data.finish){
    cab.screen.uniforms.suds.value.copy(data.finish.film.value)
    cab.screen.uniforms.seconds.value=data.finish.flow.value
  }
  streaks(cab.screen,data.lamps.wipers,time,car.rain,night)
  cab.update?.(car,time,night,minutes,dt)
}
