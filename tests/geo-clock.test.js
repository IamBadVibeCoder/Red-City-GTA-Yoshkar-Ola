import test from 'node:test'
import assert from 'node:assert/strict'
import {Scene} from 'three'
import {World} from '../src/geo/index.js'
import {gatePoint,portals,clockPhase,clockMinutes,clockHours,
  trackLength,march,shutters,doorMotion,clockPoint,offsets,gallery} from '../src/geo/clock.js'
import {landmarks} from '../src/render/landmarks.js'
import data from '../public/data/world.json' with {type:'json'}

const world=new World(data)
test('All three openings of the Annunciation tower are clear under curved vaults',()=>{
  for(const portal of portals){
    const {u,r,d,half,sill}=portal
    for(let i=-half-1;i<=half+1;i+=.113){
      const p=gatePoint(u,d+i)
      assert.ok(!world.blocked(p.x,p.z,r-.21))
      assert.ok(!world.solid(p.x,2.92,p.z))
      if(Math.abs(i)>half-.14)continue
      const top=world.clearance(p.x,p.z,0)
      assert.ok(Math.abs(sill+r-top)<.002)
      assert.ok(!world.solid(p.x,top-.084,p.z))
      assert.ok(world.solid(p.x,top+.035,p.z))
    }
    for(const k of [-1,1]){
      const outside=gatePoint(u+k*(r+.18),d)
      assert.ok(world.solid(outside.x,2,outside.z))
      const inner=gatePoint(u+k*r*.834,d),ceiling=world.clearance(inner.x,inner.z,0)
      assert.ok(ceiling>sill&&ceiling<sill+r*.69)
      assert.ok(world.solid(inner.x,ceiling+.12,inner.z))
      assert.ok(!world.solid(inner.x,ceiling-.12,inner.z))
    }
  }
  assert.equal(world.sites.towerLamps.length,6)
  assert.equal(world.sites.civicLamps.filter(p=>p.tower).length,18)
  const d=world.doors[1907]
  assert.equal(d.tenants[0].name,'Башня')
  for(let i=.56;i<2.1;i+=.1)assert.ok(!world.blocked(d.x+i*d.nx,d.z+i*d.nz,.51))
})

test('Procession clock handles every opening, last instant, night, and checkpoint jumps',()=>{
  const hr=clockHours.map(t=>t*60)
  for(const m of hr){
    assert.equal(clockPhase(m-.001),-1)
    assert.equal(clockPhase(m),0)
    assert.equal(clockPhase(m+clockMinutes*.25),.25)
    assert.ok(clockPhase(m+clockMinutes-.001)>.999)
    assert.equal(clockPhase(m+clockMinutes),-1)
  }
  for(let i=0;i<=1440;i++){
    assert.equal(clockPhase(i)!==-1,hr.some(n=>i>=n&&i<n+clockMinutes))
  }
})

test('Each pedestal passes both open gates along an uninterrupted path at constant speed',()=>{
  let prev=null
  for(let dist=-1.85;dist<=trackLength+1.85;dist+=.008){
    const p=clockPoint(dist)
    if(prev){
      assert.ok(Math.abs(Math.hypot(p.u-prev.u,p.d-prev.d)-.008)<.00001)
      assert.ok(Math.abs(p.yaw-prev.yaw)<.009)
    }
    prev=p
  }
  for(const [i,p] of shutters.entries()){
    const at=clockPoint(i?trackLength:0)
    assert.ok(Math.hypot(p.u-at.u,p.d-at.d)<.0001)
    assert.ok(Math.abs(Math.cos(at.yaw-p.angle))<.0001)
  }
  for(let j=0;j<=1000;j++){
    const t=j/1000,d=march(t)
    if(d==null)continue
    for(const [i,lag] of offsets.entries()){
      const x=d-lag
      for(const end of [0,trackLength]){
        if(Math.abs(x-end)<(i?.366:.96))assert.ok(doorMotion(t,end)>.94)
      }
    }
  }
})

test('Procession streams in two draws and survives time jumps and distance switches',()=>{
  const scene=new Scene(),m=landmarks(scene,world)
  const update=minutes=>{m.update(gallery,minutes,2);scene.updateMatrixWorld(true)}
  update(718)
  assert.ok(scene.getObjectByName('Часы · створки'))
  assert.ok(!scene.getObjectByName('Часы · процессия'))
  update(720.91)
  const gates=scene.getObjectByName('Часы · створки')
  const latched=gates.skeleton.bones[0].rotation.y
  assert.ok(Math.abs(latched)>2)
  const moving=scene.getObjectByName('Часы · процессия')
  assert.ok(moving.visible)
  assert.equal(gates.skeleton.bones.length,4)
  assert.equal(moving.skeleton.bones.length,26)
  for(const p of [moving,gates]){
    const g=p.geometry
    assert.ok(g.attributes.skinIndex.array.every(v=>v<p.skeleton.bones.length))
    assert.ok(g.index.array.every(v=>v<g.attributes.position.count))
    assert.ok(g.index.count<=31500)
    for(const attr of Object.values(g.attributes))assert.ok(attr.array.every(Number.isFinite))
  }
  update(723.5)
  for(let i=0;i<offsets.length;i++){
    const base=moving.skeleton.bones[2*i]
    assert.ok(base.scale.x>.99)
    const p=clockPoint(march(.5)-offsets[i])
    assert.ok(Math.hypot(base.position.x-p.u,base.position.z-p.d)<.0001)
  }
  update(726.21)
  assert.ok(Math.abs(gates.skeleton.bones[0].rotation.y)<.003)
  update(730)
  assert.ok(!moving.visible)
  update(543.5)
  assert.ok(moving.visible)
  m.update({x:-500,z:-430},543.65,4)
  assert.ok(!scene.getObjectByName('Часы · процессия'))
  update(1261.9)
  assert.equal(moving,scene.getObjectByName('Часы · процессия'))
  m.dispose()
  assert.equal(scene.children.length,0)
})
