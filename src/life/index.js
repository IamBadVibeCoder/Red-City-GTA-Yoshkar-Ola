import {attemptLine} from './chatter.js'
import {crowdCycle,beginWalk} from './commute.js'
import {assignLane} from './lanes.js'
import {roadPose} from '../vehicles/deck.js'
import {dryWalk} from './shore-watch.js'
import {footTraffic} from './personal-space.js'
import {onSlope} from './pier.js'
import {standAt,dedicatedCycleway} from './cycle-space.js'
import {acknowledge,neighbours} from './neighbours.js'
import {localTrips} from './foot-trips.js'
import {customerAt,watchCustomer} from './customer.js'
import {meetPartner,stepMeeting,saveMeeting} from './meeting.js'
import {stepRiders} from './bus-riders.js'
import {tickTakeover} from './transit-grab.js'
import {assignFreight,localModel} from './fleet.js'
export {localModel}
import { resetScooters, populateScooters, updateScooters } from './scooters.js'
import {nearRider} from './rider-change.js'
import { nearScooter, takeScooter, leaveScooter, rideScooter, saveScooter, restoreScooter } from './scooter-motion.js'
import { alarmAt, exitPoint } from './alarm.js'
import { canHide, shelter, surrenderTo, surrender } from './surrender.js'
import { resetRoads, struck, tickRoads } from './road-events.js'
import {tickMotorist} from './road-anger.js'
import { stationTravellers, exchangeRiders } from './train-riders.js'
import { createTrains, updateTrains, touchesTrain, trainImpact } from './trains.js'
import {railSpawnBlocked} from './railway-alert.js'
import { canEnter, makeView, retire, ahead } from './streaming.js'
import { tickParking } from './parking-move.js'
import { fillSeats, cabinSafety } from './cabin-safety.js'
import { emptySeats, stepExit, transferFrom } from './passenger-exit.js'
import { seatFares, unseatFares, waitForFares, resetFares, injuredFare } from './seat-return.js'
import { carDoor, tickDoor, forgetDoor } from './car-door.js'
import { tickResponse } from './responder.js'
import { takeDriver, driverStep } from './motorists.js'
import { taxiStop, boardingTaxi } from './taxi.js'
import { promenade } from './promenade.js'
import {checkAnnouncement} from '../transit-announcements.js'
import { nearTransit, disembark, dispatchTransit, stepTransit, occupiesTransitLane, publicLines, transitAisle } from './transit.js'
import {runsAt} from './timetable.js'
import {linesAt,nearPlatform,departures,requestService,updateRequest,waitPrompt} from './departures.js'
import { tickDamage } from '../vehicles/damage.js'
import { abs, min, max, clamp, distance2, gap, yawTo, clear, insideCar, reserved, streetBodies, vehicleWidth, vehicleLength } from './math.js'
import {gated,joinTraffic} from './junction.js'
import { makeCar, canFit, drive, driveable } from './traffic.js'
import {localWalker,parkRest,weatherGear,greetSeated} from './leisure.js'
import { makePerson, besideRoad, walkable, endChat, updatePerson, waitAtStop, hearShots } from './people.js'
import {panicTraffic} from './panic-traffic.js'
import {answerInspection} from './inspection.js'
import { dismiss, incident, updatePolice } from './police.js'
import { coordinateLights } from './signals.js'
export { signalAt } from './signals.js'

