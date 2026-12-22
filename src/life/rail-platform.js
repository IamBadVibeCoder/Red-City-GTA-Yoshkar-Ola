import {abs,min,max,gap,distance2,insideCar,streetBodies,clear} from './math.js'
import {trainExits,trainSize,touchesTrain} from './trains.js'

export const railFare=t=>t.route.through?75:40
export const isTrainStop=t=>!!(t.available&&t.station&&!t.manual&&t.speed<.025&&t.doors>=.94&&t.hold>4.09)
export const travelDir=(t,s=t.station)=>!t.route.through?t.dir:
  s?.index===0?1:s?.index===t.route.stations.length-1?-1:t.dir
export function terminus(t,dir){
  if(!t.route.through)return 'Прогулочный рейс'
  return dir===-1?'92 км':'Лесная'
}
export function readyOnFoot(g){
  const p=g.player
  return !!(p&&p.hp>0&&!p.car&&!p.passenger&&!p.scooter&&!p.boat&&!p.swimming&&!p.rail&&
    !p.ride&&!p.pullUp&&!p.terrace&&!p.wheelPass&&!p.ragdoll&&!p.hidden&&!(p.y>.31)&&
    !g.room&&!g.dialogue&&!g.raid&&!g.cinema&&!g.photo&&!g.enemies?.length&&!g.life?.yielding)
}

// The two Йошкар-Ола platforms lie close to one another. Only offer the
// service on the player's own side of the nearest actual boarding edge.
export function atPlatform(g){
  const p=g.player
  let best=null,near=Infinity
  for(const t of g.life.trains||[])for(const s of t.route.stations){
    const R=min(100,max(30,s.length*.5+3))
    if(distance2(p,s)>R*R||abs((p.ground||0)-s.ground)>.38)continue
    for(const door of s.platforms){
      const dx=p.x-door.x,dz=p.z-door.z
      const side=dx*door.dx+dz*door.dz
      if(side<-.39||side>(t.route.through?2.16:6.14))continue
      const along=abs(dx*door.dz-dz*door.dx)
      if(along>max(8.47,min(61,s.length*.5-17.45)))continue
      const score=side*side+.015*along*along
      if(score>=near)continue
      const coachSide=(door.x-s.x)*door.dx+(door.z-s.z)*door.dz
      best={train:t,station:s,door,edge:side+coachSide<2.31}
      near=score
    }
  }
  return best
}

function clearSill(g,q,checkPeople){
  const {world:w,life}=g
  if(w.blocked(q.x,q.z,.34,q.ground)||w.wet(q.x,q.z,.32)||g.fixtures?.at(q.x,q.z,.303)||
     touchesTrain(life,q.x,q.z,.334,q.ground)||life.cars.some(c=>insideCar(q,c,.35)))return false
  if(checkPeople){
    if(streetBodies(life).some(n=>n.hp>0&&distance2(q,n)<.67**2))return false
    if(life.scooters?.some(s=>distance2(s,q)<.84**2))return false
  }
  return true
}
export function entryAt(g,driver){
  const p=g.player
  let best=null,near=2.042**2
  for(const t of g.life.trains||[]){
    if(!isTrainStop(t)||distance2(p,t)>26**2)continue
    const station=t.station
    if(abs((p.ground||0)-station.ground)>.38)continue
    for(const door of station.platforms){
      const d=distance2(p,door)
      if(d>near)continue
      const coach=t.coaches[door.coach]
      if(driver&&(!coach.front||door.exit>0))continue
      const side=(p.x-coach.x)*door.dx+(p.z-coach.z)*door.dz
      if(side<trainSize.width*.5+.187||side>4.28)continue
      if(!clear(g.world,p,door,.305)||!clearSill(g,door,true))continue
      const mid={x:(p.x+door.x)/2,z:(p.z+door.z)/2,ground:door.ground}
      if(!clearSill(g,mid,false))continue
      near=d
      best={train:t,coach,door,station}
    }
  }
  return best
}

// The terrain's broad rail mask includes paved platforms too. Check the
// actual tracks instead, so a stopped train may unload on the platform
// even if its centre isn't aligned with the automatic stopping marker.
function onTrack(w,x,z){
  for(const s of w.layers.railGround.at(x,z)){
    if(s.platform)continue
    const t=max(0,min(s.len,(x-s.a.x)*s.dx+(z-s.a.z)*s.dz))
    if((x-s.a.x-s.dx*t)**2+(z-s.a.z-s.dz*t)**2<1.977**2)return true
  }
  return false
}

