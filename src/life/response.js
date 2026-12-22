import { trainImpact } from './trains.js'
import { obstruction, inService } from './perception.js'
import {streetBodies, abs, sin, cos, clamp, min, max, atan2, gap, distance2, yawTo, angle, point } from './math.js'
import { canEnter, makeView } from './streaming.js'
import { canFit, collision, driveable, makeCar } from './traffic.js'
import {deckPoint} from '../vehicles/deck.js'
import { hurtCar } from '../vehicles/damage.js'

// The caps count patrol vehicles and dismounted officers separately.
// New units still need a clear arrival area out of the camera's view.
export const response=[
  null,
  { cars:1, feet:1, delay:4.7, speed:18.5, accel:4.85, control:1.55, search:13 },
  { cars:2, feet:3, delay:3.3, speed:23.5, accel:5.82, control:1.73, search:19 },
  { cars:3, feet:4, delay:2.5, speed:26.8, accel:6.48, control:1.91, search:26 },
  { cars:4, feet:6, delay:1.9, speed:29.8, accel:7.05, control:2.04, search:34 },
  { cars:5, feet:8, delay:1.48, speed:32.7, accel:7.42, control:2.16, search:43 },
]

export function department(heat,index) {
  if(heat===1)return 'beat'
  if(heat===5&&index%3!==1||heat===4&&index%3===0)return 'special'
  return index%2?'patrol':'dps'
}

export function assignVehicle(life,c,rank,unit=department(life.wanted,rank)) {
  const special=unit==='special'
  const van=unit==='patrol'&&life.wanted>=3&&rank===1
  Object.assign(c,{
    unit,rank,police:true,pair:life.wanted>=3||unit==='patrol',variant:special||van?2:3,model:van?'patrolVan':undefined,
    color:special?0x283241:unit==='patrol'?0xaab3bd:0xe9ebed,
    fov:unit==='beat'?1.72:2.07,range:special?84:unit==='beat'?50:68,
    armor:special?35:0,
  })
  return c
}

const loadouts={
  1:{ reach:25, ammo:7, interval:1.12, delay:1.02, reload:1.92, harm:7, panel:3.7 },
  2:{ reach:17, ammo:4, interval:1.52, delay:1.18, reload:2.35, harm:11, panel:7.3 },
  3:{ reach:41, ammo:15, interval:.25, delay:.89, reload:2.15, harm:5.5, panel:3.5, burst:3, rest:.96 },
  6:{ reach:23, ammo:20, interval:.12, delay:.95, reload:1.87, harm:4, panel:2.6, burst:4, rest:1.08 },
  7:{ reach:37, ammo:18, interval:.18, delay:1.07, reload:2.29, harm:6, panel:4.2, burst:3, rest:1.12 },
  8:{ reach:54, ammo:5, interval:3.21, delay:2.26, reload:2.86, harm:14, panel:9.1 },
}

// Assign once per wanted level. Reserve the rifle for one of the later
// special officers so a first response is never a squad of marksmen.
function serviceWeapon(life,n,heat){
  if(heat<=1)return 0
  if(heat===2)return 1
  const rank=n.rank||0
  if(heat>=4&&n.unit==='special'){
    if(heat===5&&rank>=5&&!life.people?.some(p=>p!==n&&p.police&&p.hp>0&&p.weapon===8))return 8
    if(heat===5)return rank%2?3:7
    return rank%2?6:3
  }
  if(n.unit==='patrol')return heat>=4&&rank%2?6:2
  return 1
}

export function outfit(life,n) {
  const heat=life.wanted
  if(n.level===heat)return
  n.level=heat
  n.unit??=n.patrol?.unit||department(heat,n.rank||0)
  const special=n.unit==='special'
  n.weapon=serviceWeapon(life,n,heat)
  n.armor??=special?45:n.unit==='patrol'?16:0
  n.focus=false
  n.trigger=n.crouch=n.aimPitch=n.loadProgress=0
  n.range=special?61:n.weapon?48:40
  n.fov=special?2.19:1.96
  n.reloadAt=n.readyAt=n.burst=0
  n.reloading=false
  n.rounds=loadouts[n.weapon]?.ammo||0
  n.flank=(n.rank||0)%2===0?-1:1
}

export function lowerWeapon(n) {
  n.focus=false
  n.readyAt=n.burst=0
  n.crouch=0
  n.aimPitch=0
}

