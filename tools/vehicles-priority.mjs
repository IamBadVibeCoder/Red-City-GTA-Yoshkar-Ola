// Controlled approach with one or more blue-light vehicles and a
// full-width wave of moving traffic. Civilian cars use drive() and the
// unmodified OSM traffic code. A test pilot drives at a constant heading,
// braking whenever the next metre is occupied. No overlaps are allowed.
import {pathToFileURL}from 'node:url'
import {World}from '../src/geo/index.js'
import {Life}from '../src/life/index.js'
import {makeCar,drive,collision}from '../src/life/traffic.js'
import {vehicleWidth,vehicleLength,abs,min,max,gap}from '../src/life/math.js'

const dt=1/30,r=x=>+x.toFixed(2)
export function arrange({count=2,width=3.35,oneway=true,van=false,units=1,speed=19,spacing=15,lanes=1,queue=0}={}){
  const total=count*(oneway?1:2)
  const l=width*total
  const road={type:'primary',speed:49,oneway,lanes:total,width:l,p:[0,520,0,-520]}
  const w=new World({bounds:[-100,-550,100,-550,100,550,-100,550],areas:[],buildings:[],roads:[road]})
  const life=new Life(w)
  life.player={x:22,z:0,speed:0,yaw:0}
  const link=w.segments[0]
  const edge=oneway?-l*.5:0
  const rows=[],fleet=[]
  for(let k=0;k<(queue||1);k++)for(let i=0;i<count;i++){
    const slot=edge+width*(i+.5),c=makeCar(life,link,520+k*14,1,van?2:0)
    Object.assign(c,{x:slot,speed:8,style:1,slotX:slot})
    c.route.lane=slot
    rows.push(c)
  }
  for(let i=0;i<units;i++){
    const x=edge+width*lanes
    const c=Object.assign(makeCar(life,link,520-(43+i*spacing),1,3),
      {x,speed,driven:true,police:true,siren:true})
    if(van){c.variant=2;c.model='patrolVan'}
    fleet.push(c)
  }
  life.cars=[...rows,...fleet]
  return {life,w,rows,fleet,width:l,edge}
}
export function approach(options={}){
  const {life,w,rows,fleet,width,edge}=arrange(options)
  const changed=new Set(),shown=new Set(),kept=new Set()
  let contacts=0,stopped=0,held=0,at=null,closest=Infinity,speed=0,off=0,hop=0
  const pace=options.speed||19
  for(let frame=0;frame<30*18;frame++){
    life.time+=dt
    for(const c of rows){
      const p={x:c.x,z:c.z}
      drive(life,c,life.player,dt)
      if(gap(p,c)>abs(c.speed)*dt+.008)hop++
      if(c.turn)shown.add(c)
      if(c.weave?.emergency)changed.add(c)
      if(c.x-vehicleWidth(c)*.5<edge-.12||c.x+vehicleWidth(c)*.5>width*.5+.12)off++
    }
    for(const c of fleet){
      let limit=pace
      for(const o of life.cars){
        if(o===c)continue
        const reach=(vehicleLength(c)+vehicleLength(o))*.5
        const separation=abs(c.x-o.x)-(vehicleWidth(c)+vehicleWidth(o))*.5
        if(abs(c.z-o.z)<reach&&rows.includes(o)){
          closest=min(closest,separation)
          if(fleet[0]!==c&&o.weave?.emergency)kept.add(o)
        }
        if(separation>.18||c.z<=o.z)continue
        const room=c.z-o.z-reach
        limit=min(limit,max(0,room*.92+(o.speed||0)-.44))
      }
      c.speed=min(c.speed+dt*5.2,max(c.speed-dt*13,limit))
      const q={x:c.x,z:c.z-c.speed*dt}
      if(life.cars.some(o=>o!==c&&collision(c,q,c.yaw,o)))c.speed=0
      else c.z=q.z
      if(c.speed<.67)stopped+=dt
      if(c.speed<4.6)held+=dt
    }
    for(let i=0;i<life.cars.length;i++){
      const c=life.cars[i]
      for(let j=0;j<i;j++)if(collision(c,c,c.yaw,life.cars[j]))contacts++
    }
    if(!at&&fleet.every(c=>rows.every(o=>o.z>c.z+6.6))){
      at=life.time
      speed=fleet.at(-1).speed
    }
  }
  const recovered=rows.filter(c=>!c.weave&&abs(c.x-c.slotX)<.3&&c.speed>6).length
  return {...options,actors:rows.length,passed:!!at,time:r(at||18),slow:r(held),stopped:r(stopped),
    changed:changed.size,shown:shown.size,kept:kept.size,recovered,contacts,off,hop,
    speed:r(speed),clearance:r(closest)}
}
export function* cases(){
  for(const [oneway,count]of [[true,2],[true,3],[true,4],[false,2]]){
    for(const width of [3.15,3.35,3.52])for(const van of [false,true])for(const units of [1,2]){
      for(let lanes=1;lanes<count;lanes++)yield {oneway,count,width,van,units,lanes}
    }
  }
}
if(process.argv[1]&&pathToFileURL(process.argv[1]).href===import.meta.url){
  const waves=process.argv.includes('--queues')?[1,2,3]:[1]
  for(const queue of waves)for(const item of cases())
    console.log(JSON.stringify(approach({...item,queue})))
}
