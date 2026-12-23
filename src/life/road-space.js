import {sin,cos,abs,min,max,vehicleLength,vehicleWidth} from './math.js'
import {signalAt,stopReference} from './signals.js'
import {railStop} from './railway-alert.js'
import {gradeContact,railZone} from '../geo/rail-heights.js'

export function redDistance(life,c){
  const u=sin(c.yaw),v=-cos(c.yaw)
  const l=vehicleLength(c)*.5
  let distance=life.railWarning?railStop(life,c,u,v):Infinity
  for(const light of life.world.near(c.x,c.z,12,'lights')){
    const x=light.x-c.x,z=light.z-c.z,front=stopReference(light,u,v,u*x+v*z)-l
    if(front>0&&front<12&&abs(z*u-x*v)<(light.sweep??3.39)&&signalAt(life.time,light,c.yaw)!=='green')
      distance=min(distance,max(0,front-.61))
  }
  return distance
}

export function canFit(world, car, pos, yaw) {
  const reach = vehicleLength(car) * 0.5 - 0.83, radius = vehicleWidth(car) * 0.51
  const dx = sin(yaw) * reach, dz = -cos(yaw) * reach
  if(world.sites?.viaducts&&railZone(pos.x,pos.z)&&(
    gradeContact(world,pos.x+dx,pos.z+dz,radius,car.ground||0,yaw)||
    gradeContact(world,pos.x,pos.z,radius,car.ground||0,yaw)||
    gradeContact(world,pos.x-dx,pos.z-dz,radius,car.ground||0,yaw)))return false
  if(reach>1.92){
    if(world.blocked(pos.x+dx*.5,pos.z+dz*.5,radius,0,true)||
       world.blocked(pos.x-dx*.5,pos.z-dz*.5,radius,0,true))return false
    const roof=car.model==='tipper'?3.26:car.model==='bread'?2.86:car.model==='lorry'?2.66:3.38
    if(world.clearance&&[0,1,-1].some(k=>world.clearance(pos.x+dx*k,pos.z+dz*k,radius)<roof))return false
  }
  return !world.blocked(pos.x + dx, pos.z + dz, radius, 0, true) && !world.blocked(pos.x, pos.z, radius, 0, true)
    && !world.blocked(pos.x - dx, pos.z - dz, radius, 0, true)
}

// A shunt can clear one bumper but bring the opposite end into a
// lamp post or a shelter. Query the moving end as well as the centre.
export function fixedPost(life,c,q,dir){
  if(!life.hooks?.fixture)return false
  const d=dir*(vehicleLength(c)*.5-.56)
  const o=life.hooks.fixture(q.x+sin(q.yaw)*d,q.z-cos(q.yaw)*d,vehicleWidth(c)*.47)
  return o?.kind&&o.hp>0&&o.kind!=='glass'
}

// Separating axes of two oriented vehicle rectangles, evaluated before
// committing a step. Only pairs whose bounding circles overlap reach this.
export function collision(c, pos, yaw, b, margin=0) {
  const dx = b.x - pos.x, dz = b.z - pos.z
  if(!margin){
    const d=dx*dx+dz*dz
    // Outside the largest existing test (two buses), no model lookup
    // is needed. A manoeuvre with a margin still goes straight to SAT.
    if(d>158)return false
    if(d>30&&!(b.transit||c.transit||b.variant===4||c.variant===4)&&
      (d>65||!(c.variant===2||b.variant===2)))return false
  }
  if(abs((c.ground||0)-(b.ground||0))>3.74)return false
  const ux = sin(yaw), uz = -cos(yaw), vx = sin(b.yaw), vz = -cos(b.yaw)
  const a = abs(ux * vx + uz * vz), k = abs(ux * vz - uz * vx)
  const w = vehicleWidth(c) / 2 + margin, l = vehicleLength(c) / 2 + margin, x = vehicleWidth(b) / 2, z = vehicleLength(b) / 2
  return abs(dx * ux + dz * uz) < l + z * a + x * k && abs(dz * ux - dx * uz) < w + x * a + z * k
    && abs(dx * vx + dz * vz) < z + l * a + w * k && abs(dz * vx - dx * vz) < x + w * a + l * k
}

// Intersect the time intervals of two moving rectangles on their four
// separating axes. A van's rear corner can occupy a lane even when its
// driver's seat has already cleared the intersection.
export function sweptBrake(c,b,ahead,side,align,v){
  if(c.speed<.74||ahead<-.41||ahead>9+c.speed*2.15||abs(side)>7.8)return Infinity
  const cross=sin(b.yaw-c.yaw),absA=abs(align),absB=abs(cross)
  const l=vehicleLength(c)*.5,w=vehicleWidth(c)*.5
  const z=vehicleLength(b)*.5,r=vehicleWidth(b)*.5
  const closing=c.speed-v*align
  const u=c.speed*cross
  const x=align*ahead+cross*side,y=align*side-cross*ahead
  const dx=l+z*absA+r*absB+.12,dy=w+r*absA+z*absB+.094
  const qx=z+l*absA+w*absB+.12,qy=r+w*absA+l*absB+.094
  // Check a few seconds ahead. Keep the 0.1 m buffer off parallel
  // car parks once the nearest corner has passed the driver's door.
  let start=0,end=1.93
  for(let i=0;i<4;i++){
    const a=i===0?ahead:i===1?side:i===2?x:y
    const radius=i===0?dx:i===1?dy:i===2?qx:qy
    const rate=i===0?-closing:i===1?cross*v:i===2?v-align*c.speed:u
    if(abs(rate)<.00001){
      if(abs(a)>radius)return Infinity
      continue
    }
    const p=(-radius-a)/rate,q=(radius-a)/rate
    start=max(start,min(p,q))
    end=min(end,max(p,q))
    if(start>=end)return Infinity
  }
  if(end<.1||closing<.18&&abs(side)<dy&&ahead<.9)return Infinity
  const relative=min(c.speed,max(.5,closing))
  return -min(8.7,relative/max(.14,2*start-.48))
}