export function cycleWeapon(life,n,dt) {
  outfit(life,n)
  n.trigger=max(0,n.trigger-dt)
  if(n.reloading){
    const kit=loadouts[n.weapon]
    n.loadProgress=clamp(1-(n.reloadAt-life.time)/kit.reload,0,1)
    if(life.time>=n.reloadAt){
      n.rounds=kit.ammo
      n.reloading=false
      n.burst=0
    }
  }
}

export function occupiedLine(life,n,player,distance,sourceY,targetY){
  if(distance<1)return false
  const ux=(player.x-n.x)/distance,uz=(player.z-n.z)/distance
  for(const p of streetBodies(life)){
    if(p===n||p.hp<=0||p.gesture==='down')continue
    const x=p.x-n.x,z=p.z-n.z,d=x*ux+z*uz
    if(d>.15&&d<distance-.2&&abs(x*uz-z*ux)<.38){
      const y=sourceY+(targetY-sourceY)*d/distance-(p.ground||0)
      if(y>.02&&y<1.82-.58*(p.crouch||0))return p
    }
  }
  return false
}

// Weapons are not a substitute for arrest. One star is always nonviolent.
// At two stars the patrol only returns fire against an armed threat.
// Aim, visibility, ammunition, reloading and bystanders constrain every shot.
export function engage(life,n,player,dt) {
  const kit=loadouts[n.weapon]
  const d=gap(n,player), heat=life.wanted
  const moving=abs(player.speed||0)
  const surrender=!player.armed&&moving<1.6&&!player.dodge
  const aggressive=heat>2||player.armed&&life.firedAt!=null&&life.time-life.firedAt<8
  if(!kit||!aggressive||life.yielding||player.hidden||player.swimming||player.boat||player.passenger||d>kit.reach||d<2.65||
      surrender&&(d<10||!n.rank)||life.arrest>.05){
    lowerWeapon(n)
    return false
  }
  if(!n.focus)n.readyAt=life.time+kit.delay+life.random()*.38
  n.focus=true
  n.speed=0
  n.gesture='aim'
  n.yaw=yawTo(n,player)
  const seated=player.car||player.crouch>.46
  const low=n.unit==='special'&&d>8&&((n.rank%2)===1||n.reloading)
  n.crouch=clamp(n.crouch+(low?dt*3.1:-dt*3.9),0,1)
  const sourceY=(n.ground||0)+1.42-n.crouch*.51
  const targetY=(player.car?.ground??player.ground??0)+(seated?.84:1.23)+(player.y||0)
  n.aimPitch=atan2(sourceY-targetY,d)
  if(n.reloading||life.time<n.readyAt)return true
  const bystander=occupiedLine(life,n,player,d,sourceY,targetY)
  if(bystander){
    // If two officers have the same sight line, let the rear one
    // step aside. A civilian in the way always holds the shot.
    if(bystander.police&&heat>=3&&n.patrol&&!n.patrol.blockade){
      n.flankUntil=life.time+.84
      n.flank=(n.key||0)%2?1:-1
      lowerWeapon(n)
    }
    return true
  }
  const blocked=obstruction(life,n,player,sourceY,targetY)
  if(blocked?.wall){
    n.flankUntil=life.time+.84
    n.flank=-n.flank
    lowerWeapon(n)
    return false
  }
  const vehicle=blocked||(!player.car&&life.hooks.shield?.(n,player))
  const cover=life.hooks.shotBarrier?.(n,player,sourceY,targetY,kit.panel*3.4,vehicle)||vehicle
  const chance=clamp(.79-d/kit.reach*.39-moving*.017-(player.crouch>.4?.13:0),.11,.8)
  const hit=!cover&&!player.dodge&&life.random()<chance
  const aim=cover||{
    x:player.x+(hit?0:n.flank*(.88+life.random()*1.14)*cos(n.yaw)),
    y:targetY,
    z:player.z+(hit?0:n.flank*(.88+life.random()*1.14)*sin(n.yaw)),
  }
  if(cover?.car)hurtCar(cover.car,cover.x,cover.z,kit.panel,'shot',cover.y)
  else if(hit&&player.car){
    // Put the hit on the side facing the officer rather than at the cabin
    // centre. A few rounds can break the windscreen, lights or a tyre.
    const a=angle(n.yaw-player.car.yaw)
    const travel=min(.88/max(.01,abs(sin(a))),2.06/max(.01,abs(cos(a))))
    aim.x-=sin(n.yaw)*travel
    aim.z+=cos(n.yaw)*travel
    aim.y=.31+life.random()*.93
    deckPoint(aim,player.car)
    hurtCar(player.car,aim.x,aim.z,kit.panel,'shot',aim.y)
  }else if(hit&&life.time>=(life.lastRound||0)){
    life.lastRound=life.time+.33
    life.hooks.damage?.(kit.harm)
  }
  n.shotAt=life.time
  n.trigger=.134
  life.gunfire?.(n)
  life.hooks.policeShot?.(n,aim,hit||!!cover)
  n.rounds--
  n.readyAt=life.time+kit.interval+life.random()*.12
  if(kit.burst&&++n.burst===kit.burst){n.burst=0;n.readyAt+=kit.rest}
  if(!n.rounds){
    n.reloadAt=life.time+kit.reload
    n.reloading=true
    n.loadProgress=0
  }
  // Alternate a short sidestep with firing if the suspect has cover.
  if(cover){n.flankUntil=life.time+1.23;n.flank=-n.flank}
  return true
}

