import test from 'node:test'
import assert from 'node:assert/strict'
import {w,dist,open,headroom,stream,walkers} from '../tools/city41/access-core.mjs'
import {World} from '../src/geo/index.js'
import {directory} from '../src/geo/places.js'
import {edge} from '../src/geo/blocks.js'
import {boulevardEntries} from '../src/geo/chavayna61.js'
import {approachPath} from '../src/geo/walk.js'
import {District} from '../src/render/buildings.js'
import {gradedBuilding} from '../src/render/grade-buildings.js'
import {insideCar} from '../src/life/math.js'
import {Run} from '../src/run.js'
import {warmRooms} from '../src/venue-loader.js'
import {updatedEntrance} from '../src/room-snapshot.js'
import {readFileSync} from 'node:fs'

const homes=boulevardEntries.map(([id])=>w.buildings[id])
const doors=homes.flatMap(b=>b.doors.filter(d=>d.porch?.suburb==='chavayna61'))

test('На бульваре Чавайна и Волкова восемь новых дверей. Советская, 127 и Чавайна, 34 имеют общую нумерацию',()=>{
  const counts=new Map()
  assert.equal(doors.length,15)
  const original=w.doors[2690]
  assert.equal(original.b.id,7912)
  assert.ok(!original.porch.estimated&&!original.porch.stairNo)
  for(const d of doors){
    const addr=d.porch.lobbyAddress||d.b.addr
    if(!counts.has(addr))counts.set(addr,[])
    counts.get(addr).push(d.porch.stairNo)
  }
  for(const [address,n]of [['улица Волкова, 134',2],['бульвар Чавайна, 41',3],['бульвар Чавайна, 35',2],['бульвар Чавайна, 45А',2],['бульвар Чавайна, 44',3],['бульвар Чавайна, 34',3]])
    assert.deepEqual(counts.get(address)?.sort(),Array.from({length:n},(_,i)=>i+1),address)
  const expected=[[5719,2,1],[4005,0,1],[4006,0,3],[4185,7,1],[5717,0,1],[5718,0,2],[4010,1,3]]
  for(const [id,i,n]of expected){
    const d=w.doors[id]
    assert.equal(d.porch.i,i)
    assert.equal(d.porch.stairNo,n)
  }
  assert.equal(w.sites.chavayna61.count,8)
  for(const d of doors){
    const p=d.porch
    assert.ok(dist(p,edge(d.b.p,p.i).point(p.u))<.002)
    assert.ok(dist(d,edge(d.b.p,p.i).point(p.u,.956))<.002)
    const {path}=approachPath(w,d),last=path.at(-1)
    assert.ok((last.x-d.x)*d.nx+(last.z-d.z)*d.nz>0,d.id)
    if(d.b.volumes)assert.equal(d.b.volumes.filter(b=>b.doors.includes(d)&&b.porches.includes(p)).length,1)
  }
  for(const id of [372,373,374,375,446,447,1100,7463])assert.ok(w.doors[id].tenants.length)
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
    const legacy=d.id<w.sites.chavayna61.first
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
