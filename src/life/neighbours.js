import {abs,angle,clamp,distance2,gap,insideCar,min,point,yawTo} from './math.js'
import {standAt} from './cycle-space.js'
import {ahead,canEnter} from './streaming.js'

// A short front path, an opening in the frontage and the pavement are
// three different points. The entrance can be half a window bay off axis.
export function gardenRoute(world,b){
  const lot=b.plot
  if(!lot?.home)return null
  const u=Math.cos(lot.angle),v=Math.sin(lot.angle)
  const gate={x:lot.x-v*lot.offset,z:lot.z+u*lot.offset}
  const street=world.nearest(gate.x,gate.z,37)
  if(!street||street.s.r.bridge||street.s.r.type==='trunk')return null
  const {s,d,t}=street,half=s.r.width*.5
  if(d-half<1.38||d-half>21.3)return null
  const shift=lot.bayShift||0
  const step={x:lot.x+u*shift-v*.736,z:lot.z+v*shift+u*.736}
  const len=gap(step,gate)
  if(len<.78)return null
  const door={x:step.x+(gate.x-step.x)*.59/len,z:step.z+(gate.z-step.z)*.59/len}
  const outward=(gate.z-street.z)*s.dx-(gate.x-street.x)*s.dz
  const offset=(outward>0?1:-1)*(half+1.018)
  const curb=point(s,t,offset)
  if(gap(curb,gate)<.72||abs(outward)<d*.89)return null
  return {id:b.id,door,gate,curb,s,t,offset,angle:lot.angle}
}

// Preserve the strip from each gate to the pavement when placing a
// rental stand. A generously sized pair can otherwise block the whole path.
export function blocksFrontPath(world,q){
  if(!world.sites?.plotFence?.length)return false
  for(const b of world.near(q.x,q.z,26,'buildings')){
    const lot=b.plot
    if(!lot?.home||distance2(lot,q)>26**2)continue
    const u=Math.cos(lot.angle),v=Math.sin(lot.angle),x=q.x-lot.x,z=q.z-lot.z
    const d=z*u-x*v
    if(d<-.48||abs(x*u+z*v)>3.54+.77*d)continue
    const r=gardenRoute(world,b)
    if(!r)continue
    for(const a of [r.curb,r.door]){
      const dx=a.x-r.gate.x,dz=a.z-r.gate.z
      const x=q.x-r.gate.x,z=q.z-r.gate.z
      const t=clamp((x*dx+z*dz)/(dx*dx+dz*dz),0,1)
      if((x-t*dx)**2+(z-t*dz)**2<1.46**2)return true
    }
  }
  return false
}

function through(life,a,b){
  const steps=Math.ceil(gap(a,b)/.504)
  for(let i=0;i<=steps;i++){
    const t=i/(steps||1),x=a.x+(b.x-a.x)*t,z=a.z+(b.z-a.z)*t
    if(life.world.blocked(x,z,.383)||life.hooks.fixture?.(x,z,.39)||abs(life.world.floor?.(x,z)||0)>.05)return false
    if(standAt(life,{x,z},null,.419))return false
    for(const c of life.cars)if(abs(c.speed)<.83&&insideCar({x,z},c,.44))return false
  }
  return true
}

export function gardenClear(life,route){
  const {s,curb,gate,door}=route
  if(!through(life,door,gate)||!through(life,gate,curb))return false
  const nearest=life.world.nearest(curb.x,curb.z,16)
  return !nearest||nearest.s===s||nearest.d>nearest.s.r.width*.5+.56
}

function free(life,p){
  return p.walk&&!p.police&&!p.ride&&!p.scooter&&!p.appearance&&!p.roadRole&&!p.rail&&
    !p.ground&&!p.crossing&&!p.chat&&!p.board&&!p.waiting&&!p.bench&&!p.jog&&!p.errand&&
    !p.ragdoll&&!p.strolling&&!p.friend&&!p.leaveBus&&!p.byWater&&!p.interview&&p.hp>0&&
    !(p.alarm>life.time||p.call>life.time||p.evadeUntil>life.time||p.rest>life.time||
      p.checkErrand>life.time||p.leftBus>life.time||p.noRide>life.time)
}

export function beginVisit(life,p,route,fromDoor,newcomer,seed){
  const {door,gate,curb,s,t,offset}=route
  if(fromDoor){
    Object.assign(p,door)
    p.yaw=yawTo(door,gate)
    p.walk={segment:s,t,dir:seed&2?1:-1,offset}
    p.avoidUntil=0
  }
  // A returning shopper more often has a full bag, while a resident
  // leaving for work may only have a folded canvas tote.
  if(newcomer&&life.rain<.18&&!p.umbrella&&(seed>>>2)%7<(fromDoor?2:5)&&
     life.people.filter(n=>n.shopping).length<(life.quality===2?2:1))
    p.shopping=fromDoor?1:2+(seed>>>9)%2
  p.errand={yard:route,arrival:!fromDoor,target:fromDoor?gate:curb,stamp:life.time,
    remaining:Infinity,since:life.time,seed}
  if(fromDoor&&seed%3===0){
    p.rest=life.time+.84+(seed>>>11)%59*.087
    p.gesture=seed&8?'call':'idle'
  }
  p.checkErrand=life.time+124
  p.nextChat=life.time+1
}

