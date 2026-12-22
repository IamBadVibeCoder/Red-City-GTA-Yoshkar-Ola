import {contains} from '../geo/index.js'
import {angle,clamp,distance2,gap,insideCar,min,sin,streetBodies,yawTo} from './math.js'

// The first point on the itinerary gives the walker a consistent routine.
// Do not consume the stream of random choices used at intersections.
function identity(n){
  let x=Math.imul(Math.round(n.x*8),0x51b9ae17)^Math.imul(Math.round(n.z*8),0x1b873593)
  x^=Math.imul(n.variant||0,0x119de1f3)
  return Math.imul(x^x>>>15,0x27d4eb2d)>>>0
}
function daylight(life){
  const t=(life.minutes??900)%1440
  return t>=390&&t<1195
}
function greenPath(world,p){
  const s=p.walk.segment
  if(s.len<14||s.r.drive||s.r.type==='steps'||s.r.landingStage||s.r.river||s.r.walkbridge)return false
  if(/набереж|парк|бульвар|аллея/i.test(s.r.name||''))return true
  return world.layers?.areas?.at(p.x,p.z).some(a=>/^(park|pitch|grass|garden)$/.test(a.type)&&contains(p.x,p.z,a))
}

export function localWalker(life,p){
  const h=p.routine=identity(p),t=(life.minutes??900)%1440
  if(h%100<(daylight(life)?24:15)){
    const senior=t>=420&&t<1135&&((h>>>11)%10)<5
    p.variant=(senior?28:24)+(h>>>8&2)+(p.variant&1)
  }
  if(p.variant>=28){
    p.pace*=.786
    return
  }
  const busy=(t>=355&&t<563||t>=986&&t<1175)
  if(h%100<25||h%100>(busy?60:41)||t<330||t>1260||life.rain>.46||!greenPath(life.world,p))return
  const i=h>>>16
  p.variant=(p.variant&1?5:2)+8*(i%3)
  p.jog={until:life.time+18+i%23,speed:2.55+(i%17)*.043}
  p.nextChat=p.jog.until
}

export function walkingSpeed(life,p){
  const j=p.jog
  if(j){
    const s=p.walk.segment
    if(life.time>j.until||s.r.drive||s.r.type==='steps'||p.ground||life.rain>.56||p.alarm>life.time){
      p.jog=null
    }else{
      const k=clamp((j.until-life.time)*.42,0,1)
      return p.pace+(j.speed-p.pace)*k
    }
  }
  return p.pace*(1+life.rain*(p.umbrella?.087:.22))
}

// A phone is put away before boarding. The canopy folds before a walker
// enters a vehicle or raises a hand to hail one. No equipment on actors
// whose hands are already reserved by combat or scripted interactions.
export function weatherGear(life,p,dt){
  if(p.police||p.scooter||p.role||p.appearance||p.roadRole&&!p.customer||p.ragdoll||p.hp<=0||
     p.ride||p.board||p.embarked||p.gesture==='down'||p.gesture==='flee'||p.gesture==='wave'||
     p.alarm>life.time||p.interview){
    if(p.reading)p.reading=false
    if(p.cameraLift)p.cameraLift=0
    if(p.umbrella)p.umbrella=0
    return
  }
  const h=p.routine??=identity(p)
  if(p.viewUntil){
    const viewing=life.time<p.viewUntil&&life.rain<.21&&!life.wanted&&
      (p.chat?.photo&&p.speed<.14||p.gesture==='idle'&&!p.speaking&&
       (p.strolling&&p.rest>life.time||p.byWater?.until>life.time))
    p.cameraLift=clamp((p.cameraLift||0)+dt*(viewing?1.31:-2.06),0,1)
    if(!viewing&&!p.cameraLift)p.viewUntil=0
  }
  if(p.cameraLift)p.reading=true
  else if(p.customer||p.waiting||p.rail?.waiting||p.bench?.phase==='rest'){
    const idle=p.gesture==='idle'&&p.speed<.22&&!p.speaking
    const cycle=(life.time+(h>>>12)%13)%14
    p.reading=idle&&!p.stopLook&&cycle<5.4&&h%4!==2&&life.rain<.15
  }else if(p.reading)p.reading=false
  if(!life.rain&&!p.umbrella)return
  const threshold=.12+((h>>>6)%47)*.011
  const raise=life.rain>threshold-(p.umbrella?.077:0)&&
    (h%100<68||p.variant>=28)&&!p.bench&&!p.jog&&!p.rail&&!p.shopping&&
    p.gesture!=='call'&&!p.reading&&(!p.friend||p.gender==='f')&&
    (!p.stopLook||distance2(p,p.stopLook.bus)>11.8**2)
  if(!raise&&!p.umbrella)return
  p.shade=(h>>>16)%8
  if(p.umbrella==null&&life.time<.1)p.umbrella=1
  else p.umbrella=clamp((p.umbrella||0)+dt*(raise?1.66:-3.86),0,1)
}

