import {wrap} from './mesh.js'
import {heavyFor} from '../vehicles/heavy-spec.js'

const mix=(from,to,t)=>from+(to-from)*t
const ease=t=>t<=0?0:t>=1?1:t*t*(3-2*t)

// The gameplay location switches as soon as the button is pressed.
// Render the walk around the bumper from the actor's current position.
// Blend from the shoulder to the chase camera only near the open door.
export function boardingCamera(r,yaw,pitch,aspectFactor){
  const c=r.car,n=r.pose,heavy=heavyFor(c)
  const fraction=r.fraction||0
  const w=r.entering?ease((fraction-.12)/.88):1-ease(fraction/.89)
  const a=yaw+wrap((r.startYaw??yaw)-yaw)*(1-ease(fraction))
  const slope=mix(r.startPitch??pitch,pitch,ease(fraction))
  const carFocus=(heavy?heavy.height*.82:1.15)+(c.ground||0)
  const focus=mix(1.686+(n.ground||c.ground||0),carFocus,w)
  const distance=mix(4.71,heavy?heavy.length*.67+4.05:5.88,w)
  const offset=-.91*(1-w)
  const fov=mix(44.2,62,w)/Math.pow(aspectFactor,.34)
  const x=mix(n.x,c.x,w),z=mix(n.z,c.z,w)
  return {x,z,yaw:a,pitch:slope,focus,distance,offset,fov}
}
