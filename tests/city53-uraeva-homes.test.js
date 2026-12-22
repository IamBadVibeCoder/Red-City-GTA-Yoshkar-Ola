import {test} from 'node:test'
import assert from 'node:assert/strict'
import {World,dist} from '../src/geo/index.js'
import {directory} from '../src/geo/places.js'
import {Run} from '../src/run.js'
import {updatedEntrance} from '../src/room-snapshot.js'
import {warmRooms} from '../src/venue-loader.js'
import data from '../public/data/world.json' with {type:'json'}

const old=new World(data,{frontier:null}),w=new World(data)
const ids=[6150,6151,w.sites.uraeva53.first,6152,6153,6154]

test('Бульвар Ураева, 14. Шесть подъездов со двора с запада от №6 до №1',()=>{
  const b=w.buildings[13166]
  assert.deepEqual([b.year,b.levels,b.structure,b.porches.length],[2014,9,'brick',6])
  assert.equal(w.sites.uraeva53.count,1)
  const positions=[10.34,29.69,48.87,69.26,88.96,107.62]
  for(const [j,id] of ids.entries()){
    const d=w.doors[id],p=d.porch
    assert.deepEqual([d.b.id,p.stairNo,p.i,p.u],[13166,j+1,1,positions[j]])
    assert.ok(d.nz<-.94&&d.nx>.31)
    assert.equal(w.nearest(d.x,d.z,18).s.id,41212)
    assert.equal(w.sites.courtyardSteps.find(s=>s.porch===p)?.count,2)
  }
})

test('Ураева, 14. Сохранения всех пяти старых подъездов совместимы и в шестой можно вернуться',async()=>{
  await warmRooms()
  const places=directory(w)
  const game=(world,mobile)=>new Run({world,mobile,settings:{quality:0,auto:false},hint(){},sound:{fx(){},speak(){},stopVoice(){}}})
  for(const mobile of [false,true])for(const id of ids){
    const target=w.doors[id]
    assert.ok(places.some(p=>p.door===target))
    for(const source of id===ids[2]?[w]:[old,w]){
      const g=game(source,mobile),d=source.doors[id]
      g.load(true,{})
      g.money=24863
      const x=d.x+d.nx*.82,z=d.z+d.nz*.82
      Object.assign(g.player,{x,z,speed:0,ground:source.floor(x,z)})
      g.fixtures.refresh(g.player)
      assert.equal(g.interaction?.[2]?.id,id,'outside '+id)
      g.action()
      assert.equal(g.door?.id,id)
      g.save()
      const saved=JSON.parse(JSON.stringify(g.runs))
      assert.equal(updatedEntrance(w,saved.explore).interior.id,id)
      const r=game(w,mobile)
      r.load(true,saved)
      assert.equal(r.door?.id,id)
      assert.equal(r.money,g.money)
      assert.ok(r.room?.home)
      r.leave()
      assert.ok(dist(r.player,target)<3.2)
    }
  }
})

test('Цоколь и лоджии Ураева 14 имеют конечные координаты, по шесть читаемых номеров подъездов',async()=>{
  const {District}=await import('../src/render/buildings.js')
  const {gradedBuilding}=await import('../src/render/grade-buildings.js')
  const {edge}=await import('../src/geo/blocks.js')
  const b=w.buildings[13166]
  for(const detail of [false,true]){
    const g=new District(w)
    gradedBuilding(g,b,detail)
    let size=0
    for(const {pos} of g.batches.values()){
      assert.ok(pos.every(Number.isFinite))
      size+=pos.length
    }
    assert.ok(size<220000&&size>10000,size)
    if(detail)for(let i=1;i<=6;i++)
      assert.equal(g.signs.filter(s=>s[0]==='ПОДЪЕЗД '+i).length,1)
  }
  for(const d of b.doors){
    const p=edge(b.p,d.porch.i).point(d.porch.u,4.35)
    assert.equal(w.courtSurface(p.x,p.z),'stone')
    assert.ok(!w.blocked(p.x,p.z,.41))
  }
})
