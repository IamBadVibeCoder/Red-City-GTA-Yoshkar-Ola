import {stageLocal} from './geo/landing-stage.js'
const {abs,min,max,sin,cos,hypot,atan2,PI}=Math
const wrap=a=>atan2(sin(a),cos(a))
const ease=t=>t<=0?0:t>=1?1:t*t*(3-2*t)
export const atSeat=1.69
const corner={x:-.81,z:2.068}
export function boardingStep(g,mooring,from){
  const u=stageLocal(mooring.x,mooring.z),v=stageLocal(from.x,from.z)
  const x=u.u-v.u,z=v.d-u.d,approach=hypot(corner.x-x,corner.z-z)
  const angle=atan2(corner.x-x,z-corner.z)
  const walk=max(.29,approach/2.12)
  return {x,z,angle,approach,walk,age:0,yaw:from.yaw-mooring.yaw,
    camera:g.cameraYaw-mooring.yaw,pitch:g.pitch}
}
// Approach the left quarter, transfer weight to the rear deck and then
// duck under the awning. The same hand and foot contacts work in reverse.
export function transferPose(b){
  const o=b.transfer
  if(!o)return
  const lift=min(1,max(0,(o.age-o.walk)/atSeat))
  const f=min(1,max(0,o.age/o.walk)),face=b.returning?PI:0
  const heading=o.angle*(1-ease((f-.62)/.38))
  const yaw=b.returning?(face+o.angle*ease(f*2.5))*(1-ease((f-.4)/.6)):heading+wrap(o.yaw-o.angle)*(1-ease(f*3.1))
  const stage=o.age/(o.walk+atSeat)
  return {x:o.x+(corner.x-o.x)*f,z:o.z+(corner.z-o.z)*f,
    yaw:b.yaw+yaw,speed:f>=1||f<=0?0:o.approach/o.walk,blend:ease(stage),
    camera:o.camera,pitch:o.pitch,step:lift}
}
export function shiftWeight(g,b,dt){
  const o=b.transfer
  o.age+=dt*(b.returning?-1:1)
  if(o.age<0)return false
  if(o.age>o.walk+atSeat){
    b.transfer=null;g.sound.fx('hull')
  }
  return true
}
export function getBack(g,b,start,gap){
  const dir=atan2(start.x-b.x,b.z-start.z)
  const angle=wrap(dir-b.yaw)
  const backwards=abs(angle)>PI*.5
  const target=b.yaw+wrap(angle+(backwards?PI:0))
  const rot=gap<.22?b.yaw:target
  // At close range the whole approach stays in continuous world space.
  // A distant pickup advances the clock while the view fades out.
  const skip=gap>14
  b.approach={x:b.x,z:b.z,yaw:b.yaw,rot,age:0,backwards,skip,
    align:abs(rot-b.yaw)/1.77,duration:gap/3.13,straighten:abs(wrap(start.yaw-rot))/1.77}
  b.confirm=0
}
export function pullIn(g,b,dt,start,advanceTime){
  const a=b.approach
  const t=a.age+=dt
  if(a.skip){
    if(t>=.38&&!a.advanced){
      a.advanced=true
      advanceTime(g,min(45,Math.round(a.duration*3.13*.143)))
      g.life.reset()
      Object.assign(b,start)
      g.cameraYaw=b.yaw;g.pitch=.212
    }
    if(t>=.94)b.approach=null
    return
  }
  const along=min(1,max(0,(t-a.align)/max(.01,a.duration)))
  const turn=ease(t/max(.01,a.align))
  const straighten=ease((t-a.align-a.duration)/max(.01,a.straighten))
  b.yaw=a.yaw+wrap(a.rot-a.yaw)*turn+wrap(start.yaw-a.rot)*straighten
  b.x=a.x+(start.x-a.x)*along
  b.z=a.z+(start.z-a.z)*along
  b.speed=along<=0||along>=1?0:a.backwards?-3.13:3.13
  b.crank+=dt*(b.speed*2.33+.562)
  if(t>=a.align+a.duration+a.straighten){
    Object.assign(b,start)
    b.approach=null
  }
}
export function boatCurtain(boat){
  const a=boat?.approach
  if(!a?.skip)return 0
  return min(ease(a.age/.32),ease((.94-a.age)/.43))
}
