import test from 'node:test'
import assert from 'node:assert/strict'
import {w,dist,stream,walkers,open,headroom,fixtures} from '../tools/city41/access-core.mjs'
import {service,sweep} from '../tools/city41/access-transit.mjs'
import {publicLines,disembark,nearTransit,wireAnchor} from '../src/life/transit.js'
import {linesAt,nearPlatform} from '../src/life/departures.js'
import {Life} from '../src/life/index.js'
import {clearArrival} from '../src/destruction.js'
import {insideCar} from '../src/life/math.js'
import {transitDoors,transitWidth,busModel} from '../src/life/transit-doors.js'

const life=new Life(w,{quality:1,fixture:(...p)=>fixtures.at(...p)})
const groups=[41,203,513,526,584,676]
function landing(bus,label,q,p){
  const exit=disembark(life,bus)
  assert.ok(exit,label)
  const dx=exit.x-bus.x,dz=exit.z-bus.z,s=Math.sin(bus.yaw),c=Math.cos(bus.yaw)
  const ahead=dx*s-dz*c,right=dx*c+dz*s
  assert.ok(right>transitWidth(bus)*.5+.52,label)
  assert.ok(transitDoors(bus).some(u=>Math.abs(ahead-u)<.65),label)
  const h=w.floor(exit.x,exit.z)
  assert.ok(open(exit,h)&&headroom(exit,h,.33)>1.82,label)
  assert.ok(life.cars.every(car=>!insideCar(exit,car,.46)),label)
  assert.ok(nearTransit(life,p)===bus&&nearTransit(life,exit)===bus,label)
  assert.equal(nearPlatform(life,exit,publicLines),q,label)
}

test('Высадка на стороне правильного знака в обоих вариантах парка и после подъезда к смещённым платформам',async()=>{
  await walkers()
  const seen=new Set(),models=new Set()
  let records=0,arrivals=0
  for(const [id,q]of w.stops.entries()){
    stream(q)
    const p={x:q.x,z:q.z,ground:0}
    clearArrival({player:p,world:w,fixtures,open:(x,z)=>open({x,z})},true)
    const cars=w.parking.filter(c=>dist(c,q)<42).map(c=>({...c,variant:2,speed:0,parked:true,uncrewed:true,hp:100}))
    for(const {line,stop,key,i,number}of linesAt(publicLines,q)){
      const index=publicLines.indexOf(line)
      const anchor=wireAnchor(w,line,stop.at)
      const live=groups.includes(id)||w.structural(stop.x,stop.z,.33)
      for(const midibus of [false,true]){
        const bus={...service(index,midibus),...anchor,doorsOpen:true,lastPlatform:stop}
        const model=busModel(bus)||'trolley'
        const label=[number,id,key,model].join(' ')
        life.cars.length=0
        life.cars.push(bus,...cars)
        models.add(model)
        seen.add(key)
        landing(bus,label,q,p)
        records++
        if(midibus||!live)continue
        const report=sweep(w,[index,line.ref,id,Math.max(42,stop.at),Math.min(stop.at,line.length-24)],{hz:40})
        const at=report.arrivals.find(([j])=>j===i)
        assert.ok(at,label)
        const [,x,z,yaw]=at
        Object.assign(bus,{x,z,yaw})
        landing(bus,label,q,p)
        arrivals++
      }
    }
  }
  assert.equal(seen.size,publicLines.reduce((n,l)=>n+l.stops.length,0))
  assert.equal(records,seen.size*2)
  assert.ok(arrivals>=19)
  assert.ok(models.size>=6)
})

test('Установленная близко к передней двери стойка оставляет выход через заднюю дверь',()=>{
  const line=publicLines.find(l=>l.ref==='6'),stop=line.stops.find(s=>s.name==='Улица Петрова')
  const bus={...service(publicLines.indexOf(line)),...wireAnchor(w,line,stop.at),doorsOpen:true,lastPlatform:stop}
  const sin=Math.sin(bus.yaw),cos=Math.cos(bus.yaw)
  const along=(x,z)=>(x-bus.x)*sin-(z-bus.z)*cos
  const exit=disembark({world:w,cars:[bus],people:[],hooks:{fixture:(x,z)=>along(x,z)>-2}},bus)
  assert.ok(exit&&along(exit.x,exit.z)<-3.9)
})

test('Пассажир не проходит сквозь ограду к свободной точке за ней',()=>{
  const line=publicLines.find(l=>l.ref==='6'),stop=line.stops.find(s=>s.name==='Улица Петрова')
  const bus={...service(publicLines.indexOf(line)),...wireAnchor(w,line,stop.at),doorsOpen:true,lastPlatform:stop,hp:100}
  const sin=Math.sin(bus.yaw),cos=Math.cos(bus.yaw)
  const gap=(x,z)=>(x-bus.x)*cos+(z-bus.z)*sin
  const scene={world:w,cars:[bus],people:[],hooks:{fixture:(x,z)=>Math.abs(gap(x,z)-1.96)<.38}}
  assert.equal(disembark(scene,bus),null)
  bus.hp=0
  assert.ok(disembark(scene,bus))
})
