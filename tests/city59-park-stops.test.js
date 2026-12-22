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

const sites=w.sites.parkStops59
const footway={30:88914,306:88921,321:65823,232:23667}
const routes={30:9,306:7,321:8,232:6}
const cars=w.parking.filter(c=>sites.some(q=>dist(c,q)<72)).map(c=>({...c,variant:2,speed:0,parked:true,uncrewed:true,hp:100}))

function walk(p){
  stream(p)
  const h=w.floor(p.x,p.z)
  const key=p.x.toFixed(2)+' '+p.z.toFixed(2)
  assert.ok(open(p,h)&&headroom(p,h,.33)>1.82,key)
  assert.ok(cars.every(c=>!insideCar(p,c,.81)),key)
}

test('Центральная, парк и обе Театральные доступны с тротуара и из-под навеса',async()=>{
  await walkers()
  assert.equal(sites.length,4)
  for(const f of sites){
    const q=w.stops[f.id],s=w.segments[footway[f.id]]
    assert.ok(dist(q,f)<5)
    for(let u=0;u<s.len;u+=.094)for(const d of [-.54,0,.54]){
      const p=along(s,u,d)
      if(dist(p,f)<10)walk(p)
    }
    const a=f.h?(f.a-f.h)/2:0
    for(const u of [a-.664,a,a+.664]){
      const p=f.at(u,.32)
      assert.equal(nearPlatform({world:w},p,publicLines),q,f.id)
      assert.equal(w.courtSurface(p.x,p.z),'stone',f.id)
      if(f.h){
        assert.ok(w.solid(p.x,2.52,p.z),f.id)
        assert.ok(!w.solid(p.x,2.03,p.z),f.id)
      }
      for(let d=.227;d<4.2;d+=.11)walk(f.at(u,d))
    }
    if(f.h){
      for(const p of [f.at(a,.336-f.depth),f.at(f.a,0),f.at(-f.h,0)])
        assert.ok(w.blocked(p.x,p.z,.18),f.id)
    }
  }
  const stand=sites.find(f=>f.id===30)
  const p=stand.at(1.71,.19)
  assert.ok(w.solid(p.x,1.3,p.z))
})

test('Посадка по прежним направлениям без касания стен, знаков и стоянок',()=>{
  for(const f of sites){
    const all=linesAt(publicLines,w.stops[f.id])
    assert.equal(all.length,routes[f.id],f.id)
    for(const number of ['2А','5К','6-П','7-П','21-С','127К'])assert.ok(all.some(r=>r.number===number),number)
    for(const {line,stop:p,i,axis}of all){
      assert.ok((f.z-axis.z)*axis.u-(f.x-axis.x)*axis.v>5.5,f.id)
      const poses=[],index=publicLines.indexOf(line)
      const report=sweep(w,[index,line.ref,f.id,Math.max(42,p.at),Math.min(line.length-24,p.at)],{poses,hz:40})
      assert.ok(report.complete&&report.arrivals.some(([j])=>j===i),line.ref)
      assert.deepEqual(report.hits,[],line.ref)
      const bus=service(index)
      for(const a of poses){
        const yaw=Math.atan2(a.u,a.v)
        assert.ok(cars.every(c=>!collision(bus,a,yaw,c,.15)),[line.ref,a.at])
      }
    }
  }
})

test('Детализация обеих крытых остановок не меняет габариты',()=>{
  for(const f of sites.filter(s=>s.h))for(const detail of [true,false]){
    const g=new District(w)
    platformFurniture(g,f.x,f.z,(x,z)=>x===f.x&&z===f.z,detail)
    let n=0
    for(const {pos} of g.batches.values()){
      assert.ok(pos.every(Number.isFinite))
      n+=pos.length
    }
    assert.ok(n>1100&&n<15000,n)
  }
})

test('Павильон не перекрывает координаты старой посадки, все знаки доступны для маршрутов',()=>{
  const preserved=[[321,219.4,-251.2],[30,61.8,175.7],[306,56.1,128.2],[232,267.3,-443.9]]
  const served=new Set()
  for(const [id,q]of w.stops.entries()){
    assert.ok(!w.blocked(q.x,q.z,.33),[id,q.name])
    for(const entry of linesAt(publicLines,q)){
      assert.ok(!served.has(entry.key),[id,entry.key])
      served.add(entry.key)
    }
  }
  for(const [j,l]of publicLines.entries())for(let i=0;i<l.stops.length;i++)
    assert.ok(served.has(j+'/'+i),[l.ref,i])
  for(const [id,x,z]of preserved){
    const q=w.stops[id]
    assert.deepEqual([q.x,q.z],[x,z])
    assert.ok(!w.blocked(x,z,.44),id)
    for(const {stop}of linesAt(publicLines,q))
      assert.ok(!w.blocked(stop.x,stop.z,.33),[id,stop.name])
  }
})
