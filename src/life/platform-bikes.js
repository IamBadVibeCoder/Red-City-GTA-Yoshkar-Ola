import {transitDoors} from './transit-doors.js'
import {abs,clamp,sin,cos,distance2,point,insideCar} from './math.js'

// The rider's body is at the centre of the frame. The tyre projects
// beyond the usual 70 cm pedestrian separation in both directions.
export function atWheel(bike,p,centre=bike,yaw=bike.yaw){
  const x=p.x-centre.x,z=p.z-centre.z
  const w=bike.kind==='bicycle'?1.09:.89
  if(x*x+z*z>w*w+.217)return false
  const u=sin(yaw),v=-cos(yaw)
  return abs(x*u+z*v)<w&&abs(z*u-x*v)<.454
}

function nearestDoor(bus,along,sign){
  let nearest=Infinity
  for(const d of transitDoors(bus)){
    const gap=(d-along)*sign
    if(gap>-.73&&gap<nearest)nearest=gap
  }
  return nearest
}

// At a stop, passengers may cross the pavement even if they are still
// standing behind the glass. Avoid a zigzag through the queue. A motorbike
// on the carriageway continues through the normal car traffic solver.
export function platformPace(life,bus,bike,dx,dz){
  if(bus.seized||bus.offDuty||bus.fire||!bus.hp||abs((bike.ground||0)-(bus.ground||0))>1.36)return Infinity
  const u=sin(bus.yaw),v=-cos(bus.yaw),x=bike.x-bus.x,z=bike.z-bus.z
  const side=z*u-x*v,alignment=u*dx+v*dz
  if(side<1.38||side>5.25||abs(alignment)<.54)return Infinity
  const d=nearestDoor(bus,x*u+z*v,Math.sign(alignment))
  if(d>10.9)return Infinity
  const opening=Number.isFinite(bus.exchangeAt)&&bus.exchangeAt>=life.time
  if(!opening&&!life.people.some(n=>n.board?.bus===bus||n.leaveBus?.bus===bus))return Infinity
  // Maximum braking is continuous. A rider already at the threshold
  // can put a foot down and make room after coming to a stop.
  return d<3.68?0:Math.sqrt((d-3.68)*7.06)
}

// Plan a single pass around the pole and bin, not two last-second
// swerves. This runs once when a rider is released by an exchange.
// A painted cycleway retains its own lane.
export function leaveStop(life,bike,bus){
  const w=bike.rider.walk,s=w.segment
  if(!life.hooks.fixture||bike.ground||w.edge||s.r.type!=='footway'||s.len<6.4)return
  const side=Math.sign((bike.z-bus.z)*s.dx-(bike.x-bus.x)*s.dz)
  let start=0,end=0
  for(let d=.28;d<6.12;d+=.42){
    const t=w.t+d*w.dir
    if(t<0||t>s.len)break
    const a=point(s,t,w.offset),o=life.hooks.fixture(a.x,a.z,.592)
    if(!o||o.kind!=='stop'&&o.kind!=='bin')continue
    start||=d
    end=d
  }
  if(!start)return
  const first=Math.max(0,start-.56),last=end+2.25
  const clear=offset=>{
    const mid=point(s,clamp(w.t+(first+end)*.5*w.dir,0,s.len),offset)
    const lane=life.world.nearest(mid.x,mid.z,11)
    if(lane&&lane.d<lane.s.r.width*.5+.03)return false
    for(let d=first;d<last;d+=.388){
      const a=point(s,clamp(w.t+d*w.dir,0,s.len),offset)
      if(life.hooks.fixture(a.x,a.z,.459)||life.world.blocked(a.x,a.z,.414)||
        life.cars.some(c=>insideCar(a,c,.567)))return false
    }
    return true
  }
  for(const amount of [.536,-.536,.925,-.925,1.31,-1.31,1.686,2.073,2.43]){
    const offset=w.offset+amount*side
    if(clear(offset))return {offset,segment:s,end:w.t+last*w.dir,dir:w.dir,until:life.time+9}
  }
}

export function reverseAtDoor(bike,bus){
  const u=sin(bus.yaw),v=-cos(bus.yaw)
  const alignment=cos(bike.yaw-bus.yaw)
  if(abs(alignment)<.75)return
  const gap=nearestDoor(bus,(bike.x-bus.x)*u+(bike.z-bus.z)*v,Math.sign(alignment))
  if(gap<2.71&&gap>.13)return {left:3.26-gap,yaw:bus.yaw+(alignment>0?Math.PI:0)}
}

export function crossingAtDoor(life,bus){
  if(!life.scooters?.length||!bus.lastPlatform||bus.seized||bus.offDuty||bus.fire||!bus.hp)return false
  const u=sin(bus.yaw),v=-cos(bus.yaw)
  for(const s of life.scooters){
    if(!s.ai||s.ai.proxy||s.speed<.83&&!s.ai.exchange||distance2(s,bus)>108||
        abs((s.ground||0)-(bus.ground||0))>1.36)continue
    const x=s.x-bus.x,z=s.z-bus.z,side=z*u-x*v
    if(side<1.32||side>4.5)continue
    const alignment=cos(s.yaw-bus.yaw)
    if(abs(alignment)<.54)continue
    for(const d of transitDoors(bus)){
      const ahead=(d-x*u-z*v)*Math.sign(alignment)
      if(ahead> -1.58&&ahead<clamp(s.speed*.69,1.56,2.4))return true
    }
  }
  return false
}
