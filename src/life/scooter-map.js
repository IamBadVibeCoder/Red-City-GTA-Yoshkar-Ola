import {blocksFrontPath} from './neighbours.js'
import {dedicatedCycleway} from './cycle-space.js'
import {atPier} from './pier.js'
import {localFlight} from '../geo/local-spans.js'
import {tower,nearTower} from '../geo/beach.js'
import {atCoffee} from './coffee-walk.js'
import { isMotor, twoWheel } from './two-wheel.js'
import { contains } from '../geo/index.js'
import { abs, clamp, distance2, point, sin, cos, insideCar } from './math.js'
import { touchesTrain } from './trains.js'

// Game geofences follow mapped signs and named polygons. The city has no
// surveyed parking coordinates in our data, so stands are chosen in-game.
const onFoot = /набережная (Брюгге|Амстердам)|Царьградская набережная|(Театральный|Гоголевский|Воскресенский|Парковый|Понтонный) мост|Архангельская слобода|Итальянский парк|площадь (Никонова|Гоголя|Оболенского|Эшпая|Воинской Славы|Пресвятой Девы Марии|Республики)|Патриаршая площадь/i
const calm = /Центральный парк культуры|Воскресенский парк|бульвар (Победы|Чавайна)/i
const noParking = /памятник|монумент|администрация|мэрия|правительство/i
const school = /(?:детский сад|школа №|лицей №|гимназия №|театр (драмы|кукол))/i
const slow = (name,z) => calm.test(name) || name==='Первомайская улица' && z > -882 && z < 438
export const walkingPace = 1.53
export const slowPace = 10/3.6
export const topPace = 20/3.6
export const pathType = s => !s.indoor && /^(footway|pedestrian|cycleway)$/.test(s.r.type) && !s.r.walkbridge && !s.r.landingStage
const quiet = r => /^(living_street|residential|unclassified)$/.test(r.type) && (!r.speed || r.speed<=60)
export const rideable = s => !s.training && !s.railWalk&&!s.r.railApproach&&!s.r.railFlight&&!s.r.riverWalk&&
  s.len>.8 && !s.r.bridge && !onFoot.test(s.r.name) &&
  (pathType(s) || s.r.drive && quiet(s.r) && s.r.width>=5.4)
