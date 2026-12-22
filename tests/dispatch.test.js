import test from 'node:test'
import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import {World,dist} from '../src/geo/index.js'
import {Batch} from '../src/render/mesh.js'
import {dispatch,categories} from '../src/dispatch/index.js'
import {kittens} from '../src/dispatch/kittens.js'
import {drives,testDrive} from '../tools/vehicles-drive.mjs'

const world=new World(JSON.parse(readFileSync(new URL('../public/data/world.json',import.meta.url))))
const jobs=dispatch(world)
const goals=jobs.flatMap(job=>job.goals)
const main=s=>s.r.drive&&world.network.component[s.a.id]===world.network.main
const road=(p,r=160)=>world.nearest(p.x,p.z,r,main)

test('Forty-two individual orders retain stable identifiers and never strand a passenger',t=>{
  assert.equal(jobs.length,42)
  for(const category of categories)assert.equal(jobs.filter(j=>j.category===category).length,7)
  assert.equal(new Set(jobs.map(j=>j.title)).size,jobs.length)
  assert.equal(new Set(jobs.map(j=>j.ending)).size,jobs.length)
  assert.equal(new Set(goals.map(g=>g.id)).size,goals.length)
  assert.deepEqual(dispatch(world),jobs)
  const kinds={}
  for(const job of jobs){
    assert.ok(job.brief.length>45 && job.ending.length>45 && job.pay>=1000)
    assert.ok(job.goals.length>=3&&job.goals.length<=7)
    assert.ok(!job.goals[0].deadline)
    let riders=0
    for(const g of job.goals){
      assert.ok(g.label.length>=15 && g.action && g.radius>0)
      assert.ok(Number.isFinite(g.x) && Number.isFinite(g.z))
      kinds[g.kind]=(kinds[g.kind]||0)+1
      if(g.passengers!==undefined){
        assert.ok(g.kind==='stop' && Number.isInteger(g.passengers) && g.passengers!==riders)
        riders=g.passengers
        assert.ok(riders>=0 && riders<=3)
      }
      if(g.kind==='inspect')assert.ok(g.prop && g.duration>=2 && g.duration<=8)
      if(g.kind==='enter')assert.ok(['search','buy'].includes(g.interaction))
      if(g.kind==='photo')assert.ok(g.target && g.y>0)
    }
    assert.equal(riders,0,job.title)
  }
  t.diagnostic(JSON.stringify(kinds))
})

// A direct walk, or a short detour around a corner. Walkers have a
// 32 cm clearance. The point inside the building is never used as a door.
function walkable(start,end){
  const n=Math.ceil(dist(start,end)*2)
  let direct=true
  for(let i=1;i<=n;i++) {
    if(world.blocked(start.x+(end.x-start.x)*i/n,start.z+(end.z-start.z)*i/n,.32)){direct=false;break}
  }
  if(direct)return true
  const queue=[[0,0]], seen=new Set()
  for(let i=0;i<queue.length && i<47000;i++){
    const [dx,dz]=queue[i]
    const x=start.x+dx*.84,z=start.z+dz*.84
    if(Math.hypot(x-end.x,z-end.z)<.87)return true
    for(const [u,v] of [[dx+1,dz],[dx-1,dz],[dx,dz-1],[dx,dz+1]]){
      const k=u*65536+v
      if(seen.has(k))continue
      seen.add(k)
      if(!world.blocked(start.x+u*.84,start.z+v*.84,.32))queue.push([u,v])
    }
  }
  return false
}

test('Door names, clues and camera positions are accessible from the connected city streets',()=>{
  const failed=[]
  for(const g of goals) {
    const n=road(g)
    assert.ok(n,g.id+' no road')
    let point=g
    if(g.kind==='enter'){
      const d=world.near(g.x,g.z,4,'doors').find(t=>dist(t,g)<.25 && t.tenants.some(v=>v.name===g.venue))
      assert.ok(d,g.id+' no entrance')
      point={x:g.x+d.nx,z:g.z+d.nz}
      assert.ok(!world.blocked(point.x,point.z,.35),g.id+' doorway')
    }else if(g.kind==='photo'){
      point=null
      // Search actual free positions within the camera's trigger.
      for(let d=Math.min(g.radius*.62,23);d>=2 && !point;d-=1.5){
        for(let i=0;i<16;i++){
          const a=Math.PI*i/8
          const at={x:g.x+d*Math.cos(a),z:g.z+d*Math.sin(a)}
          if(!world.blocked(at.x,at.z,.4)&&walkable(n,at)){point=at;break}
        }
      }
      assert.ok(point,g.id+' camera')
      continue
    }else if(g.kind==='stop'||g.kind==='drive'){
      assert.ok(n.d<.01 && !world.blocked(g.x,g.z,1.35),g.id+' road')
      continue
    }else assert.ok(!world.blocked(g.x,g.z,.45))
    if(!walkable(n,point))failed.push(g.id)
  }
  assert.deepEqual(failed,[])
})

test('All seven bronze kittens have visible, distinct and bounded meshes on their plinths',()=>{
  const sculptures=kittens(world)
  assert.equal(sculptures.length,7)
  const shapes=[]
  for(const [name,x,z,r,build] of sculptures) {
    const batch=new Batch()
    build(batch)
    assert.ok(batch.idx.length>500 && batch.idx.length<5400)
    assert.ok(batch.pos.every(Number.isFinite))
    assert.ok(world.blocked(x,z,.1))
    assert.ok(goals.some(g=>g.kind==='photo'&&name.includes(g.target)&&dist(g,{x,z})<.1&&g.radius<r))
    shapes.push(batch.pos.map((v,i)=>Math.round((v-(i%3===0?x:i%3===2?z:0))*1000)).join(','))
  }
  assert.equal(new Set(shapes).size,7)
})

test('Every order has a reachable route. Timed sections leave a margin in a van in the rain',t=>{
  let maximum=0,total=0,timed=0
  for(const job of jobs) {
    let length=0,previous=null
    for(const g of job.goals) {
      if(previous){
        const path=world.path(previous,g)
        const direct=dist(previous,g)
        const metres=direct<160?direct:path.slice(1).reduce((n,p,i)=>n+dist(path[i],p),0)
        assert.ok(metres>1 && metres<=3010, g.id+' '+metres)
        length+=metres
      }
      previous=g
    }
    assert.ok(length>700 && length<7000,job.title+' '+length)
  }
  const trips=drives(world,{orders:true})
  const all=process.env.DISPATCH_ALL==='1'
  for(const trip of trips) {
    const length=trip.path.slice(1).reduce((n,p,i)=>n+dist(trip.path[i],p),0)
    assert.ok(length>1&&length<3010,trip.name+' '+length)
    total+=length
    maximum=Math.max(maximum,length)
    if(!all && !trip.b.deadline)continue
    const result=testDrive(world,trip,{variant:2,rain:1,fixtures:true})
    assert.ok(result.ok,trip.name+' '+result.reason)
    if(trip.b.deadline){
      timed++
      assert.ok(result.t*1.35+6<trip.b.deadline,trip.name+' '+result.t)
    }
  }
  assert.equal(timed,goals.filter(g=>g.deadline).length)
  t.diagnostic(trips.length+' участков, '+timed+' на время, всего '+Math.round(total/100)/10+' км, до '+Math.round(maximum)+' м')
})
