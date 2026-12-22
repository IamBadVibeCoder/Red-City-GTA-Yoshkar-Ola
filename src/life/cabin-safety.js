import {fareAt} from '../fares.js'
import {heavyFor} from '../vehicles/heavy-spec.js'
import {abs,clear,distance2,reserved} from './math.js'
import {driverVariant} from './fleet.js'
import {emptySeats} from './passenger-exit.js'

// Ordinary passengers are independent of the route generator. Do not
// consume random draws that would change the next turn or traffic light.
export function fillSeats(c,road,sharing=24){
  if(c.parked||c.police||c.transit||c.chase||c.variant>2||road.type==='service')return
  const hash=(Math.imul(Math.round(c.x*29),53908951)^Math.imul(Math.round(c.z*17),11362993))>>>0
  const pick=hash%100
  if(pick>=sharing)return
  const count=pick>5||heavyFor(c)||c.variant===2?1:pick>0?2:3
  const seen=new Set([driverVariant(c)])
  c.civilianSeats=true
  c.passengers=count
  c.fares=[]
  for(let i=0;i<count;i++){
    let id=(hash>>>(4+i*8))%24
    while(seen.has(id))id=(id+1)%24
    seen.add(id)
    c.fares.push(id)
  }
}

function react(life,c,kind){
  const count=c.passengers
  if(!count||distance2(c,life.player)>21**2)return
  const seat=Math.floor(Math.abs(c.x+c.z*17))%count
  const who=fareAt(c.fares,seat)
  const speaker={voiceCar:c,x:c.x,z:c.z,gender:who.variant%2?'f':'m',appearance:who.appearance}
  if(life.voice(speaker,kind,(who.variant>>2)&1)){
    c.cabinCall=seat
    c.callClip=speaker.speechClip
    c.callFor=1.36
  }
}

// A glancing impact is a startle, not an evacuation. A passenger may
// ask to leave a heavily damaged cab. Nobody gets out into a moving lane.
export function cabinSafety(life,c,dt){
  if(c.callFor>0)c.callFor=Math.max(0,c.callFor-dt)
  if(c.flinch>0)c.flinch=Math.max(0,c.flinch-dt*1.23)
  if(c.holdExit>0)c.holdExit=Math.max(0,c.holdExit-dt)
  const hit=c.seatHit
  if(hit)c.seatHit=null
  if(c.transit||c.chase||c.slot!=null||c.police&&!reserved(c)||c.parkingMove||c.driverTrip)return
  const moving=!!(c.route&&!c.uncrewed&&!reserved(c)&&!c.parked)
  if(!moving&&!c.passengers&&!c.panicStop)return
  const danger=c.fire||c.hp<=0
  if(!danger&&c.civilianSeats&&c.passengers&&c.parked&&!c.uncrewed&&!c.route&&distance2(c,life.player)<46**2){
    emptySeats(life,c,'change',true)
    return
  }
  const nearby=life.shots
  const noise=nearby&&nearby.until>life.time&&c.heardShot!==nearby.until&&distance2(nearby,c)<21**2
  if(noise)c.heardShot=nearby.until
  const bang=noise&&clear(life.world,c,nearby,.11)
  const bullet=hit?.bullet,crash=hit&&!bullet&&hit.amount>3
  if(crash||bullet||bang){
    c.flinch=bullet||bang?1:Math.min(1,.34+hit.amount*.052)
    if(!danger&&c.passengers)react(life,c,crash?'crash':'danger')
  }
  if(hit&&c.hp<=(bullet?21:24)&&hit.amount>3)c.evacuate=true
  if(bullet&&moving&&c.hp<42)c.evacuate=true
  if(!danger&&!c.evacuate)return
  if(!danger&&c.hp>42){c.panicStop=c.evacuate=false;return}
  if(moving)c.panicStop=true
  if(abs(c.speed)>1.05&&c.hp>0){
    if(c.passengers&&c.askedExit!==true){c.askedExit=true;react(life,c,'getOut')}
    return
  }
  c.speed=0
  c.holdExit=.78
  emptySeats(life,c,danger?'fire':'damage',moving||!!c.panicStop)
  c.panicStop=c.evacuate=c.askedExit=false
}
