import test from 'node:test'
import assert from 'node:assert/strict'
import {w,dist,open,headroom,stream,walkers,along} from '../tools/city41/access-core.mjs'
import {District} from '../src/render/buildings.js'
import {platformFurniture} from '../src/render/rail-furniture.js'
import {linesAt,nearPlatform} from '../src/life/departures.js'
import {publicLines} from '../src/life/transit.js'
import {sweep,service} from '../tools/city41/access-transit.mjs'
import {collision} from '../src/life/road-space.js'
import {insideCar} from '../src/life/math.js'

const f=w.sites.domByta58,q=w.stops[20]
const cars=w.parking.filter(c=>dist(c,q)<72).map(c=>({...c,variant:2,speed:0,parked:true,uncrewed:true,hp:100}))
function walk(p){
  stream(p)
  const h=w.floor(p.x,p.z)
  const key=p.x.toFixed(2)+' '+p.z.toFixed(2)
  assert.ok(open(p,h)&&headroom(p,h,.33)>1.82,key)
  assert.ok(cars.every(c=>!insideCar(p,c,.81)),key)
}

test('Восточный «Дом Быта» оставляет проход между магазином и киоском и выход с лавки к борту',async()=>{
  await walkers()
  assert.equal(q.name,'Дом Быта')
  assert.ok(dist(q,f)<5)
  for(const a of [-2.856,-2,-1,-.314]){
    const p=f.at(a,.301)
    assert.equal(nearPlatform({world:w},p,publicLines),q)
    assert.ok(w.solid(p.x,2.52,p.z))
    assert.ok(!w.solid(p.x,2.03,p.z))
    assert.equal(w.courtSurface(p.x,p.z),'stone')
    for(let d=.164;d<3.51;d+=.11)walk(f.at(a,d))
  }
  for(const u of [-2.207,-1.401,-.736])for(let d=.128;d<2.991;d+=.088)walk(f.at(u,d))
  const s=w.segments[51193]
  for(let u=0;u<s.len;u+=.094)for(const d of [-.54,0,.54]){
    const p=along(s,u,d)
    if(dist(p,f)<10)walk(p)
  }
  for(const p of [f.at(-1.48,-.424),f.at(.3,0),f.at(2.3,.807),f.at(3.43,-.55)])
    assert.ok(w.blocked(p.x,p.z,.18))
  const kiosk=f.at(1.71,.19)
  assert.ok(w.solid(kiosk.x,1.3,kiosk.z))
})

test('Все рейсы на Дом Быта останавливаются на той же стороне, без касания нового киоска',()=>{
  const all=linesAt(publicLines,q)
  for(const n of ['М11','7-П','10','17К','21К','22К','24-П','30К','40К','127К'])
    assert.ok(all.some(r=>r.number===n),n)
  for(const {line,stop:p,i,axis}of all){
    assert.ok((f.z-axis.z)*axis.u-(f.x-axis.x)*axis.v>5.5)
    const poses=[],index=publicLines.indexOf(line)
    const report=sweep(w,[index,line.ref,20,Math.max(42,p.at),Math.min(line.length-24,p.at)],{poses,hz:40})
    assert.ok(report.complete&&report.arrivals.some(([j])=>j===i),line.ref)
    assert.deepEqual(report.hits,[],line.ref)
    const bus=service(index)
    for(const a of poses){
      const yaw=Math.atan2(a.u,a.v)
      assert.ok(cars.every(c=>!collision(bus,a,yaw,c,.15)),[line.ref,a.at])
    }
  }
})

test('У крытой лавки и киоска единая кровля на двух уровнях детализации',()=>{
  for(const detail of [true,false]){
    const g=new District(w)
    platformFurniture(g,f.x,f.z,(x,z)=>x===f.x&&z===f.z,detail)
    let n=0
    for(const {pos} of g.batches.values()){
      assert.ok(pos.every(Number.isFinite))
      n+=pos.length
    }
    assert.ok(n>1500&&n<12000,n)
  }
})