const street = s => s.r.drive && s.r.type!=='service'
export function scooterLane(world,s,t,dir) {
  const way=pathType(s)
  let right=clamp(s.r.width*.21,.19,.64),edge=false
  if(dedicatedCycleway(s))right=0
  if(!way){
    const c=point(s,t,dir*(s.r.width*.5+.8))
    // Use the right edge only on a quiet, sufficiently wide street
    // without a separate cycle route or pavement on this side.
    edge=s.r.width>=6.4 && !s.r.oneway && !world.nearest(c.x,c.z,4,pathType)
    right=s.r.width*.5+(edge?-.29:1.04)
  }
  return {segment:s,t,dir,offset:dir*right,edge}
}
export const along = (s,p) => (p.x-s.a.x)*s.dx+(p.z-s.a.z)*s.dz
function radius2(p,s) {
  const t=clamp(along(s,p),0,s.len)
  return (p.x-s.a.x-t*s.dx)**2+(p.z-s.a.z-t*s.dz)**2
}
export function ridingZone(world,p,yaw=p.yaw||0) {
  // NPC scooters obey the city cap even where the player can use full power.
  let limit=p.model==='go'?topPace:twoWheel[p.model]?.limit||topPace
  let crossing=false,block=false,road=false,light=null
  const {x,z}=p
  if(isMotor(p)){
    const lane=world.nearest(x,z,12,s=>s.r.drive)
    road=!!(lane&&lane.d<=lane.s.r.width*.5+.42)
    if(!road)limit=p.model==='enduro'?13.8:8.2
    if(lane?.s.r.type==='service')limit=Math.min(limit,13.2)
    return {limit,walking:false,crossing,block,road,light}
  }
  // A stair or a pedestrian quay crossing beneath a road deck does
  // not force a cyclist on the raised sidewalk to dismount.
  const deck=p.ground>0&&world.roadDeck?.(x,z,p.ground)
  if(!deck&&((p.ground||0)>.24||world.steps?.(x,z)||atPier(world,x,z)))block=true
  if(!deck)for(const a of world.layers.areas.at(x,z)){
    if(!a.name || !contains(x,z,a))continue
    if(onFoot.test(a.name))block=true
    if(slow(a.name,z))limit=slowPace
  }
  // An authored zebra is a dismount point across its full width and
  // approach. Smaller side streets often have no crossing record.
  for(const s of world.near(x,z,12,'segments')){
    if(deck&&s.r.river!==deck.id&&s.r.viaduct!==deck.id)continue
    if((s.railWalk||s.r.railApproach||s.r.railFlight)&&radius2(p,s)<2.13**2)block=true
    if(s.a.footIsland&&distance2(p,s.a)<7.43**2||s.b.footIsland&&distance2(p,s.b)<7.43**2)block=true
    const name=s.r.name
    if(!name&&!s.r.drive&&s.r.type!=='steps')continue
    const radius=s.r.width*.5
    const d2=radius2(p,s)
    if(name&&onFoot.test(name)&&d2<(radius+4.4)**2)block=true
    if(name&&slow(name,z)&&d2<(radius+5.6)**2)limit=slowPace
    if(s.r.type==='steps' && d2<(radius+.8)**2)block=true
    if(!s.r.drive || d2>(radius+2.6)**2)continue
    if(d2<(radius+.12)**2)road=true
    const alignment=abs(s.dx*sin(yaw)-s.dz*cos(yaw))
    if(alignment>.64)continue
    if(street(s))crossing=true
    else if(d2<(radius+1)**2)limit=slowPace
  }
  for(const c of world.near(x,z,7,'crossings')){
    const dx=c.x-x,dz=c.z-z
    const f=dx*sin(yaw)-dz*cos(yaw),r=dx*cos(yaw)+dz*sin(yaw)
    if(abs(r)<2.78&&abs(f)<6.2){crossing=true;break}
  }
  if(crossing&&!road) {
    let best=16**2
    for(const l of world.near(x,z,16,'lights')){
      const d=distance2(l,p)
      if(d<best){best=d;light=l}
    }
  }
  if(!block&&!deck)for(const d of world.near(x,z,8,'doors')){
    if(distance2(p,d)<7.5**2 && (school.test(d.b?.name) || d.tenants?.some(t=>school.test(t.name)))){block=true;break}
  }
  return {limit:block||crossing?walkingPace:limit,walking:block||crossing,crossing,block,road,light}
}

export function hardObstacle(life,x,z,r=.33,ground=0) {
  const w=life.world
  if(nearTower(x,z)&&w.sites?.beach&&(x-tower.x)**2+(z-tower.z)**2<(tower.outer+r)**2)return true
  if(w.blocked(x,z,r,ground)||(ground<.5&&life.hooks.fixture?.(x,z,r))||touchesTrain(life,x,z,r,ground))return true
  const next=w.floor?.(x,z,ground)||0
  // The leading wheel can be one or two steps ahead of the rider.
  // Restrict this tolerance to these stairs and the nose probe.
  if(localFlight(w,x,z))
    return abs(next-ground)>(r<.28?.627:.41)
  // Keep the landing ramps rideable. The sloping grass below the quay
  // has no parking place or supported wheel contact at the water's edge.
  return abs(next-ground)>.41||next<-.22&&!atPier(w,x,z)||next<0&&atCoffee(w,x,z)
}

// A 5 m circle around the OSM point leaves the approaches of a wide
// road unprotected. Reserve the full stripe, plus the two waiting areas.
// At a stop, leave room for both doors of a long vehicle.
const corridors=new WeakMap()
function obstructsPlatform(world,p,mark,stop){
  const d=distance2(p,mark)
  if(d<5.3**2)return true
  if(d>(stop?14:18)**2)return false
  let axis=corridors.get(mark)
  if(axis===undefined){
    const road=world.nearest(mark.x,mark.z,stop?17:5,street)
    axis=road&&{u:road.s.dx,v:road.s.dz,half:road.s.r.width*.5,x:road.x,z:road.z}
    corridors.set(mark,axis||null)
  }
  if(!axis)return false
  const dx=p.x-mark.x,dz=p.z-mark.z
  const nose=twoWheel[p.model]?.nose||.38
  const along=abs(dx*axis.u+dz*axis.v)
  if(along>(stop?7.04:3.47)+nose)return false
  if(stop)return abs(dx*axis.v-dz*axis.u)<4.2
  return abs((p.x-axis.x)*axis.v-(p.z-axis.z)*axis.u)<axis.half+3.86
}

