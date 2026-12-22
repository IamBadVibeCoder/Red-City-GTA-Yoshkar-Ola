import { sin, cos, abs, min, max, clamp, distance2, gap, point, yawTo, insideCar, clear } from './math.js'
import { canFit } from './traffic.js'
import { touchesTrain, trainImpact } from './trains.js'
import { walk } from './people.js'
import { lowerWeapon } from './response.js'

// A street coordinate must never be taken from the room's local origin.
// Leave enough clearance for the character and the near future footprint
// of passing cars. The same check applies after an ordinary visit.
function frontage(q,dir,out,side=0){
  return {x:q.x+dir.nx*out-dir.nz*side,z:q.z+dir.nz*out+dir.nx*side}
}
function direction(d){
  return d&&Number.isFinite(d.nx+d.nz)?d:{nx:0,nz:1}
}
export function exitPoint(life,preferred,door,avoid){
  const w=life.world,n=direction(door)
  // Some porches have a bend before the usual 1.74 m spawn distance.
  // Stop on the first landing even when fences are still streaming in.
  const path=door?.porch&&!door.stairs&&door.measuredWalk?.path
  if(path?.length>2&&distance2(door,path[0])<.01&&distance2(door,preferred)<2.1**2){
    const landing=path[1],d=distance2(door,landing)
    if(d>.64**2&&d<distance2(door,preferred))preferred={x:landing.x,z:landing.z}
  }
  const options=[preferred]
  for(const out of [0,.83,-.63,1.77,2.77]){
    for(const side of [0,1.05,-1.05,2.12,-2.12,3.38,-3.38,4.52,-4.52]){
      if(!out&&!side)continue
      options.push(frontage(preferred,n,out,side))
    }
  }
  let fallback
  for(const q of options){
    if(avoid&&distance2(q,avoid)<1.9**2)continue
    const floor=w.floor?.(q.x,q.z,door?.stairs?.height||0)||0
    if(w.blocked(q.x,q.z,.37,floor)||touchesTrain(life,q.x,q.z,.46,floor))continue
    if(floor<1.53&&life.hooks?.fixture?.(q.x,q.z,.33))continue
    if(q!==preferred&&!clear(w,{...preferred,ground:floor},{...q,ground:floor},.22))continue
    if(life.people.some(p=>p.hp>0&&abs((p.ground||0)-floor)<1.9&&distance2(p,q)<.91**2))continue
    if(floor>2.65)return q
    let safe=true,clearNow=true
    for(const c of life.cars){
      if(distance2(c,q)>22**2)continue
      if(insideCar(q,c,.52)){clearNow=false;break}
      if(abs(c.speed||0)>.6){
        const ahead=(q.x-c.x)*sin(c.yaw)-(q.z-c.z)*cos(c.yaw)
        const offset=clamp(ahead/c.speed,0,.62)*c.speed
        if(insideCar({x:q.x-offset*sin(c.yaw),z:q.z+offset*cos(c.yaw)},c,.64))safe=false
      }
    }
    if(!clearNow)continue
    if(safe)return q
    fallback??=q
  }
  return fallback||preferred
}

export function alarmAt(life,outside,stars,door,event='robbery'){
  if(life.alarm)return true
  const w=life.world
  const n=direction(door)
  const entry=door&&Number.isFinite(door.x+door.z)?frontage(door,n,1.74):outside
  if(!entry||!Number.isFinite(entry.x+entry.z))return false
  const q=w.safe(entry.x,entry.z,.42)
  const site={...q,ground:w.floor?.(q.x,q.z,door?.stairs?.height||0)||0}
  const alarm=life.alarm={site,nx:n.nx,nz:n.nz,started:life.time,posts:new Map(),positions:new Map()}
  life.player=life.indoor={...site,hidden:true,speed:0,yaw:0}
  // A single call, even if an earlier search was already in progress.
  // Never extrapolate a hidden player's current location from room data.
  if(life.wanted)life.escalateAt=life.time+.5
  life.report(event,site,stars,true)
  life.lastContact=life.time
  life.dispatchAt=alarm.started+.48
  life.arrest=0
  life.seen=false
  return true
}

