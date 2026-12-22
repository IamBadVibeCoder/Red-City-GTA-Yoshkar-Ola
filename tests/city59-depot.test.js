import test from 'node:test'
import assert from 'node:assert/strict'
import {World,dist} from '../src/geo/index.js'
import {approachPath} from '../src/geo/walk.js'
import {directory,targetFor} from '../src/geo/places.js'
import {District} from '../src/render/buildings.js'
import {Run} from '../src/run.js'
import {warmRooms} from '../src/venue-loader.js'
import {updatedEntrance} from '../src/room-snapshot.js'
import {gradedBuilding} from '../src/render/grade-buildings.js'
import data from '../public/data/world.json' with {type:'json'}

const w=new World(data),main=w.doors[2345],outside=w.sites.komsomol59.east
const t=main.tenants[0]
const game=(mobile,saved={})=>{
  const g=new Run({world:w,mobile,settings:{quality:0,auto:false},hint(){},sound:{fx(){},speak(){},stopVoice(){}}})
  g.load(true,saved)
  g.day=4
  g.minutes=689
  return g
}
await warmRooms()


test('Волкова, 107 — два выхода одного депо, центральный объём и низкие крылья',()=>{
  const b=main.b
  assert.equal(outside.alternate,main.id)
  assert.equal(w.blocked(outside.x,outside.z,.45),false)
  assert.ok(Math.abs(dist(outside,outside.retailEntry.p)-.84)<1e-8)
  assert.ok(dist(outside.stairs.at(0,0),outside.retailEntry.p)<1e-8)
  assert.equal(main.id,2345)
  assert.equal(main.b,outside.b)
  assert.equal(main.b.addr,'улица Волкова, 107')
  assert.equal(main.x,382.817)
  assert.equal(main.z,-275.399)
  assert.equal(outside.retailEntry.door,main)
  assert.equal(outside.retailEntry.tenant,t)
  assert.equal(t.type,'fire_station')
  assert.equal(w.pois.filter(q=>q===t).length,1)
  assert.deepEqual(b.volumes.map(v=>v.h),[16.1,5.49,5.49])
  assert.deepEqual(b.volumes.map(v=>v.doors.map(d=>d.id)),[[],[outside.id],[main.id]])
  assert.equal(directory(w).filter(a=>a.label===t.name&&a.door===main).length,1)
  for(const d of [main,outside,w.doors[432]]){
    assert.ok(approachPath(w,d)?.path.length>=2)
    const p=targetFor(w,{door:d},main),y=w.floor(p.x,p.z,d.stairs.height)
    assert.ok(dist(p,d)<2.87)
    assert.ok(!w.blocked(p.x,p.z,.47,y))
  }
})

test('У бывших входов общежития и Агропроекта меняется только выход из интерьера',()=>{
  for(const [id,x,z]of [[432,82.43,-621.207],[378,419.868,-736.126]]){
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
  assert.ok(w.doors[432].nz>.93)
  assert.deepEqual([5715,5716].map(i=>w.doors[i].porch.stairNo),[1,2])
  assert.deepEqual([5715,5716].map(i=>w.doors[i].porch.i),[0,2])
  for(const id of [7908,810,736,10500,10501,30063])for(const detail of [false,true]){
    const g=new District(w)
    gradedBuilding(g,w.buildings[id],detail)
    const a=[...g.batches.values()]
    assert.ok(a.some(q=>q.pos.length>36),id)
    assert.ok(a.every(q=>q.pos.every(Number.isFinite)&&q.rgb.every(Number.isFinite)&&q.tex.every(Number.isFinite)),id)
    if(id===736&&detail)assert.ok(g.signs.some(s=>s[0]==='АГРОПРОЕКТ'))
  }
})
test('Депо и общежитие — подъём по лестнице, сохранение и выход через каждую дверь на ПК и телефоне',a=>{
  let frames=0
  for(const d of [main,outside,w.doors[432]])for(const mobile of [false,true]){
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
    const other=d===main?outside:d===outside?main:null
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
