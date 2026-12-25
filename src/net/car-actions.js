import {vehicleEntry} from '../garage.js'
import {firstSeat,isTransit,passengerLimit} from './seats.js'
import {matchDeck} from '../vehicles/deck.js'
import {updateTrolley} from '../vehicles/trolley-power.js'
import {resetPassenger} from './passenger.js'
import {cancelTrip} from '../life/journey.js'

export function rideTarget(net){
  const g=net.g,p=g.player
  if(!net.connected||net.dead||!p||g.room||g.hire||p.car||p.passenger||p.scooter||p.boat||
    p.rail||p.ragdoll||p.swimming||p.ride||p.wheelPass||p.pullUp||p.terrace||p.y>.7)return null
  let nearest=null,best=Infinity
  for(const a of net.peers){
    if(!a.share||!a.car||!a.vehicle||a.dead||a.room||a.ridingWith||Math.abs(a.speed)>3||
       Math.abs((a.y||0)-(p.ground||0))>2.6)continue
    const limit=passengerLimit(a)
    if(!limit)continue
    const d=Math.hypot(p.x-a.x,p.z-a.z),bus=isTransit(a)
    if(d>=(bus?7.5:4.5)||d>=best)continue
    const canSeize=!a.transitRider&&!a.ridingCab&&Math.abs(a.speed)<=1.5&&d<=(bus?7:3.8)
    const seats=net.rideSeats?.get(a.id)
    let canBoard=false
    for(let i=firstSeat(a);i<=limit;i++)if(!seats?.[i]){canBoard=true;break}
    best=d
    nearest={id:a.id,name:a.name,vehicle:a.vehicle,car:a.car,canBoard,canSeize}
  }
  return nearest
}

export function requestSeat(net,act){
  const q=net.rideTarget
  if(!q)return
  if(act==='ride'&&!q.canBoard)return net.g.hint('Свободных мест нет')
  if(act==='seize'&&!q.canSeize)return net.g.hint('Подойдите к остановившейся машине')
  const now=performance.now()
  if(now<net.nextRide)return
  net.move()
  if(net.send({t:act,id:q.id,vehicle:q.vehicle}))net.nextRide=now+550
}

function seize(g,m){
  const p=g.player,key=m.car,bus=isTransit(m)
  const spec=vehicleEntry(key==='taxi'?'cab':key)?.shape
  const police=['police','patrol','patrolVan','3'].includes(key)
  const variant=spec?.variant??(bus?4:key==='patrolVan'?2:police?3:Number(key)||0)
  const c={...spec,variant,x:m.x,z:m.z,ground:m.y||0,yaw:m.yaw,speed:m.speed||0,
    hp:100,color:m.paint||spec?.color||0x434b54,borrowed:true,driven:true,uncrewed:false,
    parked:false,passengers:0,turn:0,steer:0,brake:false,slide:0,netId:m.vehicle,police}
  if(key==='patrolVan')c.model=key
  if(bus)Object.assign(c,{transit:true,bus:key==='bus',trolley:key!=='bus',shortBus:m.shortBus,
    routeNumber:m.routeNumber||'',seized:true,riders:[],stopName:'Вне маршрута',hold:0,doorsOpen:false})
  if(g.life){
    cancelTrip(g.life)
    g.life.requested=null
    g.life.cars.push(c)
  }
  if(g.world){
    matchDeck(g.world,c)
    if(bus&&!c.bus)updateTrolley(g.world,c)
  }
  g.borrowed=c
  Object.assign(p,{car:c,passenger:null,x:c.x,z:c.z,yaw:c.yaw,ground:c.ground,y:0,speed:0,vy:0,
    blocking:false,dodge:0,swing:null,ride:null})
  g.weapon=g.reloadUntil=0
  g.aiming=g.cover=g.lockAim=false
  g.cameraYaw=c.yaw;g.pitch=bus?.29:.229;g.lookAt=g.t
  g.life?.report?.('theft',c,police?2:1,police||bus)
  g.hint('Вы за рулём')
}

function eject(g,m){
  // A refused late boarding request can arrive after a local vehicle or room transition.
  if(m.driver===false&&!g.player.passenger?.netRide&&(g.room||g.player.car||g.player.passenger))return
  const p=g.player,c=p.car
  if(!resetPassenger(g,m)){
    if(c){
      c.driven=false;c.netId=0;c.netDrop=false
      delete c.netSeats
      const list=g.life.cars
      if(list.includes(c))list.splice(list.indexOf(c),1)
      if(g.borrowed===c)g.borrowed=null
      if(g.fareCar===c)g.fareCar=null
      if(g.car===c)c.parked=true
    }
    Object.assign(p,{car:null,ride:null,x:m.x,z:m.z,ground:m.y||0,yaw:m.yaw,y:0,vy:0,speed:0})
    g.cameraYaw=p.yaw;g.pitch=.16;g.lookAt=g.t
    g.plan?.()
  }
  g.hint(m.text||(c?'Машину отобрали':'Вы вышли из машины'))
}

export function changeDriver(net,m){
  const g=net.g
  net.lastCar=null
  net.nextRide=performance.now()+800
  g.input?.clear()
  if(m.t==='seized'){
    resetPassenger(g)
    seize(g,m)
  }else eject(g,m)
  net.send({t:'rideAck',vehicle:m.vehicle})
  net.move()
}
