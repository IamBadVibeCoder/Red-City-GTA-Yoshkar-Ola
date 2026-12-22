import {test} from 'node:test'
import assert from 'node:assert/strict'
import {World,buildWorld} from '../src/geo/index.js'
import {styleFor} from '../src/render/district.js'
import {Fixtures} from '../src/destruction.js'
import map from '../public/data/world.json' with {type:'json'}
import patches from '../src/geo/porch-links.json' with {type:'json'}

const world=new World(map)

test('Browser map construction yields to input and matches the synchronous street, address and fence indices',async()=>{
  let turn=false
  const report=[]
  setTimeout(()=>turn=true,0)
  const other=await buildWorld(structuredClone(map),value=>report.push(value),5)
  assert.ok(turn)
  assert.ok(report.length>=16)
  assert.equal(report[0],30)
  assert.equal(report.at(-1),72)
  assert.deepEqual(report,[...new Set(report)].sort((a,b)=>a-b))
  assert.equal(other.nodes.length,world.nodes.length)
  assert.equal(other.segments.length,world.segments.length)
  assert.deepEqual(other.doors.map(d=>[d.b.id,d.id,d.x,d.z]),world.doors.map(d=>[d.b.id,d.id,d.x,d.z]))
  assert.deepEqual(other.sites.plotFence,world.sites.plotFence)
  assert.equal(world.sites.plotFence.length>30000,true)
  assert.equal(other.network.main,world.network.main)
  assert.deepEqual(other.near(6089,-2257,51,'plotFence'),world.near(6089,-2257,51,'plotFence'))
})

test('All private gate centres are outside buildings and the corrected approaches reach the road',()=>{
  let lots=0,homes=0,corrected=0
  for(const b of world.buildings){
    const p=b.plot
    if(!p)continue
    lots++
    assert.equal(p.home,styleFor(b).home,b.addr)
    if(p.home)homes++
    const dx=-Math.sin(p.angle),dz=Math.cos(p.angle)
    const X=p.x+p.offset*dx,Z=p.z+p.offset*dz
    assert.ok(!world.blocked(X,Z,.38),b.addr)
    const end=world.nearest(X,Z,44)
    if(!patches[b.id])continue
    corrected++
    assert.equal(p.bayShift,0)
    for(let i=0;i<36;i++){
      const d=.84+(p.offset-.84)*i/35
      assert.ok(!world.blocked(p.x+dx*d,p.z+dz*d,.38),b.addr)
      assert.ok(!world.blocked(X+(end.x-X)*i/35,Z+(end.z-Z)*i/35,.38),b.addr)
    }
  }
  assert.ok(lots>7750&&homes>7650)
  assert.equal(corrected,Object.keys(patches).length)
  assert.ok(patches[7839]&&patches[11389])
})

test('Garden sections block shots and vehicles and retain a broken gap across unload and restore',()=>{
  const area={x:6089,z:-2257}
  const wall=world.near(area.x,area.z,80,'plotFence').find(p=>p.origin===1)
  assert.ok(wall)
  const f=new Fixtures(world)
  f.refresh(wall)
  const {x,z,angle}=wall
  const o=f.at(x,z,.2),dir={x:-Math.sin(angle),z:Math.cos(angle),y:0}
  const eye={x:x-dir.x*.94,y:.9,z:z-dir.z*.94}
  assert.equal(o.kind,'picket')
  assert.equal(f.trace(eye,dir,1)?.o,o)
  assert.equal(f.damage(o,12,dir),false)
  const c={variant:0,x,z,speed:14,hp:100}
  f.vehicle(c,x,z,Math.atan2(dir.x,-dir.z),14)
  assert.equal(o.hp,0)
  const save=JSON.parse(JSON.stringify(f.snapshot()))
  f.refresh({x:-420,z:175})
  f.restore(save)
  f.refresh(wall)
  assert.equal(f.at(x,z,.2),null)
  assert.equal(f.objects.get(o.id).hp,0)
  assert.ok(!f.trace(eye,dir,1))
})