function stillFree(life,player,p,q){
  if(distance2(player,q)<.72**2||life.cars.some(c=>insideCar(q,c,.41)))return false
  return !streetBodies(life).some(n=>n!==p&&distance2(q,n)<.82**2)
}
function board(bench,seat,d){
  return {x:bench.x+bench.cos*seat+bench.sin*d,z:bench.z+bench.sin*seat-bench.cos*d}
}
function valid(life,q){
  const {world}=life
  if(world.blocked(q.x,q.z,.39)||world.floor?.(q.x,q.z)||life.hooks.fixture?.(q.x,q.z,.33))return false
  const road=world.nearest(q.x,q.z,12)
  return !road||road.d>road.s.r.width*.5+.6
}
function cushion(life,player,p,o,side){
  const seat=board(o,side,.146),front=board(o,side,.782)
  if(!stillFree(life,player,p,front)||!stillFree(life,player,p,seat)||!valid(life,front))return null
  return {o,seat,front,phase:'rest',amount:1}
}
function reserve(life,n,b){
  n.bench=b
  n.rest=life.time+1
  n.noRide=life.time+1
  n.jog=null
  n.speed=n.glance=0
  n.gesture='idle'
  n.routine??=identity(n)
  b.until=life.time+19+(n.routine>>>8)%31
  if(b.phase==='rest'){
    n.seated=.478
    n.yaw=b.o.angle
    Object.assign(n,b.seat)
  }
}

// An approaching walker should be on the same side of the bench as its
// footwell. Reject approaches crossing kerbs, doorways and foot traffic.
function approach(life,player,o){
  let chosen=null,best=8.5
  for(const p of life.people){
    if(!p.walk||p.ground||p.hp<=0||p.police||p.ride||p.appearance||p.scooter||p.roadRole||
       p.bench||p.jog||p.board||p.shopping||p.waiting||p.rail||p.crossing||p.errand||p.friend||p.strolling||
       p.chat||p.interview||p.ragdoll||p.gesture==='down'||p.waitForCar||p.evadeUntil>life.time||
       p.nextBench>life.time||p.rest>life.time||p.alarm>life.time||p.call>life.time||p.noRide>life.time)continue
    const d=gap(o,p),front=(p.x-o.x)*o.sin-(p.z-o.z)*o.cos
    if(front<.69||d>best||d<1.38)continue
    chosen=p;best=d
  }
  if(!chosen)return false
  const p=chosen,side=(p.x-o.x)*o.cos+(p.z-o.z)*o.sin<0?-.353:.353
  const b=cushion(life,player,p,o,side)
  if(!b)return false
  for(let f=.54/best;f<1;f+=.83/best){
    const q={x:p.x+(b.front.x-p.x)*f,z:p.z+(b.front.z-p.z)*f}
    if(!valid(life,q))return false
  }
  b.phase='walk'
  b.amount=0
  b.abandon=life.time+best/p.pace+3.4
  b.distance=best
  reserve(life,p,b)
  return true
}

