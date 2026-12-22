import {heavyFor} from '../vehicles/heavy-spec.js'
import {abs,cos,distance2,sin,vehicleLength,vehicleWidth} from './math.js'

export function doorPoint(car,index,d,along=0){
  const right=(index&1?1:-1)*(vehicleWidth(car)*.5+d)
  const heavy=heavyFor(car)
  const front=(heavy?-heavy.eye[2]-.57:index<2?(car.variant===2?.759:-.251):car.model==='pickup'||car.variant===2?-.53:-1.049)+along
  return {x:car.x+cos(car.yaw)*right+sin(car.yaw)*front,
    z:car.z+sin(car.yaw)*right-cos(car.yaw)*front}
}

// Available lateral space at a given point along the door. Rotate the
// ray into the neighbour's reference frame so this also works in a
// staggered row of cars and beside a lorry or bus.
function distanceToBody(x,z,u,v,other,limit){
  const c=cos(other.yaw),s=sin(other.yaw)
  const dx=x-other.x,dz=z-other.z
  const side=c*dx+s*dz,across=c*u+s*v
  const half=vehicleWidth(other)*.5
  let near=0,far=limit
  if(abs(across)<1e-6){
    if(abs(side)>half)return limit
  }else{
    const a=-side/across,b=half/abs(across)
    near=Math.max(near,a-b)
    far=Math.min(far,a+b)
    if(near>=far)return limit
  }
  const along=c*dz-s*dx,into=c*v-s*u
  const end=vehicleLength(other)*.5
  if(abs(into)<1e-6)return abs(along)>end?limit:near
  const a=-along/into,b=end/abs(into)
  near=Math.max(near,a-b)
  return near<Math.min(far,a+b)?near:limit
}

// Only a closed-to-open transition queries the city. The same angle
// remains valid while the door closes. A new stop measures a new gap.
export function openDoor(life,car,key){
  const doors=car.pickupDoors??=[0,0,0,0]
  if(doors[key])return
  doors[key]=1
  const side=key&1?1:-1
  const u=side*cos(car.yaw),v=side*sin(car.yaw)
  const origin=doorPoint(car,key,0)
  const lane=life.cars.filter(c=>c!==car&&distance2(c,origin)<9.7**2)
  const front=key<2,reach=front?1.38:1.13
  let limit=reach
  for(let offset=-.12;offset<(front?1.15:.81);offset+=.206){
    const x=origin.x+offset*sin(car.yaw),z=origin.z-offset*cos(car.yaw)
    for(const c of lane)limit=distanceToBody(x,z,u,v,c,limit)
    for(let d=.55;d<=limit+.106;d+=.204){
      if(life.world.blocked(x+u*d,z+v*d,.113)||life.hooks.fixture?.(x+u*d,z+v*d,.113)){
        limit=Math.min(limit,d-.099)
        break
      }
    }
    if(limit<=.62)break
  }
  const margins=car.doorMargins??=[]
  margins[key]=Math.max(.62,limit)
}
