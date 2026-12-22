import {abs,angle,cos,sin,clamp,distance2,insideCar,point,gap,yawTo,reserved,vehicleLength} from './math.js'
import {parkingScan} from './parking-watch.js'
import {slotKey} from './bays.js'
import {canEnter} from './streaming.js'
import {makeCar,linkCar} from './traffic.js'
import {localModel,driverVariant} from './fleet.js'
import {makePerson} from './people.js'
import {abandonDriver,approachCar,driverDoor,exitDriver} from './motorists.js'
import {aisleAt,parkingPath,samplePath,approachPath,clearPath,lotClear} from './parking-path.js'

// Use the same slot and driver throughout a trip. A driver actually walks
// to the car before it moves and rejoins pedestrian traffic on arrival.
const turning=(job,phase,time)=>{
  job.phase=phase
  job.began=time
  job.wait=0
}
function footRoute(life,a,b,person){
  const count=Math.max(1,Math.ceil(gap(a,b)/.6))
  for(let i=0;i<=count;i++){
    const q={x:a.x+(b.x-a.x)*i/count,z:a.z+(b.z-a.z)*i/count}
    if(life.world.blocked(q.x,q.z,.34)||life.hooks.fixture?.(q.x,q.z,.34)||
       life.cars.some(c=>insideCar(q,c,.35))||life.people.some(n=>n!==person&&distance2(q,n)<.83**2)||
       distance2(life.player,q)<1.32**2)return false
  }
  return true
}
function frontCorner(c,door){
  const forward=vehicleLength(c)*.5+1.16
  return {x:door.x+sin(c.yaw)*forward,z:door.z-cos(c.yaw)*forward}
}
// A shopper returning to the car can keep the bag until they sit down.
// Never recruit people who have already committed to another journey.
export function canDriveHome(n,now){
  return n.hp>0&&!!n.walk&&!n.police&&!n.scooter&&!n.ride&&!n.friend&&!n.board&&!n.rail&&
    !n.strolling&&!n.crossing&&!n.errand&&!n.roadRole&&!n.waiting&&!n.chat&&!n.interview&&
    !n.appearance&&!n.role&&!n.customer&&!n.bench&&!n.byWater&&!n.jog&&!n.hello&&!n.ragdoll&&
    !n.connection&&!n.leaveBus&&!n.embarked&&!n.commute?.toward&&!n.handsUp&&
    n.gesture!=='down'&&n.gesture!=='flee'&&abs(n.ground||0)<.23&&
    !(n.alarm>now||n.rest>now||n.call>now||n.noRide>now)
}
function approaching(life,job){
  const {car:c,road:{s},hit}=job
  const stop=driverDoor(life,c)
  if(!stop)return false
  const door=stop.door
  const corner=frontCorner(c,door)
  if(!footRoute(life,corner,door))return false
  let driver
  for(const n of life.people){
    if(distance2(corner,n)>14**2||!canDriveHome(n,life.time))continue
    if(footRoute(life,n,corner,n)){driver=n;break}
  }
  if(!driver){
    if(life.crowd&&life.people.length>=[17,26,34][life.quality])return false
    // Fill the aisle on initial load, then admit new walkers only from
    // outside the camera, with the same exclusion margin as street NPCs.
    const side=(corner.z-hit.z)*s.dx-(corner.x-hit.x)*s.dz
    for(const by of [8.6,-10.4,14.7,-15.8,5.6,-5.6]){
      const t=hit.t+by
      if(t<1||t>s.len-1)continue
      const start=point(s,t,clamp(side,-s.r.width*.46,s.r.width*.46))
      if(!canEnter(life.view,start,true)||distance2(start,life.player)<5**2||
         !footRoute(life,start,corner))continue
      driver=makePerson(life,s,t,by>0?-1:1,driverVariant(c))
      Object.assign(driver,start,{yaw:yawTo(start,corner),ground:0})
      life.people.push(driver)
      break
    }
  }
  if(!driver)return false
  life.parking.depart(c)
  driver.commute=null
  job.n=driver
  job.ride=approachCar(life,c,driver,{...stop,approach:corner})
  turning(job,'walk',life.time)
  return true
}

