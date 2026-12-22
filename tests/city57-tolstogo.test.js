import test from 'node:test'
import assert from 'node:assert/strict'
import {w,fixtures,walkers,stream,open,headroom,dist,along} from '../tools/city41/access-core.mjs'
import {testDrive} from '../tools/vehicles-drive.mjs'
import {sweep,service} from '../tools/city41/access-transit.mjs'
import {linesAt} from '../src/life/departures.js'
import {publicLines} from '../src/life/transit.js'
import {approachPath} from '../src/geo/walk.js'
import {tyreSurface} from '../src/geo/tyre-surface.js'
import {shoeSurface} from '../src/geo/shoe-surface.js'
import {insideCar} from '../src/life/math.js'
import {slotKey,Parking} from '../src/life/bays.js'
import {collision} from '../src/life/road-space.js'
import {aisleAt,parkingPath,lotClear,samplePath,laneAt} from '../src/life/parking-path.js'

const {first,count,sideStreet}=w.sites.firstMayParking
const cars=w.parking.map(c=>({...c,variant:2,speed:0,parked:true,uncrewed:true,hp:100}))
const slots=cars.slice(first,first+count)
const nearby=(p,r)=>cars.filter(q=>q!==p&&dist(p,q)<r)
const label=c=>[slotKey(c),c.x.toFixed(2),c.z.toFixed(2)].join(' ')
const life={world:w,cars,people:[],player:{hidden:true},hooks:{fixture:(...p)=>fixtures.at(...p)}}

test('Первомайская, 77. На главной улице паркуется игрок, на Льва Толстого из двора выезжает обычный трафик',async()=>{
  await walkers()
  assert.equal(count,28)
  assert.equal(sideStreet,17)
  const keys=new Set(cars.slice(0,first).map(slotKey))
  let turns=0
  for(const [i,c]of slots.entries()){
    stream(c)
    const key=slotKey(c)
    assert.ok(!keys.has(key),key)
    keys.add(key)
    assert.equal(w.courtSurface(c.x,c.z),'tar')
    assert.equal(tyreSurface(w,c.x,c.z),'paved')
    assert.equal(shoeSurface(life,{ground:0},c.x,c.z),'tar')
    const hit=i<sideStreet?aisleAt(w,c):w.nearest(c.x,c.z,13,s=>s.id===5556)
    assert.equal(hit?.s.id,i<sideStreet?9039:5556,label(c))
    if(i>=sideStreet)assert.equal(aisleAt(w,c),null)
    const near=nearby(c,19)
    let ways=0
    for(const dir of (i<sideStreet?[-1,1]:[-1])){
      const route=parkingPath(c,hit,dir)
      if(!route)continue
      const {path,length}=route,n=Math.ceil(length/.11)
      for(let j=0;j<=n;j++)
        assert.ok(lotClear(life,c,samplePath(path,j/n*length),near),label(c))
      ways++
      for(const variant of [0,1,2]){
        let impacts=0,loaded=false
        const trip={a:path[0],b:{...path.at(-1),radius:1.75},path}
        const result=testDrive(w,trip,{variant,rain:.15,hz:40,fixtures:true,parking:true,onImpact:()=>impacts++,onRoad:(env,car)=>{
          if(!loaded){
            env.cars.push(...near.map(q=>({...q})))
            loaded=true
          }else if(near.some(o=>collision(car,car,car.yaw,o)))impacts++
        }})
        assert.ok(result.ok&&result.hp===100&&!impacts&&!result.shifts,[label(c),variant,dir,result.reason,impacts])
      }
    }
    assert.ok(ways>0,label(c))
    turns+=ways
  }
  assert.equal(turns,44)

  const lot=new Parking(),worldLife={world:w,cars:[],quality:2,people:[]}
  lot.update(worldLife,{x:234,z:-1562},()=>{})
  assert.equal(slots.filter(q=>lot.items.has(slotKey(q))).length,21)
  assert.ok(slots.slice(sideStreet).some(q=>lot.items.has(slotKey(q))))
})

test('Уличные проезды свободны при полной стоянке, тротуары и входы в магазины доступны',async()=>{
  await walkers()
  const roads=new Set(slots.flatMap(c=>w.layers.segments.around(c.x,c.z,15)))
  for(const s of roads){
    const near=slots.filter(c=>dist(c,s.a)<s.len+9)
    if(s.r.drive){
      for(const dir of [-1,1])for(let u=0;u<=s.len;u+=.25){
        const p=laneAt(s,u,dir)
        assert.ok(near.every(q=>!collision({variant:2},p,p.yaw,q,.24)),s.id)
      }
    }else for(let u=0;u<=s.len;u+=.19)
      assert.ok(near.every(q=>!insideCar(along(s,u),q,.82)),s.id)
  }
  for(const id of [65884,85863]){
    const s=w.segments[id]
    assert.ok(s.a.links.includes(s)&&s.b.links.includes(s))
    for(let i=0;i<=s.len;i+=.145)for(const d of [-.42,0,.42]){
      const p=along(s,i,d)
      if(!slots.some(q=>dist(p,q)<7))continue
      stream(p)
      assert.ok(open(p,w.floor(p.x,p.z)),[id,i,d])
      assert.ok(slots.every(q=>!insideCar(p,q,.82)),[id,i,d])
    }
  }
  let points=0
  for(const d of w.doors.filter(d=>slots.some(q=>dist(d,q)<54))){
    const {road,path}=approachPath(w,d)
    assert.ok(road&&path.length>1,d.id)
    const near=nearby(d,80)
    for(let i=1;i<path.length;i++){
      const a=path[i-1],z=path[i],n=Math.ceil(dist(a,z)/.11)
      for(let j=0;j<=n;j++){
        const p={x:a.x+(z.x-a.x)*j/n,z:a.z+(z.z-a.z)*j/n}
        stream(p)
        const h=w.floor(p.x,p.z)
        assert.ok(open(p,h)&&headroom(p,h,.33)>1.82,d.id)
        assert.ok(near.every(q=>!insideCar(p,q,.84)),d.id)
        points++
      }
    }
  }
  assert.ok(points>400)
})

test('Городские и пригородные маршруты тормозят, берут пассажиров и отходят от всех новых навесов и карманов',()=>{
  let checked=0
  for(const id of [18,240,386,242,609,610]){
    const stop=w.stops[id],all=linesAt(publicLines,stop)
    const near=nearby(stop,72)
    assert.ok(all.length,id)
    for(const {line,stop:q,i}of all){
      const poses=[],index=publicLines.indexOf(line)
      const report=sweep(w,[index,line.ref,id,Math.max(42,q.at),Math.min(line.length-24,q.at)],{poses,hz:40})
      assert.ok(report.complete&&report.arrivals.some(([j])=>j===i),[id,line.ref])
      assert.deepEqual(report.hits,[],[id,line.ref])
      const bus=service(index)
      for(const p of poses){
        const yaw=Math.atan2(p.u,p.v)
        assert.ok(near.every(c=>!collision(bus,p,yaw,c,.15)),[id,line.ref,p.at])
      }
      checked++
    }
  }
  assert.ok(checked>=29)
})