export function handoff(life,player){
  if(!life.alarm)return
  life.lastContact=life.time
  life.search=0
  life.seen=false
  life.arrest=0
  if(player.hidden)return
  // Return the same surviving officers, including injuries and their
  // remaining ammunition. Never leak a room coordinate into the street.
  const alarm=life.alarm
  for(const n of alarm.responders||[]){
    if(n.hp<=0)continue
    const q=exitPoint(life,alarm.site,alarm,player)
    Object.assign(n,q,{ground:life.world.floor?.(q.x,q.z,alarm.site.ground)||0,
      yaw:yawTo(q,player),speed:0,gesture:'idle',speaking:false,hostile:false,detour:null})
    lowerWeapon(n)
    life.people.push(n)
  }
  life.alarm=null
  life.scanAt=0
  for(const c of life.cars)if(c.police)c.track=null
}

// Prefer the kerb on the approach side. Different units stop at separate
// points, never inside the exit corridor. A car still drives to its post
// through the ordinary steering, obstruction and arrival controls.
export function alarmPost(life,c){
  const {site,posts}=life.alarm
  const saved=posts.get(c)
  if(saved)return saved
  let best=Infinity,chosen
  for(const s of life.world.near(site.x,site.z,42,'segments')){
    if(!s.r.drive||s.len<6||s.r.width<4.2||s.r.passage||s.r.bridge||s.r.type==='track')continue
    const t=(site.x-s.a.x)*s.dx+(site.z-s.a.z)*s.dz
    const right=(site.z-s.a.z)*s.dx-(site.x-s.a.x)*s.dz
    const curb=clamp(s.r.width*.5-1.13,0,4.4)*(right<0?-1:1)
    const yaw=Math.atan2(s.dx,-s.dz)
    for(const offset of [0,9.8,-9.8,18,-18]){
      const q=point(s,clamp(t+offset,2.7,s.len-2.7),curb)
      const d=gap(site,q)
      if(d<9.2||d>42)continue
      const cost=d+gap(c,q)*.24+(s.r.type==='service'?5:0)
      if(cost>=best||!canFit(life.world,c,q,yaw)||trainImpact(life,c,q,yaw))continue
      if(life.cars.some(a=>a!==c&&(a.parked||a.owned)&&distance2(q,a)<7.1**2))continue
      let close=false
      for(const post of posts.values())if(distance2(post,q)<9**2)close=true
      if(close)continue
      best=cost
      chosen=q
    }
  }
  if(!chosen){
    // Off-road doors can be very far from the nearest street.
    const road=life.world.nearest(site.x,site.z,98)
    chosen=road&&gap(road,site)>=9?{x:road.x,z:road.z}:site
  }
  posts.set(c,chosen)
  return chosen
}

function position(life,p){
  const {site,positions}=life.alarm
  let best=Infinity,chosen
  const direction=yawTo(site,p)
  for(const d of [5.51,7.44,9.26]){
    for(const off of [0,.82,-.82,1.64,-1.64,2.46,-2.46,3.14]){
      const q={x:site.x+d*sin(direction+off),z:site.z-d*cos(direction+off)}
      const cost=gap(p,q)+abs(off)*.87+d*.86
      if(cost>=best||life.world.blocked(q.x,q.z,.46)||touchesTrain(life,q.x,q.z,.54)||
         life.cars.some(c=>insideCar(q,c,.8))||!clear(life.world,q,site,.21))continue
      let close=false
      for(const post of positions.values())if(distance2(post,q)<2.54**2)close=true
      if(close)continue
      chosen=q
      best=cost
    }
  }
  chosen??={x:p.x,z:p.z}
  positions.set(p,chosen)
  return chosen
}

export function watchDoor(life,p,player,dt){
  lowerWeapon(p)
  const {site,positions}=life.alarm
  if(life.alarm.entering===p){
    p.gesture='walk'
    walk(life,p,player,dt,yawTo(p,site),min(4.1,gap(p,site)/dt))
    return
  }
  const q=positions.get(p)||position(life,p)
  if(gap(q,p)>.72&&(gap(site,p)>4.4||gap(site,q)>gap(site,p))){
    p.gesture='walk'
    walk(life,p,player,dt,yawTo(p,q),3.75)
    return
  }
  p.yaw=yawTo(p,site)
  p.speed=0
  p.gesture='stop'
}