// Clip the candidate interval to a circular streaming radius before
// sampling. A very long road through a village should still carry cars.
function nearbySegments(world, player, view) {
  const radius = view.initial ? 150 : view.roadEdge
  const paths = [], roads = [], inbound = []
  for (const s of world.near(player.x, player.z, radius, 'segments')) {
    if (s.len < 4) continue
    const x = player.x - s.a.x, z = player.z - s.a.z
    const t = x * s.dx + z * s.dz
    const across = z * s.dx - x * s.dz
    if (abs(across) >= radius) continue
    const span = Math.sqrt(radius * radius - across * across)
    const low = max(0, t - span), high = min(s.len, t + span)
    if (high - low < 4) continue
    const d = Math.hypot(across, t - clamp(t, low, high))
    const part = { s, low, high, d }
    if ((walkable(s)||dedicatedCycleway(s)) && s.r.type !== 'service' && (view.initial || d<view.footEdge)) paths.push(part)
    if (driveable(s) && high - low > 11) {
      roads.push(part)
      if(!view.initial && s.r.type!=='service'){
        const t=(high+low)*.5
        const p={ x:s.a.x+s.dx*t, z:s.a.z+s.dz*t }
        if(ahead(view,p)>.39*d && d>view.road*.61)inbound.push(part)
      }
    }
  }
  paths.sort((a, b) => a.d - b.d)
  roads.sort((a, b) => a.d - b.d)
  return { paths, roads, inbound }
}

const choose = (life, a) => a[Math.floor(life.random() * a.length)]
const dir = life => life.random() < 0.5 ? -1 : 1
const variants = [0, 0, 0, 1, 1, 2]
function spawnPeople(life, player, paths, count, initial) {
  if (!paths.length) return
  const { people, world, cars } = life
  const safe = p => {
    if(!canEnter(life.view,p,true)||standAt(life,p,null,.413)||onSlope(world,p.x,p.z)||
      !p.bench&&!p.ground&&life.hooks.fixture?.(p.x,p.z,.311))return false
    // Companions and bus queues can shift sideways after makePerson.
    // Sample the final spawn position, even while the actor is at rest.
    if(world.floor)p.ground=world.floor(p.x,p.z,p.ground||0)
    return !railSpawnBlocked(life,p)&&dryWalk(world,p.x,p.z,p.ground)&&!touchesTrain(life,p.x,p.z,.47,p.ground) && !world.blocked(p.x, p.z, 0.38,p.ground||0) &&
    streetBodies(life).every(n => distance2(n, p) > 1.15 ** 2) &&
    cars.every(c => !insideCar(p, c, 0.42))
  }
  if(initial&&!player.car&&!player.passenger&&!life.wanted&&world.stops?.length){
    let nearby=null,best=44
    for(const stop of world.near(player.x,player.z,best,'stops')){
      const d=gap(stop,player)
      if(d<best){best=d;nearby=stop}
    }
    if(nearby)waitAtStop(life,player,nearby,safe,life.serviceLines??publicLines,count)
  }
  stationTravellers(life,player,safe,count)
  promenade(life, player, paths, count, initial, safe)
  // The ten closest OSM links near the coffee kiosk are mostly short
  // paths to entrances. Keep a share for the flight to the water, but
  // never create someone on the stairs in sight of a moving player.
  if(world.sites?.coffeePier&&people.length<count&&!life.wanted&&life.rain<.65&&
      (life.minutes??900)>382&&(life.minutes??900)<1320&&
      (player.x-2276.6)**2+(player.z+1225.7)**2<127**2){
    const flight=paths.find(({s})=>s.r.coffeePier&&s.len<10)
    if(flight&&!people.some(n=>n.walk?.segment?.r.coffeePier)){
      const n=makePerson(life,flight.s,1.08+life.random()*3.77,1,Math.floor(life.random()*24))
      if(gap(n,player)>(initial?5:27)&&safe(n)){
        localWalker(life,n)
        people.push(n)
      }
    }
  }
  parkRest(life,player,count,initial,safe,besideRoad)
  for (let i = 0; i < count * 4 && people.length < count; ++i) {
    const { s, low, high } = initial && i < 10 ? paths[i % paths.length] : choose(life, paths)
    if(dedicatedCycleway(s))continue
    if(s.r.coffeePier&&people.filter(n=>n.walk?.segment?.r.coffeePier).length>=2)continue
    if (s.r.name && s.r.type==='footway' && /набереж/i.test(s.r.name) &&
        people.some(n=>n.strolling && n.walk.segment===s)) continue
    const t = initial && i === 0
      ? clamp((player.x - s.a.x) * s.dx + (player.z - s.a.z) * s.dz, low + 0.7, high - 0.7)
      : low + 0.6 + life.random() * (high - low - 1.2)
    const v = Math.floor(life.random() * 24)
    const n = makePerson(life, s, t, dir(life), v)
    const d = gap(n, player)
    if (d < (initial ? 5 : 25) || d > (initial?117:life.view.footEdge) || !safe(n)) continue
    // At crossings, prefer an actual footpath or sidewalk to the open road.
    const street = world.nearest(n.x, n.z, 10, driveable)
    if (n.ground<=2.65&&street && street.d < street.s.r.width * 0.5 - 0.2) continue
    localWalker(life,n)
    beginWalk(life,n)
    people.push(n)
    if (!n.jog && people.length < count && !s.r.drive && !s.r.coffeePier && (people.length === 1 || life.random() < 0.16)) {
      const dt = t + (s.len - t > 2.4 ? 1.65 : -1.65)
      if (dt < 0) continue
      const companion = makePerson(life, s, dt, -n.walk.dir, v ^ 1)
      if (safe(companion) && gap(player, companion) >= 4) people.push(companion)
    }
  }
}

