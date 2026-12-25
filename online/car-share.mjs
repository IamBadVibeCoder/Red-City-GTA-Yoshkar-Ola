import {firstSeat,isTransit,passengerLimit} from '../src/net/seats.js'
import {returnPoint} from './return-point.mjs'

const routes=new Set('10 М11 М12 М2 7 8 М8 2А 3-П 6-П 7-П 10-П 24-П 1К 22К 40К 17К 21К 11 24'.split(' '))

// Only the driver (or the local taxi/transit client) owns a vehicle.
// Guests have no vehicle ID of their own and never send its position.
export function vehicleFlags(m){
  const transit=isTransit(m)&&!m.room
  return {
    share:!!m.car&&!m.room&&m.share===true&&(transit||passengerLimit(m)>0),
    ridingCab:m.car==='taxi'&&!m.room&&!m.drop&&m.ridingCab===true,
    transitRider:transit&&m.transitRider===true,
    routeNumber:transit&&routes.has(m.routeNumber)?m.routeNumber:undefined,
    shortBus:transit&&typeof m.shortBus==='boolean'?m.shortBus:undefined
  }
}

export function follow(host,now){
  const {x,z,y,yaw,speed}=host
  for(const p of host.riders.values())Object.assign(p,{x,z,y,yaw,speed,moved:now})
}

function exitSpot(game,p,host){
  const sin=Math.sin(host.yaw),cos=Math.cos(host.yaw)
  const bus=isTransit(host),length=bus?7:3.6
  const occupied=(x,z)=>{
    const dx=x-host.x,dz=z-host.z
    if(dx*dx+dz*dz>400)return true
    // Include a driver who's just disconnected and is no longer in players.
    if(Math.abs(dx*cos+dz*sin)<2.1&&Math.abs(dx*sin-dz*cos)<length)return true
    for(const q of game.players.values()){
      if(q!==p&&q!==host&&q.hp&&!q.room&&!q.ridingWith&&
        Math.hypot(x-q.x,z-q.z)<(q.car?isTransit(q)?7:3.6:1.2))return true
    }
    for(const {view} of game.parked.values())if(Math.hypot(x-view.x,z-view.z)<3.6)return true
    return false
  }
  let point=returnPoint(game.world,host,occupied)
  // A full bus at a junction can exhaust the pavement probes around
  // its centre. Try a door on each end before using a distant spawn.
  if(!point&&bus){
    const offset=p.seat%2?5:-5
    for(const d of [offset,-offset]){
      point=returnPoint(game.world,{x:host.x+d*sin,z:host.z-d*cos,yaw:host.yaw},occupied)
      if(point)break
    }
  }
  // No safe pavement nearby (e.g. a vehicle submerged in deep water).
  // Relocating is not a respawn: no healing, immunity or wanted reset.
  const homes=game.spawns[p.team]
  const {x,z,yaw=0}=point||homes[p.id%homes.length]
  return {x,z,yaw,y:game.world.floor(x,z)}
}

function eject(game,p,host,now,text){
  const at=exitSpot(game,p,host),vehicle=host.vehicle,driver=!!p.car
  Object.assign(p,at,vehicleFlags({}),{car:'',vehicle:0,paint:0,drop:false,seat:0,ridingWith:0,
    aim:false,anim:'idle',weapon:'0',speed:0,allowance:5,moved:now,ackVehicle:vehicle,ackUntil:now+3000})
  game.remember(p)
  p.send({t:'ejected',...at,vehicle,driver,text})
}

// Called before the host's old vehicle, location or room is overwritten.
export function releaseRiders(game,host,now){
  if(!host.riders)return
  for(const q of host.riders.values())eject(game,q,host,now,'Поездка завершена')
  host.riders=null
}

export function leaveRide(game,p,now,disconnect=false){
  if(!p.ridingWith)return
  const host=game.players.get(p.ridingWith)
  host.riders.delete(p.seat)
  if(!host.riders.size)host.riders=null
  if(!disconnect)eject(game,p,host,now)
  else {p.ridingWith=0;p.seat=0}
}

function takeWheel(game,p,host,now){
  const {car,paint,x,z,y,yaw,vehicle,speed,routeNumber,shortBus}=host
  const carState={car,paint,x,z,y,yaw,vehicle,speed,routeNumber,shortBus}
  // Transfer ownership and seats in one server turn. Never park on a swap.
  Object.assign(p,carState,{anim:'drive',aim:false,weapon:'0',fireAt:-Infinity,share:true,
    drop:host.drop,riders:host.riders,moved:now,allowance:5,ackVehicle:vehicle,
    ackUntil:now+3000,seizedUntil:now+4000})
  host.riders=null
  if(p.riders)for(const guest of p.riders.values())guest.ridingWith=p.id
  eject(game,host,p,now,'Машину отобрали')
  p.send({t:'seized',...carState})
}

export function requestRide(game,p,m,now){
  const fail=text=>p.send({t:'error',text})
  if(now<p.requestAt)return
  p.requestAt=now+450
  const host=game.players.get(m.id),seize=m.t==='seize'
  if(!host||host===p||!host.hp||host.room||host.ridingWith||!host.share||
    !host.vehicle||host.vehicle!==m.vehicle||!passengerLimit(host)||now<host.ackUntil||
    now-host.moved>5000)return fail('Этот транспорт уже недоступен')
  if(p.car||p.room||p.ridingWith||p.anim==='swim'||p.anim==='jump'||now<p.ackUntil)
    return fail('Подойдите к машине пешком')
  const bus=isTransit(host),reach=seize?(bus?7:3.8):(bus?7.5:4.5)
  if(Math.abs(host.speed)>(seize?1.5:3)||Math.hypot(host.x-p.x,host.z-p.z)>reach||
    Math.abs(host.y-p.y)>2.6||!game.clear(p,host))return fail('Подойдите к остановившейся машине')
  if(seize){
    if(host.ridingCab||host.transitRider||now<host.seizedUntil)return fail('Сейчас машину отобрать нельзя')
    return takeWheel(game,p,host,now)
  }
  const limit=passengerLimit(host)
  let seat=firstSeat(host)
  while(seat<=limit&&host.riders?.has(seat))seat++
  if(seat>limit)return fail('Свободных мест нет')
  host.riders??=new Map()
  host.riders.set(seat,p)
  Object.assign(p,{ridingWith:host.id,seat,aim:false,weapon:'0',anim:'drive',
    fireAt:-Infinity,allowance:5,drop:false,paint:0})
  follow(host,now)
}
