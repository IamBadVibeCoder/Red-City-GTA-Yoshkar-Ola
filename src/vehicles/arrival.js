import {canFit,collision} from '../life/road-space.js'
import {insideCar,vehicleLength,vehicleWidth} from '../life/math.js'
import {laneAt} from '../geo/service-route.js'

// Free travel leaves a short, straight drive to the marked lane. Don't
// drop the player beside the shop door or sideways inside the wash.
export function arriveByCar(g,target){
  const lane=laneAt(g.world,target)
  if(!lane)return
  const c=g.player.car
  const r=vehicleWidth(c)*.521,L=vehicleLength(c)
  g.fixtures.refresh(lane)
  const offset=target.service==='fuel'?5.4:lane.length*.5+1.86
  for(const distance of [offset,4.24,2.95])for(const extra of [0,Math.PI]){
    const yaw=lane.yaw+extra,v=Math.cos(yaw),u=Math.sin(yaw)
    const q={x:lane.x-u*distance,z:lane.z+v*distance,yaw}
    if(!canFit(g.world,c,q,yaw)||g.life.cars.some(a=>a!==c&&collision(c,q,yaw,a,.38)))continue
    const pose={...c,...q,ground:0}
    if(g.life.people.some(n=>insideCar(n,pose,.54))||g.life.scooters.some(n=>insideCar(n,pose,.54)))continue
    let obstructed=false
    for(let d=-L/2+r*.66;d<=distance+L/2;d+=.655){
      const x=q.x+u*d,z=q.z-v*d
      if(g.fixtures.at(x,z,r)||g.world.blocked(x,z,r,0,true)){obstructed=true;break}
    }
    if(!obstructed)return q
  }
  g.fixtures.refresh(g.player)
}