// The offset of an informal parking position on a service lane
// can land precisely on its parallel sidewalk. Check the nose and
// tail as well, or a driveway crossing can still be sealed off.
function walkOnly(s){
  const r=s.r
  return !r.drive&&!r.bridge&&!r.tunnel&&
    (r.type==='footway'||r.type==='cycleway'||r.type==='pedestrian'||r.type==='steps')
}
export function parkingOnWalk(world,c,s){
  const width=vehicleWidth(c)*.5+.094
  const extent=Math.max(0,vehicleLength(c)*.5-.433)
  for(let i=-1;i<=1;i++){
    const x=c.x+i*extent*s.dx,z=c.z+i*extent*s.dz
    if(world.courtSurface?.(x,z,width)==='stone')return true
    const path=world.nearest(x,z,width+2.35,walkOnly)
    if(path&&path.d<width+path.s.r.width*.5)return true
  }
  return false
}

function spawnCars(life, player, roads, inbound, count, initial) {
  if (!roads.length) return
  const { cars, world } = life
  const people=streetBodies(life)
  let ambient = 0, parked = 0, patrols = 0, loads=0
  const transit = cars.filter(c => c.transit && c.hp > 0)
  for (const c of cars) {
    if (reserved(c) || c.borrowed || c.chase || c.transit || c.slot!=null) continue
    if (c.police) patrols++
    else ambient++
    if(c.route?.freight)loads++
    if (c.parked) parked++
  }
  for (let i = 0; i < count * 7 && ambient < count; ++i) {
    const advance = inbound.length && i%4!==3 && (life.view.speed>6 || i%2===0)
    const { s, low, high } = initial && i < 9 ? roads[i % roads.length] : choose(life, advance?inbound:roads)
    const t = low + 4 + life.random() * (high - low - 8)
    const toward = s.dx * (s.a.x-player.x) + s.dz * (s.a.z-player.z) + t
    const direction = s.r.oneway ? 1 : advance && life.random()<.58 ? (toward>0?-1:1) : dir(life)
    const service = s.r.type === 'service'
    if((service||s.barrier)&&gated(life,s))continue
    // The kerb lane on city arterials carries trolleybuses. Park
    // along residential streets and local driveways instead.
    const park = service ? i > 1 && life.random() < 0.73 :
      s.r.type === 'residential' && s.r.width > 10.1 && life.random() < 0.2
    if (park && parked >= Math.ceil(count * 0.32)) continue
    if (!park && service && (ambient >= parked + 3 || (!s.r.oneway && s.r.width < 4.6))) continue
    const police = !patrols && !park && !life.wanted && life.random() < 0.14
    const c = makeCar(life, s, t, direction, police ? 3 : choose(life, variants), park)
    const truck=assignFreight(c,s,t,loads,life.minutes??900)
    if(!truck)localModel(c)
    if(!park)assignLane(c,s,t,direction)
    if (park && service) {
      if (transitAisle(s)) continue
      // Keep short local access roads usable. Leave the parked vehicle
      // against the outer curb and skip the candidate if a wall intervenes.
      c.x -= direction * s.dz * 2.22
      c.z += direction * s.dx * 2.22
      const street = world.nearest(c.x, c.z, 7, driveable)
      if (street && street.s !== s && street.d < street.s.r.width * 0.5 + 0.84) continue
      // The nearest centreline is often the driveway itself. Check
      // the full projection of the car against the adjoining avenue.
      const avenue=world.nearest(c.x,c.z,14,q=>q.r.drive&&q.r.type!=='service')
      if(avenue){
        const {dx,dz,r}=avenue.s
        const reach=.5*(vehicleWidth(c)*abs(s.dx*dx+s.dz*dz)+vehicleLength(c)*abs(s.dx*dz-s.dz*dx))
        if(avenue.d<r.width*.5+reach+.19)continue
      }
    }
    if (!park&&!joinTraffic(life,c,s,t,direction))continue
    if (transit.some(bus=>occupiesTransitLane(bus, c))) continue
    if (railSpawnBlocked(life,c,true)||trainImpact(life,c)) continue
    if (life.pursuit?.blocksSpawn(c)) continue
    const d = gap(c, player)
    if (d < (initial ? (park ? 12 : 23) : 48) || d > (initial?148:life.view.roadEdge) ||
        !canEnter(life.view,c) || !canFit(world, c, c, c.yaw) ||
        cars.some(other => distance2(other, c) < (park ? 6.4 : 9.2) ** 2) ||
        people.some(n => insideCar(n, c, 0.91))) continue
    if (park&&service&&parkingOnWalk(world,c,s))continue
    if (police) patrols++
    else { if(truck)loads++;ambient++ }
    if (park) parked++
    else fillSeats(c,s.r,life.crowd?.sharing)
    cars.push(c)
  }
}