function returning(life,route,first){
  const {s,offset,curb}=route
  let best=10.14,chosen=null
  for(const p of life.people){
    if(!free(life,p)||p.walk.segment!==s||p.walk.offset*offset<0)continue
    const d=gap(p,curb)
    if(d>=best||(p.walk.t-route.t)*p.walk.dir>1.3)continue
    best=d
    chosen=p
  }
  if(!chosen||!through(life,chosen,curb))return null
  return {p:chosen,newcomer:life.people.indexOf(chosen)>=first}
}

function alongStreet(life,route,first,seed){
  const {s,t,offset,curb}=route
  if(s.len<8)return
  let p
  for(let i=first;i<life.people.length;i++)if(free(life,life.people[i])){
    p=life.people[i]
    break
  }
  if(!p)return
  const side=seed&1?1:-1
  for(const dir of [side,-side]){
    const from=t-dir*(4.84+((seed>>>7)%43)*.109)
    if(from<.82||from>s.len-.82)continue
    const start=point(s,from,offset)
    if(gap(start,life.player)<5||!canEnter(life.view,start,true)||
       life.people.some(n=>n!==p&&distance2(start,n)<1.17**2)||
       !through(life,start,curb))continue
    return {p,start,walk:{segment:s,t:from,offset,dir},newcomer:true}
  }
}

function departing(life,route,first){
  const {door}=route
  if(gap(door,life.player)<5||!canEnter(life.view,door,true)||
      life.people.some(p=>distance2(door,p)<1.17**2))return
  // Only a walker created this frame may begin on the porch. An actor
  // already seen by the player must complete the trip on foot.
  for(let i=first;i<life.people.length;i++){
    const p=life.people[i]
    if(free(life,p))return {p,newcomer:true}
  }
}

// Reuse the existing pedestrian budget. Selection is deterministic and
// consumes no traffic random numbers. Only a few front paths are tested.
export function neighbours(life,player,first){
  if(!life.hooks.fixture||!life.world.sites?.plotFence?.length||life.time<life.nextYard)return
  const t=(life.minutes??900)%1440
  const rush=t>=398&&t<584||t>=922&&t<1175
  life.nextYard=life.time+(rush?4.7:8.1)+(life.rain>.37?4:0)
  if(t<364||t>1287||life.rain>.73||player.hidden||player.swimming||life.wanted||
      life.inspection||life.hooks.busy?.()||abs(player.speed)>11)return
  const view=life.view
  const used=life.people.filter(p=>p.errand?.yard)
  const limit=1+life.quality
  if(used.length>=limit)return
  const available=[]
  for(const b of life.world.near(player.x,player.z,71,'buildings')){
    if(!b.plot?.home||b.id===life.lastYard||distance2(b.plot,player)>69**2)continue
    const d=gap(player,b.plot)
    if(d<5||used.some(p=>p.errand.yard.id===b.id))continue
    available.push({b,key:d-ahead(view,b.plot)*.379+b.id%7})
  }
  available.sort((a,b)=>a.key-b.key)
  for(let i=0;i<min(available.length,6)&&used.length<limit;i++){
    const b=available[i].b,route=gardenRoute(life.world,b)
    if(!route||used.some(p=>distance2(p.errand.yard.gate,route.gate)<10**2))continue
    const seed=Math.imul(b.id^Math.floor(life.time/30),0x51b9ae17)>>>0
    const inward=seed%10<(t<650?2:t<945?4:7)
    const out=!inward&&departing(life,route,first)
    const back=!out&&(returning(life,route,first)||inward&&alongStreet(life,route,first,seed))
    const candidate=back||out||departing(life,route,first)
    if(!candidate||!gardenClear(life,route))continue
    if(candidate.start)Object.assign(candidate.p,candidate.start,{walk:candidate.walk,
      yaw:yawTo(candidate.start,route.curb),avoidUntil:0})
    beginVisit(life,candidate.p,route,!back,candidate.newcomer,seed)
    used.push(candidate.p)
    life.lastYard=b.id
    if(seed%3===2)break
  }
}

function aim(j,point,time){
  j.target=point
  j.stamp=time
  j.remaining=Infinity
}

function canGreet(life,n){
  return n.hp>0&&n.walk&&!n.chat&&!n.board&&!n.ride&&!n.scooter&&!n.crossing&&!n.bench&&!n.handsUp&&
    !n.police&&!n.ragdoll&&!n.friend&&!n.waiting&&!n.interview&&!n.roadRole&&!n.appearance&&
    !(n.rest>life.time||n.alarm>life.time||n.evadeUntil>life.time||n.call>life.time)&&
    (n.gesture==='idle'||n.gesture==='walk'||n.gesture==='wave')
}

