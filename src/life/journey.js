import {runsAt} from './timetable.js'
import {gap,vehicleLength,vehicleWidth,distance2,insideCar} from './math.js'
import {connections,journeys,assemble} from './connections.js'
import {walkSection,walkClear} from '../geo/ride-path.js'

const say=(life,message)=>life.hooks?.notify?.(message)
const key=trip=>trip.plan.legs[trip.index+1]?.from.key
export const riding=trip=>!!(trip?.index%2)
export const rideLeg=trip=>trip?.plan.legs[trip.index+(riding(trip)?0:1)]
export const activeTrip=game=>game.life?.journey?.pin===game.pin?game.life?.journey:null
export const alighting=(trip,c)=>riding(trip)&&c?.doorsOpen&&
  (trip.missed||c.lastPlatform===rideLeg(trip)?.to.stop)
export const interchange=trip=>!!trip&&trip.index<=1&&trip.plan.transfer

function remember(trip){
  // Save compact line/visit IDs in the user's pin. All geometry and
  // references to the platform, passengers and world are reconstructed.
  trip.pin.transit={network:41,step:trip.index,missed:trip.missed,legs:trip.plan.legs.filter(l=>l.kind==='ride')
    .map(r=>[r.from.key,r.to.key,r.line.ref,r.from.stop.name,r.to.stop.name])}
}

export function cancelTrip(life){
  const t=life.journey
  if(!t)return
  if(!riding(t)&&life.requested?.key===key(t))life.requested=null
  delete t.pin.transit
  life.journey=null
}

function closest(path,p){
  let cost=Infinity,k=1
  for(let i=1;i<path.length;i++){
    const a=path[i-1],b=path[i],x=b.x-a.x,z=b.z-a.z
    const f=Math.min(1,Math.max(0,((p.x-a.x)*x+(p.z-a.z)*z)/(x*x+z*z||1)))
    const d=Math.hypot(a.x+x*f-p.x,a.z+z*f-p.z)
    if(d<cost){cost=d;k=i}
  }
  if(k<path.length-1&&gap(p,path[k])<=.196)k++
  return {cost,k}
}
// Foliage and small street fixtures stream in after the route is chosen.
// Inspect only the next few steps of the active passenger, and splice a
// short detour back into the original path before the nearest obstacle.
function sample(path,s){
  for(let i=1;i<path.length;i++){
    const a=path[i-1],b=path[i],d=gap(a,b)
    if(s<d-.18)return {x:a.x+(b.x-a.x)*s/d,z:a.z+(b.z-a.z)*s/d,i}
    if(s<d+.18||i===path.length-1)return {x:b.x,z:b.z,i:i+1}
    s-=d
  }
}
// A passenger may step out onto a kerb while another service is still
// drawing alongside. Keep the route out of stationary vehicles; forcing
// a pedestrian behind a moving car would constantly change the arrow.
function walkObstacles(life,at){
  const boxes=[]
  const fixture=life.hooks?.fixture
  for(const c of life.cars||[]){
    if(Math.abs(c.speed||0)>.91||distance2(c,at)>30*30)continue
    boxes.push({x:c.x,z:c.z,u:Math.sin(c.yaw),v:Math.cos(c.yaw),
      w:vehicleWidth(c)*.5,h:vehicleLength(c)*.5})
  }
  if(!boxes.length)return fixture
  return (x,z,r)=>{
    if(fixture?.(x,z,r))return true
    for(const c of boxes){
      const a=x-c.x,b=z-c.z
      if(a*a+b*b>51)continue
      const side=Math.max(0,Math.abs(a*c.v+b*c.u)-c.w)
      const nose=Math.max(0,Math.abs(a*c.u-b*c.v)-c.h)
      if(side*side+nose*nose<r*r)return true
    }
    return false
  }
}