function populate(life, player) {
  const { people, cars } = life
  const initial = !life.populated
  life.populated = true
  const cycle=life.crowd=crowdCycle(life,player)
  const count=Math.round([17,26,34][life.quality]*(cycle?.foot??1))
  // Save headroom for the mission driver and keep circulation possible
  // on the one-lane residential streets used by the getaway routes.
  const budget=(life.pursuit?[10,14,18]:[12,19,26])[life.quality]
  let traffic=Math.round(budget*(cycle?.cars??1))-min(8,life.wanted*2)
  const view=life.view=makeView(life,player,initial)
  for (let i=people.length-1;i>=0;i--) {
    const p=people[i]
    if (p===life.emergency?.person || p.scooter || p.interview || p.roadRole || p.ride || (p.police && life.wanted &&
      (p.patrol?.blockade||p.returning&&p.patrol&&cars.includes(p.patrol)||distance2(p,player)<198**2))) continue
    const expired=life.time>=p.removeAt || (people.length>count&&!p.police)
    if (retire(view,p,true,expired)) {
      endChat(life,p)
      people.splice(i,1)
    }
  }
  let movingTotal=cars.length
  for(const c of cars)if(c.slot!=null)movingTotal--
  for (let i=cars.length-1;i>=0;i--) {
    const c=cars[i]
    if (c.hired || c.production || c.parkingMove || c.pullOff || reserved(c) || c.slot!=null || c.chase || c===player.car || c===player.passenger) continue
    if (c.police && !c.borrowed && life.wanted && distance2(c,player)<260**2)continue
    const expired=c.hp<=0 || c.wait>24 || c.stuck>25 || (movingTotal>traffic+4&&!c.police&&!c.transit)
    if (retire(view,c,false,expired)){cars.splice(i,1);movingTotal--}
  }
  const { paths, roads, inbound } = nearbySegments(life.world, player, view)
  const seats=life.world.cityBoundary?Math.round([3,4,5][life.quality]*(cycle?.riders??1)):0
  const riding=seats?people.reduce((n,p)=>p.scooter?n+1:n,0):0
  const first=people.length
  spawnPeople(life, player, paths, count-max(0,seats-riding), initial)
  dispatchTransit(life, player)
  // A single rural road should not receive a whole city district's
  // traffic. Base the headway on the available length of through roads.
  if(roads.length&&roads.length<40&&life.world.near(player.x,player.z,126,'buildings').length<8){
    let available=0
    for(const {s,low,high} of roads)if(s.r.type!=='service')
      available+=(high-low)*(s.r.oneway?.63:1)
    if(available<(initial?150:view.roadEdge)*5.25)
      traffic=min(traffic,clamp(Math.round(available/97),3,[6,9,12][life.quality]))
  }
  spawnCars(life, player, roads, inbound, traffic, initial)
  // A driver may need to walk to a bay immediately after this refresh.
  // Leave one place in the shared budget if an aisle is actually close.
  const reserve=cycle&&seats>1&&life.lotNext<=life.time&&life.parking?.items.size&&
    cars.some(c=>c.slot!=null&&c.variant<2&&distance2(c,player)<53**2)
  populateScooters(life,player,paths,roads,seats,reserve?count-1:count)
  neighbours(life,player,first)

}