function inbound(life,job){
  const {road:{path,dir,end,s}}=job
  const join=path.at(-1),ux=dir*s.dx,uz=dir*s.dz
  const intercept=life.cars.find(c=>{
    if(!c.route||c.noParkingUntil>life.time||c.slot!=null||c.parked||reserved(c)||c.borrowed||c.police||c.chase||c.transit||c.pullOff||
        c.hp<80||c.uncrewed||c.civilianSeats||c.manoeuvre||c.parkingMove||c.variant>1||c.speed>6.3||c.speed<.37||
        abs(angle(c.yaw-join.yaw))>.115)return false
    const x=join.x-c.x,z=join.z-c.z,forward=x*ux+z*uz
    return forward>7&&forward<20&&abs(x*uz-z*ux)<.36
  })
  let c=intercept
  if(!c){
    const t=end-dir*Math.min(dir>0?end-1.6:s.len-end-1.6,19.5)
    if((end-t)*dir<8.5)return false
    c=makeCar(life,s,t,dir,job.key%2)
    if(distance2(c,life.player)<9**2||!canEnter(life.view,c))return false
    localModel(c)
    c.speed=2.24
  }
  const route=approachPath(c,join)
  if(!clearPath(life,c,route)||!clearPath(life,c,path))return false
  if(!intercept)life.cars.push(c)
  job.car=c
  c.route=null
  job.lead=route
  turning(job,'approach',life.time)
  return true
}

function selectBay(life,arrival){
  const lot=life.parking,p=life.player
  let bays
  if(arrival){
    bays=life.world.near(p.x,p.z,54,'parking')
  }else bays=[...lot.items.values()]
  const count=bays.length
  if(!count)return
  let probes=0
  for(let i=0;i<count&&probes<5;i++){
    const entry=bays[(life.lotCycle*13+i)%count]
    const space=arrival?entry:entry.space
    if(!space)continue
    const d=distance2(space,p)
    if(d<6**2||d>52**2||life.lotJobs.some(j=>distance2(j.space,space)<21**2))continue
    if(!arrival&&(entry.hp<85||entry.variant>1||!entry.parked||
        abs(angle(entry.yaw-space.yaw))>.04||!life.cars.includes(entry)))continue
    const key=slotKey(space)
    if(arrival&&(lot.items.has(key)||lot.absent.has(key)))continue
    const hit=aisleAt(life.world,space)
    if(!hit)continue
    probes++
    // Do not block a marked road crossing or the stop line of a small
    // service road where the shopping aisle merges into traffic.
    if(['lights','crossings','stops'].some(key=>
      life.world.near(hit.x,hit.z,10,key).some(q=>distance2(hit,q)<9**2)))continue
    for(const dir of key&1?[-1,1]:[1,-1]){
      const road=parkingPath(space,hit,dir)
      if(!road)continue
      const job={car:arrival?null:entry,space,key,road,hit,at:0,arrival}
      if(arrival?!inbound(life,job):!clearPath(life,entry,road.path)||!approaching(life,job))continue
      // A stream refresh between the approach and the final turn must
      // not fill the slot with a second car.
      if(arrival)lot.vacant.set(key,space)
      job.status=job.car.parkingMove={taken:false}
      life.lotJobs.push(job)
      return true
    }
  }
  return false
}

