import {abs,angle,atan2,clamp,cos,distance2,gap,max,min,point,sin,vehicleLength,yawTo} from './math.js'
import {signalAt} from './signals.js'

// Map features are immutable. Reuse the same centre line, width and lights
// for pedestrians arriving from the stop and from the opposite pavement.
const cache=new WeakMap()
const thoroughfare=s=>s.r.drive&&s.r.width>4.5&&!s.r.bridge&&s.r.type!=='service'

function stripe(world,mark){
  if(cache.has(mark))return cache.get(mark)
  const near=world.nearest(mark.x,mark.z,4.2,thoroughfare)
  let zebra=null
  if(near){
    const {x,z,s,t}=near
    const yaw=atan2(s.dx,-s.dz)
    let signal=null,closest=16**2
    for(const light of world.near(x,z,16,'lights')){
      const d=distance2(light,near)
      if(d<closest&&abs(cos(yaw-(light.axisYaw??yaw)))>.74){
        signal=light
        closest=d
      }
    }
    zebra={x,z,s,t,signal,yaw,half:s.r.width*.5}
  }
  cache.set(mark,zebra)
  return zebra
}

// The geo index inserts a road into every bin touched by its half width.
// Scanning the one bin avoids a new nearest-road array on every footstep.
function roadSurface(world,x,z){
  const area=world.layers?.segments
  if(!area){
    const road=world.nearest(x,z,10,thoroughfare)
    return road&&road.d<road.s.r.width*.5-.34
  }
  for(const s of area.at(x,z)){
    if(!thoroughfare(s))continue
    const u=x-s.a.x,v=z-s.a.z
    const t=clamp(s.dx*u+s.dz*v,0,s.len)
    if((u-t*s.dx)**2+(v-t*s.dz)**2<(s.r.width*.5-.34)**2)return true
  }
  return false
}

export function clearPavement(life,a,b,checkStreet=true){
  const count=max(1,Math.ceil(gap(a,b)/.868))
  for(let i=1;i<=count;i++){
    const x=a.x+(b.x-a.x)*i/count,z=a.z+(b.z-a.z)*i/count
    if(life.world.blocked(x,z,.319)||life.hooks.fixture?.(x,z,.257))return false
    // Include a check close to the destination and sample the walk itself
    // every 2.6 m. A route to a shop may not cut through another street.
    if(checkStreet&&i>1&&(i===count||i%3===0)&&roadSurface(life.world,x,z))return false
  }
  return true
}

function plan(life,n,zebra,sign,ambient=false,lane=1){
  const {s,t,half}=zebra
  // Keep the two flows on opposite halves of the stripes and leave room
  // to look both ways without standing in the path of a turning bus.
  const shift=sign*lane*(.39+(n.variant%5)*.084)
  const start=point(s,t+shift,sign*(half+.883))
  const end=point(s,t+shift,-sign*(half+.883))
  return {zebra,start,end,sign,ambient,phase:0,stamp:life.time,remaining:gap(n,start),
    pace:clamp(1.295+.425*n.pace,1.67,2.1)}
}

const across=(n,x)=>(n.z-x.z)*x.s.dx-(n.x-x.x)*x.s.dz
// Save only a map reference and the two directions of travel. At the
// kerb we can replan safely, but someone in the road must finish their
// current crossing, even if the new signal cycle has already started.
export function saveCrossing(n){
  const job=n.crossing
  if(job?.phase!==2)return
  const {x,z,s}=job.zebra
  const offset=(job.end.x-x)*s.dx+(job.end.z-z)*s.dz
  return [x,z,job.sign,Math.sign(offset)*job.sign]
}

export function resumeCrossing(life,n,saved,target){
  if(!Array.isArray(saved)||saved.length!==4||!saved.every(Number.isFinite))return
  const [x,z,sign,lane]=saved
  if(abs(sign)!==1||abs(lane)!==1||distance2(n,{x,z})>18**2)return
  for(const mark of life.world.near(x,z,5,'crossings')){
    const zebra=stripe(life.world,mark)
    if(!zebra||distance2(zebra,{x,z})>.25||across(target,zebra)*sign>=0)continue
    const {s,half}=zebra
    if(abs(across(n,zebra))>half+1.37||abs((n.x-x)*s.dx+(n.z-z)*s.dz)>2.8)continue
    const job=plan(life,n,zebra,sign,false,lane)
    const leaving=access(life,target,job.end,zebra,-sign)
    if(!leaving)continue
    job.phase=2
    job.leaving=leaving.reverse()
    job.remaining=gap(n,job.end)
    return job
  }
}

