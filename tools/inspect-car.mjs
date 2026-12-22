import {makePerson} from '../src/life/people.js'
import points from '../src/cab-stops.json' with {type:'json'}

// Use the real kerb by the cinema. Keep the driver in the taxi and
// let a uniformed foot patrol choose the side and approach by itself.
export function inspectCar(g,rank=1,money=2200){
  const pos=points[rank]
  const car={x:pos.x,z:pos.z,yaw:pos.yaw}
  g.load(true,{explore:{driving:true,car,money,minutes:985}})
  const {life,player,world}=g
  life.people.length=0
  life.cars.length=0
  life.cars.push(player.car)
  life.refreshAt=Infinity
  const road=world.nearest(pos.x,pos.z,9)
  const n=makePerson(life,road.s,road.t,1,2,true)
  const dx=Math.sin(pos.yaw),dz=-Math.cos(pos.yaw)
  const where={x:pos.x-dz*1.25,z:pos.z+dx*1.25,kind:'stop'}
  Object.assign(n,{x:pos.x+dx*8,z:pos.z+dz*8,yaw:pos.yaw+Math.PI,unit:'dps'})
  life.people.push(n)
  life.report('hit',where,1)
  const phases=new Set()
  for(let f=0;f<21*30&&life.inspection;f++){
    const check=life.inspection
    phases.add(check.phase)
    if(check.phase==='offer')break
    g.step(1/30,{})
  }
  g.cameraYaw=car.yaw-.84
  g.pitch=.175
  return [...phases]
}