function newQueue(life,t,p){
  const target=t.path?.[1]
  if(!target||life.time<t.checkCarAt||!life.cars?.length)return false
  t.checkCarAt=life.time+1.94
  const d=gap(p,target)
  if(d<.1)return false
  for(const c of life.cars){
    if(distance2(p,c)>72||Math.abs(c.speed||0)>.91)continue
    for(const step of [.16,.61,1.19]){
      const k=Math.min(1,step/d)
      if(insideCar({x:p.x+(target.x-p.x)*k,z:p.z+(target.z-p.z)*k},c,.313))return true
    }
  }
  return false
}

function guardWalk(life,t,path){
  if(path.length<2)return path
  if(t.scanned){
    const shift=gap(t.scanned,t.here)
    if(shift<.265||shift<4&&!atCorner(t,t.here))return path
  }
  t.scanned=t.here
  const trail=[t.here,...path.slice(1)]
  const {world}=life
  const fixture=walkObstacles(life,t.here)
  let hit=0,passed=0
  for(let i=1;i<trail.length&&!hit;i++){
    const a=trail[i-1],b=trail[i],d=gap(a,b)
    const n=Math.max(1,Math.ceil(d/.22))
    for(let k=1;k<=n;k++){
      const s=passed+d*k/n
      if(s>21)return path
      const x=a.x+(b.x-a.x)*k/n,z=a.z+(b.z-a.z)*k/n
      if(world.blocked(x,z,.38)||fixture?.(x,z,.324)){
        hit=s||.01
        break
      }
    }
    passed+=d
  }
  if(!hit)return path
  const near={walkSpacing:.214,blocked:(x,z)=>world.blocked(x,z,.405)}
  const detail=fixture&&((x,z)=>fixture(x,z,.36))
  const a=sample(trail,Math.max(0,hit-4.8))
  for(const extra of [5.4,11.3,18]){
    const b=sample(trail,hit+extra)
    if(world.blocked(b.x,b.z,.385)||fixture?.(b.x,b.z,.335))continue
    const repair=walkSection(near,a,b,detail,{zebra:false,limit:75,stride:1.04})
    if(repair&&repair.distance<extra+hit+40)return [
      ...(gap(a,t.here)>.24?trail.slice(0,a.i):[]),...repair.path,...trail.slice(b.i)
    ]
    if(b.i===trail.length)break
  }
  return path
}

const atCorner=(t,p)=>t.path?.length>2&&gap(t.path[1],p)<=.196
function stepWalk(life,t,p){
  if(t.here&&gap(t.here,p)<1.17&&!atCorner(t,p)){
    if(!newQueue(life,t,p))return
    t.scanned=null
  }
  t.here={x:p.x,z:p.z}
  const leg=t.plan.legs[t.index],end=leg.path.at(-1)
  let path=t.walkBase||leg.path
  if(path.length>1){
    const {cost,k}=closest(path,p)
    if(k>1)path=path.slice(k-1)
    if(cost>14&&!(life.time<t.replanAt)){
      t.replanAt=life.time+3.1
      const next=walkSection(life.world,p,end,life.hooks?.fixture)
      if(next)path=next.path
    }
  }
  path=guardWalk(life,t,path)
  t.walkBase=path
  t.path=[t.here,...path.slice(1)]
  t.remaining=0
  for(let i=1;i<t.path.length;i++)t.remaining+=gap(t.path[i-1],t.path[i])
}
function stage(life,t,index,p){
  t.index=index
  t.arrived=t.alerted=t.missed=t.entered=false
  t.scanned=t.walkBase=t.here=t.path=null
  t.checkCarAt=t.replanAt=t.checkAt=0
  if(!riding(t)){
    const leg=t.plan.legs[index]
    const path=leg.path
    if(index>0&&gap(p,path[0])<17&&path.length>1&&!walkClear(life.world,p,path[1],life.hooks?.fixture,.23)){
      const join=walkSection(life.world,p,path[0],life.hooks?.fixture,{zebra:false,limit:120})
      if(join)t.walkBase=join.path.concat(path.slice(1))
    }
    stepWalk(life,t,p)
  }
  remember(t)
}

export function beginTrip(life,plan,pin,player=life.player,index=0){
  if(!pin||!plan||!player||!plan.legs[index])return false
  cancelTrip(life)
  life.requested=null
  const t=life.journey={pin,plan,index}
  stage(life,t,index,player)
  tickJourney(life,player,pin)
  return true
}