export class Life {
  constructor(world, hooks = {}) {
    this.world = world
    this.hooks = hooks
    this.quality = hooks.quality ?? 1
    this.rain = 0
    this.time = 0
    this.cars = []
    this.people = []
    this.seed = hooks.seed || 0x121026
    coordinateLights(world)
    this.reset()
  }

  random() {
    // Separate per-world state keeps replay diagnostics reproducible.
    this.seed ^= this.seed << 13
    this.seed ^= this.seed >>> 17
    this.seed ^= this.seed << 5
    return (this.seed >>> 0) / 4294967296
  }

  reset() {
    this.emergency=null
    this.nextAid=0
    this.inspectionDoor=null
    forgetDoor(this)
    this.lastDoor=this.meeting=null
    resetFares(this)
    this.fareLost=false
    this.customer=this.customerLost=null
    this.warnedAt=-Infinity
    this.lotJobs=[]
    this.lotCycle=this.lotNext=0
    this.checkBench=0
    this.footIndex=0
    this.district=this.crowd=null
    this.nextFoot=this.time+.84
    this.nextYard=this.nextHello=this.nextPhoto=0
    this.lastYard=null
    if(this.parking)this.parking.last=null
    resetRoads(this)
    this.roadReactions=this.roadDriver=null
    resetScooters(this)
    this.trains=createTrains(this.world)
    this.people.length = 0
    this.staffJob=null
    this.nextDuty=0
    for (let i = this.cars.length - 1; i >= 0; --i) {
      const c=this.cars[i]
      if (!reserved(c)) this.cars.splice(i, 1)
      else if(c.pickupDoors){
        c.driverTrip=null
        c.waitingPassengers=c.pendingSeats=c.waitForFares=0
        c.pickupDoors.fill(0)
      }
    }
    this.dismiss()
    this.chatLog=null
    this.hurtUntil = this.speakAt = this.refreshAt = this.nextConversation = 0
    this.flow=null
    this.player = null
    this.populated = false
    this.view = null
    this.shots=null
    this.witnessUntil=0
    this.nextBus = 0
    this.relief=null
    this.journey=null
    this.requested=this.platformCache=null
    this.lastLine=null
    this.timetableHistory?.clear()
    this.shuttleRuns?.clear()
    this.pursuit=null
  }

  dismiss() {
    dismiss(this)
  }

  alarmAt(outside,stars=2,door,event) {
    return alarmAt(this,outside,stars,door,event)
  }

  exitPoint(preferred,door) {
    return exitPoint(this,preferred,door)
  }

  canHide(player=this.player) {
    return canHide(this,player)
  }

