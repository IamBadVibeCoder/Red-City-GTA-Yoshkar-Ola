import {publicLines,resumeTransit,wireAnchor} from '../src/life/transit.js'
import {transitDoors} from '../src/life/transit-doors.js'
import {transitGrab} from '../src/life/transit-grab.js'

export const examples={trolley:[2,false],nefaz:[12,false],vector:[8,true],vega:[12,true],lineCab:[16,true],stepCab:[18,true],midCab:[18,false]}

export function approachPoint(c,along=transitDoors(c)[0],side=2.21){
  const u=Math.sin(c.yaw),v=Math.cos(c.yaw)
  return {x:c.x+v*side+u*along,z:c.z+u*side-v*along,yaw:c.yaw-Math.PI/2,ground:c.ground||0}
}
export function readyBus(g,style,index=0,speed=0,number=3){
  const [route,shortBus]=examples[style]
  const line=publicLines[route],m=line.stops.length
  const p=g.player,life=g.life
  for(let i=0;i<m;i++){
    const last=(index+i)%m,stop=line.stops[last],at=stop.at
    const car=wireAnchor(g.world,line,at)
    const seg=line.sections.findLast(v=>v.start<=at),dt=at-seg.start
    const rightX=Math.cos(car.yaw),rightZ=Math.sin(car.yaw)
    const offset=(car.x-seg.x-seg.u*dt)*rightX+(car.z-seg.z-seg.v*dt)*rightZ
    const data={route,ref:line.ref,length:Math.round(line.length),at,offset,hp:100,open:!speed,shortBus,
      last,next:(last+1)%m,speed,riders:Array.from({length:number},(_,j)=>[(3+5*j)%32,3,100])}
    Object.assign(p,{...car,speed:0,car:null,passenger:null})
    if(!resumeTransit(life,p,data))continue
    const c=p.passenger
    Object.assign(p,approachPoint(c),{passenger:null,speed:0})
    g.cameraYaw=p.yaw;g.pitch=.052
    life.player=p
    g.fixtures.refresh(p)
    if(!g.world.blocked(p.x,p.z,.47)&&transitGrab(g)?.car===c)return {c,last,stop}
    life.cars.splice(life.cars.indexOf(c),1)
  }
  throw Error('Нет подходящего кармана '+style)
}