// Each post must fit both the carriageway and the streaming boundary.
// Keep the corridor open to a long vehicle even on the single-car layout.
function postSpace(life,view,car){
  const w=life.world
  const d=gap(car,view)
  return d>=view.road+6&&d<=view.roadEdge+8&&canEnter(view,car)&&
    !w.roadDeck?.(car.x,car.z)&&!w.onTurnPad?.(car.x,car.z,4)&&!w.rail?.(car.x,car.z,6)&&
    !trainImpact(life,car)&&canFit(w,car,car,car.yaw)&&
    !life.cars.some(c=>distance2(car,c)<(c.transit?19:11)**2)&&
    !streetBodies(life).some(n=>distance2(car,n)<4.5**2)
}

const clearance={variant:2,model:'tipper'}
function passable(life,at,bearing,cars){
  const s=sin(bearing),c=cos(bearing)
  const span=10
  for(let d=-span;d<=span;d+=2){
    const p={x:at.x+s*d,z:at.z-c*d}
    if(!canFit(life.world,clearance,p,bearing)||trainImpact(life,clearance,p,bearing)||
        cars.some(b=>collision(clearance,p,bearing,b)))return false
  }
  return true
}

function pairPosts(life,view,choice){
  const {s,t,sign,bearing,car}=choice
  if(life.wanted<4||s.r.oneway||s.r.width<12.5||s.len<19)return
  const at=clamp(t,9,s.len-9),middle=point(s,at)
  // The posts straddle a through lane, never an island, a tram/train
  // crossing, a transit stop, a service entry or an at-grade intersection.
  if(life.world.layers?.stops&&life.world.near(middle.x,middle.z,24,'stops')
      .some(p=>distance2(p,middle)<23**2))return
  const bank=min(5.62,s.r.width*.5-2.27)
  const next=assignVehicle(life,makeCar(life,s,at+sign*4,-sign,3),1,'patrol')
  const near={...car,...point(s,at-sign*4,sign*bank),yaw:bearing-.537}
  const far=Object.assign(next,point(s,at+sign*4,-sign*bank),{
    yaw:bearing+Math.PI-.537,blockade:true,parked:true,speed:0,siren:true,
    brake:true,turn:0,stationed:life.time,roadYaw:bearing,
  })
  const cars=[near,far]
  if(cars.every(c=>postSpace(life,view,c))&&passable(life,middle,bearing,cars))return {cars,middle}
}

// Keep both crews assigned to the same post until they are passed or
// lose visual contact. An uncrewed car has no independent observations.
export function stepCordon(life){
  const q=life.cordon
  if(!q)return
  const spot=life.lastSeen
  const passed=spot&&(spot.x-q.x)*sin(q.yaw)-(spot.z-q.z)*cos(q.yaw)>17
  const gone=q.cars.some(c=>!c.blockade||!inService(c)||c.hp<=0||!life.cars.includes(c))
  if(life.wanted>=3&&!life.search&&!gone&&!passed&&life.time-q.since<25)return
  life.cordon=null
  for(const c of q.cars){
    c.blockade=false
    if(!inService(c))continue
    let returned=false
    for(const n of life.people)if(n.patrol===c&&n.hp>0){
      n.returning=true
      lowerWeapon(n)
      returned=true
    }
    if(!returned&&c.uncrewed)c.siren=false
  }
}