// For manual stops the nearest station may still be nineteen metres away.
// Derive points from the actual coach, not a station or a nearby road.
function manualDoor(g,t,coach,side,exit){
  const c=t.coaches[coach],dx=-c.uz*side,dz=c.ux*side
  const x=c.x-c.ux*exit+dx*2.293,z=c.z-c.uz*exit+dz*2.293
  const floor=g.world.floor(x,z,c.ground||0)
  const rail=(c.ground||0)-Math.sin(c.pitch||0)*exit
  if(floor<-.125||abs(rail-floor)>.36||onTrack(g.world,x,z))return
  const step={x:x-dx*.35,z:z-dz*.35,ground:floor}
  if(!clearSill(g,step,false))return
  const point={x,z,dx,dz,ground:floor,side,coach,exit}
  if(!clearSill(g,point,true))return
  // Leave space to take at least one unobstructed step away from the train.
  const path={x:x+dx*.53,z:z+dz*.53,ground:floor}
  if(!clearSill(g,path,false)||onTrack(g.world,path.x,path.z))return
  return point
}
export function landing(g,r,locked=false){
  const t=r.train
  if(t.speed>.025)return null
  const s=t.station
  if(!r.driver||s&&abs(s.at-t.at)<.04){
    if(!r.driver&&!isTrainStop(t))return null
    if(!s)return null
    let best=null,near=Infinity
    for(const door of s.platforms){
      // Recheck the exact doorway at the end of the animation. If a
      // pedestrian has stepped in, do not move the hero to another car.
      if(locked&&door!==r.door)continue
      const c=t.coaches[door.coach]
      const d=gap(g.player,door)+(c===r.coach?0:22)
      if(d<near&&clearSill(g,door,true)){
        near=d
        best=door
      }
    }
    return best
  }
  const i=t.coaches.indexOf(r.coach),normal=s?.side||t.doorSide||1
  if(locked)return manualDoor(g,t,i,r.side,r.exit)
  for(const side of s?[normal]:[normal,-normal]){
    for(const j of [i,1-i])for(const exit of trainExits){
      const door=manualDoor(g,t,j,side*t.coaches[j].side,exit)
      if(door)return door
    }
  }
  return null
}

// Low platform, three steel treads and vestibule. After lifting the leading
// foot, shift weight inwards across the sill before entering the saloon.
function ease(a){
  return a<0?0:a>1?1:a*a*(3-2*a)
}
export function railSteps(p,c,door,a,entering){
  const normal=door.side,depth=door.exit
  const first=ease(a/.50),last=ease((a-.64)/.36)
  const y=.724*first+.228*ease((a-.39)/.27)+.228*ease((a-.59)/.24)+.15*last
  const h=(c.ground||0)-Math.sin(c.pitch||0)*depth
  const x=normal*(1.71-.19*ease((a-.38)/.43)-.743*last)
  p.x=door.x+(c.x-x*c.uz-depth*c.ux-door.x)*first
  p.z=door.z+(c.z+x*c.ux-depth*c.uz-door.z)*first
  p.ground=y+h*first+(door.ground||0)*(1-first)
  p.speed=1.41
  p.yaw=Math.atan2(door.dx,-door.dz)+(entering?Math.PI:0)
}

export function boardingPose(p,r){
  const {coach:c,door,mode}=r
  const local=(sx,sz)=>{
    p.x=c.x-sx*c.uz-sz*c.ux
    p.z=c.z+sx*c.ux-sz*c.uz
  }
  const level=c.ground||0
  if(mode==='boarding'||mode==='exit'){
    const entering=mode==='boarding'
    const a=entering?r.progress:1-r.progress
    const before=r.from?min(.42,gap(r.from,door)/3.2):0
    if(a<before){
      const step=ease(a/before)
      p.x=r.from.x+(door.x-r.from.x)*step
      p.z=r.from.z+(door.z-r.from.z)*step
      p.ground=r.from.ground+((door.ground||0)-r.from.ground)*step
      p.yaw=Math.atan2(door.x-r.from.x,r.from.z-door.z)
      p.speed=1.65
    }else railSteps(p,c,door,(a-before)/(1-before),entering)
  }else{
    if(r.driver)local(.657,-9.338)
    else local(r.side>0?1.18:-1.195,r.exit>0?4.8:-3.2)
    p.speed=r.train.speed
    p.ground=level+(r.driver?1.6:1.33)
    p.yaw=c.yaw
  }
}
