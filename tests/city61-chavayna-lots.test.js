import test from 'node:test'
import assert from 'node:assert/strict'
import {w,fixtures,walkers,stream,open,headroom,dist,along} from '../tools/city41/access-core.mjs'
import {testDrive} from '../tools/vehicles-drive.mjs'
import {canFit} from '../src/life/traffic.js'
import {approachPath} from '../src/geo/walk.js'
import {tyreSurface} from '../src/geo/tyre-surface.js'
import {shoeSurface} from '../src/geo/shoe-surface.js'
import {insideCar,vehicleWidth} from '../src/life/math.js'
import {slotKey,Parking} from '../src/life/bays.js'
import {collision} from '../src/life/road-space.js'
import {aisleAt,parkingPath,lotClear,samplePath,laneAt} from '../src/life/parking-path.js'

const streets=[71869,21279,21280,21281,21269,72524,72523,72525,46573,46574,46575,72627,72628,72421,72422,20987,20988]
const {first,count}=w.sites.chavaynaLots61
const cars=w.parking.map(c=>({...c,variant:2,speed:0,parked:true,uncrewed:true,hp:100}))
const slots=cars.slice(first,first+count)
const nearby=(p,r)=>cars.filter(q=>q!==p&&dist(p,q)<r)
const label=c=>[slotKey(c),c.x.toFixed(2),c.z.toFixed(2)].join(' ')
const life={world:w,cars,people:[],player:{hidden:true},hooks:{fixture:(...p)=>fixtures.at(...p)}}

test('Выезд со дворов Чавайна, 41 и 45А при занятой стоянке',async()=>{
  await walkers()
  assert.equal(count,10)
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
    const road=w.nearest(c.x,c.z,10)
    if(road)assert.ok(road.d>road.s.r.width*.5+1.59,label(c))
    // The narrow service road inside the yard does not dispatch automatic
    // drivers. Simulate the player's turn out of each of these bays.
    const hit=aisleAt(w,c)||w.nearest(c.x,c.z,12,s=>s.id===(i<6?21280:21269))
    assert.ok(hit,label(c))
    const near=nearby(c,19)
    let ways=0
    for(const dir of [-1,1]){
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
  assert.equal(turns,15)

  const lot=new Parking(),worldLife={world:w,cars:[],quality:2,people:[]}
  lot.update(worldLife,{x:395,z:-77},()=>{})
  assert.ok(slots.slice(0,6).some(q=>lot.items.has(slotKey(q))))
  lot.update(worldLife,{x:268,z:-106},()=>{})
  assert.ok(slots.slice(6).some(q=>lot.items.has(slotKey(q))))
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

  for(const id of streets){
    const s=w.segments[id]
    assert.ok(s.a.links.includes(s)&&s.b.links.includes(s))
    for(const dir of [-1,1])for(let u=0;u<=s.len;u+=.125){
      const p=laneAt(s,u,dir),van={variant:2}
      stream(p)
      assert.ok(canFit(w,van,p,p.yaw),[id,dir,u])
      assert.ok(!fixtures.at(p.x,p.z,vehicleWidth(van)*.51),[id,dir,u])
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

test('Повороты вокруг Чавайна, 32–45А в сухую погоду и в дождь',()=>{
  const all=process.env.CHAVAYNA_ALL==='1',done=new Set()
  let turns=0
  for(const id of streets){
    const road=w.segments[id]
    for(const end of [road.a,road.b])for(const branch of end.links){
      if(!branch.r.drive||branch===road||done.has(branch.id))continue
      const group=[id,branch.id]
      if(!all&&![[71869,21279],[72523,46574],[40571,72421],[72423,72422],
        [72524,72525],[72628,72627],[1457,20987],[24526,20988]].some(pair=>pair.every(v=>group.includes(v))))continue
      const left=along(road,road.len*(road.a===end?.75:.25))
      const right=along(branch,branch.len*(branch.a===end?.75:.25))
      for(const [a,b]of [[left,right],[right,left]]){
        const path=w.path(a,b)
        assert.ok(path?.length,group)
        for(const variant of [0,2])for(const rain of [0,1]){
          let impacts=0
          const trip={a,b:{...b,radius:3.1},path}
          const r=testDrive(w,trip,{variant,rain,fixtures:true,parking:true,onImpact:()=>impacts++})
          assert.ok(r.ok&&!r.shifts&&!r.peak&&!impacts,[id,branch.id,variant,rain,r.reason])
          turns++
        }
      }
    }
    done.add(id)
  }
  assert.equal(turns,all?240:64)
})
