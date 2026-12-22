import {clear,distance2,insideCar,streetBodies} from './math.js'
import {transitDoors,transitWidth,busModel,transitName as label} from './transit-doors.js'
import {besideRoad,returnToPath} from './people.js'
import {cancelTrip} from './journey.js'
import {matchDeck} from '../vehicles/deck.js'
import {updateTrolley} from '../vehicles/trolley-power.js'

const {sin,cos,abs,min,max}=Math
const clip=x=>max(0,min(1,x))
function stepPoint(c,along,side=1.89){
  const u=sin(c.yaw),v=cos(c.yaw)
  return {x:c.x+side*v+along*u,z:c.z+side*u-along*v,ground:c.ground||0}
}
function open(life,c,q,n){
  const {world}=life
  if(world.blocked(q.x,q.z,.34,q.ground)||world.wet?.(q.x,q.z)&&!(q.ground>0)||
    life.hooks.fixture?.(q.x,q.z,.34))return false
  if(abs((world.floor?.(q.x,q.z,q.ground)??q.ground)-q.ground)>.38)return false
  for(const other of life.cars)if(other!==c&&insideCar(q,other,.38))return false
  for(const person of streetBodies(life))if(person!==n&&person.hp>0&&distance2(q,person)<.67**2)return false
  return true
}
function approach(g,c){
  if(!c.transit||c.variant!==4||c.hp<=0||c.fire||c.production||c.driven||c.busEvac||
      c.seized&&!c.parked)return
  const p=g.player,dx=p.x-c.x,dz=p.z-c.z
  if(dx*dx+dz*dz>9**2||abs((p.ground||0)-(c.ground||0))>.41)return
  const u=sin(c.yaw),v=cos(c.yaw)
  const right=dx*v+dz*u,forward=dx*u-dz*v
  const front=transitDoors(c)[0],edge=transitWidth(c)*.5
  // Only from the kerb, beside the forward leaf. Reaching through
  // the nose, the driver's window or the floor is never a boarding.
  if(right<edge+.13||right>edge+2.06||abs(forward-front)>1.87)return
  const point=stepPoint(c,front)
  if(distance2(p,point)>2.047**2||!clear(g.world,p,point,.27))return
  const middle={x:(p.x+point.x)/2,z:(p.z+point.z)/2,ground:point.ground}
  if(!open(g.life,c,point)||!open(g.life,c,middle))return
  return point
}
export function transitGrab(g){
  const p=g.player
  if(!p||g.room||g.dialogue||g.enemies?.length||g.raid||g.cinema||g.photo||p.car||p.scooter||
    p.ride||p.swimming||p.boat||p.terrace||p.wheelPass||p.pullUp||p.passenger||p.ragdoll||
    p.hidden||p.y>.37||g.life.yielding)return null
  let best=null,near=Infinity
  for(const c of g.life.cars){
    const point=approach(g,c)
    if(!point)continue
    const d=distance2(point,p)
    if(d>=near)continue
    near=d
    best={car:c,point,label:(c.speed>1.92?'Остановить':c.seized?'За руль':'Угнать')+' · '+label(c)}
  }
  return best
}
export function savedBus(c){
  if(!c.seized)return {}
  // Line graphs, queue references, pending alightings and door animation
  // are intentionally transient. A restored stolen bus is off duty.
  return {seized:true,transit:true,bus:!!c.bus,shortBus:!!c.shortBus,routeNumber:String(c.routeNumber||'').slice(0,12)}
}
export function driverVariant(c){
  const seed=Math.abs(Math.floor(c.at||0)+String(c.routeNumber||'').charCodeAt(0))||0
  return c.serviceDriver??=6+8*(seed%3)+(seed%5===1?1:0)
}
function waitingSpot(life,c,front,from){
  if(abs(from.z+front)>.71)return from
  const direction=from.z<=-front?1:-1
  for(const sign of [direction,-direction])for(const side of [2.16,1.88]){
    const along=front+sign*.811
    const point=stepPoint(c,along,side)
    if(open(life,c,point)&&clear(life.world,point,stepPoint(c,front),.31))return {x:side,z:-along}
  }
  return from
}
export function takeTransit(g,c){
  const {life,player:p}=g
  if(!c||transitGrab(g)?.car!==c)return false
  if(abs(c.speed)>1.92){
    // A passing bus cannot be boarded in a single frame. Give the
    // operator time to brake on the current service, then approach again.
    c.forcedStop=life.time+7.86
    c.nextLook=0
    g.hint('Водитель тормозит. Подойдите к передней двери.',3550)
    return false
  }
  const returning=!!c.seized
  if(!returning){
    if(c.line)life.relief={line:c.line,after:life.time+18}
    c.riders??=[]
    for(const n of life.people)if(n.board?.bus===c){
      n.board=null;n.rest=0;n.rejoin=true;n.noRide=life.time+14
    }
    const rider=c.riders.find(n=>n.hp>0)
    const voice=rider||{variant:driverVariant(c)}
    life.voice({voiceCar:c,x:c.x,z:c.z,gender:voice.variant%2?'f':'m'},'rideThreat',rider?0:1,true)
    life.report('theft',c,1,true)
  }
  cancelTrip(life)
  life.requested=null
  const front=transitDoors(c)[0],u=sin(c.yaw),v=cos(c.yaw)
  const dx=p.x-c.x,dz=p.z-c.z,playerFrom={x:dx*v+dz*u,z:dz*v-dx*u}
  const waiting=returning?playerFrom:waitingSpot(life,c,front,playerFrom)
  const seq={time:0,waiting,front,playerFrom,approach:0,
    driver:!returning,returning,enter:0,exit:0,out:passages(life,c,returning)}
  Object.assign(c,{speed:0,turn:0,slide:0,steer:0,doorsOpen:true,hold:0,line:null,next:null,
    lastPlatform:null,stopName:'Вне маршрута',driven:true,borrowed:true,seized:true,
    sweep:null,stuck:0,pinch:null,parked:false,uncrewed:false,forcedStop:0,
    brake:true,passengers:0,busEvac:seq})
  g.borrowed=c
  matchDeck(g.world,c)
  updateTrolley(g.world,c)
  Object.assign(p,{car:c,x:c.x,z:c.z,ground:c.ground||0,yaw:c.yaw,y:0,speed:0,vy:0,blocking:false,dodge:0,swing:null})
  if(g.pin?.vehicle){g.pin=null;g.plan()}
  g.weapon=g.reloadUntil=0;g.aiming=g.cover=g.lockAim=false
  g.cameraYaw=c.yaw;g.pitch=.29;g.lookAt=g.t
  g.sound.fx('enter')
  g.hint(g.fareCar?'Пассажиры ждут в вашей машине':label(c)+' № '+c.routeNumber+(returning?'':' · высадка пассажиров'),2950)
  g.save()
  return true
}

