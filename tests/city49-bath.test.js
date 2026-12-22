import {test} from 'node:test'
import assert from 'node:assert/strict'
import {PerspectiveCamera} from 'three'
import {World,dist} from '../src/geo/index.js'
import {approachPath} from '../src/geo/walk.js'
import {trackWood} from '../src/geo/wood.js'
import {shoeSurface} from '../src/geo/shoe-surface.js'
import {Run} from '../src/run.js'
import {warmRooms} from '../src/venue-loader.js'
import {makeRoom} from '../src/indoors/index.js'
import {Cast} from '../src/render/people.js'
import archive from '../public/data/world.json' with {type:'json'}
import frontier from '../public/data/frontier42.json' with {type:'json'}
import actors from '../public/actors-v6.json' with {type:'json'}

const w=new World(archive,{frontier}),d=w.doors[295],t=d.tenants[0]
await warmRooms()

test('Баня № 4 · кафель, объявление, физический проход из тамбура и обратная дорога от кассы',()=>{
  const r=makeRoom(d,t)
  try{
    assert.equal(r.profile.code,'gsb10')
    assert.ok(r.width*r.depth<r.footprint)
    assert.equal(r.clerk.clerkName,'Кассир')
    assert.equal(shoeSurface({room:r,tenant:t},r.start,0,r.start.z),'tile')
    assert.equal(r.waiting.length,1)
    assert.ok(r.blocked(r.waiting[0].x,r.waiting[0].z,.26))
    assert.ok(!r.blocked(r.clerk.x,r.clerk.z,.37))
    for(const x of [-.47,0,.47]){
      for(let j=0;j<=190;j++){
        const z=r.exit.z+(r.counter.z-r.exit.z)*j/190
        assert.ok(!r.blocked(x,z,.405),x+', '+z)
      }
    }
    const o=r.objects[0]
    assert.ok(!r.blocked(o.x,o.z,.4))
    assert.match(o.read(),/720 ₽/)
    assert.match(o.read(),/октября/)
    assert.match(o.read(),/июня/)
  }finally{r.dispose()}
  assert.equal(r.scene.children.length,0)
})
test('Баня № 4 · отражение со стороны входа, за стеной и за стеклом скрыто',()=>{
  const r=makeRoom(d,t),m=r.mirror,cast=new Cast(actors)
  assert.ok(m.front&&!r.blocked(m.pose.x,m.pose.z,.39))
  const n={role:'Даня',hp:100,...m.pose,speed:0},group=cast.create(n)
  const camera=new PerspectiveCamera(m.fov,2,.03,100)
  camera.position.copy(m.camera)
  camera.lookAt(m.target.x,m.target.y,m.target.z)
  camera.updateMatrixWorld()
  cast.pose(group,n,1,1/60)
  m.reflect(group,camera)
  const mesh=r.scene.getObjectByName('Отражение в тамбуре')
  assert.ok(mesh?.visible)
  assert.equal(mesh.skeleton,group.userData.rig.skeleton)
  group.position.z=m.z-.81
  m.reflect(group,camera)
  assert.ok(!mesh.visible)
  group.position.z=m.pose.z
  camera.position.z=m.z-.33
  m.reflect(group,camera)
  assert.ok(!mesh.visible)
  r.dispose()
  assert.equal(mesh.parent,null)
  cast.dispose(group)
})
test('Баня № 4 · с тротуара к расписанию и кассе, покупка по тарифу и возврат, клавиатура и стик',t=>{
  let frames=0
  for(const mobile of [false,true]){
    const g=new Run({world:w,mobile,settings:{quality:0,auto:false},hint(){},sound:{fx(){},speak(){},stopVoice(){}}})
    g.load(true,{})
    g.day=1
    g.minutes=14*60
    const p=g.player,path=approachPath(w,d).path,a=path.at(-1),dt=mobile?1/30:1/60
    Object.assign(p,{...a,ground:w.floor(a.x,a.z),car:null,speed:0,y:0,vy:0})
    trackWood(w,p)
    g.fixtures.refresh(p)
    g.ui={counter(){g.transaction()}}
    function walk(q){
      const n=Math.ceil((dist(p,q)+2.17)/(dt*1.912))
      for(let i=0;i<n&&dist(p,q)>.107;i++){
        g.cameraYaw=Math.atan2(q.x-p.x,p.z-q.z)
        const from=p.ground,keys=mobile?{forward:.79,runBlend:.34}:{forward:1}
        if(g.room)g.step(dt,keys)
        else g.go(dt,keys)
        frames++
        assert.ok(Math.abs(from-p.ground)<.28&&!p.climb&&!p.y)
      }
      assert.ok(dist(p,q)<.11,'цель '+[q.x,q.z]+' игрок '+[p.x,p.z])
    }
    for(const q of [...path].reverse())walk(q)
    assert.equal(g.interaction?.[2]?.id,d.id)
    g.action()
    assert.equal(g.door,d)
    assert.equal(g.till,d.tenants[0].savedTill)
    walk({x:0,z:-1.278})
    walk(g.room.objects[0])
    assert.equal(g.interaction?.[1],'look')
    walk(g.room.counter)
    assert.equal(g.interaction?.[1],'counter')
    g.money=719
    p.hp=14
    g.action()
    assert.equal(g.money,719)
    assert.equal(p.hp,14)
    g.money=1450
    g.action()
    assert.equal(g.money,730)
    assert.equal(p.hp,94)
    walk(g.room.exit)
    assert.equal(g.interaction?.[1],'exit')
    g.action()
    assert.ok(!g.room&&dist(p,d)<3.7)
    for(const q of path.slice(1))walk(q)
  }
  t.diagnostic(frames+' кадров')
})
test('Баня № 4 · прежний вход и сохранение на месте новой перегородки',()=>{
  const make=s=>{
    const g=new Run({world:w,mobile:true,settings:{quality:0,auto:false},hint(){},sound:{fx(){},speak(){},stopVoice(){}}})
    g.load(true,s)
    return g
  }
  const g=make({})
  Object.assign(g.player,{x:d.x+d.nx,z:d.z+d.nz,car:null})
  g.money=3479
  g.enter(d,t)
  const till=g.till
  g.save()
  const save=JSON.parse(JSON.stringify(g.runs))
  g.leave()
  const p={x:1.75,z:.375,yaw:0,ground:0}
  Object.assign(save.explore.interior,{x:3493.91,z:453.754,position:p})
  const restored=make(save)
  assert.equal(restored.door?.id,295)
  assert.equal(restored.till,till)
  assert.equal(restored.money,3479)
  assert.ok(restored.room.blocked(p.x,p.z,.31))
  assert.ok(!restored.room.blocked(restored.player.x,restored.player.z,.38))
  restored.leave()
  assert.ok(dist(restored.player,d)<3.7)
})
