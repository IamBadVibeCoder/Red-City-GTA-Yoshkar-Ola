// The same signed wheel angle drives tyre and steering-column animation.
// Bicycle-model curvature uses signed velocity, including reverse arcs.
export function steeringAngle(data,car,yawRate,dt){
  if(car.driven)return car.wheelAngle||0
  const speed=car.speed||0,last=data.steer||0
  if(!dt||Math.abs(speed)<.16)return car.parked?(car.wheelAngle??last):last
  const limit=data.spec.lock??.56
  const desired=Math.max(-limit,Math.min(limit,Math.atan(data.spec.span*yawRate/speed)))
  const step=(car.transit?1.67:2.28)*dt
  return last+Math.max(-step,Math.min(step,desired-last))
}
