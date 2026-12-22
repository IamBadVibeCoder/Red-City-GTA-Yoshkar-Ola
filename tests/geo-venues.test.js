import test from 'node:test'
import assert from 'node:assert/strict'
import {Scene} from 'three'
import {World,dist} from '../src/geo/index.js'
import {art,artDial,donkeyPhase,artTunnel,artLamps,ice,registry,plaza} from '../src/geo/venues.js'
import {Run} from '../src/run.js'
import {building,District} from '../src/render/buildings.js'
import {landmarks} from '../src/render/landmarks.js'
import data from '../public/data/world.json' with {type:'json'}

const w=new World(data)
test('Druzhba entrances share one tenant, one interior, and real opposing exits',()=>{
  const [a,b]=[w.doors[899],w.doors[7469]]
  assert.equal(a.tenants[0],b.tenants[0])
  assert.equal(b.alternate,a.id)
  assert.ok(a.exitLabel&&b.exitLabel&&a.exitLabel!==b.exitLabel)
  assert.ok(dist(b,ice)<.01)
  assert.equal(b.osm,1634896824)
  assert.equal(w.near(ice.x,ice.z,.5,'doors').filter(d=>d===b).length,1)
  const run=new Run({world:w,mobile:true,settings:{quality:0,aim:true,auto:false},hint(){},sound:{fx(){},speak(){},stopVoice(){}}})
  run.load(true)
  for(const [d,exit] of [[a,b],[b,a]]){
    const x=d.x+d.nx*1.24,z=d.z+d.nz*1.24
    run.life.reset()
    run.player.car=null
    Object.assign(run.player,{x,z,speed:0,ground:w.floor(x,z)})
    run.fixtures.refresh(run.player)
    assert.equal(run.interaction?.[1],'door')
    run.action()
    assert.equal(run.door,d)
    assert.equal(run.room.door,a)
    assert.equal(run.otherExit,exit)
    Object.assign(run.player,run.room.exit)
    assert.equal(run.interaction[0],'Выбрать выход')
    run.ui={exits:()=>run.leave(true,false,exit)}
    run.action()
    assert.equal(run.room,null)
    assert.ok(dist(run.player,exit)<4)
    assert.equal(run.player.ground,w.floor(run.player.x,run.player.z))
    assert.ok(!w.blocked(run.player.x,run.player.z,.34))
  }
})
test('All venue approaches remain accessible, including the shared cinema steps',()=>{
  for(const id of [64,65,899,1134,1462,1748,7469]){
    const d=w.doors[id]
    assert.equal(w.near(d.x,d.z,.6,'doors').filter(p=>p===d).length,1)
    for(let i=.86;i<=3.83;i+=.107){
      const x=d.x+d.nx*i,z=d.z+d.nz*i
      assert.equal(w.blocked(x,z,.8),false,id+' at '+i)
    }
    const s=d.landing
    if(!s)continue
    for(let i=.954;i<s.depth;i+=.173){
      const x=d.x+d.nx*i,z=d.z+d.nz*i
      assert.equal(w.steps(x,z),s)
      if(i<s.start)assert.equal(w.floor(x,z),s.height)
      assert.ok(w.blocked(x,z,.5,0,true))
    }
  }
  assert.equal(w.doors[64].landing,w.doors[65].landing)
  assert.equal(w.doors[1748].tenants.length>=6,true)
  const p=plaza.at(10.47,1.356)
  assert.ok(w.blocked(p.x,p.z,.25))
})
test('Registry rotunda has a walkable undercroft, 8 supports and 3.1 m clearance',()=>{
  const b=w.sites.venues.registry
  assert.equal(b.columns.length,8)
  for(const p of b.columns)assert.ok(w.blocked(p.x,p.z,.21))
  for(let u=8.67;u<13.14;u+=.122){
    const p=registry.at(u,-8.042)
    assert.ok(!w.blocked(p.x,p.z,.372))
    assert.equal(w.clearance(p.x,p.z,0),3.1)
    assert.ok(!w.solid(p.x,2.95,p.z))
    assert.ok(w.solid(p.x,3.28,p.z))
  }
})
test('Gallery tunnel is clear for its full length and its arched ceiling catches high rays',()=>{
  for(let d=-18.51;d<1.37;d+=.138){
    const {u,r}=artTunnel(d),p=art.at(u,d)
    assert.ok(!w.blocked(p.x,p.z,1.95))
    assert.ok(!w.solid(p.x,3.68,p.z))
    const y=w.clearance(p.x,p.z,0)
    assert.ok(Math.abs(y-3.8-.913*r)<.001)
    assert.ok(w.solid(p.x,y+.057,p.z))
    assert.ok(!w.solid(p.x,y-.053,p.z))
    for(const k of [-1,1]){
      const outside=art.at(u+k*(r+.214),d)
      assert.ok(w.blocked(outside.x,outside.z,.12))
      const inner=art.at(u+k*r*.861,d)
      const height=w.clearance(inner.x,inner.z,0)
      assert.ok(height<y-.372&&height>3.826)
      assert.ok(w.solid(inner.x,height+.134,inner.z))
      assert.ok(!w.solid(inner.x,height-.134,inner.z))
    }
  }
  assert.equal(w.sites.civicLamps.filter(p=>p.artLamp).length,3*artLamps.length)
})
test('Gallery turns a clockwork figure through real recesses, closes and handles skips',()=>{
  for(let h=0;h<24;h++){
    const p=donkeyPhase(h*60+1.25)
    assert.equal(p,h>=8&&h<=22?.5:-1)
    assert.equal(donkeyPhase(h*60+artDial.duration),-1)
  }
  const scene=new Scene(),model=landmarks(scene,w)
  model.update(artDial,719.997,3)
  const animal=scene.getObjectByName('Галерея · ослик'),doors=scene.getObjectByName('Галерея · створки')
  assert.ok(!animal.visible&&doors.visible)
  let last=-Infinity
  for(let t=720.391;t<722.15;t+=.071){
    model.update(artDial,t,t)
    assert.ok(!doors.visible&&animal.visible)
    const u=(animal.position.x-art.x)*art.c+(animal.position.z-art.z)*art.s
    assert.ok(u>last)
    last=u
  }
  model.update(artDial,946.52,191)
  assert.ok(!animal.visible&&doors.visible)
  model.update(artDial,481.25,2)
  assert.ok(!doors.visible&&animal.visible)
  model.update(art.at(628,0),481.26,3)
  assert.ok(scene.getObjectByName('Национальная художественная галерея · вдали'))
  assert.ok(!scene.getObjectByName('Галерея · ослик'))
  model.dispose()
})
test('Unique frontage batches have finite positions and no duplicated entrance sign',()=>{
  for(const b of Object.values(w.sites.venues)){
    for(const detail of [true,false]){
      const district=new District(w)
      building(district,b,detail)
      assert.ok(district.batches.size)
      for(const batch of district.batches.values()){
        assert.ok(batch.pos.every(Number.isFinite),b.id+' position')
        assert.ok(batch.tex.every(Number.isFinite),b.id+' mapping')
      }
      for(const d of b.doors)if(d.tenants[0]?.name){
        const same=district.signs.filter(s=>s[0]===d.tenants[0].name)
        assert.ok(same.length<=1)
      }
    }
  }
})
