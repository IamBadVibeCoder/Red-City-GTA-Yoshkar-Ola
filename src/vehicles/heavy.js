import {vehicleFinish} from './finish.js'
import {steeringAngle} from './steering.js'
import {poseDoors,disposeDoors} from './doors.js'
import {showDoorways,resetDoorways} from './doorways.js'
import * as T from 'three'
import {angle,clamp} from '../life/math.js'
import {paintMat,rimMat,glassMat,lampMat,vehicleWeather} from './materials.js'
import {paintPools} from './lighting.js'
import {updateWipers} from './wet.js'
import {exhaust} from './fire.js'
import {heavyFor} from './heavy-spec.js'
import {acquireHeavy} from './heavy-mesh.js'
import {heavyLights,updateHeavyLights,heavyPools} from './heavy-lights.js'
import {heavyDamage} from './heavy-damage.js'
import {heavyCabin,endHeavyCabin} from './heavy-cabin.js'

const matt=new T.MeshLambertMaterial({vertexColors:true,side:T.DoubleSide})
const matrix=new T.Matrix4(),spin=new T.Matrix4(),scale=new T.Vector3()

function shell(g,m=paintMat,casts=true){
  const mesh=new T.Mesh(g,m)
  mesh.userData.shared=true
  mesh.castShadow=casts
  mesh.receiveShadow=true
  return mesh
}

export function makeHeavy(car) {
  const spec=heavyFor(car)
  const color=car.color??spec.color
  const cache=acquireHeavy(spec,color)
  const {near:detailed,asset}=cache
  const group=new T.Group(),lod=new T.LOD(),close=new T.Group()
  const body=shell(detailed)
  const glass=shell(cache.panes,glassMat,false)
  const trim=shell(cache.inner,matt,false)
  const driver=shell(cache.driver,matt,false)
  const seed=Math.abs(Math.imul(color|0,1331)^0x763041)
  const lamps=heavyLights(spec,asset,detailed,5+seed%12)
  const pools=heavyPools(spec,asset)
  const wheels=new T.InstancedMesh(cache.wheel,rimMat,2+4*(spec.axles.length-1))
  wheels.userData.shared=true
  wheels.castShadow=wheels.receiveShadow=true
  wheels.instanceMatrix.setUsage(T.DynamicDrawUsage)
  const roadside=shell(cache.mid),far=shell(cache.far,matt,false)
  body.add(driver,trim,glass,new T.Mesh(lamps.geometry,lampMat))
  close.add(body,wheels,pools.mesh)
  lod.addLevel(close,0)
  lod.addLevel(roadside,42,.085)
  lod.addLevel(far,122,.095)
  group.add(lod)
  group.userData.vehicle={
    heavy:true,variant:2,style:spec.model,spec,width:spec.width/2,asset,cache,
    body,driver,trim,glass,glassMask:0,lamps,pools,wheels,detailed,roadside,far,lod,
    time:null,oldSpeed:car.speed||0,oldYaw:car.yaw||0,spin:0,rearSpin:0,pitch:0,lean:0,
  }
  poseHeavy(group,car,0)
  return group
}

function turnWheels(data,flat,steering) {
  const {asset,spec,wheels}=data
  const r=spec.wheel
  let index=0
  for(let i=0;i<spec.axles.length;i++){
    const front=i===0
    const center=front?asset.front:asset.tread
    for(let n=0;n<2;n++){
      const side=2*n-1
      const punctured=flat&1<<((front?0:2)+n)
      const steer=front?Math.atan2(Math.sin(steering),Math.cos(steering)-side*center*Math.sin(steering)/spec.span):0
      matrix.makeRotationY((side<0?Math.PI:0)-steer)
      spin.makeRotationX((front?data.spin:data.rearSpin)*side)
      matrix.multiply(spin).scale(scale.setScalar(r))
      if(punctured){
        const e=matrix.elements
        e[1]*=.68;e[5]*=.68;e[9]*=.68
      }
      for(let j=0;j<(front?1:2);j++){
        matrix.setPosition(side*(center-j*.604*r),r*(punctured?.68:1)-.004,spec.axles[i])
        wheels.setMatrixAt(index++,matrix)
      }
    }
  }
  wheels.instanceMatrix.needsUpdate=true
}

export function poseHeavy(group,car,time,night=0,inside=false,minutes=0) {
  const data=group.userData.vehicle
  if(data.portals||data.lounge)resetDoorways(data)
  vehicleFinish(data,car,null)
  if(data.cabin&&!inside)endHeavyCabin(data)
  const dt=data.time==null?0:clamp(time-data.time,0,.13)
  const speed=car.speed||0,yaw=car.yaw||0
  const turn=dt?angle(yaw-data.oldYaw)/dt:0
  const accel=dt?(speed-data.oldSpeed)/dt:0
  data.pitch+=(clamp(-accel*.00266,-.034,.034)-data.pitch)*Math.min(1,dt*6.37)
  data.lean+=(clamp(turn*speed*.0048,-.063,.063)-data.lean)*Math.min(1,dt*5.87)
  data.spin=(data.spin-speed*dt/data.spec.wheel)%(2*Math.PI)
  if(!car.handbrake)data.rearSpin=(data.rearSpin-speed*dt/data.spec.wheel)%(2*Math.PI)
  data.oldSpeed=speed
  data.oldYaw=yaw
  data.time=time
  group.position.set(car.x,.015,car.z)
  group.rotation.y=-yaw
  data.lod.levels[1].distance=car.quality===0?28:car.quality===2?58:42
  data.lod.levels[2].distance=car.quality===0?90:car.quality===2?156:122
  vehicleWeather(car.rain||0,night)
  if(data.lod.getCurrentLevel()>0&&!inside&&!car.driven)return
  data.driver.visible=!inside&&(car.hp??100)>0&&!car.parked&&!car.uncrewed
  const flat=car.punctures||0
  const tilt=((flat&10?1:0)-(flat&5?1:0))*.052
  data.body.position.y=flat?-.061:0
  data.body.rotation.set(data.pitch,0,data.lean-tilt)
  heavyDamage(data,car)
  updateHeavyLights(data.lamps,car,time,night)
  paintPools(data.pools,car,time,night)
  updateWipers(data.lamps,car,dt)
  exhaust(data,car,time)
  data.steer=steeringAngle(data,car,turn,dt)
  turnWheels(data,flat,data.steer)
  poseDoors(data,car,dt)
  if(inside)heavyCabin(data,car,time,night,minutes,dt)
  showDoorways(data,car)
}

export function disposeHeavy(group){
  const data=group?.userData.vehicle
  if(!data)return
  group.removeFromParent()
  resetDoorways(data,true)
  disposeDoors(data)
  endHeavyCabin(data)
  if(data.deformed)data.body.geometry.dispose()
  if(data.glassMask)data.glass.geometry.dispose()
  data.cloud?.dispose()
  data.pools.mesh.geometry.dispose()
  data.lamps.geometry.dispose()
  data.wheels.dispose()
  data.cache.refs--
  delete group.userData.vehicle
}