export function parkRest(life,player,count,initial,safe,besideRoad){
  if(!life.hooks.fixture||!life.world.benches?.length||!daylight(life)||player.hidden||
     player.swimming||life.wanted||life.rain>.105||life.hooks.busy?.()||life.time<life.checkBench)return
  life.checkBench=life.time+2.6
  const seats=life.people.filter(n=>n.bench)
  const limit=[2,3,4][life.quality]
  if(seats.length>=limit)return
  let tried=0
  const close=life.world.near(player.x,player.z,51,'benches')
  close.sort((a,b)=>distance2(player,a)-distance2(player,b))
  for(const q of close){
    const d=distance2(player,q)
    if(d<3.25**2||d>51**2||seats.some(n=>distance2(n.bench.o,q)<5.4**2))continue
    const o=life.hooks.fixture(q.x,q.z,.085)
    if(o?.kind!=='bench'||o.hp<=0||!Number.isFinite(o.angle+o.sin+o.cos)||distance2(o,q)>.1)continue
    if(++tried>8)return
    if(!initial){
      if(approach(life,player,o)){
        life.checkBench=life.time+7.61
        return
      }
      continue
    }
    if(life.people.length>=count-2)return
    const seed=identity(o)
    const b=cushion(life,player,null,o,seed%2?-.374:.29)
    if(!b)continue
    const n=besideRoad(life,b.seat,(seed%3===0?28:seed%3===1?24:12)+(seed>>>4&3))
    if(!n.walk)continue
    reserve(life,n,b)
    if(!safe(n))continue
    life.people.push(n)
    seats.push(n)
    if(seats.length>=limit)return
  }
}
function release(life,p){
  p.bench=null
  p.seated=p.glance=p.rest=0
  p.noRide=life.time+1.23
  p.nextBench=life.time+57
  p.checkErrand=life.time+2
  p.gesture='idle'
  p.rejoin=true
  p.reading=false
}
export function leaveBench(life,p){
  if(p.bench)release(life,p)
}
export function greetSeated(life,p,player){
  const b=p.bench
  if(!b||b.phase!=='rest')return false
  b.addressed=life.time+2.74
  p.glance=clamp(angle(yawTo(p,player)-p.yaw),-.84,.84)
  p.reading=false
  return true
}

export function stepBench(life,p,player,dt,walk){
  const b=p.bench,o=b.o
  const danger=p.alarm>life.time||p.evadeUntil>life.time||p.call>life.time||o.hp<=0
  const leave=danger||life.rain>.15||life.time>b.until||player.car&&distance2(player,p)<4**2
  if(b.phase==='walk'){
    const d=gap(p,b.front)
    if(leave||life.time>b.abandon||d>b.distance+.91){
      release(life,p)
      return false
    }
    if(d>.054){
      p.gesture='walk'
      walk(life,p,player,dt,yawTo(p,b.front),min(p.pace,d/dt),true)
      b.distance=min(b.distance,d)
    }else{
      b.phase='turn'
      p.speed=0
      p.gesture='idle'
    }
  }else if(b.phase==='turn'){
    if(leave||!stillFree(life,player,p,b.seat)){
      release(life,p)
      return false
    }
    p.yaw+=clamp(angle(o.angle-p.yaw),-dt*4.24,dt*4.24)
    if(Math.abs(angle(o.angle-p.yaw))<.035)b.phase='sit'
  }else{
    if(leave&&b.phase!=='rise'&&(danger||stillFree(life,player,p,b.front)))b.phase='rise'
    if(b.phase==='rest'){
      p.gesture='idle'
      if(!(life.time<b.addressed))p.glance=.32*sin(life.time*.45+(p.routine%91))
    }else{
      const up=b.phase==='rise'
      b.amount=clamp(b.amount+dt*(up?danger?-4.6:-1.42:1.13),0,1)
      const u=b.amount*b.amount*(3-2*b.amount)
      p.seated=.478
      p.x=b.front.x+(b.seat.x-b.front.x)*u
      p.z=b.front.z+(b.seat.z-b.front.z)*u
      p.glance=0
      if(!up&&b.amount===1)b.phase='rest'
      if(up&&!b.amount){
        release(life,p)
        return false
      }
    }
  }
  p.rest=life.time+1
  p.noRide=life.time+1
  return true
}
