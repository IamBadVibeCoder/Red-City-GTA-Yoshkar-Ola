import {runsAt,passage} from './timetable.js'
import {clear,distance2} from './math.js'

// Share the same list with the printed signs. A loop can visit one physical
// platform twice (3-П in Тарханово), continuing in a different direction.
// Number and platform name alone are not a unique identifier for a service.
const indexes=new WeakMap()
const cell=(x,z)=>Math.floor(x/20)+','+Math.floor(z/20)
function lineIndex(lines){
  let index=indexes.get(lines)
  if(index)return index
  const cells=new Map()
  lines.forEach((line,route)=>{
    let section=0
    line.stops.forEach((stop,i)=>{
      while(line.sections[section+1]?.start<=stop.at)section++
      const s=line.sections[section],t=stop.at-s.start
      const axis={x:s.x+s.u*t,z:s.z+s.v*t,u:s.u,v:s.v}
      const key=cell(stop.x,stop.z)
      if(!cells.has(key))cells.set(key,[])
      cells.get(key).push({key:route+'/'+i,line,stop,i,axis,number:line.ref,
        next:line.stops[(i+1)%line.stops.length].name})
    })
  })
  index={cells,platforms:new WeakMap()}
  indexes.set(lines,index)
  return index
}

export function linesAt(lines,q){
  if(!q)return []
  const {cells,platforms}=lineIndex(lines)
  const cached=platforms.get(q)
  if(cached)return cached
  const options=[]
  for(let i=-1;i<=1;i++)for(let j=-1;j<=1;j++){
    const list=cells.get(cell(q.x+i*20,q.z+j*20))
    if(!list)continue
    for(const entry of list){
      const d=distance2(q,entry.stop)
      if(d>6.5**2||d>1.3**2&&q.name&&entry.stop.name!==q.name)continue
      options.push({...entry,distance:d})
    }
  }
  options.sort((a,b)=>a.number.localeCompare(b.number,'ru',{numeric:true})||a.distance-b.distance)
  platforms.set(q,options)
  return options
}

function onFoot(life,p){
  return p&&!p.car&&!p.hidden&&!p.passenger&&!p.scooter&&!p.swimming&&!p.boat&&!life.wanted
}

function accessible(world,player,route,d2){
  // On wide roads the surveyed stop may be near the shelter, several
  // metres behind the actual kerb. Keep the interaction on this side.
  const a=route.axis,dx=player.x-a.x,dz=player.z-a.z
  const side=dz*a.u-dx*a.v
  if(side<.28&&d2>2.65**2)return false
  if(d2>8**2&&(Math.abs(dx*a.u+dz*a.v)>7.8||side>13.8))return false
  return clear(world,a,player)
}

export function nearPlatform(life,player,lines){
  if(!onFoot(life,player)||!life.world.stops?.length)return null
  const waiting=life.requested
  if(waiting&&distance2(player,waiting.platform)<=15**2)return waiting.platform
  const cached=life.platformCache
  if(cached&&cached.lines===lines&&distance2(cached,player)<.21**2)return cached.platform
  let platform=null,best=12.4**2
  for(const q of life.world.near(player.x,player.z,12.4,'stops')){
    const d2=distance2(player,q)
    if(d2>=best||!linesAt(lines,q).some(r=>accessible(life.world,player,r,d2)))continue
    platform=q
    best=d2
  }
  life.platformCache={x:player.x,z:player.z,lines,platform}
  return platform
}

const metresTo=(line,stop,c)=>(line.length+stop.at-c.at)%line.length
export function serving(c,entry){
  return c.hp>0&&c.transit&&!c.seized&&!c.offDuty&&c.line===entry.line&&c.lastPlatform===entry.stop&&c.doorsOpen
}

