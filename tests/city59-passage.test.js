import assert from 'node:assert/strict'
import test from 'node:test'
import {w,dist,stream,fixtures,walkers,open,headroom,planTurn,driveable} from '../tools/city41/access-core.mjs'

// Load the module after access-core exposes the private planner in memory.
const {makeCar}=await import('../src/life/traffic.js')
const {lotClear,laneAt,aisleAt,parkingPath,samplePath}=await import('../src/life/parking-path.js')

import {approachPath} from '../src/geo/walk.js'
import {insideCar} from '../src/life/math.js'
import {forestTile} from '../src/geo/wood.js'
import plants from '../src/geo/komsomol-gardens59.json' with {type:'json'}

const cars=w.parking.map(c=>({...c,variant:2,parked:true,uncrewed:true,speed:0}))
const life={world:w,cars,people:[],player:{hidden:true},hooks:{fixture:(...p)=>fixtures.at(...p)},time:1,random:()=>.6}
const streets=[1281,1282,1283,1284,24865,24866,80530,80531,80494,80072,80073,258,259,9573,19786,590,72513,72514,72951]

function* sweep(points,s,dir,next,sign){
  let last
  for(const [i,p]of points.entries()){
    const a=points[i-1]||{x:p.x-dir*s.dx,z:p.z-dir*s.dz}
    const b=points[i+1]||{x:p.x+sign*next.dx,z:p.z+sign*next.dz}
    const yaw=p.yaw??Math.atan2(b.x-a.x,a.z-b.z)
    if(!last)yield {...p,yaw}
    else{
      const n=Math.max(1,Math.ceil(dist(p,last)/.1))
      const turn=Math.atan2(Math.sin(yaw-last.yaw),Math.cos(yaw-last.yaw))
      for(let j=1;j<=n;j++){
        const f=j/n
        yield {x:last.x+f*(p.x-last.x),z:last.z+f*(p.z-last.z),yaw:last.yaw+f*turn}
      }
    }
    last={...p,yaw}
  }
}

test('Арка Комсомольской, 125А — дорога соединена с обоих концов, три верхних этажа сохранены',()=>{
  const shell=w.buildings[10500],span=shell.spans[0],entry=w.segments[80530],exit=w.segments[80531]
  assert.equal(span.h,16.1)
  assert.equal(span.base,6.45)
  assert.ok(w.clearance(span.x,span.z,.74)>=6.4)
  assert.ok(!w.structural(span.x,span.z,1.922))
  assert.ok(w.layers.ceilings.at(span.x,span.z).includes(span))
  assert.equal(entry.b,exit.a)
  assert.equal(entry.a,w.segments[1282].b)
  assert.equal(entry.a,w.segments[1283].a)
  assert.equal(w.segments[1283].b,w.segments[24866].b)
  assert.equal(w.segments[1283].b,w.segments[1284].a)
  assert.equal(w.segments[1284].b,w.segments[80494].a)
  assert.equal(shell.doors[0].id,1319)
  assert.equal(w.sites.komsomol59.aprons.length,7)
  assert.ok(w.sites.komsomol59.aprons.every(p=>p&&p.p.every(Number.isFinite)))
})

test('Оба направления у арки, на дороге больницы и на прилегающих улицах свободны для фургона',()=>{
  let samples=0
  for(const id of streets){
    const s=w.segments[id],near=cars.filter(c=>dist(c,s.a)<s.len+9)
    for(const dir of [-1,1])for(let j=0;j<=Math.ceil(s.len/.1);j++){
      const p=laneAt(s,Math.min(s.len,j*.1),dir)
      stream(p)
      assert.ok(lotClear(life,{variant:2},p,near),[id,dir,j])
      samples++
    }
  }
  assert.ok(samples>12600)
})

test('Волкова, 105 — после переноса первого подъезда оба машиноместа имеют свободный выезд',()=>{
  let probes=0
  for(const id of [6698,6699]){
    const c=cars[id],hit=aisleAt(w,c)
    assert.equal(hit?.s.id,80073)
    const near=cars.filter(q=>q!==c&&dist(c,q)<19)
    stream(c)
    for(const dir of [-1,1]){
      const route=parkingPath(c,hit,dir)
      assert.ok(route)
      const n=Math.ceil(route.length/.11)
      for(let j=0;j<=n;j++){
        const p=samplePath(route.path,j/n*route.length)
        assert.ok(lotClear(life,c,p,near),[id,dir,j])
        probes++
      }
    }
  }
  assert.ok(probes>370)
})

test('Новые кроны, асфальтовые участки и парковки не мешают проходу к дверям',async()=>{
  await walkers()
  let count=0,samples=0
  for(const [id,x,z,h]of plants.tall){
    const t=forestTile(w,Math.floor(x/128),Math.floor(z/128))
    assert.ok((h>0?t.plants:t.gardens).some(p=>p.x===x&&p.z===z&&p.site==='planted'),[id,x,z])
  }
  for(const id of [7908,810,736,10500,30063,29916])for(const d of w.buildings[id].doors){
    if(d.id!==2244&&d.id!==9120&&id===29916)continue
    count++
    const path=approachPath(w,d)?.path
    assert.ok(path?.length>1,d.id)
    for(let i=1;i<path.length;i++){
      const a=path[i-1],b=path[i],n=Math.max(1,Math.ceil(dist(a,b)/.115))
      for(let j=0;j<=n;j++){
        const p={x:a.x+(b.x-a.x)*j/n,z:a.z+(b.z-a.z)*j/n}
        stream(p)
        const y=w.floor(p.x,p.z)
        assert.ok(open(p,y)&&headroom(p,y,.31)>1.82,[d.id,p.x,p.z])
        assert.ok(!w.near(p.x,p.z,4.7,'parking').some(q=>insideCar(p,{...q,variant:2},.364)),[d.id,p.x,p.z])
        samples++
      }
    }
  }
  assert.equal(count,11)
  assert.ok(samples>230)
})

test('Комсомольская, Кремлёвская и улица Волкова — повороты фургона на игровой траектории',()=>{
  let moves=0,probes=0
  for(const id of streets){
    const s=w.segments[id]
    for(const dir of s.r.oneway?[1]:[-1,1]){
      const node=dir>0?s.b:s.a
      stream(node)
      const near=cars.filter(car=>dist(car,node)<25)
      for(const next of node.links){
        if(next===s||!driveable(next))continue
        const sign=next.a===node?1:-1
        if(sign<0&&next.r.oneway)continue
        const dot=dir*sign*(s.dx*next.dx+s.dz*next.dz)
        if(dot<-.76)continue
        moves++
        const from=Math.min(s.len*.89,20)
        const c=makeCar(life,s,dir>0?s.len-from:from,dir,2)
        planTurn(life,c.route,c,{s:next,dir:sign,dot})
        assert.ok(c.route.points.length)
        for(const p of sweep(c.route.points,s,dir,next,sign)){
          assert.ok(lotClear(life,c,p,near),[id,dir,next.id,sign,p.x,p.z])
          probes++
        }
      }
    }
  }
  assert.ok(moves>=59&&probes>3400,[moves,probes])
})
