import test from 'node:test'
import assert from 'node:assert/strict'
import {World} from '../src/geo/index.js'
import {dividingLine} from '../src/geo/street-marks.js'
import {tyreSurface} from '../src/geo/tyre-surface.js'
import {Life} from '../src/life/index.js'
import {makeCar,canFit} from '../src/life/traffic.js'
import {point} from '../src/life/math.js'
import {Fixtures} from '../src/destruction.js'
import {joins,through,asphalt} from '../tools/city73/traffic.mjs'
import data from '../public/data/world.json' with {type:'json'}

const world=new World(data)
const fixtures=new Fixtures(world)
const life=new Life(world,{fixture:(x,z,r)=>fixtures.at(x,z,r)})
const roads=world.segments.filter(s=>s.r.type==='trunk'&&s.r.lanes===3&&!s.r.oneway&&dividingLine(world,s.r))

test('«Вятка» · фургоны располагаются за двойной сплошной в обоих направлениях',t=>{
  assert.ok(roads.length>=7)
  let n=0
  for(const s of roads){
    const median=dividingLine(world,s.r)
    fixtures.refresh(point(s,s.len/2,0))
    for(const dir of [-1,1]){
      const car=makeCar(life,s,s.len/2,dir,2)
      const lateral=(car.z-s.a.z)*s.dx-(car.x-s.a.x)*s.dz
      assert.ok(Math.abs(lateral*dir-s.r.width/3)<.001,s.id)
      assert.ok(dir*(lateral-median)>=1.68,s.id)
      for(let j=0;j<=s.len;j+=.342){
        const p=point(s,j,lateral)
        assert.ok(canFit(world,car,p,car.yaw),[s.id,dir,j])
        assert.ok(!fixtures.at(p.x,p.z,.98)?.hp,[s.id,dir,j])
        n++
      }
    }
  }
  t.diagnostic(JSON.stringify({sections:roads.length,probes:n}))
})

const scenarios=[[4861,60532],[9600,65171],[65203,51591]]
const branches=[...joins(world)].filter(q=>scenarios.some(([a,b])=>q.s.id===a&&q.b.id===b))

test('Три съезда на 2+1. Колёса на асфальте до выхода в крайний ряд',t=>{
  assert.equal(branches.length,scenarios.length)
  for(const join of branches)measure(join,t)
})

function gap(s,x,z){
  const u=Math.max(0,Math.min(s.len,(x-s.a.x)*s.dx+(z-s.a.z)*s.dz))
  return s.r.width*.5-Math.hypot(x-s.a.x-u*s.dx,z-s.a.z-u*s.dz)
}

function measure(join,t){
  const {s,b,node,dir,sign}=join
  fixtures.refresh(node)
  const road=s.r.oneway?b:s,heading=s.r.oneway?sign:dir
  const median=dividingLine(world,road.r),covered=asphalt(world,join)
  let clearance=Infinity,centre=Infinity,tyreEdge=Infinity,peak=0,n=0
  for(const fps of [30,60])for(const speed of [6,9,13,16,20,24])for(const variant of [0,2]){
    const row=through(life,join,{speed,fps,variant,observe(car){
      const {x,z,yaw}=car
      centre=Math.min(centre,Math.max(gap(s,x,z),gap(b,x,z)))
      assert.equal(tyreSurface(world,x,z),'paved')
      assert.ok(canFit(world,car,car,yaw),[s.id,speed,fps,x,z])
      for(const axle of [1.4,-1.4])for(const offset of [-.795,.795]){
        const u=x+Math.sin(yaw)*axle+Math.cos(yaw)*offset
        const v=z-Math.cos(yaw)*axle+Math.sin(yaw)*offset
        tyreEdge=Math.min(tyreEdge,Math.max(gap(s,u,v),gap(b,u,v)))
        assert.ok(covered({x:u,z:v}),[s.id,speed,fps,u,v])
        assert.equal(tyreSurface(world,u,v),'paved',[s.id,speed,fps,u,v])
        if(((u-node.x)*road.dx+(v-node.z)*road.dz)*heading*(s.r.oneway?1:-1)>0)
          clearance=Math.min(clearance,heading*((v-node.z)*road.dx-(u-node.x)*road.dz-median))
        n++
      }
    }})
    assert.ok(row.exited,JSON.stringify(row))
    peak=Math.max(peak,row.jump)
  }
  t.diagnostic(JSON.stringify({from:s.id,to:b.id,n,centre,tyreEdge,clearance,peak}))
  assert.ok(centre>0)
  assert.ok(tyreEdge>(s.id===9600?-.59:0))
  assert.ok(Number.isFinite(clearance)&&clearance>.23)
  assert.ok(peak<10)
}