// Exclude a vehicle already past the stop, including the instant its
// doors close before the front wheels move. A second 2А loop is a
// separate service and must not suppress the requested one.
export function incoming(life,entry){
  let next=null,best=life.requested?.key===entry.key?845:Math.max(445,(life.view?.roadEdge||0)*1.6)
  for(const c of life.cars){
    if(c.line!==entry.line||!c.transit||c.hp<=0||c.seized||c.offDuty)continue
    if(serving(c,entry))return c
    if(c.lastPlatform===entry.stop&&c.next!==entry.stop)continue
    const d=metresTo(entry.line,entry.stop,c)
    if(d<best){next=c;best=d}
  }
  return next
}

function arrival(life,entry){
  const c=incoming(life,entry)
  if(!c&&!runsAt(life,entry.line,entry.stop))return {state:'closed',seconds:null}
  if(!c)return {state:'scheduled',seconds:null}
  if(serving(c,entry))return {state:'open',seconds:0}
  if(c.stuck>4||c.pinch&&life.time-c.pinch.since>5)return {state:'delay',seconds:null}
  if(c.redHold)return {state:'signal',seconds:null}
  const {line,stop}=entry
  const d=metresTo(line,stop,c)
  // Estimate elapsed game seconds only for an observable trip. Include
  // time spent exchanging riders here and at intervening platforms.
  const dwell=Math.max(0,c.hold-life.time)
  let seconds=d/(8.9-life.rain*1.6)+Math.min(3,d*.4)+dwell
  if(c.next!==stop)for(const other of line.stops){
    if(other!==c.lastPlatform&&metresTo(line,other,c)<d)seconds+=11
  }
  return {state:'approaching',seconds:Math.max(1,Math.round(seconds))}
}

export function departures(life,platform,lines){
  return linesAt(lines,platform).map(entry=>{
    const {line,i,key,number,next}=entry
    const names=line.stops.slice(i+1).concat(line.stops.slice(0,i)).map(s=>s.name)
    const timing=passage(life,line,entry.stop)
    const chosen=life.requested?.key===key
    const result=!chosen&&timing&&!timing.open&&!life.cars.some(c=>serving(c,entry))?
      {state:'closed',seconds:null}:arrival(life,entry)
    return {key,number,next,bus:line.bus,names,chosen,timing,...result}
  })
}

export function requestService(life,platform,ref,lines){
  if(ref==='8')ref='М8'
  if(ref==null){life.requested=null;return true}
  if(!platform||!onFoot(life,life.player)||distance2(platform,life.player)>15**2)return false
  const entry=linesAt(lines,platform).find(q=>q.key===ref||q.number===String(ref))
  if(!entry)return false
  if(!runsAt(life,entry.line,entry.stop)&&!life.cars.some(c=>serving(c,entry)))return false
  const at=(life.day||0)*1440+life.minutes
  life.requested={...entry,platform,expires:at+60}
  life.nextBus=life.time
  return true
}

export function updateRequest(life,p){
  const req=life.requested
  if(!onFoot(life,p)||distance2(p,req.platform)>15**2){
    life.requested=null
    return
  }
  if(req.arrived){
    if(!serving(req.arrived,req)){
      life.requested=null
      life.hooks.notify?.('Посадка закончена · Выберите следующий рейс')
    }
    return
  }
  const car=life.cars.find(c=>serving(c,req))
  if(!car){
    if((life.day||0)*1440+life.minutes>req.expires&&!runsAt(life,req.line,req.stop)){
      life.requested=null
      life.hooks.notify?.('Движение № '+req.number+' на сегодня завершено')
    }
    return
  }
  req.arrived=car
  car.hold=Math.max(car.hold,life.time+5)
  life.hooks.notify?.((req.line.shuttle?'Маршрутка ':car.bus?'Автобус ':'Троллейбус ')+req.number+' · Подойдите к дверям')
}

export function waitPrompt(life){
  const req=life.requested
  if(!req)return ''
  if(!req.hint||req.hintUntil<=life.time){
    const {state,seconds}=arrival(life,req)
    const suffix=state==='open'?'К дверям':state==='delay'?'Задерживается':
      state==='signal'?'На светофоре':seconds===null?'Ожидание':'≈ '+seconds+' с'
    req.hint='№ '+req.number+' · '+suffix
    req.hintUntil=life.time+.44
  }
  return req.hint
}
