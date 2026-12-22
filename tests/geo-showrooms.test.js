import {test} from 'node:test'
import assert from 'node:assert/strict'
import {World,dist,contains} from '../src/geo/index.js'
import {edge} from '../src/geo/blocks.js'
import {targetFor} from '../src/geo/places.js'
import {makeRoom} from '../src/indoors/index.js'
import {District,building} from '../src/render/buildings.js'
import data from '../public/data/world.json' with {type:'json'}
const w=new World(data)
test('Салоны мебели и штор · сохранены старые входы, добавлена Первомайская, 120',()=>{
  const offices=[[1774,'Матрасы и Кровати','Комсомольская улица, 116'],
    [1362,'Пинскдрев','улица Строителей, 95',2],[1432,'Верона','улица Зарубина, 44',2],
    [31,'Инглида','улица Чехова, 14'],[7537,'Инглида','Первомайская улица, 120']]
  for(const [id,name,addr,level] of offices){
    const d=w.doors[id],t=d.tenants[0]
    assert.equal(t.name,name)
    assert.equal(t.level,level)
    assert.equal(d.b.addr,addr)
    if(t.estimated)assert.ok(contains(t.x,t.z,d.b))
    const room=makeRoom(d,t)
    assert.ok(!room.blocked(room.start.x,room.start.z,.36))
    room.dispose()
  }
})
test('Салоны · высота витрин совпадает с подходом и площадкой у каждой двери',()=>{
  for(const id of [31,7537,2316,2317,7534]){
    const d=w.doors[id]
    const q=targetFor(w,{door:d,point:d,label:d.tenants[0].name},d)
    assert.ok(dist(d,q)<1.86)
    assert.ok(Math.abs(w.floor(q.x,q.z)-d.stairs.height)<.016)
    let prev=0
    for(let i=40;i>=5;i--){
      const x=d.x+d.nx*i*.102,z=d.z+d.nz*i*.102,h=w.floor(x,z)
      assert.ok(!w.blocked(x,z,.426,prev),id+' v='+i)
      assert.ok(h>=prev-.001&&h-prev<.162)
      prev=h
    }
    assert.ok(w.blocked(q.x,q.z,.471,0,true))
    assert.ok(w.clearance(q.x,q.z)>d.stairs.height+2.139)
  }
  const b=w.buildings[29986],e=edge(b.p,6)
  assert.ok(b.kerama&&b.h>9)
  for(const [id,u] of [[2317,3.841],[7534,22.7],[2316,28.655]]){
    const d=w.doors[id]
    assert.ok(dist(d,e.point(u))<.055)
    assert.ok(w.near(d.x,d.z,.01,'doors').includes(d))
  }
})
test('Отдельные фасады · без дубликатов типовой вывески или нечисловых вершин',()=>{
  const find=(id,text)=>{
    const g=new District(w)
    building(g,w.buildings[id],true)
    const captions=g.signs.map(s=>s[0].toLowerCase())
    for(const word of text)assert.equal(captions.filter(s=>s===word).length,1)
    for(const v of g.batches.values()){
      assert.ok(v.pos.every(Number.isFinite))
      assert.ok(v.idx.every(n=>n>=0&&n*3<v.pos.length))
    }
    return captions
  }
  const a=find(29986,['kerama marazzi','fandeco','автопицца','автосуши'])
  assert.ok(!a.some(s=>s.includes('лебедев')))
  for(const [id,name] of [[62,'на волкова'],[288,'на бульваре']])
    assert.ok(!find(id,['шторы',name]).includes('инглида'))
})
