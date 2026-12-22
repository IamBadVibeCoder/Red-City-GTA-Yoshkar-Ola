import {roofAt,climbGeometry} from '../src/geo/climb-geometry.js'
import test from 'node:test'
import assert from 'node:assert/strict'
import {w,dist,open,headroom,stream,walkers} from '../tools/city41/access-core.mjs'
import {World} from '../src/geo/index.js'
import {directory} from '../src/geo/places.js'
import {edge} from '../src/geo/blocks.js'
import {redArmyEntries} from '../src/geo/red-army58.js'
import {approachPath} from '../src/geo/walk.js'
import {District} from '../src/render/buildings.js'
import {gradedBuilding} from '../src/render/grade-buildings.js'
import {insideCar} from '../src/life/math.js'
import {Run} from '../src/run.js'
import {warmRooms} from '../src/venue-loader.js'
import {updatedEntrance} from '../src/room-snapshot.js'
import {readFileSync} from 'node:fs'

const homes=redArmyEntries.map(([id])=>w.buildings[id])
const doors=homes.flatMap(b=>b.doors.filter(d=>d.porch?.suburb==='redArmy58'))

test('У двух смежных номеров 100 и 102 разные адреса входа за поворотом стены',()=>{
  const count=id=>w.buildings[id].porches.map(p=>p.stairNo).sort((a,b)=>a-b)
  assert.deepEqual(count(818),[1,2,3,4])
  assert.deepEqual(count(221),[1,2,3,4])
  assert.deepEqual(count(5734),[1,2,3,4,5,6])
  assert.deepEqual(count(7842),[1,2,3])
  assert.deepEqual(count(798),[1,2,3,4])
  assert.deepEqual(count(29901),[1,2,3,4,5,6])
  assert.deepEqual(count(90),[1,7])
  const seventh=doors.find(d=>d.b.id===90&&d.porch.stairNo===7)
  assert.equal(seventh.porch.lobbyAddress,'Первомайская улица, 100')
  assert.equal(w.doors[2944].porch.i,3)
  assert.equal(w.sites.redArmy58.count,9)
  assert.equal(doors.length,29)
  for(const d of doors){
    const p=d.porch
    assert.ok(dist(p,edge(d.b.p,p.i).point(p.u))<.002)
    assert.ok(dist(d,edge(d.b.p,p.i).point(p.u,.956))<.002)
    const {path}=approachPath(w,d),last=path.at(-1)
    assert.ok((last.x-d.x)*d.nx+(last.z-d.z)*d.nz>0,d.id)
    if(d.b.volumes)assert.equal(d.b.volumes.filter(b=>b.doors.includes(d)&&b.porches.includes(p)).length,1)
  }
  for(const id of [440,2221,2223,1087,882,885,886])assert.ok(w.doors[id].tenants.length)
})

test('Этажи в двух уровнях детализации, таблички всех входов по одному разу',()=>{
  for(const b of homes)for(const detail of [false,true]){
    const g=new District(w)
    gradedBuilding(g,b,detail)
    let size=0
    for(const {pos} of g.batches.values()){
      assert.ok(pos.every(Number.isFinite),b.id)
      size+=pos.length
    }
    assert.ok(size>1000&&size<520000,[b.id,detail,size])
    if(detail)for(const d of doors.filter(d=>d.b===b))
      assert.equal(g.signs.filter(s=>s[0]==='ПОДЪЕЗД '+d.porch.stairNo).length,1,d.id)
  }
})

test('Из каждого подъезда можно выйти к проезду. Прежняя квартира восстанавливается на телефоне и ПК',async()=>{
  await walkers()
  await warmRooms()
  const old=new World(JSON.parse(readFileSync(new URL('../public/data/world.json',import.meta.url))),{frontier:null}),places=directory(w)
  const game=(world,mobile)=>new Run({world,mobile,settings:{quality:0,auto:false},hint(){},sound:{fx(){},speak(){},stopVoice(){}}})
  for(const d of doors){
    const cars=w.parking.filter(c=>dist(c,d)<80).map(c=>({...c,variant:2}))
    const {path,road}=approachPath(w,d)
    assert.ok(road&&path.length>1,d.id)
    for(let i=1;i<path.length;i++){
      const a=path[i-1],z=path[i],n=Math.ceil(dist(a,z)/.125)
      for(let j=0;j<=n;j++){
        const p={x:a.x+(z.x-a.x)*j/n,z:a.z+(z.z-a.z)*j/n}
        stream(p)
        assert.ok(!cars.some(c=>insideCar(p,c,.86)),d.id)
        const h=w.floor(p.x,p.z)
        assert.ok(open(p,h)&&headroom(p,h,.33)>1.82,d.id)
      }
    }
    assert.ok(places.some(p=>p.door===d),d.id)
    const legacy=d.id<w.sites.redArmy58.first
    if(legacy)assert.equal(old.doors[d.id].b.id,d.b.id)
    for(const mobile of [false,true]){
      const world=legacy?old:w,src=world.doors[d.id],g=game(world,mobile)
      g.load(true,{})
      g.money=17214
      const x=src.x+.82*src.nx,z=src.z+.82*src.nz
      Object.assign(g.player,{x,z,speed:0,ground:world.floor(x,z)})
      g.fixtures.refresh(g.player)
      assert.equal(g.interaction?.[2]?.id,d.id,'вход '+d.id)
      g.action()
      assert.equal(g.door?.id,d.id)
      g.save()
      const saved=JSON.parse(JSON.stringify(g.runs))
      assert.equal(updatedEntrance(w,saved.explore).interior.id,d.id)
      const r=game(w,mobile)
      r.load(true,saved)
      assert.equal(r.door?.id,d.id)
      assert.equal(r.money,g.money)
      r.leave()
      assert.ok(dist(r.player,d)<3.2,d.id)
      r.fixtures.refresh(r.player)
      assert.equal(r.interaction?.[2]?.id,d.id,'повторный вход '+d.id)
    }
  }
})

test('Две линии низких витрин и пять секций Первомайской, 100 сохраняют внешний контур и раздельные крыши',()=>{
  const b=w.buildings[29901]
  assert.deepEqual(b.volumes.map(v=>v.levels),[1,1,8,6,5,6,10])
  const remains=Array.from({length:b.p.length/2},(_,i)=>edge(b.p,i).length)
  const area=p=>p.reduce((a,x,i)=>i%2?a:a+x*(p[(i+3)%p.length]-p[(i+p.length-1)%p.length]),0)/2
  assert.ok(Math.abs(area(b.p)-b.volumes.reduce((a,v)=>a+area(v.p),0))<.002)
  for(const [k,v]of b.volumes.entries())for(const [i,index]of v.outerWall.entries()){
    if(index<0)continue
    const e=edge(v.p,i),parent=edge(b.p,index)
    remains[index]-=e.length
    const {x,z}=e.point(e.length/2,-.12)
    assert.ok(e.nx*parent.nx+e.nz*parent.nz>.99999)
    assert.ok(w.solid(x,v.h-.13,z),[k,i])
    assert.ok(!w.solid(x,v.h+.178,z),[k,i])
    if(v.levels===1){
      const deck=roofAt({world:w},x,z)
      assert.equal(deck.id,'roof_29901_'+k)
      assert.equal(deck.top,v.h+.012)
      assert.ok(climbGeometry({world:w},x,z,.5).includes(deck))
    }
  }
  assert.ok(remains.every(n=>Math.abs(n)<.002))
})
