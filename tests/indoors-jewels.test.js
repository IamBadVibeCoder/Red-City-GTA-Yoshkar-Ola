import {test} from 'node:test'
import assert from 'node:assert/strict'
import {World} from '../src/geo/index.js'
import {makeRoom} from '../src/indoors/index.js'
import {Run} from '../src/run.js'
import {sightCase} from '../src/raid.js'
import {Vector3} from 'three'
import {Cast} from '../src/render/people.js'
import library from '../public/actors-v6.json' with {type:'json'}
import archive from '../public/data/world.json' with {type:'json'}
const world=new World(archive)
const shards='Осколки витрины'

test('Two individual shop fronts and independent display cases retain a wide path to the counter',()=>{
  let total=0
  for(const d of world.doors)for(const t of d.tenants){
    if(!['jewelry','pawnbroker','watchmaker'].includes(t.type))continue
    const r=makeRoom(d,t)
    if(d.id===341)assert.equal(r.profile.jewel,'soviet')
    else if(d.id===347&&t.type==='jewelry'){
      assert.equal(t.name,'585 Золотой')
      assert.equal(r.profile.jewel,'may')
    }else if(d.id===347){
      assert.equal(t.type,'pawnbroker')
      assert.equal(t.name,'Ломбард 585 Золотой')
      assert.equal(r.profile.jewel,undefined)
    }
    else assert.equal(r.profile.jewel,undefined)
    assert.equal(r.cases.length,2)
    for(let z=r.counter.z;z<r.exit.z;z+=.075)assert.ok(!r.blocked(0,z,.33))
    assert.ok(!r.scene.getObjectByName(shards))
    for(const c of r.cases){
      assert.ok(!r.blocked(c.x-c.side*.89,c.z,.32))
      assert.equal(c.shatter(r.counter),true)
      assert.equal(c.shatter(r.counter),false)
      assert.equal(c.taken,false)
      c.breakOpen()
      assert.ok(c.taken)
    }
    const parts=r.scene.children.filter(n=>n.name===shards)
    assert.equal(parts.length,2)
    for(let i=0;i<60;i++)r.update(1/30,r.start,940)
    assert.ok(r.cases.every(c=>c.move===null))
    for(const m of parts){
      const attr=m.geometry.getAttribute('position')
      assert.equal(attr.count,234)
      let floor=0
      for(let i=0;i<attr.count;i++){
        const y=attr.getY(i)
        if(y<.08)floor++
        assert.ok(y>.001&&y<.93,'settled on floor or tray '+d.id+' '+y)
        assert.ok(Math.abs(m.position.x+attr.getX(i))<r.width/2)
        assert.ok(Math.abs(m.position.z+attr.getZ(i))<r.depth/2)
      }
      assert.ok(floor>0)
    }
    r.dispose()
    assert.equal(r.scene.children.length,0)
    total++
  }
  assert.ok(total>=37)
})

test('Glass follows a repeatable motion at 30, 60 and 120 Hz',()=>{
  const results=[30,60,120].map(rate=>{
    const room=makeRoom(world.doors[341])
    room.cases[0].shatter(room.start)
    for(let i=0;i<rate/3;i++)room.update(1/rate,room.start,960)
    const points=room.scene.getObjectByName(shards).geometry.attributes.position.array.slice()
    room.dispose()
    return points
  })
  assert.deepEqual(results[0],results[1])
  assert.deepEqual(results[0],results[2])
})

test('A shot breaks glass but never collects goods from a distance',()=>{
  const g=new Run({world,mobile:true,settings:{quality:0,aim:true,auto:false},hint(){},sound:{fx(){},speak(){},stopVoice(){}}})
  g.load(true,null)
  const d=world.doors[347]
  g.life.reset()
  Object.assign(g.player,{x:d.x,z:d.z,car:null,speed:0,ground:0})
  g.enter(d,d.tenants[0])
  Object.assign(g.player,g.room.counter)
  g.equip(1)
  g.transaction(true)
  const money=g.money,ammo=g.clip[1]
  assert.equal(g.life.wanted,2)
  const step=(n,fire=false)=>{for(let i=0;i<n;i++)g.step(1/30,{fire})}
  step(15,true)
  assert.equal(g.clip[1],ammo)
  for(const [i,c] of g.room.cases.entries()){
    g.cameraYaw=Math.atan2(c.x-g.player.x,g.player.z-c.z)
    assert.equal(sightCase(g),c)
    step(14,true)
    assert.equal(g.player.trigger,0)
    assert.ok(c.broken&&!c.taken)
    assert.equal(g.clip[1],ammo-i-1)
    assert.equal(g.life.wanted,3)
    assert.equal(g.raid.taken,i)
    assert.equal(g.money,money)
    Object.assign(g.player,{x:c.x-c.side*1.05,z:c.z})
    assert.equal(g.interaction[0],'Забрать с витрины')
    g.action();g.action();step(15)
    assert.ok(c.taken)
    if(g.raid)assert.equal(g.raid.taken,i+1)
    Object.assign(g.player,g.room?.counter)
  }
  step(95)
  assert.equal(g.raid,null)
  assert.equal(g.player.caseReach,null)
  assert.equal(g.money,money+5900)
})

test('The left hand reaches the glass or tray and the right hand clears the edge',()=>{
  const cast=new Cast(library)
  const p={role:'Даня',x:0,z:0,yaw:0,focus:true,hp:100,speed:0}
  const model=cast.create(p)
  for(const height of [.905,1.187,1.28])for(const distance of [.37,.5,.644]){
    const open=height<1,hit=open?.145:.23
    p.caseReach={start:0,walk:0,hit,until:hit+(open?.245:.339),height,distance,open}
    for(let id=1;id<=3;id++){
      cast.pose(model,p,hit,1/30,id)
      model.updateMatrixWorld(true)
      const {handL,handR}=model.userData.bones
      const grip=new Vector3(.024,-.081,0).applyMatrix4(handL.matrixWorld)
      assert.ok(grip.distanceTo(new Vector3(0,height,-distance))<.035)
      const right=new Vector3(-.024,-.081,0).applyMatrix4(handR.matrixWorld)
      assert.ok(right.x>.26&&right.z>-.32,JSON.stringify(right))
    }
  }
  cast.dispose(model)
})
