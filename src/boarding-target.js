import {gap,clamp} from './life/math.js'
import {transitDoors,transitName,transitWidth} from './life/transit-doors.js'
import {approachDoor} from './life/car-access.js'
import {carName} from './vehicles/chassis.js'
import {touchesCar} from './vehicles/handling.js'
import {aboveStreet} from './vehicles/deck.js'
import {tourTarget} from './boating.js'

function transitGap(p,bus){
  const u=Math.sin(bus.yaw),v=Math.cos(bus.yaw)
  const dx=p.x-bus.x,dz=p.z-bus.z
  const side=dx*v+dz*u-transitWidth(bus)*.5,along=dx*u-dz*v
  return Math.min(...transitDoors(bus).map(z=>Math.hypot(side,along-z)))
}

function inWay(p,route,bike){
  let a=p
  for(const b of route.points){
    const u=b.x-a.x,v=b.z-a.z,l=u*u+v*v
    if(l<.001)continue
    const x=bike.x-a.x,z=bike.z-a.z
    const t=clamp((x*u+z*v)/l,0,1)
    if((x-t*u)**2+(z-t*v)**2<.46**2)return true
    a=b
  }
  return false
}

const chooseBus=vehicle=>({kind:'bus',vehicle,label:transitName(vehicle)+' '+vehicle.routeNumber+' · 40 ₽'})
const chooseBike=vehicle=>({kind:'bike',vehicle,seize:!!vehicle.rider,label:vehicle.rider?
  (vehicle.kind==='motorcycle'?'Забрать мотоцикл':vehicle.kind==='scooter'?'Забрать самокат':'Забрать велосипед'):vehicle.name+(vehicle.kind==='scooter'?' · 30 ₽':'')})
const chooseCar=vehicle=>({kind:'car',vehicle,label:'Сесть · '+carName(vehicle)})

// F, the mobile boarding button and the E prompt must agree, especially
// where a line of rental scooters overlaps the access to a parked taxi.
// Only resolve door paths when there are competing vehicles.
export function boardingTarget(g){
  const {player:p,life}=g
  if(p.swimming)return tourTarget(g)
  if(p.car||p.scooter||p.passenger||p.hidden||p.boat||p.terrace||p.wheelPass||p.pullUp||
    p.ragdoll||p.swimming||p.ride?.hero||g.dialogue||g.room||g.photo||g.enemies.length||
    life.yielding||aboveStreet(g.world,p))return null
  const bus=g.chase?.active?null:life.nearTransit(p)
  if(bus&&life.requested)return chooseBus(bus)
  const primary=g.nearCar
  const bike=g.nearBike
  const own=g.fareCar||g.car
  const task=g.passengers||g.pin?.vehicle||['stop','drive','chase','escape'].includes(g.goal?.kind)
  let car=primary,approach
  if(primary){
    if(life.lastDoor?.car===primary&&gap(p,life.lastDoor)<=.2)return chooseCar(primary)
    if(task&&primary!==own&&own?.hp>0&&!own.fire&&Math.abs(own.speed)<3&&
      touchesCar(own,p.x,p.z,1.66)&&life.cars.includes(own)){
      approach=approachDoor(life,own,p,true)
      if(approach)car=own
    }
    if(!bike&&!bus||g.passengers&&car===own)return chooseCar(car)
  }else if(!bus&&!bike)return null
  const busGap=bus?transitGap(p,bus)+.4:Infinity
  const bikeGap=bike?gap(p,bike)-(bike.rider?.6:0):Infinity
  if(car&&!car.fire){
    approach??=approachDoor(life,car,p,true)
    if(approach){
      const onTask=car===own&&task
      const cost=approach.length-(onTask?.7:0)
      // A bike directly between the feet and the door can make the
      // approach appear cheaper than boarding, even at the taxi handle.
      const crosses=bike&&bikeGap>.53&&inWay(p,approach,bike)
      if((cost<=bikeGap||crosses&&onTask)&&cost<=busGap)return chooseCar(car)
    }
  }
  if(bus&&busGap<bikeGap)return chooseBus(bus)
  return bike?chooseBike(bike):chooseCar(car)
}
