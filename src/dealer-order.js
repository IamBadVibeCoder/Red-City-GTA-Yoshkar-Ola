import {delivery,quote,vehicleEntry} from './garage.js'
import {aboveStreet} from './vehicles/deck.js'

// A showroom order must belong to this room and this console. An ordinary
// call from the phone is unavailable from inside buildings as before.
export function atDealer(g,point){
  const r=g.room,p=g.player
  return !!(point?.station==='dealer'&&r?.profile?.family==='motor'&&r.objects?.includes(point)
    &&g.interaction?.[2]===point&&!r.alarm&&!g.raid&&!g.cinema&&!g.show&&!g.reception&&!g.dialogue
    &&!p.ragdoll&&p.hp>0&&!p.ride?.hero&&!p.car&&!p.passenger&&!p.scooter&&!p.boat&&!p.swimming&&!p.wheelPass
    &&!g.passengers&&!g.cabJob&&!g.fareCar&&!g.photo
    &&!g.enemies.length&&!g.chase?.active&&!g.life.wanted&&!g.life.pending&&!g.life.inspection)
}

export function orderAtDealer(g,point,key,paint){
  const reject=text=>{g.hint(text);return false}
  const entry=vehicleEntry(key)
  if(!entry||!atDealer(g,point)||!point.models.includes(key))return reject('Заказ машины сейчас недоступен')
  const {price,saved}=quote(g,entry)
  if(price>g.money)return reject('Недостаточно наличных')
  const d=g.lobby?.door||g.door
  const w=g.world,preferred=w.safe(d.x+1.74*d.nx,d.z+1.74*d.nz)
  const exit=g.life.exitPoint(preferred,d)
  const player={...exit,ground:w.floor?.(exit.x,exit.z,d.stairs?.height||0)||0}
  // Use the real entrance and normal road/stop/obstacle checks. A failure at
  // this point leaves both the customer and their old car exactly in place.
  const street={player,world:w,life:g.life,fixtures:g.fixtures,car:g.car}
  if(aboveStreet(w,player)||!delivery(street,{...saved,...entry.shape}))
    return reject('У салона нет места для подачи')
  // Only callCar mutates the fleet, charges the order and saves. It also
  // verifies the final kerb position once the player is actually outside.
  g.leave(false,true)
  if(g.room)return false
  return g.callCar(key,paint)
}
