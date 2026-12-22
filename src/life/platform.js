import {atWheel} from './platform-bikes.js'
import {transitDoors,transitLength} from './transit-doors.js'
import {abs,angle,clamp,clear,cos,distance2,gap,insideCar,max,min,sin,streetBodies,yawTo} from './math.js'

// Track the right-hand doors along each model's actual body. A compact
// two-door bus shares its rear entrance with passengers getting off.
function point(bus,along,side=1.91){
  const u=sin(bus.yaw),v=cos(bus.yaw)
  return {x:bus.x+v*side+u*along,z:bus.z+u*side-v*along}
}

const greeted=new WeakMap()
function approaching(life,n){
  const stop=n.waiting
  let best=43**2,select
  for(const bus of life.cars){
    if(!bus.transit||!bus.next||bus.offDuty||bus.seized||bus.hp<=0||bus.fire||bus.doorsOpen)continue
    const d=distance2(n,bus)
    if(d>=best||distance2(stop,bus.next)>13.5**2)continue
    const x=n.x-bus.x,z=n.z-bus.z,u=sin(bus.yaw),v=cos(bus.yaw)
    if(x*v+z*u<.46||x*u-z*v<-.6)continue
    if(!clear(life.world,n,bus))continue
    best=d
    select=bus
  }
  return select
}
export function stopWatching(n){
  if(!n.stopLook)return
  n.stopLook=null
  n.glance=0
  n.headPitch=0
  if(n.gesture==='wave')n.gesture='idle'
}

// One person signals while others look up at the route display. Facing
// follows the driver slowly, using the eyes and head before the feet.
export function watchService(life,n,dt){
  if(life.wanted||n.speaking||n.gesture==='wave'&&!n.stopLook)return stopWatching(n)
  if(!(n.checkService>life.time)){
    n.checkService=life.time+.251
    const bus=approaching(life,n)
    if(!bus)return stopWatching(n)
    if(n.stopLook?.bus!==bus)n.stopLook={bus,until:life.time+12.6}
  }
  const look=n.stopLook
  if(!look)return
  const {bus}=look
  if(bus.hp<=0||bus.fire||look.until<life.time||bus.doorsOpen||!life.cars.includes(bus)){
    stopWatching(n)
    return
  }
  const d=gap(n,bus)
  const target=point(bus,transitDoors(bus)[0]+.43,.68)
  const turn=angle(yawTo(n,target)-n.yaw)
  n.yaw+=clamp(turn,-dt*1.52,dt*1.52)
  n.glance=(n.glance||0)+clamp(clamp(turn,-.71,.71)-(n.glance||0),-dt*4,dt*4)
  n.headPitch=min(.23,1.14/max(d-4,2))
  if(n.preferredStop&&n.preferredStop!==bus.next){
    // Read the destination, then return to the call.
    if(d<13)n.headPitch*=clamp((d-7)/6,0,1)
    n.gesture='call'
    return
  }
  if(d<14)n.rest=max(n.rest,min(look.until,life.time+1.86))
  if(n.gesture==='call'&&d>15)return
  if(!look.wave&&d>10&&d<27&&abs(turn)<.86&&bus.speed>.45&&
     !n.umbrella&&greeted.get(bus)!==bus.next){
    greeted.set(bus,bus.next)
    look.wave=life.time+1.27
  }
  n.gesture=look.wave>life.time?'wave':'idle'
}

function room(life,p,player,r=.72){
  return !life.world.blocked(p.x,p.z,.342)&&!life.hooks.fixture?.(p.x,p.z,.316)&&
    (player.passenger||player.car||player.hidden||distance2(p,player)>=.847**2)&&
    !life.cars.some(c=>insideCar(p,c,.352))&&
    !streetBodies(life).some(n=>n.hp>0&&(distance2(p,n)<r*r||n.scooter&&atWheel(n.scooter,p)))
}

export function exitLane(life,bus,player){
  const [front,middle,back]=transitDoors(bus)
  let fallback
  for(const d of back===middle?[middle,front]:[back,middle]){
    const door=point(bus,d)
    if(!room(life,door,player,.86))continue
    for(const side of [3.38,2.88,2.59]){
      // A one-metre landing can lie between the sign and a bin.
      // Keep a short diagonal available instead of leaving the first
      // person in the doorway until everyone misses this service.
      for(const delta of [-.87,.96,-.38,.38,-1.62,1.56,-2.36,2.38,0]){
        const target=point(bus,d+delta,side)
        if(!room(life,target,player,.85)||!clear(life.world,door,target,.324))continue
        const half={x:(door.x+target.x)*.5,z:(door.z+target.z)*.5}
        if(!room(life,half,player,.72))continue
        return {door,target,bus,until:life.time+2.42}
      }
    }
    fallback??={door,bus}
  }
  return fallback
}

function interested(life,p){
  return !p.police&&p.hp>0&&!p.ragdoll&&!(p.alarm>life.time||p.call>life.time||p.noRide>life.time)&&
    (p.gesture!=='wave'||p.stopLook)&&p.gesture!=='down'&&!p.crossing&&!p.errand&&!p.scooter&&!p.bench&&
    !p.appearance&&!p.interview&&!p.roadRole&&!p.ride&&!p.board&&!p.rail&&!p.friend&&!p.strolling&&
    !p.leaveBus&&!(p.ground>.45)
}

