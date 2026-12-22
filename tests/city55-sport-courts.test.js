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
import {gamePoint} from '../src/geo/recreation.js'
import yard from '../src/geo/sport-yard55.json' with {type:'json'}

const {first,count,areas,parallel}=w.sites.sportParking
const cars=w.parking.map(c=>({...c,variant:2,parked:true,uncrewed:true,speed:0}))
const life={world:w,cars,people:[],player:{hidden:true},hooks:{fixture:(...p)=>fixtures.at(...p)}}
const slots=cars.slice(first,first+count+parallel)
const nearby=(p,r)=>cars.filter(q=>q!==p&&dist(p,q)<r)
const label=c=>[slotKey(c),c.x.toFixed(2),c.z.toFixed(2)].join(' ')

test('Спортивный и Молодёжный. Фургон и легковая проезжают все повороты в заполненных дворах',async()=>{
  await walkers()
  assert.equal(first,9808)
  assert.equal(count,117)
  assert.equal(areas.length,23)
  assert.equal(parallel,10)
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
  assert.equal(turns,217)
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
  assert.ok(points>1200,String(points))
})

test('У домов 7А и 7Б можно пройти между машинами к площадке. На корте асфальт, под качелями песок',async()=>{
  await walkers()
  const pitch=w.sites.recreation.find(p=>p.area===2404)
  const foot=(x,z)=>shoeSurface(life,{ground:0},x,z)
  assert.equal(pitch.kind,'basket')
  for(const point of [pitch,gamePoint(pitch,-18,8),gamePoint(pitch,18,-8)]){
    assert.equal(foot(point.x,point.z),'tar')
    assert.equal(tyreSurface(w,point.x,point.z),'paved')
  }
  for(const [x,z] of yard.surfaces){
    assert.equal(foot(x,z),'sand')
    assert.equal(tyreSurface(w,x,z),'sand')
  }
  const near=nearby(pitch,66)
  for(const trail of [
    [[-21.22,-37],[-21.22,-1.7],[-7,-1.7],[0,0],[5.75,0],[5.75,20.9]],
    [[15.29,-37.4],[15.29,-26.8],[20.7,-26.8],[20.7,1.8],[0,1.8]],
    [[-21.22,0],[-21.22,17.1],[-36.24,17.1],[-36.24,27.2]]
  ])walk(trail.map(([u,d])=>gamePoint(pitch,u,d)),near)
})