function doorstep(life,c,along){
  for(const offset of [0,.284,-.284]){
    const q=stepPoint(c,along+offset)
    if(open(life,c,q))return q
  }
}
function passages(life,c,returning){
  const seats=c.riders||[]
  if(!seats.length)return []
  const [front,...others]=transitDoors(c)
  // Use the front after handover if a parked van, a bollard, or the
  // platform shelter obstructs the entire back of the vehicle.
  const doors=[...new Set(others)].filter(door=>doorstep(life,c,door))
  if(!doors.length)doors.push(front)
  return seats.map((n,i)=>{
    const door=doors[i%doors.length]
    const delay=(door===front?(returning?1.12:2.59):.13)+.79*Math.floor(i/doors.length)
    return {n,door,duration:1.94+.16*(i%3)+.069*abs(door),delay,progress:0}
  })
}
function stepOut(life,c,along,n,driver){
  const q=doorstep(life,c,along)
  if(!q)return false
  const who=besideRoad(life,q,n.variant)
  Object.assign(who,q,{hp:n.hp||100,yaw:c.yaw+Math.PI*.5,noRide:life.time+48,nextChat:life.time+8,
    leftBus:life.time+7,alarm:life.time+4.1,threat:stepPoint(c,along,0),transportDriver:driver,motorist:driver})
  if(n.shopping)who.shopping=n.shopping
  returnToPath(life,who)
  life.people.push(who)
  if(!driver)life.voice(who,'getOut',0)
  return true
}
function blockedExit(a,c,life,dt){
  if((a.delay??=0)<2.06){
    a.delay+=dt
    return
  }
  // The player can pull away to clear a jam. Nobody is teleported
  // through an obstruction. The people left aboard sit back down and
  // can leave again at the next stationary handover.
  if(a.driver){
    const n={variant:driverVariant(c),hp:100}
    c.riders.push(n)
    a.driver=false
  }
  a.out=[]
  life.hooks.notify?.('Выход перекрыт. Остановитесь у свободного тротуара.')
}
export function tickTakeover(life,c,dt){
  const a=c.busEvac
  if(!a)return
  if(!c.driven||c.fire||c.hp<=0){
    c.doorsOpen=true
    c.busEvac=null
    return
  }
  c.speed=0;c.brake=true
  a.time+=dt
  const delay=a.returning?0:.19
  const crossing=busModel(c)==='vector'?1.61:1.291
  if(a.driver){
    a.exit=clip((a.time-delay)/crossing)
    if(a.exit>=1){
      if(stepOut(life,c,a.front,{variant:driverVariant(c)},true)){a.driver=false;a.delay=0}
      else blockedExit(a,c,life,dt)
    }
  }else if(!a.leftAt)a.leftAt=a.time
  if(a.leftAt){
    // Let the driver step away from the sill before crossing his path.
    const gap=a.returning?.284:.394
    a.approach=clip((a.time-a.leftAt)/gap)
    a.enter=clip((a.time-a.leftAt-gap)/(crossing+.13))
  }
  let blocked=false,departed=false
  for(let i=0;i<a.out.length;i++){
    const move=a.out[i]
    if(a.time<move.delay)continue
    let ahead
    for(let j=i-1;j>=0;j--)if(a.out[j].door===move.door){ahead=a.out[j];break}
    move.progress=min(clip((a.time-move.delay)/move.duration),ahead?max(0,ahead.progress-.154):1)
    if(move.progress<1)continue
    if(!stepOut(life,c,move.door,move.n,false)){blocked=true;continue}
    departed=true
    const j=c.riders.indexOf(move.n)
    if(j>=0)c.riders.splice(j,1)
    a.out.splice(i--,1)
  }
  if(!a.driver&&blocked&&!departed)blockedExit(a,c,life,dt)
  else if(departed)a.delay=0
  if(a.enter===1&&!a.out.length){
    c.doorsOpen=false
    a.closing=(a.closing||0)+dt
    if(a.closing>.51)c.busEvac=null
  }
}
export function transitExit(g,c){
  for(const d of new Set(transitDoors(c)))for(const side of [1.92,2.24,2.65]){
    const q=stepPoint(c,d,side)
    if(open(g.life,c,q)&&clear(g.world,c,q,.34))return q
  }
}