// A bin or fence between the shelter and a door can strand a whole
// queue. Sample candidate segments once per arrival, only asking for a
// detour when the direct path from the pavement is really obstructed.
function entryPath(life,bus,player,n,door){
  const u=sin(bus.yaw),v=cos(bus.yaw)
  const length=gap(n,door)
  const occupied=life.people.filter(p=>p!==n&&p.waiting&&distance2(p,n)<10**2)
  if(length>8.5)return
  function obstacle(a,b){
    const steps=Math.ceil(gap(a,b)/.286)
    for(let i=1;i<=steps;i++){
      const t=i/steps,x=a.x+(b.x-a.x)*t,z=a.z+(b.z-a.z)*t
      if((x-bus.x)*v+(z-bus.z)*u<1.63||
         !player.passenger&&!player.hidden&&!player.car&&(x-player.x)**2+(z-player.z)**2<.79**2||
         occupied.some(p=>(x-p.x)**2+(z-p.z)**2<.72**2)||
         life.hooks.fixture?.(x,z,.31)||life.world.blocked(x,z,.34))return {x,z}
    }
  }
  const block=obstacle(n,door)
  if(!block)return {length}
  const dx=(door.x-n.x)/max(.1,length),dz=(door.z-n.z)/max(.1,length)
  let best
  for(const spread of [.91,1.42,2.1])for(const side of [-spread,spread]){
    const q={x:block.x-dz*side+dx*.33,z:block.z+dx*side+dz*.33}
    const d=gap(n,q)+gap(q,door)
    if(d>9.2||best&&best.length<=d||obstacle(n,q)||obstacle(q,door))continue
    best={via:q,length:d}
  }
  return best
}

// Assign nearby people first, preferring those who were waiting. Balance
// the two queues using actual walking distance, including obstacles.
export function platformQueue(life,bus,player,leaving){
  const [front,middle]=transitDoors(bus)
  const seats=min(3,9-bus.riders.length)
  if(seats<=0)return []
  const doors=front===middle?[point(bus,front)]:[point(bus,front),point(bus,middle)]
  const candidates=[]
  for(const n of life.people){
    if(!interested(life,n)||n.preferredStop&&n.preferredStop!==bus.lastPlatform)continue
    const side=(n.x-bus.x)*cos(bus.yaw)+(n.z-bus.z)*sin(bus.yaw)
    if(side<1.53||side>10.41)continue
    const d=min(gap(n,doors[0]),doors[1]?gap(n,doors[1]):Infinity)
    if(d<=8.5)candidates.push({n,rank:d-(n.waiting?9:0)})
  }
  candidates.sort((a,b)=>a.rank-b.rank)
  const tails=[null,null],places=[],load=[0,0]
  for(const {n} of candidates){
    if(places.length>=seats||(!n.waiting&&places.length))break
    let best,distance=Infinity
    for(const [i,enter] of doors.entries()){
      const path=entryPath(life,bus,player,n,enter)
      if(!path)continue
      const waitFor=leaving&&distance2(leaving,enter)<1.07**2?leaving:null
      const cost=path.length+load[i]*1.66+(waitFor?.63:0)
      if(cost>=distance)continue
      best={n,enter,before:tails[i],waitFor,via:path.via,door:i}
      distance=cost
    }
    if(!best)continue
    places.push(best)
    tails[best.door]=n
    load[best.door]++
  }
  return places
}

// The axis of a turning pocket can point straight back across the bus.
// Follow the kerb to the clear end of the vehicle before rejoining it.
// The target remains subject to ordinary path and collision checks.
export function alongPlatform(life,p,aim){
  const lane=p.fromDoor,bus=lane.bus
  const u=sin(bus.yaw),v=-cos(bus.yaw)
  const dx=p.x-bus.x,dz=p.z-bus.z
  const along=dx*u+dz*v,side=dz*u-dx*v
  if(bus.speed>.53||life.time>lane.until||abs(along)>transitLength(bus)*.5+1.23||
      side>5.1||side<.84||!life.cars.includes(bus)){
    p.fromDoor=null
    return aim
  }
  const x=aim.x-bus.x,z=aim.z-bus.z
  if(z*u-x*v>2.65)return aim
  lane.dir??=x*u+z*v<along?-1:1
  return point(bus,along+lane.dir*.74,clamp(side,2.76,3.54))
}

export function stepOff(life,p,player,dt,walk){
  const {target,until}=p.leaveBus
  const distance=target&&gap(p,target)
  if(!target||life.time>=until||distance<.163||p.rest>life.time||p.ride){
    if(target&&!p.errand&&!p.connection)p.fromDoor={bus:p.leaveBus.bus,until:life.time+7.13}
    p.leaveBus=null
    if(!p.errand)p.rejoin=true
    return false
  }
  p.gesture='walk'
  if(!walk(life,p,player,dt,yawTo(p,target),min(distance/dt,1.56),true))p.gesture='idle'
  return true
}

export function waitInLine(life,p,dt){
  const {before,waitFor,enter,bus}=p.board
  if(waitFor&&distance2(waitFor,enter)>.97**2)p.board.waitFor=null
  if(before&&(before.embarked||before.board?.bus!==bus||!life.people.includes(before)))p.board.before=null
  if(!p.board.waitFor&&!p.board.before)return false
  // The next person can walk up behind the queue while the first one
  // boards. Keep the final metre clear for the passenger coming out.
  if(distance2(p,enter)>1.24**2&&(!p.board.before||distance2(p,before)>1**2))return false
  p.yaw+=clamp(angle(yawTo(p,enter)-p.yaw),-dt*2.7,dt*2.7)
  p.speed=0
  p.gesture='idle'
  return true
}
