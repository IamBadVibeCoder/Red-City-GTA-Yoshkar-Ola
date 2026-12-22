import test from 'node:test'
import assert from 'node:assert/strict'
import {w,dist,open,headroom,stream,walkers} from '../tools/city41/access-core.mjs'
import {World} from '../src/geo/index.js'
import {directory} from '../src/geo/places.js'
import {edge} from '../src/geo/blocks.js'
import {pervomayskayaProfiles} from '../src/geo/pervomayskaya57.js'
import {approachPath} from '../src/geo/walk.js'
import {District} from '../src/render/buildings.js'
import {gradedBuilding} from '../src/render/grade-buildings.js'
import {insideCar} from '../src/life/math.js'
import {Run} from '../src/run.js'
import {warmRooms} from '../src/venue-loader.js'
import {updatedEntrance} from '../src/room-snapshot.js'
import {readFileSync} from 'node:fs'

const homes=pervomayskayaProfiles.map(([id])=>w.buildings[id])
const doors=homes.flatMap(b=>b.doors.filter(d=>d.porch?.suburb==='pervomayskaya57'))

test('Первомайская, 77, 81, 84 и 87. Сквозная нумерация на Пролетарской и повороте торца 77',()=>{
  const offices=homes.slice(0,2).flatMap(b=>b.porches)
  assert.deepEqual(offices.map(p=>p.stairNo).sort((a,b)=>a-b),[1,2,3,4])
  assert.deepEqual(doors.filter(d=>d.b.id===29880).sort((a,b)=>a.porch.stairNo-b.porch.stairNo).map(d=>d.porch.i),[1,1,2,2,2,2])
  assert.equal(w.sites.pervomayskaya57.count,6)
  assert.equal(doors.length,14)
  for(const d of doors){
    const p=d.porch
    assert.ok(dist(p,edge(d.b.p,p.i).point(p.u))<.002)
    assert.ok(dist(d,edge(d.b.p,p.i).point(p.u,.956))<.002)
    const {path}=approachPath(w,d),last=path.at(-1)
    assert.ok((last.x-d.x)*d.nx+(last.z-d.z)*d.nz>0,d.id)
    if(d.b.volumes)assert.equal(d.b.volumes.filter(b=>b.doors.includes(d)&&b.porches.includes(p)).length,1)
  }
  for(const id of [1789,199,200,7556,2198,2200,7497,7725])assert.ok(w.doors[id].tenants.length)
})

test('Этажи в двух уровнях детализации, таблички всех 14 дверей по одному разу',()=>{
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
    const legacy=d.id<w.sites.pervomayskaya57.first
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
