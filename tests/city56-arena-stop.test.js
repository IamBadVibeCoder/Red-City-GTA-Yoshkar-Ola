import test from 'node:test'
import assert from 'node:assert/strict'
import {w,fixtures,walkers,stream,open,headroom,dist,along} from '../tools/city41/access-core.mjs'
import {approachPath} from '../src/geo/walk.js'
import {tyreSurface} from '../src/geo/tyre-surface.js'
import {shoeSurface} from '../src/geo/shoe-surface.js'
import {insideCar} from '../src/life/math.js'
import {slotKey} from '../src/life/bays.js'
import {collision} from '../src/life/road-space.js'
import {aisleAt,parkingPath,lotClear,samplePath,laneAt} from '../src/life/parking-path.js'
import {linesAt,nearPlatform} from '../src/life/departures.js'
import {publicLines} from '../src/life/transit.js'

const {first,count,areas,parallel}=w.sites.arenaParking
const cars=w.parking.map(c=>({...c,variant:2,parked:true,uncrewed:true,speed:0}))
const life={world:w,cars,people:[],player:{hidden:true},hooks:{fixture:(...p)=>fixtures.at(...p)}}
const slots=cars.slice(first,first+count+parallel)
const nearby=(p,r)=>cars.filter(q=>q!==p&&dist(p,q)<r)
const label=c=>[slotKey(c),c.x.toFixed(2),c.z.toFixed(2)].join(' ')

test('Воскресенский проспект, 3. Фургон и легковая проезжают все повороты в заполненных дворах',async()=>{
  await walkers()
  assert.equal(first,9935)
  assert.equal(count,45)
  assert.equal(areas.length,37)
  assert.equal(parallel,0)
  const keys=new Set(cars.slice(0,first).map(slotKey))
  let turns=0
  for(const c of slots){
    const key=slotKey(c),hit=aisleAt(w,c)
    assert.ok(!keys.has(key)&&hit,label(c))
    keys.add(key)
    assert.ok(c.occupancy>.3&&c.occupancy<1)
    assert.equal(w.courtSurface(c.x,c.z),'tar')
    assert.equal(tyreSurface(w,c.x,c.z),'paved')
    assert.equal(shoeSurface(life,{ground:0},c.x,c.z),'tar')
    const road=w.nearest(c.x,c.z,10)
    assert.ok(road&&road.d>road.s.r.width*.5+(c.parallel?1.38:1.84),label(c))
    const near=nearby(c,19)
    stream(c)
    let ways=0
    for(const dir of [-1,1]){
      const route=parkingPath(c,hit,dir)
      if(!route)continue
      ways++
      const n=Math.ceil(route.length/.125)
      for(const variant of [0,2])for(let j=0;j<=n;j++){
        const point=samplePath(route.path,j/n*route.length)
        assert.ok(lotClear(life,{...c,variant},point,near),label(c))
      }
    }
    assert.ok(ways>0,label(c))
    turns+=ways
  }
  assert.equal(turns,64)
})

function walk(path,near){
  let points=0
  for(let i=1;i<path.length;i++){
    const a=path[i-1],z=path[i],n=Math.ceil(dist(a,z)/.11)
    for(let j=0;j<=n;j++){
      const p={x:a.x+(z.x-a.x)*j/n,z:a.z+(z.z-a.z)*j/n},h=w.floor(p.x,p.z)
      stream(p)
      assert.ok(open(p,h)&&headroom(p,h,.33)>1.82,label(p))
      assert.ok(near.every(q=>!insideCar(p,q,.82)),label(p))
      points++
    }
  }
  return points
}

test('Вдоль новых рядов свободны обе полосы, старые тротуары и все пути от дверей квартала',async()=>{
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
  let points=0
  for(const d of w.doors.filter(d=>slots.some(q=>dist(d,q)<54))){
    const {road,path}=approachPath(w,d)
    assert.ok(road&&path.length>1,d.id)
    points+=walk(path,nearby(d,80))
  }
  assert.ok(points>800,String(points))
})


test('Платформа «Арена Марий Эл» связана с тротуаром и дверями магазинов. Посадка с открытой стороны навеса',async()=>{
  await walkers()
  const stop=w.stops[214],canopy=w.sites.arenaParking.shelter
  assert.equal(stop.name,'Арена Марий Эл')
  assert.ok(dist(stop,canopy)<5)
  const routes=linesAt(publicLines,stop)
  for(const number of ['6-П','136-П','140-П','142-П'])assert.ok(routes.some(r=>r.number===number))
  for(const i of [45716,45717,45718,48828,48829,52015]){
    const s=w.segments[i]
    assert.ok(s.a.links.includes(s)&&s.b.links.includes(s))
    walk([s.a,s.b],slots)
  }
  const s=w.segments[48155]
  for(const u of [49.94,50.75,51.58])
    walk([along(s,u,-7.65),along(s,u,-16.06)],slots)
  const at=canopy.at
  for(const u of [-2,-1,0,1,2]){
    const p=at(u,.418)
    assert.equal(nearPlatform(life,p,publicLines),stop,u)
    assert.ok(w.solid(p.x,2.569,p.z))
    assert.ok(!w.solid(p.x,2.012,p.z))
    walk([p,at(u,2.713)],slots)
  }
  for(const p of [at(0,-.469),at(0,-.88),at(2.78,.41),at(-2.78,.41)])
    assert.ok(w.blocked(p.x,p.z,.19))
})
