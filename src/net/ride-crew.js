// A seat is a rendering overlay. Keep it separate from the fare and bus
// simulation so boarding cannot affect ticket counts, AI or saved journeys.
export const peerVariant=p=>(Math.abs(p.id)*7+(p.team==='s'?5:0))%24

export function syncRideSeats(net,player){
  const before=net.rideSeats
  if(net.rideVehicle)delete net.rideVehicle.netSeats
  net.rideVehicle=null
  net.rideSnapshot=net.players
  net.rideSeats=null
  if(!player)return
  for(const p of net.players||net.peers){
    if(p.dead||p.hp<=0||p.room)continue
    // An NPC operates a service bus. Its network owner occupies seat 1
    // remotely. A local owner already has the usual handrail animation.
    const host=p.transitRider&&!p.ridingWith&&p.id!==net.id&&(p.car==='bus'||p.car==='trolley')
    if(!host&&(!p.ridingWith||p.ridingWith===p.id))continue
    const id=host?p.id:p.ridingWith,index=host?1:p.seat
    if(!Number.isInteger(index)||index<1||index>31)continue
    const map=net.rideSeats??=new Map()
    let seats=map.get(id)
    if(!seats)map.set(id,seats=[])
    if(seats[index])continue
    const previous=before?.get(id)?.[index]
    // Bus actors and their animation timers are keyed by this stable object.
    const record=previous?.id===p.id&&previous.team===p.team?previous:
      {id:p.id,team:p.team,seat:index,variant:peerVariant(p),local:p.id===net.id}
    record.name=p.name
    record.hp=p.hp
    record.shield=p.shield
    seats[index]=record
  }
  const car=player.car||player.passenger
  const local=net.rideSeats?.get(net.id)
  if(local&&car&&!car.netRide){
    net.rideVehicle=car
    car.netSeats=local
  }
}
