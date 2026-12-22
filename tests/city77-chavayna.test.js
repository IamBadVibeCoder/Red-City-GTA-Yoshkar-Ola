import {lotClear,laneAt,aisleAt,parkingPath,samplePath} from '../src/life/parking-path.js'
import {tyreSurface} from '../src/geo/tyre-surface.js'
import test from 'node:test'
import assert from 'node:assert/strict'
import {w,dist,fixtures,stream} from '../tools/city41/access-core.mjs'
import {edge} from '../src/geo/blocks.js'
import {District,building} from '../src/render/buildings.js'
for(const [title,bays,count,lanes]of [
  ['Чавайна 23А, 25 и 27',w.sites.chavaynaBays77,25,[19956,47260,50072,53720,53721,92773]],
  ['Эшкинина 14',w.sites.begemotBays77,15,[88972,1322,6373,19959,19960]]
])test(title+'. Полосы, парковка с полностью занятыми местами, встречный проезд',t=>{
  const life={world:w,cars:[],people:[],player:{hidden:true},hooks:{fixture:(...p)=>fixtures.at(...p)}}
  const cars=w.parking.slice(bays.first,bays.first+bays.count).map(c=>({...c,variant:2,parked:true,uncrewed:true,speed:0}))
  assert.equal(cars.length,count)
  let turns=0,probes=0
  for(const c of cars){
    const hit=aisleAt(w,c)
    assert.ok(lanes.includes(hit?.s.id),JSON.stringify([c.x,c.z,hit?.s.id]))
    assert.equal(tyreSurface(w,c.x,c.z),'paved')
    const near=cars.filter(q=>q!==c)
    stream(c)
    for(const dir of [-1,1]){
      const route=parkingPath(c,hit,dir)
      assert.ok(route,[c.x,c.z,dir])
      const n=Math.ceil(route.length/.11)
      for(let j=0;j<=n;j++){
        const point=samplePath(route.path,j/n*route.length)
        assert.ok(lotClear(life,c,point,near),[turns,j,JSON.stringify([point.x,point.z,c.x,c.z])])
        probes++
      }
      turns++
    }
  }
  for(const s of lanes.map(id=>w.segments[id]))
  for(const dir of [-1,1])for(let i=0;i<=Math.ceil(s.len/.13);i++){
    const p=laneAt(s,Math.min(s.len,i*.13),dir)
    stream(p)
    assert.ok(lotClear(life,{variant:2},p,cars),[i,dir,s.id,p.x,p.z])
    probes++
  }
  t.diagnostic('Выездов '+turns+', положений '+probes)
})


test('У нового корпуса две остеклённые арки. Краснокирпичный зал и служебные пристройки без жилых окон',t=>{
  for(const detail of [false,true])for(const id of [528,530,22186,6459]){
    const b=w.buildings[id],g=new District(w)
    assert.ok(b.chavayna77)
    assert.equal(b.doors.length,0)
    building(g,b,detail)
    let triangles=0
    for(const a of g.batches.values()){
      assert.ok(a.pos.every(Number.isFinite)&&a.idx.every(i=>i<a.pos.length/3))
      triangles+=a.idx.length/3
    }
    assert.ok(triangles>=40&&triangles<(detail?4500:3300),id+' '+triangles)
    t.diagnostic([id,detail,triangles].join(' '))
    if(id===528){
      const p=g.batches.get('curtain').pos
      for(const i of [14,16]){
        const e=edge(b.p,i),u=e.point(e.length/2,.095)
        let found=false
        for(let j=0;j<p.length;j+=3)
          if(Math.hypot(p[j]-u.x,p[j+2]-u.z)<.04&&p[j+1]>6.8)found=true
        assert.ok(found,i)
      }
    }
  }
})
test('Ограждение вдоль обеих сторон стройки вне проезжей части и со сквозным въездом',()=>{
  const walls=w.sites.chavayna77.walls
  assert.ok(walls.length>40)
  for(const p of walls){
    assert.ok(p.h<2.1&&p.h>=2)
    for(const sign of [-.5,0,.5]){
      const x=p.x+sign*Math.cos(p.angle)*p.width,z=p.z+sign*Math.sin(p.angle)*p.width
      const road=w.nearest(x,z,10,s=>s.r.drive)
      assert.ok(road&&Math.hypot(x-road.x,z-road.z)>road.s.r.width*.5+.61,[x,z,road?.s.id])
    }
  }
  const s=w.segments[53721],d=s.len-14.557
  const p={x:s.a.x+d*s.dx-s.dz*3.899,z:s.a.z+d*s.dz+s.dx*3.899}
  assert.ok(walls.every(q=>dist(p,q)-q.width*.5>2.65))
  const west=w.segments[92773]
  for(const i of [15,16]){
    const {x,z}=edge(w.buildings[528].p,i)
    assert.ok(Math.abs((x-west.a.x)*west.dz-(z-west.a.z)*west.dx)>5)
  }
})

import {parkingOnWalk} from '../src/life/index.js'
test('Случайная машина у кромки проезда не должна перегородить тротуар у площадки',()=>{
  const s=w.segments[47251]
  const at=(u,d)=>({x:s.a.x+s.dx*u-s.dz*d,z:s.a.z+s.dz*u+s.dx*d,variant:2})
  for(const u of [3,9,17,28,33])assert.ok(parkingOnWalk(w,at(u,3.37),s))
  assert.ok(!parkingOnWalk(w,at(18,-3.37),s))
  const zebra={dx:0,dz:1}
  const map={nearest(x,z,r,filter){
    const s={r:{type:'footway',width:1.8,drive:false}}
    return filter(s)&&Math.abs(z)<r?{s,d:Math.abs(z)}:null
  }}
  assert.ok(parkingOnWalk(map,{x:0,z:2.73,variant:2},zebra))
  assert.ok(!parkingOnWalk(map,{x:0,z:5,variant:2},zebra))
})
