// Observe arrivals from street level. No passenger is inserted or moved
// by this test, even when the ticket buyer does not get a place to board.
import {readFileSync} from 'node:fs'
import {World} from '../src/geo/index.js'
import {Fixtures} from '../src/destruction.js'
import {Life} from '../src/life/index.js'
import {publicLines} from '../src/life/transit.js'
import {gap,insideCar} from '../src/life/math.js'
import {boardingPoint} from './vehicles-transit.mjs'

const world=new World(JSON.parse(readFileSync(new URL('../public/data/world.json',import.meta.url))))
const arg=(key,defaultValue)=>process.argv.find(s=>s.startsWith('--'+key+'='))?.split('=')[1]??defaultValue
const count=+arg('count',3),quality=+arg('q',0),rain=+arg('rain',0)
const round=t=>+t.toFixed(3)
const only=arg('only'),place=arg('place'),day=arg('day'),minutes=+arg('minutes',985)
for(const [k,line] of publicLines.entries()){
  if(only&&only!==line.ref)continue
  for(let i=0;i<line.stops.length;i++){
    const stop=line.stops[i]
    if(place?!stop.name.includes(place):i%Math.ceil(line.stops.length/count)!==k%Math.min(3,Math.ceil(line.stops.length/count)))continue
    const p={...boardingPoint(world,line,stop),yaw:0,hp:100,speed:0}
    const fixtures=new Fixtures(world)
    fixtures.refresh(p)
    const life=new Life(world,{quality,fixture:(x,z,r)=>fixtures.at(x,z,r)})
    Object.assign(life,{rain,minutes,serviceLines:[line]})
    if(day!=null)life.day=+day
    const data={line:line.ref,id:i,name:stop.name,quality,rain}
    const waiting=new Set(),hailing=new Set(),watching=new Set(),boarding=new Set(),exiting=new Set()
    let bus,at,done,wrong=0,minGap=Infinity,inside=0,stuck=0
    const timings=[]
    const nearBikes=new Set(),passing=new Set(),holds=new Set()
    let close=Infinity,rush=0,clips=0
    for(let frame=0;frame<30*58;frame++){
      const before=performance.now()
      life.update(1/30,p)
      timings.push(performance.now()-before)
      if(!bus)bus=life.cars.find(c=>c.transit&&gap(c.next,stop)<14)
      if(!bus)continue
      if(!at&&bus.doorsOpen){
        at=life.time
        data.arrival=round(at)
        data.riders=bus.riders.length
      }
      for(const n of life.people){
        if(n.waiting&&gap(n,stop)<14)waiting.add(n)
        if(n.waiting&&n.gesture==='wave')hailing.add(n)
        if(n.stopLook)watching.add(n)
        if(n.board?.bus===bus)boarding.add(n)
        if((n.leaveBus||n.leftBus>life.time)&&gap(n,bus)<11)exiting.add(n)
        const cycle=n.scooter
        if(cycle?.ai&&!cycle.ai.proxy&&bus.doorsOpen&&gap(n,bus)<13){
          const x=n.x-bus.x,z=n.z-bus.z
          const off=x*Math.cos(bus.yaw)+z*Math.sin(bus.yaw)
          if(off>1.3&&off<7.7)nearBikes.add(cycle)
          if(cycle.ai.exchange)holds.add(cycle)
        }
        if(!n.board&&!exiting.has(n))continue
        for(const other of life.people){
          if(n!==other&&other.hp>0)minGap=Math.min(minGap,gap(n,other))
          if(!other.scooter?.ai||other.scooter.ai.proxy||other.hp<=0||
            !bus.doorsOpen||!n.board&&!n.leaveBus)continue
          const b=other.scooter,d=gap(n,b)
          close=Math.min(close,d)
          if(d<5)passing.add(b)
          if(d<1.46&&b.speed>2.65)rush++
          const side=(n.x-b.x)*Math.cos(b.yaw)+(n.z-b.z)*Math.sin(b.yaw)
          const axis=(n.x-b.x)*Math.sin(b.yaw)-(n.z-b.z)*Math.cos(b.yaw)
          if(Math.abs(side)<.43&&Math.abs(axis)<(b.kind==='bicycle'?1.06:.86))clips++
        }
        if(insideCar(n,bus,.16))inside++
        if(n.board&&n.x*Math.cos(bus.yaw)+n.z*Math.sin(bus.yaw)<bus.x*Math.cos(bus.yaw)+bus.z*Math.sin(bus.yaw))wrong++
      }
      if(at&&!bus.doorsOpen)done??=life.time
      if(done&&life.time>done+2)break
    }
    const aboard=[...boarding].filter(n=>n.embarked)
    if(bus)stuck=[...exiting].filter(n=>insideCar(n,bus,1)&&life.time-at>6).length
    timings.sort((a,b)=>a-b)
    Object.assign(data,{waiting:waiting.size,hail:hailing.size,watch:watching.size,out:exiting.size,in:boarding.size,aboard:aboard.length,
      prior:aboard.filter(n=>waiting.has(n)).length,stuck,wrong,inside,min:round(minGap),p50:round(timings[timings.length>>1]),p99:round(timings[0|timings.length*.99])})
    if(process.argv.includes('--wheels'))Object.assign(data,{cycles:nearBikes.size,passing:passing.size,yielded:holds.size,close:round(close),rush,clips})
    if(process.argv.includes('--detail'))data.failed=[...boarding].filter(n=>!n.embarked).map(n=>[n.variant,round(n.x),round(n.z),n.gesture,n.ride?'ride':''])
    console.log(JSON.stringify(data))
  }
}
