import {underStand} from './stadium44.js'
import {gymnastics} from './gymnastics44.js'
import {clubhouse} from './sport-floor.js'
import {choreography,weights} from './sport-fitness.js'
import {climbing,lodge} from './sport-leisure.js'
import {riding} from './sport-horse.js'
import {sportCourt} from './sport-court.js'
import {tennis} from './sport-tennis.js'
import {aquatic} from './sport-water.js'
import {aquaticLobby} from './sport-lobby.js'
import {detail} from './sport-detail.js'

export function sportRoom(room){
  clubhouse(room)
  const {mode}=room.profile
  if(mode==='swim'){
    aquatic(room)
    if(['water','aqua'].includes(room.profile.code))aquaticLobby(room)
  }
  else if(mode==='vestibule')underStand(room)
  else if(mode==='gymnastics')gymnastics(room)
  else if(mode==='climb')climbing(room)
  else if(mode==='strength')weights(room)
  else if(mode==='dance')choreography(room)
  else if(mode==='lodge')lodge(room)
  else if(mode==='paddock')riding(room)
  else if(mode==='tennis')tennis(room)
  else sportCourt(room)
  detail(room)
}
