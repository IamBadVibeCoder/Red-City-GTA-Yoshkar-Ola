import test from 'node:test'
import assert from 'node:assert/strict'
import {World,dist} from '../src/geo/index.js'
import {yards67,oldOzon67} from '../src/geo/medical67.js'
import {edge} from '../src/geo/blocks.js'
import {closedAt} from '../src/geo/opening-hours.js'
import {District} from '../src/render/buildings.js'
import {gradedBuilding} from '../src/render/grade-buildings.js'
import {updatedEntrance} from '../src/room-snapshot.js'
import data from '../public/data/world.json' with {type:'json'}

const w=new World(data)
test('Медицинская. 14 подъездов с номерами, старые ключи и две недостающие двери',()=>{
  const keys=[]
  assert.equal(w.sites.medical67.first,9337)
  for(const [id,address,levels,,rows] of yards67){
    const b=w.buildings[id]
    assert.equal(b.addr,address)
    assert.equal(b.levels,levels)
    assert.equal(b.porches.length,rows.length)
    for(const [j,[side,u,key]] of rows.entries()){
      const d=w.doors[key??(id===1275?9337:9338)]
      assert.equal(d.b.id,id)
      assert.equal(d.porch.stairNo,j+1)
      assert.ok(dist(d,edge(b.p,side).point(u,.956))<.003,d.id)
      assert.ok(w.layers.doors.at(d.x,d.z).includes(d))
      keys.push(d.id)
    }
  }
  assert.equal(new Set(keys).size,14)
})

test('У «Каре» вход с торца. Напротив «Фасоли» пекарня 9Б с отдельным графиком',()=>{
  const points=[617,9339,9340,9341].map(id=>w.doors[id])
  assert.deepEqual(points.map(d=>d.tenants.map(t=>t.name)),[['Ozon','Сайт покупок'],['Каре'],['Фасоль'],['Хлебница']])
  assert.deepEqual(points.map(d=>d.stairs?.count||0),[4,4,1,0])
  assert.equal(points[3].b.addr,'Медицинская улица, 9Б')
  assert.equal(points[3].tenants[0].addr,points[3].b.addr)
  assert.ok(points[2].nx>.99&&points[3].nx<-.99&&points[1].nz<-.99)
  assert.match(points[2].tenants[0].searchAlias,/Авокадо/)
  const closed=(index,t,room=0)=>closedAt({day:3,minutes:t},points[index],points[index].tenants[room])
  assert.ok(!closed(3,480)&&closed(3,479)&&closed(3,1260)&&!closed(2,1260))
  assert.ok(closed(0,525)&&!closed(0,540,1)&&closed(1,1080))
})

test('Перенос Ozon на Медицинской, 9 подхватывает старые сохранения только внутри помещения',()=>{
  const [[id,[x,z,name,type]]]=oldOzon67
  const state={location:{x,z},money:3802,inventory:{'Кофе':2}}
  assert.equal(updatedEntrance(w,state),state)
  const moved=updatedEntrance(w,{...state,interior:{x,z,id,name,type}})
  assert.equal(moved.interior.id,id)
  assert.equal(moved.interior.name,name)
  assert.ok(dist(w.doors[id],moved.interior)<.01)
  assert.ok(dist(w.doors[id],moved.location)<1.21)
  assert.equal(state.money,moved.money)
  assert.deepEqual(state.inventory,moved.inventory)
  assert.equal(updatedEntrance(w,moved),moved)
})

test('Адресные фасады со двора и со стороны улицы на обоих уровнях детализации',()=>{
  for(const detail of [false,true])for(const id of [2366,2538,1275,1281,19241,20320]){
    const g=new District(w)
    gradedBuilding(g,w.buildings[id],detail)
    const batches=[...g.batches.values()]
    assert.ok(batches.some(q=>q.pos.length>180))
    for(const q of batches)for(const v of [q.pos,q.rgb,q.tex])assert.ok(v.every(Number.isFinite))
    if(!detail)continue
    const names=g.signs.map(v=>v[0])
    assert.equal(names.filter(s=>s.startsWith('ПОДЪЕЗД')).length,w.buildings[id].porches.length)
    if(id===1281)for(const n of ['Фасоль','OZON','САЙТ ПОКУПОК','Ателье Каре'])assert.equal(names.filter(k=>k===n).length,1)
    if(id===20320)assert.ok(names.includes('9Б')&&names.includes('Пекарня  Хлебница'))
  }
})