// Walk only the short forward cone of the reported heading. Nearby
// parallel streets on the other side of a wall may have no connection.
// Bound both route length and queue size on dense city junctions.
function roadAhead(world,origin,desired,choice){
  const from=world.nearest(origin.x,origin.z,18,driveable)
  if(!from||from.d>from.s.r.width*.5+3)return false
  const u=sin(desired),v=-cos(desired)
  const {s,t,sign}=choice
  const a=from.s,dir=a.dx*u+a.dz*v>=0?1:-1
  if(dir<0&&a.r.oneway)return false
  if(s===a)return dir===sign&&dir*(t-from.t)>0
  const end=sign>0?s.a:s.b,remain=sign>0?t:s.len-t
  const queue=[[dir>0?a.b:a.a,dir>0?a.len-from.t:from.t]]
  const limit=gap(origin,choice.car)*1.46
  const best=new Map()
  for(let i=0;i<queue.length&&i<96;i++){
    const [node,d]=queue[i]
    if(d+remain>limit||d+gap(node,end)+remain>limit||best.get(node)<=d)continue
    if(node===end)return true
    best.set(node,d)
    for(const edge of node.links){
      if(edge===s||edge===a||!driveable(edge)||edge.r.width<4.2)continue
      const next=edge.a===node?1:-1
      if(next<0&&edge.r.oneway||next*(u*edge.dx+v*edge.dz)<-.19)continue
      queue.push([next>0?edge.b:edge.a,d+edge.len])
    }
  }
  return false
}

export function roadblock(life,player) {
  if(!player.car||player.hidden||!life.seen||life.wanted<3||life.search||abs(player.speed)<6.4||
      life.time<(life.blockAt||0)||life.cordon||life.cars.some(c=>c.blockade&&inService(c)&&c.hp>0))return null
  life.blockAt=life.time+1.45
  // A pair that has just rejoined the pursuit counts against the
  // next deployment. Repeated roadblocks must not inflate the fleet.
  let present=0
  for(const c of life.cars)if(inService(c)&&c.hp>0&&++present>response[life.wanted].cars)return null
  const view=makeView(life,player,false),reach=view.road+13
  const center=life.lastSeen
  const desired=player.yaw+(player.speed<0?Math.PI:0)
  const target={x:center.x+sin(desired)*reach,z:center.z-cos(desired)*reach}
  let choice=null,best=Infinity
  for(const s of life.world.near(target.x,target.z,109,'segments')){
    if(!driveable(s)||s.r.bridge||s.r.passage||s.r.type==='service'||s.len<22||s.r.width<7.7)continue
    const sign=s.r.oneway||s.dx*sin(desired)-s.dz*cos(desired)>0?1:-1
    const bearing=atan2(s.dx*sign,-s.dz*sign)
    if(abs(angle(bearing-desired))>.73)continue
    const t=clamp((target.x-s.a.x)*s.dx+(target.z-s.a.z)*s.dz,11,s.len-11)
    const p=point(s,t,sign*min(2.2,s.r.width*.5-2.37))
    const d=gap(p,player), lateral=abs(angle(yawTo(player,p)-desired))
    const cost=gap(p,target)+16*abs(angle(bearing-desired))
    if(cost>=best||d<view.road+6||d>view.roadEdge+8||lateral>.43)continue
    const car=assignVehicle(life,makeCar(life,s,t,sign,3),0,life.wanted===5?'special':'dps')
    Object.assign(car,p,{yaw:bearing-1.24,blockade:true,parked:true,speed:0,siren:true,
      brake:true,turn:0,stationed:life.time,roadYaw:bearing})
    const offset=min(2.42,s.r.width*.5-1.42)
    const escape=point(s,t,-sign*offset)
    if(!postSpace(life,view,car)||!passable(life,escape,bearing,[car]))continue
    choice={s,t,sign,bearing,car,escape,offset}
    best=cost
  }
  if(!choice||!roadAhead(life.world,center,desired,choice))return null
  // At a slip road or a split carriageway the shoulder can belong to
  // a different lane. Keep a truck-width corridor on this exact road.
  const {s,t,sign}=choice
  for(const d of [-10,-5,0,5,10]){
    const v=point(s,t+d,-sign*(choice.offset+1.26))
    const lane=life.world.nearest(v.x,v.z,6,driveable)
    if(!lane||lane.s!==s)return null
  }
  const {cars,middle}=pairPosts(life,view,choice)??{cars:[choice.car],middle:choice.escape}
  life.blockAt=life.time+(life.wanted===5?17:24)
  life.cordon={...middle,cars,yaw:choice.bearing,since:life.time}
  life.hooks.notify?.(cars.length>1?'Впереди оцепление · Два экипажа':'Впереди полицейское перекрытие')
  return cars[0]
}