  shelter(dt,outside) {
    return shelter(this,dt,outside)
  }

  answerInspection(player=this.player) {
    return answerInspection(this,player)
  }

  canSurrender(player=this.player) {
    return !!surrenderTo(this,player)
  }

  surrender(player=this.player) {
    return surrender(this,player)
  }

  takeDriver(car) {
    const accepted=takeDriver(this,car)
    if(accepted&&car.civilianSeats)emptySeats(this,car,'theft')
    return accepted
  }

  carDoor(player,car,entering,destination) {
    const accepted=carDoor(this,player,car,entering,destination)
    if(accepted&&entering)transferFrom(this,car)
    if(accepted&&!entering)car.uncrewed=true
    if(accepted)this.lastDoor=!entering&&destination?{car,x:destination.x,z:destination.z}:null
    return accepted
  }

  seatFares(car) {
    seatFares(this,car)
  }

  meetPartner(actor,saved) { return meetPartner(this,actor,saved) }
  saveMeeting() { return saveMeeting(this) }

  contactCar(car, closing, approach) {
    struck(this,car,closing,approach)
  }

  gunfire(position,report=false){
    this.shots={x:position.x,z:position.z,until:this.time+5.25}
    if(this.filming)return false
    panicTraffic(this,position)
    return hearShots(this,this.shots,report)
  }

  report(event, position, stars = 1, force = false) {
    if(this.filming)return false
    if(event==='shot')this.gunfire(position)
    if(event==='horn')this.pursuit?.horn(position)
    return incident(this, event, position, stars, force)
  }

  voice(n, event, index, force = false) {
    return attemptLine(this,n,event,index,force)
  }

  customerAt(stop,variant) { return customerAt(this,stop,variant) }

  taxiStop(car, count, fares) {
    const skip=unseatFares(this,car,count)
    const changed=taxiStop(this,car,count,fares,skip)
    if(changed&&this.fareWalk?.target===car)seatFares(this,car)
    return changed
  }

  continueExit(n,player,dt) {
    const r=n.ride
    if(r.part!=='out'&&r.part!=='return'&&!this.fareWalk?.target)return
    for(const key of ['departed','near','retry','start','check'])if(r[key]!=null)r[key]-=dt
    stepExit(this,n,player,dt)
  }

  nearScooter(player) { return nearScooter(this,player) }
  nearRider(player) { return nearRider(this,player) }
  takeScooter(player,scooter) { return takeScooter(this,player,scooter) }
  leaveScooter(player) { return leaveScooter(this,player) }
  rideScooter(player,input,dt) { return rideScooter(this,player,input,dt) }
  saveScooter(player) { return saveScooter(player) }
  restoreScooter(player,saved) { return restoreScooter(this,player,saved) }

  nearPlatform(player=this.player) { return nearPlatform(this,player,this.serviceLines??publicLines) }
  servingStop(stop,preferred) {
    if(!Number.isFinite(this.minutes))return true
    const list=linesAt(this.serviceLines??publicLines,stop)
    for(const entry of list)
      if((!preferred||preferred===entry.stop)&&runsAt(this,entry.line,entry.stop))return true
    return false
  }
  departures(stop) { return departures(this,stop,this.serviceLines??publicLines) }
  requestService(stop,ref) { return requestService(this,stop,ref,this.serviceLines??publicLines) }
  waitPrompt() { return waitPrompt(this) }

  nearTransit(player) {
    return nearTransit(this, player)
  }

  board(player) {
    const bus = this.nearTransit(player)
    if (bus) {
      this.requested=null
      bus.hold = max(bus.hold, this.time + 2.1)
      if(!this.hooks.routeDisplay)this.hooks.notify?.((bus.bus?'Автобус ':'Троллейбус ') + bus.routeNumber + ' · Следующая остановка ' + bus.next.name)
    }
    return bus
  }

  disembark(car) {
    return disembark(this, car)
  }