// The straight line along a pavement often hits a lamp post or a bin.
// Try a short parallel section nearer the buildings. Both ends are
// tested against the actual entrance, including the final turn back.
function access(life,a,b,zebra,side){
  if(clearPavement(life,a,b))return []
  const {s,t,half}=zebra
  const forward=(a.x-b.x)*s.dx+(a.z-b.z)*s.dz
  const end=(b.x-zebra.x)*s.dx+(b.z-zebra.z)*s.dz
  for(const reach of [2.67,4.23,6.32]){
    const offset=side*(half+reach)
    const middle=point(s,t+forward*.5+end,offset)
    if(clearPavement(life,a,middle)&&clearPavement(life,middle,b))return [middle]
    const first=point(s,t+forward*.893+end,offset)
    if(!clearPavement(life,a,first))continue
    const turn=point(s,t+end,offset)
    if(clearPavement(life,turn,b)&&clearPavement(life,first,turn))return [first,turn]
  }
}

function length(a,points,b){
  let d=0
  for(const q of points){d+=gap(a,q);a=q}
  return d+gap(a,b)
}

export function routeCrossing(life,n,target){
  const {world}=life
  if(!world.crossings?.length||n.ground>.24)return null
  const d=gap(n,target)
  if(d<4.8||d>68)return null
  const radius=d*.5+14
  const x=(n.x+target.x)*.5,z=(n.z+target.z)*.5
  let best,cost=d+29
  for(const mark of world.near(x,z,radius,'crossings')){
    if((mark.x-x)**2+(mark.z-z)**2>radius**2)continue
    const zebra=stripe(world,mark)
    if(!zebra)continue
    const side=across(n,zebra),dest=across(target,zebra)
    // If someone already got out in the road they should head to the
    // closest pavement first, not walk along a lane to reach a crossing.
    if(side*dest>=0||abs(side)<zebra.half-.54||abs(dest)<zebra.half-.54)continue
    const sign=Math.sign(side)
    for(const lane of [1,-1]){
      const job=plan(life,n,zebra,sign,false,lane)
      const width=gap(job.start,job.end)
      if(job.remaining+width+gap(job.end,target)>=cost||!clearPavement(life,job.start,job.end,false))continue
      const approach=access(life,n,job.start,zebra,sign)
      if(!approach)continue
      const leaving=access(life,target,job.end,zebra,-sign)
      if(!leaving)continue
      const travel=length(n,approach,job.start)+width+length(target,leaving,job.end)
      if(travel>=cost)continue
      job.approach=approach
      job.leaving=leaving.reverse()
      job.remaining=Infinity
      best=job
      cost=travel
      break
    }
  }
  return best||null
}

export function opportunisticCrossing(life,n){
  const w=n.walk,s=w.segment
  if(s.r.width>18||n.waiting||n.strolling||n.friend||n.rest>life.time)return
  if(!s.r.drive)return pathCrossing(life,n,s,w.dir)
  if(n.crossed>life.time)return
  const side=w.offset
  for(const c of life.world.near(n.x,n.z,12,'crossings')){
    if(distance2(n,c)>(abs(side)+1.9)**2)continue
    const t=(c.x-s.a.x)*s.dx+(c.z-s.a.z)*s.dz
    if(t<0||t>s.len||abs(t-w.t)>1.12)continue
    if(life.random()>.36){n.crossed=life.time+10;return}
    if(life.hooks.fixture?.(n.x,n.z,.267))return
    const zebra=stripe(life.world,c)
    if(!zebra||abs(s.dx*zebra.s.dx+s.dz*zebra.s.dz)<.84)continue
    const origin=across(n,zebra)
    if(abs(origin)<zebra.half-.29)continue
    const job=plan(life,n,zebra,Math.sign(origin),true)
    if(!clearPavement(life,n,job.start,false)||!clearPavement(life,job.start,job.end,false)){
      n.crossed=life.time+9
      return
    }
    n.crossing=job
    return
  }
}

// Many crossings connect directly to an OSM footway. A path aimed
// through the stripes already defines the intention to cross. Check
// for the signal before advancing that path into a traffic lane.
function pathCrossing(life,n,s,dir){
  if(n.checkStripe>life.time||s.r.bridge||s.r.walkbridge||s.r.type==='steps')return
  n.checkStripe=life.time+.485
  for(const c of life.world.near(n.x,n.z,13,'crossings')){
    const dx=c.x-n.x,dz=c.z-n.z
    if(abs(dx*s.dz-dz*s.dx)>1.82)continue
    const forward=(dx*s.dx+dz*s.dz)*dir
    if(forward<1.6||forward>13)continue
    const zebra=stripe(life.world,c)
    if(!zebra||abs(s.dx*zebra.s.dx+s.dz*zebra.s.dz)>.56||
       n.previousZebra===zebra&&n.crossed>life.time)continue
    const edge=across(n,zebra)
    if(abs(edge)<zebra.half-.249||abs(edge)>zebra.half+2.34)continue
    if(life.hooks.fixture?.(n.x,n.z,.267))return
    const job=plan(life,n,zebra,Math.sign(edge),true)
    if(!clearPavement(life,n,job.start,false)||!clearPavement(life,job.start,job.end,false))continue
    job.footway=true
    n.crossing=job
    return
  }
}