// Preserve a strip down the centre of every intersecting path. The
// usual parallel offset alone misses stands along a side path at a T.
function blocksPath(life,p,path){
  const {world}=life
  const cfg=twoWheel[p.model]
  const motor=cfg?.kind==='motorcycle'
  const reach=cfg?.nose||.38
  const space=motor?.887:.818
  if(path&&path.d<space+reach){
    if(path.d<space)return true
    const u=sin(p.yaw)*reach,v=-cos(p.yaw)*reach
    const near=world.near(p.x,p.z,space+reach,'segments')
    for(const s of near)if(pathType(s)){
      for(const dir of [-1,-.5,.5,1]){
        if(radius2({x:p.x+u*dir,z:p.z+v*dir},s)<space*space)return true
      }
    }
  }
  if(motor){
    // Leave motorcycles at a street or a driveway. Do not scatter
    // them on grass paths deep inside a pedestrian park.
    const street=world.nearest(p.x,p.z,13)
    if(!street||street.d>street.s.r.width*.5+6.6)return true
    for(let i=1;i<street.d-street.s.r.width*.5;i+=.84){
      const f=i/street.d,x=p.x+(street.x-p.x)*f,z=p.z+(street.z-p.z)*f
      if(world.blocked(x,z,.439,0,true)||life.hooks.fixture?.(x,z,.412))return true
    }
  }
  return false
}

export function canPlaceStand(life,p) {
  return freeSpace(life,p,null,true)
}

export function parkingSpace(life,p,ignore) {
  return freeSpace(life,p,ignore,false)
}

function freeSpace(life,p,ignore,stand) {
  const {world}=life,{x,z}=p
  if(abs(p.ground||0)>.22 || hardObstacle(life,x,z,.4)||world.rail?.(x,z,1.33))return false
  if(world.near(x,z,14,'stops').some(s=>obstructsPlatform(world,p,s,true)) ||
    world.near(x,z,18,'crossings').some(s=>obstructsPlatform(world,p,s,false)) ||
    world.near(x,z,2.4,'doors').some(s=>distance2(s,p)<2.4**2) ||
    world.near(x,z,15.2,'pois').some(s=>distance2(s,p)<15.2**2&&noParking.test(s.name)))return false
  if(life.scooters.some(s=>s!==ignore&&distance2(p,s)<.74**2)||
    life.people.some(n=>n!==ignore?.rider&&distance2(p,n)<.88**2) ||
    life.cars.some(c=>insideCar(p,c,.68)))return false
  const path=world.nearest(x,z,4,pathType)
  if(world.layers.areas.at(x,z).some(a=>/^(water|forest|pitch|playground|grass|sand)$/.test(a.type) &&
      contains(x,z,a) && (!path||path.d>path.s.r.width*.5+.35)))return false
  if(world.near(x,z,12,'segments').some(s=>s.r.drive&&radius2(p,s)<(s.r.width*.5+.52)**2))return false
  if(!path&&!world.nearest(x,z,13,s=>s.r.drive))return false
  const zone=ridingZone(world,p)
  if(zone.walking||zone.road)return false
  if(!ignore&&blocksFrontPath(world,p)||stand&&blocksPath(life,p,path))return false
  const n=twoWheel[p.model]?.nose||.38
  for(const d of [-n-.09,n+.09]){
    const a={x:x+d*sin(p.yaw),z:z-d*cos(p.yaw)}
    if(hardObstacle(life,a.x,a.z,.22)||life.cars.some(c=>insideCar(a,c,.26)))return false
  }
  return true
}
