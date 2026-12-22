import {test} from 'node:test'
import assert from 'node:assert/strict'
import {World,along} from '../src/geo/index.js'
import {localFrame} from '../src/geo/civic-square.js'
import {streetlightStations,streetlightOffset} from '../src/geo/standard.js'
import {displayBays} from '../src/geo/display-bays.js'
import {bayWidth} from '../src/geo/parking.js'
import {District,building} from '../src/render/buildings.js'
import {fuelLayouts} from '../src/geo/fuel-layouts.js'
import data from '../public/data/world.json' with {type:'json'}

const w=new World(data)
const washes=w.sites.carWashes.flatMap(d=>d.carWashes||[d.carWash])
const pumps=w.sites.fuelStops.flatMap(d=>d.fuelPumps)
const shops=w.buildings.filter(b=>b.carLot||b.filling||b.wash||b.washUnit)

test('Each wash lane is open under a solid 4.2 m ceiling, including the two separate portals on Libknekhta',()=>{
  assert.equal(w.sites.carWashes.length,16)
  assert.equal(washes.length,17)
  for(const p of washes){
    assert.ok(p.width>=4.62&&p.length>8.15&&p.height===4.2)
    const frame=localFrame(p.x,p.z,p.yaw)
    for(let i=-1;i<=1;i++)for(let j=-4;j<=4;j++){
      const {x,z}=frame.at(i*.97,j*p.length*.103)
      assert.equal(w.clearance(x,z,.02),p.height)
      assert.equal(w.solid(x,1.76,z),false)
      assert.equal(w.solid(x,4.27,z),true)
      assert.equal(w.blocked(x,z,1.14,0,true),false)
    }
  }
  const [a,b]=w.doors[2030].carWashes
  const x=(a.x+b.x)/2,z=(a.z+b.z)/2
  assert.ok(w.blocked(x,z,.03,0,true)&&w.solid(x,2.52,z))
  assert.equal(w.doors[7574].tenants[0].name,'F5')
  assert.equal(w.doors[7574].b.addr,'улица Чехова, 10')
})

test('All petrol tills have a clear service position beside an actual dispenser',()=>{
  assert.equal(w.sites.fuelStops.length,38)
  assert.equal(pumps.length,94)
  assert.equal(w.doors[873].fuelPumps.length,8)
  for(const d of w.sites.fuelStops){
    assert.equal(d.fuelPump,d.fuelPumps[0])
    assert.ok(d.tenants.some(t=>t.type==='fuel'))
    assert.ok(!w.blocked(d.x+d.nx*1.72,d.z+d.nz*1.72,.5))
    for(const [i,p] of d.fuelPumps.entries()){
      assert.equal(i+1,p.number)
      assert.equal(w.blocked(p.x,p.z,1.41,0,true),false)
      assert.ok(w.clearance(p.x,p.z,.12)>=4.31)
      const {x,y,z}=p.nozzle
      assert.ok(w.solid(x,y,z),'dispenser '+d.id)
      assert.ok((Math.cos(p.yaw)*(x-p.x)+Math.sin(p.yaw)*(z-p.z))*p.side>2.36)
    }
  }
  for(const [id,[,,,,osm,shape]] of Object.entries(fuelLayouts)){
    if(shape.length<=3)continue
    const cap=w.doors[id].b.filling
    assert.deepEqual(cap.cap.p,shape)
    assert.equal(cap.osm,osm)
  }
})

test('Guidance for each bay begins on a real road in the main graph and finishes aligned on the correct side',()=>{
  let paths=0
  for(const p of [...washes,...pumps]){
    assert.ok(p.approaches?.length>=1&&p.approaches.length<=2)
    for(const path of p.approaches){
      paths++
      const start=path[0],s=w.segments[start.road]
      assert.ok(s?.r.drive)
      assert.equal(w.network.component[s.a.id],w.network.main)
      const t=(start.x-s.a.x)*s.dx+(start.z-s.a.z)*s.dz
      assert.ok(t>=-.00001&&t<s.len+.00001)
      assert.ok(Math.abs((start.x-s.a.x)*s.dz-(start.z-s.a.z)*s.dx)<1e-5)
      const a=path.at(-2),b=path.at(-1),v=Math.hypot(b.x-a.x,b.z-a.z)
      assert.deepEqual(b,{x:p.x,z:p.z})
      const dot=(b.x-a.x)*Math.sin(p.yaw)-(b.z-a.z)*Math.cos(p.yaw)
      assert.ok(Math.abs(dot/v-(start.reverse?-1:1))<.00001)
      for(const q of path)assert.equal(w.blocked(q.x,q.z,.92,0,true),false,'road '+s.id)
    }
  }
  assert.ok(paths>=213)
})

test('Dealer tills, secondary entrance and 85 painted bays agree with the live parking index',()=>{
  assert.equal(w.doors[7577].alternate,653)
  assert.equal(w.doors[7577].tenants[0],w.doors[653].tenants[0])
  assert.ok(w.doors[7577].exitLabel&&w.doors[653].exitLabel)
  assert.deepEqual([1268,1269,1270,2025].map(i=>w.doors[i].tenants[0].name),['TENET','Changan','Geely','Haval City'])
  assert.equal(shops.filter(b=>b.carLot).length,21)
  for(const b of shops)for(const d of b.doors){
    assert.equal(d.b,b)
    assert.ok(w.near(d.x,d.z,.45,'doors').includes(d))
    assert.ok(!w.blocked(d.x+1.74*d.nx,d.z+1.74*d.nz,.5))
  }
  let index=8025
  for(const [,x,z,yaw,count] of displayBays(w)){
    const row=localFrame(x,z,yaw)
    for(let i=0;i<count;i++){
      const spot=w.parking[index++],q=row.at((i-(count-1)*.5)*bayWidth,0)
      assert.ok(Math.hypot(spot.x-q.x,spot.z-q.z)<.00001)
      assert.ok(!w.blocked(q.x,q.z,1.43,0,true))
    }
  }
  assert.equal(index,8110)
})

test('Both detail levels of the dealer, wash and pump meshes have finite vertices and legible sign dimensions',()=>{
  for(const b of [...shops,w.buildings[30101],w.buildings[30485]])for(const detail of [false,true]){
    const g=new District(w)
    building(g,b,detail)
    let triangles=0
    for(const [id,batch] of g.batches){
      assert.ok(batch.pos.every(Number.isFinite)&&batch.tex.every(Number.isFinite),b.id+' '+id)
      triangles+=batch.idx.length/3
    }
    assert.ok(triangles>=65&&triangles<(detail?14000:2200),b.id+' '+triangles)
    for(const [label,x,y,z,nx,nz,W,H,bg] of g.signs){
      assert.ok(label?.trim()&&[x,y,z,nx,nz,W,H].every(Number.isFinite)&&W>0&&H>0&&bg)
    }
  }
})

test('The Vyatka exit clears the relocated post and uses the same station as the contact wires',()=>{
  const s=w.segments[4348]
  const [t]=streetlightStations(s)
  assert.equal(t,7.148)
  const {x,z}=along(s,t,streetlightOffset(s,t))
  assert.ok(Math.hypot(x-1146.997,z+6599.214)>2.8)
  const j=w.segments[65254]
  const u=Math.min(j.len,Math.max(0,(x-j.a.x)*j.dx+(z-j.a.z)*j.dz))
  assert.ok(Math.hypot(x-j.a.x-u*j.dx,z-j.a.z-u*j.dz)>j.r.width*.5+.32)
})
