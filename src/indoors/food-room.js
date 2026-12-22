import {kitchenRoom52} from './kitchen52.js'
import {serve} from './food-service.js'
import {villageCafe} from './village-cafe41.js'
import {seat} from './food-seats.js'
import {detailRoom} from './food-walls.js'
import {foodCode} from './food-profiles.js'
import {supermarket} from './food-store.js'
import {simpleLine} from './food-line.js'
import {brewroom} from './food-coffee.js'
import {restaurantTable} from './restaurant-table.js'
import {restaurantQuick} from './restaurant-quick.js'

export function foodRoom(room,fallback){
  if(room.profile?.villageCafe)return villageCafe(room)
  const code=foodCode(room)
  const seed=(room.seed^Math.round((room.door.x||0)*13+(room.door.z||0)*79))>>>0
  if(code==='magnit')return supermarket(room,seed)
  if(room.profile?.house)return room.profile.route==='table'?restaurantTable(room):restaurantQuick(room)
  if(room.profile?.coffeeHouse)return brewroom(room)
  if(room.profile?.line==='market20a')return kitchenRoom52(room)
  if(code==='simple'&&room.profile?.line)return simpleLine(room,seed)
  if(!code)return fallback()
  serve(room,code,seed)
  seat(room,code,seed)
  detailRoom(room,code,seed)
}