function close(life,job,settle){
  const c=job.car
  c.parkingMove=null
  if(settle){
    c.speed=c.turn=0
    c.brake=false
    c.route=null
    c.parked=c.uncrewed=true
    life.parking.settle(c,job.space)
  }
  return true
}
function joinStreet(life,job){
  const {s,dir}=job.road
  linkCar(life,job.car,s,dir)
  job.car.noParkingUntil=life.time+48
  job.car.uncrewed=false
  return close(life,job,false)
}
function step(life,job,dt){
  const c=job.car,time=life.time
  if(job.status.taken||reserved(c))return true
  if(!life.cars.includes(c)||c.hp<=0||distance2(life.player,c)>(life.view?.roadEdge||198)**2){
    abandonDriver(life,job.n)
    c.speed=0;c.parked=c.uncrewed=true
    return close(life,job,gap(c,job.space)<.1)
  }
  if(job.phase==='walk'){
    if(!job.ride.done)return
    if(job.ride.done!=='seated')return close(life,job,true)
    turning(job,'start',time)
    return
  }
  if(job.phase==='leave'){
    if(job.ride.done)return close(life,job,true)
    return
  }
  const look=parkingScan(life,job)
  if(job.phase==='stop'){
    if(time-job.began<.645)return
    job.n=look?null:exitDriver(life,c)
    if(job.n){
      job.ride=job.n.ride
      job.ride.away=frontCorner(c,job.ride.door)
      c.parked=true
      turning(job,'leave',time)
    }else if(time-job.began>4)turning(job,'out',time)
    return
  }
  if(job.phase==='start'||job.phase==='shift'){
    c.brake=true
    if(time-job.began<(job.phase==='start'?.883:.903))return
    turning(job,job.phase==='start'?'out':'reverse',time)
  }
  const approach=job.phase==='approach',reverse=job.phase==='reverse'
  const path=approach?job.lead:job.road.path
  const left=reverse?job.at:path.at(-1).at-job.at
  const speed=Math.min(look?Math.max(0,abs(c.speed)-dt*4.76):Infinity,abs(c.speed)+dt*1.73,approach?4.7:reverse?1.67:2.79,Math.sqrt(Math.max(0,left)*4.57))
  const inc=Math.min(left,dt*speed)
  const at=job.at+(reverse?-inc:inc)
  const q=samplePath(path,at)
  c.turn=job.space.parallel
    ? Math.sign(angle(samplePath(path,at+.15).yaw-samplePath(path,at-.15).yaw))
    : Math.sign(angle(job.road.path.at(-1).yaw-job.space.yaw))
  if(look&&speed===0||!lotClear(life,c,q)){
    c.brake=true;c.speed=0
    job.wait+=dt
    if(job.wait>6&&approach)return joinStreet(life,job)
    if(job.wait>8&&!job.retry){
      job.retry=true
      turning(job,reverse?'out':'reverse',time)
    }
    return
  }
  job.wait=0
  c.brake=look||left<1.6
  c.speed=reverse?-speed:speed
  c.x=q.x;c.z=q.z;c.yaw=q.yaw
  job.at=at
  if(left-inc>1e-5)return
  if(approach){
    c.speed=0
    job.at=job.road.length
    turning(job,'shift',time)
  }else if(reverse){
    c.speed=c.turn=0
    turning(job,'stop',time)
  }else return joinStreet(life,job)
}

export function tickParking(life,dt){
  if(!life.parking)return
  const jobs=life.lotJobs
  for(let i=jobs.length-1;i>=0;i--)if(step(life,jobs[i],dt))jobs.splice(i,1)
  if(life.time<life.lotNext)return
  life.lotNext=life.time+3.41
  const p=life.player,capacity=life.quality===0?1:2
  if(jobs.length>=capacity||p.hidden||p.passenger||abs(p.speed)>5.1||life.wanted||life.pursuit||
      life.hooks.busy?.()||life.shots?.until>life.time)return
  for(let i=jobs.length;i<capacity;i++){
    const arrival=!!((life.lotCycle+Math.round(p.x*.1+p.z*.1))&1)
    life.lotCycle++
    if(!(selectBay(life,arrival)||selectBay(life,!arrival)))break
    life.lotNext=life.time+10.7
  }
}