function findAgain(life,p,pin,announce){
  cancelTrip(life)
  delete pin.transit
  const plan=gap(p,pin)>220&&journeys(life,p,pin)[0]
  if(plan)beginTrip(life,plan,pin,p)
  if(announce)say(life,plan?'Пересчитан путь · № '+plan.legs[1].line.ref:'До метки пешком')
  return !!plan
}

function savedPlan(life,p,pin,info){
  if(!Array.isArray(info?.legs)||![1,2].includes(info.legs.length)||
      !Number.isInteger(info.step)||info.step<0||info.step>info.legs.length*2)return null
  const graph=connections(life)
  const restore=key=>{
    if(info.network||typeof key!=='string')return graph.byKey.get(key)
    const [route,i]=key.split('/'),line=graph.lines[route]
    if(line?.ref==='6-П'||line?.ref==='7-П')return // recalculate against today's stop order
    if(!line?.originalStops)return graph.byKey.get(key)
    const stop=line.originalStops[i]
    if(stop)return graph.byLine.get(line)?.[line.stops.indexOf(stop)]
  }
  const matches=(stop,name)=>stop.name===name||(!info.network&&stop.formerName===name)
  const rides=[]
  for(const entry of info.legs){
    if(!Array.isArray(entry))return null
    const [a,b,ref,start,end]=entry
    const from=restore(a),to=restore(b)
    if(!from||!to||from===to||from.line!==to.line||from.line.ref!==(ref==='8'?'М8':ref)||
        !matches(from.stop,start)||!matches(to.stop,end))return null
    rides.push({from,to})
  }
  const from=rides[0].from,to=rides.at(-1).to
  const aboard=info.step%2===1
  const finished=info.step===rides.length*2
  const next=rides[info.step>>1]?.from
  if(aboard?next?.line!==p.passenger?.line:p.passenger||gap(finished?pin:next.wait,p)>975)return null
  const proposal={from,to}
  if(rides.length===2){
    const off=rides[0].to,board=rides[1].from
    const change=off.changes.find(link=>link.to===board)
    if(!change)return null
    proposal.transfer={off,board,path:change.walk}
  }
  const start=info.step>0?from.wait:p
  const before=walkSection(life.world,start,from.wait,life.hooks?.fixture)
  const after=walkSection(life.world,finished?p:to.wait,pin,life.hooks?.fixture)
  if(!before||!after)return null
  return assemble(start,pin,proposal,before,after)
}

export function resumeJourney(life,p,pin){
  if(!pin?.transit||!Number.isFinite(pin.x)||!Number.isFinite(pin.z))return false
  const info=pin.transit
  if(p.car||p.boat||p.scooter||p.swimming||p.hidden){delete pin.transit;return false}
  const plan=savedPlan(life,p,pin,info)
  if(plan){
    const ok=beginTrip(life,plan,pin,p,info.step)
    if(ok&&p.passenger&&info.missed){
      life.journey.missed=true
      remember(life.journey)
    }
    return ok
  }
  if(!p.passenger)return findAgain(life,p,pin,false)
  delete pin.transit
  return false
}

export function boardJourney(life,p){
  const trip=life.journey,c=p.passenger
  if(!trip||!c)return
  const wanted=rideLeg(trip)?.from
  if(c.line!==wanted?.line||c.lastPlatform!==wanted.stop||riding(trip)){
    cancelTrip(life)
    say(life,'Другой рейс · Метка на карте сохранена')
    return
  }
  stage(life,trip,trip.index+1,p)
  say(life,'Проезд оплачен · −40 ₽')
}

