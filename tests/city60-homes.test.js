import test from 'node:test'
import assert from 'node:assert/strict'
import {World,dist} from '../src/geo/index.js'
import {District} from '../src/render/buildings.js'
import {Run} from '../src/run.js'
import {warmRooms} from '../src/venue-loader.js'
import {updatedEntrance} from '../src/room-snapshot.js'
import {gradedBuilding} from '../src/render/grade-buildings.js'
import data from '../public/data/world.json' with {type:'json'}


import {chekhovaProfiles} from '../src/geo/chekhova60.js'
import {styleFor} from '../src/render/district.js'
const w=new World(data)
const game=(mobile,saved={})=>{
  const g=new Run({world:w,mobile,settings:{quality:0,auto:false},hint(){},sound:{fx(){},speak(){},stopVoice(){}}})
  g.load(true,saved)
  g.day=4
  g.minutes=689
  return g
}
await warmRooms()


test('Чехова, 55 и 57 — сохранены адреса, кирпичная кладка и объём первого этажа',()=>{
  const a=w.buildings[29712],b=w.buildings[30825]
  assert.equal(a.levels,9)
  assert.equal(b.levels,8)
  for(const v of [a,b,...b.volumes]){
    assert.equal(v.structure,'brick')
    assert.equal(styleFor(v).panel,false)
  }
  const first=w.sites.chekhova60.first
  assert.equal(w.sites.chekhova60.count,4)
  assert.deepEqual(b.volumes.map(v=>v.levels),[8,1])
  assert.deepEqual(b.volumes[0].doors.map(d=>d.id),[2466])
  assert.deepEqual(b.volumes[1].doors.map(d=>d.id),[first,first+1])
  assert.ok(w.doors[2466].tenants.some(t=>t.name==='Чижик'))
  for(const [id,address,levels,,rows]of chekhovaProfiles){
    const b=w.buildings[id]
    assert.equal(b.addr,address)
    assert.equal(b.levels,levels)
    assert.equal(b.porches.length,rows.length)
    for(const [j,[i,u,key]]of rows.entries()){
      const d=b.doors.find(d=>d.porch?.stairNo===j+1)
      if(key!==null)assert.equal(d.id,key)
      assert.equal(d.porch.i,i)
      assert.equal(d.porch.u,u)
      assert.equal(d.porch.suburb,'chekhova60')
    }
  }
})

test('У общежития МарГУ на Эшпая, 130 меняется только выход из интерьера',()=>{
  for(const [id,x,z]of [[102,-350.91,-928.674]]){
    const d=w.doors[id],{name,type}=d.tenants[0]
    const location={x,z},saved={location,interior:{id,x,z,name,type},money:8211}
    const moved=updatedEntrance(w,saved)
    assert.equal(moved.interior.id,d.id)
    assert.ok(dist(moved.interior,d)<.01)
    assert.ok(dist(moved.location,d)<1.17)
    assert.equal(moved.money,saved.money)
    const free={location,money:saved.money}
    assert.equal(updatedEntrance(w,free),free)
  }

  for(const id of [29712,30825,5837,136,29713,29714])for(const detail of [false,true]){
    const g=new District(w)
    gradedBuilding(g,w.buildings[id],detail)
    const a=[...g.batches.values()]
    assert.ok(a.some(q=>q.pos.length>36),id)
    assert.ok(a.every(q=>q.pos.every(Number.isFinite)&&q.rgb.every(Number.isFinite)&&q.tex.every(Number.isFinite)),id)
    if(id===30825&&detail)assert.ok(g.signs.some(s=>s[0]==='Чижик'))
  }
})
test('Общежитие МарГУ — подъём по ступеням, сохранение и выход на ПК и телефоне',a=>{
  let frames=0
  for(const d of [w.doors[102]])for(const mobile of [false,true]){
    const g=game(mobile),p=g.player,dt=mobile?1/30:1/60
    const tenant=d.retailEntry?.tenant||d.tenants[0],s=d.stairs
    const foot=s.at(0,s.depth+.49)
    Object.assign(p,{...foot,car:null,ground:0,y:0,speed:0})
    const dest=s.at(0,.92)
    for(let i=0;i<500&&dist(p,dest)>.088;i++){
      const prev=p.ground
      g.cameraYaw=Math.atan2(dest.x-p.x,p.z-dest.z)
      g.step(dt,mobile?{forward:.83,runBlend:.21}:{forward:1})
      frames++
      assert.ok(!p.climb&&!p.y&&Math.abs(prev-p.ground)<.145,d.id+' шаг '+i)
    }
    assert.ok(dist(p,dest)<.158,d.id+' '+[p.x,p.z,p.ground])
    assert.equal(g.interaction?.[2]?.id,d.id)
    g.action()
    assert.ok(g.room&&g.tenant===tenant)
    const other=null
    assert.ok(g.otherExit===other)
    g.save()
    const resumed=game(mobile,JSON.parse(JSON.stringify(g.runs)))
    assert.equal(resumed.door?.id,d.id)
    assert.ok(resumed.tenant===tenant&&resumed.otherExit===other)
    resumed.leave(true,false,other)
    assert.ok(dist(resumed.player,other||d)<3&&!resumed.room)
    assert.ok(!w.blocked(resumed.player.x,resumed.player.z,.362,resumed.player.ground))
    g.leave()
    assert.ok(dist(g.player,d)<3)
  }
  a.diagnostic(JSON.stringify({frames}))
})