  talk(p) {
    if (!p || p===this.inspection?.officer || p.scooter || p.interview || p.roadRole || !this.player || this.player.hidden || this.player.swimming || this.player.car || this.player.passenger || p.hp <= 0 ||
        p.alarm > this.time || p.call > this.time || p.gesture === 'down' || (p.police && this.wanted) ||
        distance2(p, this.player) > 3.5 ** 2 || !clear(this.world, p, this.player)) return false
    if(p.bench){
      if(!greetSeated(this,p,this.player))return false
      this.voice(p,'talk',undefined,true)
      return true
    }
    endChat(this, p)
    p.yaw = yawTo(p, this.player)
    p.speed = 0
    p.gesture = 'wave'
    p.rest = this.time + 3.7
    this.voice(p, 'talk', undefined, true)
    return true
  }

  update(dt, player) {
    if (!Number.isFinite(dt) || dt <= 0 || !player) return
    this.player = player
    if(this.requested)updateRequest(this,player)
    footTraffic(this,player,dt)
    const old=this.lastDoor
    if(old&&(player.car||distance2(old,player)>.2**2||old.car.fire||old.car.hp<=0||
      !this.cars.includes(old.car)))this.lastDoor=null
    this.quality = clamp(Math.round(this.quality) || 0, 0, 2)
    const steps = max(1, Math.ceil(min(dt, 0.25) * 30))
    const step = min(dt, 0.25) / steps
    for (let i = 0; i < steps; i++) {
      this.time += step
      if(this.trains.length){
        updateTrains(this,player,step)
        exchangeRiders(this,player)
      }
      if (this.time >= this.refreshAt) {
        this.refreshAt = this.time + clamp(1.08 - abs(player.speed || 0) * .026, .43, 1.08)
        populate(this, player)
      }
      if(this.inspectionDoor){
        const {car,officer,until}=this.inspectionDoor
        if(this.time>=until||this.wanted||car.driven||!car.uncrewed||car.hp<=0||
            officer.hp<=0||officer.patrol!==car||!this.people.includes(officer))this.inspectionDoor=null
      }
      tickRoads(this,step)
      if(this.roadDriver)tickMotorist(this)
      tickResponse(this,step)
      tickParking(this,step)
      for (const c of this.cars) {
        c.quality = this.quality
        c.rain = this.rain
        tickDamage(c, step)
        if(c.busEvac)tickTakeover(this,c,step)
        if(c.slot==null)cabinSafety(this,c,step)
        if (c.hired || c.parkingMove || c.pullOff || reserved(c) || c.borrowed || c.chase || c === player.car) continue
        if (c.transit) {
          stepTransit(this, c, player, step)
          if(player.passenger===c)checkAnnouncement(this,c)
          stepRiders(this,c,player)
        } else if (c.hp <= 0) {
          c.speed = 0
          c.siren = false
          c.parked = true
        } else if (!(c.police && (this.wanted||this.inspection?.car===c))) drive(this, c, player, step)
        if(this.world.roadDeck&&(c.transit||c.route)&&!(c.police&&this.wanted))roadPose(this.world,c)
      }
      localTrips(this,player)
      for (let j = 0; j < this.people.length; j++) {
        const p = this.people[j]
        if(!p.embarked){
          const boarding=p.ride&&!injuredFare(this,p,step)&&(p.ride.rescue?stepExit(this,p,player,step):
            p.ride.driver?driverStep(this,p,player,step):boardingTaxi(this,p,player,step))
          if(!boarding)updatePerson(this,p,player,step)
          if(p.hello)acknowledge(this,p)
          weatherGear(this,p,step)
        }
        if (p.embarked) this.people.splice(j--, 1)
      }
      if(this.customer)watchCustomer(this,player,step)
      if(this.meeting)stepMeeting(this,player,step)
      if(this.doorActor)tickDoor(this,player,step)
      if(this.fareWalk||player.car?.waitForFares>0)waitForFares(this,player,step)
      updateScooters(this,step)
      if(!this.filming)updatePolice(this, player, step)
    }
  }
}
