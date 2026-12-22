import assert from 'node:assert/strict'
import test from 'node:test'
import {w,dist,stream,fixtures,walkers,open,headroom,planTurn,driveable} from '../tools/city41/access-core.mjs'

// Load the module after access-core exposes the private planner in memory.
const {makeCar}=await import('../src/life/traffic.js')
const {lotClear,laneAt,aisleAt,parkingPath,samplePath}=await import('../src/life/parking-path.js')

import {approachPath} from '../src/geo/walk.js'
import {insideCar} from '../src/life/math.js'
import {forestTile} from '../src/geo/wood.js'
import plants from '../src/geo/chekhova-gardens60.json' with {type:'json'}

const cars=w.parking.map(c=>({...c,variant:2,parked:true,uncrewed:true,speed:0}))
const life={world:w,cars,people:[],player:{hidden:true},hooks:{fixture:(...p)=>fixtures.at(...p)},time:1,random:()=>.6}

import {edge} from '../src/geo/blocks.js'
const streetIDs=[
  12187,12188,66122,66123,66124,73324,73325,68947,
  9444,9445,9446,9448,9451,9453,9454,45376,45377,
  931,932,933,934,935,9086,9087,9088,9089
]
const {chekhovaLane,chekhovaSpur,chekhovaLots}=w.sites
const streets=[...streetIDs.filter(id=>w.segments[id].r.drive),chekhovaSpur.id,...chekhovaLane.map(s=>s.id)]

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

test('Эшпая, 125 — оба участка арки, проезжая часть и переход между корпусами сохранены',()=>{
  const shell=w.buildings[29713],east=w.buildings[29714]
  assert.equal(east.openShelter,true)
  const s=w.segments
  assert.equal(s[66123].b,s[66124].a)
  assert.equal(s[66124].b,s[73325].b)
  assert.equal(s[73324].b,s[73325].a)
  for(const node of [s[66123].a,s[66124].a,s[66124].b,s[73325].a,s[73324].a]){
    assert.ok(node.links.length>=2)
    assert.ok(!w.structural(node.x,node.z,1.975))
  }
  for(const span of [shell.spans[0],east.spans[0]]){
    assert.equal(span.h,16.1)
    assert.equal(span.base,3.8)
    assert.ok(w.layers.ceilings.at(span.x,span.z).includes(span))
  }
  const mid=laneAt(s[66124],s[66124].len*.5,1)
  assert.equal(w.clearance(mid.x,mid.z,.32),3.8)
})

test('Улица Чехова, 55 и 57 — заезды соединены с переулком, перед витриной оставлен свободный карман',()=>{
  const s=w.segments
  assert.equal(chekhovaSpur.a,s[9451].a)
  assert.equal(chekhovaSpur.a,s[9446].a)
  assert.equal(chekhovaLane[0].a,s[9446].b)
  assert.equal(chekhovaLane[0].a,s[45376].b)
  assert.equal(chekhovaLane[0].a,s[45377].a)
  for(const [i,lane]of chekhovaLane.entries()){
    if(i)assert.equal(lane.a,chekhovaLane[i-1].b)
    assert.ok(lane.a.links.includes(lane)&&lane.b.links.includes(lane))
  }
  const e=edge(w.buildings[30825].p,1)
  for(let u=35;u<54;u+=.33){
    const p=e.point(u,11.69)
    stream(p)
    assert.equal(w.courtSurface(p.x,p.z,.12),'tar')
    assert.ok(!fixtures.at(p.x,p.z,1.31))
  }
})
test('Оба направления у арки и в новых проездах доступны фургону',()=>{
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
  assert.ok(samples>22700)
})

test('Чехова, 55 — у каждого из семи мест проверяются обе траектории выезда',()=>{
  let probes=0
  assert.equal(chekhovaLots.spots,7)
  for(let slot=0;slot<7;slot++){
    const id=chekhovaLots.parking+slot
    const c=cars[id],hit=aisleAt(w,c)
    assert.equal(hit?.s.id,slot<4?chekhovaSpur.id:9445)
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
  assert.ok(probes>1300)
})

test('Новые кроны, асфальтовые участки и парковки не мешают проходу к дверям',async()=>{
  await walkers()
  let count=0,samples=0
  for(const [id,x,z,h]of plants.tall){
    const t=forestTile(w,Math.floor(x/128),Math.floor(z/128))
    assert.ok((h>0?t.plants:t.gardens).some(p=>p.x===x&&p.z===z&&p.site==='planted'),[id,x,z])
  }
  for(const id of [29712,30825,5837,136,29713,29941,803])for(const d of w.buildings[id].doors){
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
  assert.ok(count>=26)
  assert.ok(samples>380)
})

test('Эшпая, Чехова и Первомайский переулок — повороты фургона на игровой траектории',()=>{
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
  assert.ok(moves>=96&&probes>5530,[moves,probes])
})
