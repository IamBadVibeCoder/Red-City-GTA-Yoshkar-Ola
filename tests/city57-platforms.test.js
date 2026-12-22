import test from 'node:test'
import assert from 'node:assert/strict'
import {w,dist,open,headroom,stream,walkers} from '../tools/city41/access-core.mjs'
import {edge} from '../src/geo/blocks.js'
import {approachPath} from '../src/geo/walk.js'
import {District} from '../src/render/buildings.js'
import {gradedBuilding} from '../src/render/grade-buildings.js'
import {platformFurniture} from '../src/render/rail-furniture.js'
import {linesAt,nearPlatform} from '../src/life/departures.js'
import {insideCar} from '../src/life/math.js'
import {publicLines} from '../src/life/transit.js'

const life={world:w}
const routes={
  18:['Первомайская улица','1К','2А','4-П','10','40К'],
  242:['Детская городская больница','2А','4-П','5К','6-П','21-С','124К','127К','184-С'],
  386:['улица Комсомольская','1К','2А','4-П'],
  240:['Дом Быта','7-П','10','17К','21К','22К','24-П','30К','40К','М12']
}
function wait(id,p){
  const q=w.stops[id],all=linesAt(publicLines,q)
  assert.equal(q.name,routes[id][0])
  for(const number of routes[id].slice(1))assert.ok(all.some(r=>r.number===number),number)
  for(const {axis} of all){
    const d=(p.z-axis.z)*axis.u-(p.x-axis.x)*axis.v
    assert.ok(d>2,id+' '+d)
  }
  assert.equal(nearPlatform(life,p,publicLines),q,id+' '+JSON.stringify(p))
}
function walk(p,cars){
  stream(p)
  const h=w.floor(p.x,p.z)
  const key=p.x.toFixed(2)+' '+p.z.toFixed(2)
  assert.ok(open(p,h)&&headroom(p,h,.33)>1.82,key)
  assert.ok(cars.every(c=>!insideCar(p,c,.81)),key)
}
const near=q=>w.parking.filter(c=>dist(c,q)<31).map(c=>({...c,variant:2}))

test('Три навеса остаются рядом с нужной стороной дороги и всеми прежними маршрутами',async()=>{
  await walkers()
  assert.deepEqual(w.sites.publicShelters57.map(s=>s.id),[242,386,18])
  for(const frame of w.sites.publicShelters57){
    const {at,id,half}=frame,cars=near(frame)
    assert.ok(dist(w.stops[id],frame)<5)
    for(const a of [-half+.53,-.74,0,.74,half-.53]){
      const p=at(a,.34)
      wait(id,p)
      assert.ok(w.solid(p.x,2.52,p.z))
      assert.ok(!w.solid(p.x,2.03,p.z))
      assert.equal(w.courtSurface(p.x,p.z),'stone')
      for(let d=.214;d<3.51;d+=.11)walk(at(a,d),cars)
    }
    for(const p of [at(0,-.41),at(0,-.749),at(-half,.49),at(half,.45)])
      assert.ok(w.blocked(p.x,p.z,.18),id)
  }
})

test('Остановка Дом Быта. Сквозной проход к транспорту через торговый ряд на Красноармейской',async()=>{
  await walkers()
  const b=w.buildings[30435],e=edge(b.p,3),cars=near(b)
  assert.ok(b.stopKiosk)
  assert.equal(b.groundWings.length,2)
  assert.equal(w.doors[2435].b,b)
  for(const u of [9.13,10.05,11,12,13,13.85]){
    for(let d=-9.92;d<1.53;d+=.098){
      const p=e.point(u,d)
      walk(p,cars)
      assert.ok(!w.solid(p.x,1.654,p.z),u+' '+d)
      if(d<-.17&&d>-5)assert.ok(w.solid(p.x,3.124,p.z))
    }
    wait(240,e.point(u,-.34))
  }
  for(const u of [2.7,7.77,15.92,21.8]){
    const p=e.point(u,-1.47)
    assert.ok(w.solid(p.x,1.641,p.z)&&w.blocked(p.x,p.z,.28),u)
  }
  const seat=e.point(14.79,-2.31)
  assert.ok(w.blocked(seat.x,seat.z,.21))
  const {path}=approachPath(w,w.doors[2435])
  for(let i=1;i<path.length;i++){
    const a=path[i-1],z=path[i],n=Math.ceil(dist(a,z)/.095)
    for(let j=0;j<=n;j++)walk({x:a.x+(z.x-a.x)*j/n,z:a.z+(z.z-a.z)*j/n},cars)
  }
})

test('Ни один знак и навес не заходит на сквозной пешеходный маршрут',async()=>{
  await walkers()
  for(const id of [30299,30300,65726,51200,26135,20935,20936]){
    const s=w.segments[id],cars=near(s.a)
    const stops=w.sites.publicShelters57.concat(w.stops[240])
    assert.ok(s.a.links.includes(s)&&s.b.links.includes(s))
    for(let u=0;u<=s.len;u+=.097)for(const d of [-.42,0,.42]){
      const p={x:s.a.x+u*s.dx-s.dz*d,z:s.a.z+u*s.dz+s.dx*d}
      if(stops.some(q=>dist(p,q)<12))walk(p,cars)
    }
  }
})

test('Кровля, скамьи и павильоны передаются в оба уровня детализации',()=>{
  const b=w.buildings[30435]
  for(const detail of [true,false])for(const q of [...w.sites.publicShelters57,b]){
    const g=new District(w)
    if(q===b)gradedBuilding(g,b,detail)
    else platformFurniture(g,q.x,q.z,(x,z)=>x===q.x&&z===q.z,detail)
    let n=0
    for(const {pos} of g.batches.values()){
      assert.ok(pos.every(Number.isFinite),q.id)
      n+=pos.length
    }
    assert.ok(n>1500&&n<60000,[q.id,n])
  }
})
