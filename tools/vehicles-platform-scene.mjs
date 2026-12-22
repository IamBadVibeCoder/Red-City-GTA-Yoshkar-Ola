// Reproducible street trials on the actual pavement beside a 22К or
// 21К door. Freeze unrelated spawning, then use the normal update loop.
import {Life} from '../src/life/index.js'
import {makePerson} from '../src/life/people.js'
import {publicLines,wireAnchor} from '../src/life/transit.js'
import {transitDoors} from '../src/life/transit-doors.js'
import {blankScooter,link} from '../src/life/scooter-motion.js'
import {ridingZone,scooterLane} from '../src/life/scooter-map.js'
import {gap,point,yawTo} from '../src/life/math.js'

export function exchangeStreet(world,fixtures,{site=0,distance=7,model='city',dir=1,quality=1,speed=4.7}={}){
  const [id,index,lane]=[[18,12,51236],[22,34,80317]][site]
  const segment=world.segments[lane],line=publicLines[id],stop=line.stops[index]
  const life=new Life(world,{quality,fixture:(x,z,d)=>fixtures.at(x,z,d)})
  life.refreshAt=Infinity
  life.day=21
  life.minutes=480
  const at=stop.at,anchor=wireAnchor(world,line,at),section=line.sections.findLast(v=>v.start<=at)
  const u=Math.sin(anchor.yaw),v=-Math.cos(anchor.yaw),d=at-section.start
  const offset=(section.x+section.u*d-anchor.x)*v-(section.z+section.v*d-anchor.z)*u
  const bus={...anchor,variant:4,transit:true,bus:true,shortBus:false,routeNumber:line.ref,
    line,next:line.stops[index+1],lastPlatform:stop,stopName:stop.name,
    at,offset,targetOffset:offset,nextLook:0,speed:0,turn:0,stuck:0,hp:100,
    brake:true,doorsOpen:true,hold:7.6,exchangeAt:.76,riders:[{variant:4,hp:100,stops:1},{variant:5,hp:100,stops:2}]}
  life.cars.push(bus)
  const door=transitDoors(bus)[0]
  const curb=(along,side)=>({x:anchor.x+(door+along)*u-v*side,z:anchor.z+(door+along)*v+u*side})
  const observer=curb(-4.3,7.23)
  const p={...observer,role:'Даня',speed:0,ground:0,hp:100,yaw:yawTo(observer,curb(-.89,2.184))}
  life.cameraYaw=p.yaw
  fixtures.refresh(p)
  const direction=dir*(u*segment.dx+v*segment.dz>0?1:-1)
  const axis=curb(0,2.85)
  const along=(axis.x-segment.a.x)*segment.dx+(axis.z-segment.a.z)*segment.dz
  const start=along-direction*distance
  const walk=scooterLane(world,segment,start,direction)
  const rider=makePerson(life,segment,start,direction,18)
  Object.assign(rider,point(segment,start,walk.offset),{walk})
  const bike=blankScooter(rider,45,model)
  link(bike,rider,ridingZone(world,bike))
  bike.ai={cruise:speed};bike.speed=speed;bike.footDown=0
  life.people.push(rider)
  life.scooters.push(bike)
  const queue=[]
  for(const [sign,variant] of [[1,11],[-1,27]]){
    const waiting=makePerson(life,segment,along,1,variant)
    const here=curb(sign*1.72,4.583)
    Object.assign(waiting,here,{waiting:stop,rest:24,nextChat:24,gesture:'idle',yaw:yawTo(here,bus)})
    if(!world.blocked(here.x,here.z,.34)&&!fixtures.at(here.x,here.z,.34)){
      life.people.push(waiting)
      queue.push(waiting)
    }
  }
  const metrics={site,model,dir,stop:stop.name,distance,waiting:queue.length,speed,
    yielded:0,closest:Infinity,fast:0,clips:0,aboard:0,left:0}
  const tick=()=>{
    life.update(1/30,p)
    if(bike.ai?.exchange)metrics.yielded++
    for(const n of life.people){
      if(n===rider)continue
      if(n.noRide>life.time)metrics.left=1
      const d=gap(n,bike),x=n.x-bike.x,z=n.z-bike.z
      metrics.closest=Math.min(metrics.closest,d)
      if(d<1.46&&bike.speed>2.65)metrics.fast++
      const side=x*Math.cos(bike.yaw)+z*Math.sin(bike.yaw)
      const nose=x*Math.sin(bike.yaw)-z*Math.cos(bike.yaw)
      if(Math.abs(side)<.43&&Math.abs(nose)<(bike.kind==='bicycle'?1.06:.86))metrics.clips++
    }
    metrics.aboard=queue.filter(n=>n.embarked).length
    metrics.progress=dir*((bike.x-axis.x)*u+(bike.z-axis.z)*v)
  }
  return {life,bus,p,rider,bike,queue,metrics,tick,curb}
}