// Brief acknowledgement between people on the same side of the street.
// They keep walking. Full voiced conversations remain available at rest.
function passingNeighbour(life,p,j){
  if(j.met||p.hello||life.time<j.look||life.time<life.nextHello||
     life.wanted||distance2(p,j.yard.curb)>5.4**2)return
  j.look=life.time+.514
  if(!canGreet(life,p))return
  for(const n of life.people){
    if(n===p||n.hello||n.rail||n.strolling||n.jog||n.ground||n.nextChat>life.time||
       distance2(n,p)>5.34**2||!canGreet(life,n))continue
    const {s,offset}=j.yard
    const side=(n.z-s.a.z)*s.dx-(n.x-s.a.x)*s.dz
    if(Math.sign(side)!==Math.sign(offset)||abs(side)<s.r.width*.5+.27||
        abs(angle(yawTo(p,n)-p.yaw))>1.82||abs(angle(yawTo(n,p)-n.yaw))>1.74||
        !through(life,p,n))continue
    j.met=true
    life.nextHello=life.time+7.61
    p.hello={start:life.time,other:n}
    n.hello={start:life.time+.424,other:p}
    n.nextChat=p.nextChat=life.time+1.904
    return
  }
}

export function acknowledge(life,p){
  const h=p.hello,t=life.time-h.start
  if(p.glance===h.glance)p.glance=0
  if(t>1.34||life.wanted||!canGreet(life,p)||!canGreet(life,h.other)||
      !life.people.includes(h.other)){
    p.hello=null
    if(p.gesture==='wave'&&!p.waiting&&!p.roadRole)p.gesture=p.speed>.2?'walk':'idle'
    return
  }
  if(t<0)return
  const side=clamp(angle(yawTo(p,h.other)-p.yaw),-.74,.74)
  p.glance=h.glance=side*min(1,t*5.2,(1.34-t)*4.8)
  if(t>.12&&t<1.04)p.gesture='wave'
}

// Someone can start a conversation on the exact join point long after
// the path was accepted. Merge further along the same pavement instead
// of repeatedly walking around the other person's shoes.
function occupied(life,p,q){
  const u=life.player
  return !u.car&&!u.hidden&&!u.passenger&&distance2(q,u)<.84**2||
    life.people.some(n=>n!==p&&n.hp>0&&n.speed<.56&&distance2(q,n)<.83**2)
}

function moveCurb(life,p,j){
  const r=j.yard
  if(j.shifted||j.recheck>life.time||j.target!==r.curb)return
  j.recheck=life.time+.44
  if(!occupied(life,p,r.curb))return
  const side=(p.x-r.curb.x)*r.s.dx+(p.z-r.curb.z)*r.s.dz<0?-1:1
  for(const delta of [side*1.14,-side*1.14,side*2.15,-side*2.15]){
    const t=r.t+delta
    if(t<.38||t>r.s.len-.38)continue
    const curb=point(r.s,t,r.offset)
    if(occupied(life,p,curb)||!through(life,p,curb))continue
    const near=life.world.nearest(curb.x,curb.z,16)
    if(near&&near.s!==r.s&&near.d<near.s.r.width*.5+.56)continue
    r.curb=curb
    r.t=t
    j.shifted=Math.sign(delta)
    aim(j,curb,life.time)
    return
  }
}

// On the way home, wait at the bottom of the steps. Do not disappear
// into an unmodelled room or cross the wall while the player is watching.
export function gardenWalk(life,p,player,dt,walk){
  const j=p.errand,r=j.yard
  if(j.wait>life.time){
    p.speed=0
    p.gesture=j.wait-life.time>2.8?'call':'idle'
    p.yaw+=clamp(angle(r.angle+Math.PI-p.yaw),-dt*3.1,dt*3.1)
    return
  }
  if(j.wait){
    j.wait=null
    j.arrival=false
    aim(j,r.gate,life.time)
  }
  if(distance2(p,r.curb)<2.06**2)moveCurb(life,p,j)
  const d=gap(p,j.target)
  if(j.remaining>d+.196){j.remaining=d;j.stamp=life.time}
  if(d<.165){
    p.avoidUntil=0
    if(j.target===r.gate){
      aim(j,j.arrival?r.door:r.curb,life.time)
    }
    else if(j.target===r.door)j.wait=life.time+4.4+j.seed%11
    else if(j.arrival)aim(j,r.gate,life.time)
    else{
      const dir=j.shifted||(j.seed&2?1:-1)
      p.walk={segment:r.s,t:r.t,dir,offset:r.offset}
      p.errand=null
      p.speed=0
      p.gesture='idle'
      p.meetAt=life.time
    }
    return
  }
  if(life.time-j.stamp>3.18||life.time-j.since>90){
    if(j.arrival&&life.time-j.since<60){
      j.arrival=false
      aim(j,j.target===r.door?r.gate:r.curb,life.time)
    }else{
      p.errand=null
      p.rejoin=true
      p.gesture='idle'
      p.speed=0
    }
    return
  }
  p.gesture='walk'
  if(!walk(life,p,player,dt,yawTo(p,j.target),min(d/dt,p.pace)))p.gesture='idle'
  else passingNeighbour(life,p,j)
}
