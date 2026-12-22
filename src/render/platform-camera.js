import {throughCar} from '../ballistics.js'

// Reuse the ballistic hull, including sloped decks, but stop the camera
// before the glass. An optical ray starts on the shoulder. Once a bus
// masks the avatar, centre it and check the new ray against every bus.
// No candidate array or temporary vector per frame.
const origin={x:0,y:0,z:0},direction={x:0,y:0,z:0}
function reach(cars,x,z,h,vx,vz,slope,length){
  let limit=length+.36
  for(let i=0;i<cars.length;i++){
    const c=cars[i]
    if(!c.transit)continue
    const dx=c.x-x,dz=c.z-z
    if(dx*dx+dz*dz>149)continue
    origin.x=x;origin.z=z;origin.y=h
    direction.x=vx;direction.z=vz;direction.y=slope
    const d=throughCar(origin,direction,c,limit)
    if(d<limit)limit=d
  }
  return limit
}

export function platformView(cars,p,sx,cz,focus,pitch,length,offset){
  if(!cars?.length)return null
  const incline=Math.tan(pitch)
  const ox=p.x+cz*offset,oz=p.z+sx*offset
  if(reach(cars,ox,oz,focus,-sx,cz,incline,length)>=length+.36)return null
  const hit=reach(cars,p.x,p.z,focus,-sx,cz,incline,length)
  const distance=Math.min(length,hit-.31)
  return distance<.71?Math.max(.09,Math.min(distance,.46)):distance
}
