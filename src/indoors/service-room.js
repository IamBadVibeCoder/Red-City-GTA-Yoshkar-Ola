import {closeGlass} from './food-cases.js'
import {surface} from './retail-surface.js'
import {wheelStore} from './service-wheels.js'
import {workshop} from './service-garage.js'
import {partsStore} from './service-parts.js'

export function serviceRoom(room){
  const m=surface(room,'Шины и диски')
  const kind=room.profile.kind
  if(kind==='workshop')workshop(room,m)
  if(kind==='wheels')wheelStore(room,m)
  if(kind!=='parts'||partsStore(room,m))m.finish()
  closeGlass(room)
}