export function leaveJourney(life,p,bus){
  const trip=life.journey
  if(!trip||!riding(trip))return
  const leg=rideLeg(trip)
  if(bus.lastPlatform!==leg.to.stop)return findAgain(life,p,trip.pin,true)
  stage(life,trip,trip.index+1,p)
  const next=rideLeg(trip)
  if(next){
    // Reserve the connection before a second press can put the rider
    // straight back into the service they just left.
    tickJourney(life,p,trip.pin)
    const metres=Math.round(trip.remaining)
    say(life,'Пересадка на № '+next.line.ref+(metres>8?' · '+metres+' м':' здесь')+' · 40 ₽')
  }else say(life,'До метки пешком · '+Math.round(trip.remaining)+' м')
}

function monitor(life,t,c){
  const leg=rideLeg(t)
  if(!c||leg?.line!==c.line){cancelTrip(life);return}
  if(t.arrived&&!c.doorsOpen){
    t.arrived=false
    t.missed=true
    remember(t)
    say(life,'Остановка пропущена · Выйдите на следующей')
  }
  if(alighting(t,c)){
    if(t.arrived)return
    t.arrived=true
    c.hold=Math.max(c.hold||0,life.time+13.2)
    say(life,t.missed?'Выход · Пересчитаем путь':
      interchange(t)?'«'+leg.to.stop.name+'» · Выход здесь':
        'Ваша остановка · '+leg.to.stop.name)
  }else if(!t.missed&&!t.alerted&&!c.doorsOpen&&c.next===leg.to.stop&&
      (leg.to.stop.at-c.at+c.line.length)%c.line.length<119){
    t.alerted=true
    say(life,interchange(t)?'Дальше пересадка · '+leg.to.stop.name:'Приготовьтесь к выходу · '+leg.to.stop.name)
  }
}

export function tickJourney(life,p,pin){
  const t=life.journey
  if(!t)return
  if(t.pin!==pin||p.car||p.boat||p.scooter||p.swimming||p.terrace||p.wheelPass||
      life.wanted&&!p.passenger)return cancelTrip(life)
  if(riding(t))return monitor(life,t,p.passenger)
  if(p.passenger||p.hidden||life.time<t.checkAt&&!atCorner(t,p))return
  t.checkAt=life.time+.18
  stepWalk(life,t,p)
  const entry=rideLeg(t)?.from
  if(!entry||life.requested||gap(p,entry.platform)>12.2)return
  // A sign may be visible from the traffic lane or the opposite
  // pavement. Keep the walking cue until the actual kerb is reached.
  if(gap(p,entry.wait)<1.64){
    if(!runsAt(life,entry.line,entry.stop)){
      if(!findAgain(life,p,pin,false))say(life,'Рейсов № '+entry.number+' сейчас нет · Пешком до метки')
      else say(life,'Рейс окончен · Новый путь до метки')
      return
    }
    if(life.requestService(entry.platform,entry.key)&&!t.entered){
      t.entered=true
      say(life,'Ждём № '+entry.number+' · Посадка вручную за 40 ₽')
    }
  }
}

export function journeyBearing(game){
  const t=activeTrip(game)
  if(!t)return game.target
  if(riding(t)){
    if(t.arrived)return null
    return t.missed?game.player.passenger?.next:rideLeg(t)?.to.wait
  }
  if(game.life.requested)return null
  return t.path?.[1]||t.pin
}

export function journeyPrompt(game){
  const t=activeTrip(game)
  if(!t)return
  const leg=rideLeg(t)
  if(!leg)return ['Пешком · '+(t.pin.label||'До метки'),t.remaining]
  const c=game.player.passenger
  if(c){
    if(t.arrived)return [interchange(t)&&!t.missed?'Пересадка на № '+t.plan.legs[3].line.ref:'Ваша остановка · Выход']
    if(t.missed)return ['Выйдите на следующей остановке']
    const index=leg.stops.indexOf(c.next)
    const stops=index<0?1:leg.stops.length-index
    const left=(leg.to.stop.at-c.at+c.line.length)%c.line.length
    return [stops===1?'Выход на следующей · '+leg.to.stop.name:leg.to.stop.name+' · '+stops+' ост.',left]
  }
  const waiting=game.life.waitPrompt()
  if(waiting)return [waiting]
  return [(t.index?'Пересадка · ':'')+'№ '+leg.line.ref+' · '+leg.from.stop.name,t.remaining]
}
