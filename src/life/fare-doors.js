import {heavyFor} from '../vehicles/heavy-spec.js'
import {doorPoint} from './door-room.js'
import {landing,freeLine} from './car-access.js'
import {streetBodies,distance2} from './math.js'

// Seat order is front right, rear right and rear left. Reserve a
// doorway until the actor using it is clear, even during dialogue.
export const seatDoors=[1,3,2]
export function chooseTarget(life,car,seat,person){
  const priority=[[1,3,2,0],[3,1,2,0],[2,3,1,0]]
  for(const key of heavyFor(car)?[1]:priority[seat]){
    if(key===0&&car.driven)continue
    if(life.driverSeat?.car===car&&life.driverSeat.key===key)continue
    if(car.driverTrip?.key===key)continue
    if(streetBodies(life).some(n=>n!==person&&n.ride?.car===car&&n.ride.key===key&&
      !n.ride.trapped&&(n.ride.entering||n.ride.progress>0)))continue
    for(const d of [.83,1.1,.56,.431]){
      const door=doorPoint(car,key,d)
      const player=life.player
      if(player&&!player.car&&distance2(player,door)<.77**2)continue
      if(landing(life,door,.352,person))return {key,door}
    }
  }
  return null
}

export function approachPoint(life,car,seat,target){
  const key=target?.key??seatDoors[seat]
  const along=key<2?1.18:-1.22
  for(const d of [2.364,1.806,1.382]){
    const at=doorPoint(car,key,d,along)
    if(landing(life,at,.35)&&(!target||freeLine(life,at,target.door)))return at
  }
  if(target)return target.door
  // A van alongside can block the whole kerb. Wait near a bumper,
  // then choose a door when the aisle clears.
  for(const k of [key,key^1]){
    for(const d of [1.32,.511,2.447])for(const forward of [-2.814,2.96,1.49,-1.47]){
      const at=doorPoint(car,k,d,forward)
      if(landing(life,at,.33))return at
    }
  }
}