function mayStart(life,job){
  const {zebra:s}=job
  if(s.signal){
    const need=(s.half*2+.61)/job.pace+.52
    if(signalAt(life.time,s.signal,s.yaw)!=='red'||
       signalAt(life.time+need,s.signal,s.yaw)!=='red')return false
  }
  for(const c of life.cars){
    if(distance2(c,s)>64**2)continue
    const x=s.x-c.x,z=s.z-c.z,u=sin(c.yaw),v=cos(c.yaw)
    const offset=abs(x*v+z*u)
    if(offset>s.half+.14)continue
    const along=x*u-z*v
    const half=vehicleLength(c)*.5
    if(abs(along)<half+1.15){
      // A stopped car on the stripes can block access to the far lane.
      // Let the queue move before asking drivers for another gap. Only
      // someone still on the pavement can withdraw their request.
      if(!s.signal&&life.time-job.waiting>5.6&&abs(c.speed)<.28&&
          job.phase===1&&job.atKerb&&life.cars.some(q=>q.transit&&q.stuck>7.55&&
            distance2(q,s)<15**2))job.allowThrough=life.time+4.4
      return false
    }
    if(abs(c.speed)<.74)continue
    const arrival=(along-Math.sign(c.speed)*half)/c.speed
    if(arrival>-.08&&arrival<(c.driven?3.3:2.43))return false
  }
  return true
}

function finish(life,n,complete){
  const job=n.crossing
  n.crossing=null
  n.glance=0
  n.crossed=life.time+(complete?32:11)
  n.previousZebra=job.zebra
  if(job.footway&&!complete)n.turnBack=true
  if(!complete)n.errand=null
  if(job.ambient||!complete)n.rejoin=true
}

// A road on green can stay clear for a few seconds. A pedestrian still
// waits for the vehicle phase to end and enough time to reach the kerb.
export function stepCrossing(life,n,player,dt,walk){
  const j=n.crossing
  if(j.phase===0&&j.approach?.length&&gap(n,j.approach[0])<.24){
    j.approach.shift()
    j.remaining=Infinity
  }
  if(j.phase===0&&!j.approach?.length&&
     (gap(n,j.start)<.275||gap(n,j.start)<.985&&across(n,j.zebra)*j.sign>j.zebra.half+.34)){
    j.phase=1
    j.waiting=life.time
  }
  if(j.phase===1){
    n.speed=0
    n.gesture='idle'
    n.glance=sin((life.time-j.waiting)*3.1)*.86
    if(life.time-j.waiting>41){finish(life,n,false);return}
    if(j.allowThrough>life.time)return
    j.allowThrough=0
    j.atKerb=across(n,j.zebra)*j.sign>=j.zebra.half+.34
    const turn=angle(yawTo(n,j.end)-n.yaw)
    if(abs(turn)>1.05||j.check>life.time||!mayStart(life,j)){
      n.yaw+=clamp(turn,-dt*4.8,dt*4.8)
      if(abs(turn)<=1.05&&!(j.check>life.time))j.check=life.time+.24
      return
    }
    j.phase=2
    j.stamp=life.time
    j.remaining=gap(n,j.end)
    n.glance=0
    n.avoidUntil=0
  }
  if(j.phase===2&&gap(n,j.end)<.562){
    j.phase=3
    j.remaining=Infinity
  }
  if(j.phase===3){
    if(j.leaving?.length&&gap(n,j.leaving[0])<.24){
      j.leaving.shift()
      j.remaining=Infinity
    }
    if(!j.leaving?.length){finish(life,n,true);return}
  }
  const aim=j.phase===3?j.leaving[0]:j.phase===2?j.end:j.approach?.[0]||j.start
  const distance=gap(n,aim)
  if(distance<j.remaining-.34){
    j.remaining=distance
    j.stamp=life.time
  }
  if(life.time-j.stamp>5.28){finish(life,n,false);return}
  const pace=j.phase===2?j.pace:max(n.pace,1.53)
  n.gesture='walk'
  if(!walk(life,n,player,dt,yawTo(n,aim),min(pace,distance/dt),j.phase!==2))n.gesture='idle'
}

// Returning a finite gap lets the ordinary car and bus controllers apply
// their own braking curves. Once the person is clear this lane can move.
export function zebraGap(car,n,ux,uz){
  const j=n.crossing
  if(!j||!j.phase||j.phase===3||j.phase===1&&(j.zebra.signal||j.allowThrough))return Infinity
  const {zebra:x}=j
  if(abs(ux*x.s.dx+uz*x.s.dz)<.84)return Infinity
  const dx=x.x-car.x,dz=x.z-car.z
  const nose=dx*ux+dz*uz-vehicleLength(car)*.5
  if(nose<1.38||nose>32||abs(dz*ux-dx*uz)>x.half+.2)return Infinity
  if(j.phase===2&&(across(n,x)-across(car,x))*j.sign< -2.04)return Infinity
  return max(0,nose-2.57)
}
