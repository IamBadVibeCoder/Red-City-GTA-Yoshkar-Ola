import test from 'node:test'
import assert from 'node:assert/strict'
import {World,dist} from '../src/geo/index.js'
import {approachPath} from '../src/geo/walk.js'
import {edge} from '../src/geo/blocks.js'
import {directory,search} from '../src/geo/places.js'
import {updatedEntrance} from '../src/room-snapshot.js'
import {District,building} from '../src/render/buildings.js'
import {styleFor} from '../src/render/district.js'
import {fronts45} from '../src/render/address-fronts45.js'
import survey from '../src/geo/sample45.json' with {type:'json'}
import data from '../public/data/world.json' with {type:'json'}

const w=new World(data)
const entries=[]
let next=survey.first
for(const [id,address,levels,steps,rows,first] of survey.profiles){
  for(const [j,[side,u,key,count=steps]]of rows.entries()){
    entries.push({b:w.buildings[id],address,levels,side,u,key,count,number:first+j,d:w.doors[key??next++]})
  }
}

test('Адресная сверка 45. Номер, контур и поиск для каждого подъезда',()=>{
  assert.equal(entries.length,309)
  assert.equal(new Set(entries.map(q=>q.b.id)).size,79)
  assert.equal(new Set(entries.map(q=>q.address)).size,75)
  assert.equal(new Set(entries.map(q=>q.d.id)).size,309)
  assert.equal(next-survey.first,113)
  const list=directory(w),numbers=new Map()
  for(const {b,address,levels,side,u,number,d}of entries){
    assert.equal(b.addr,address)
    assert.equal(b.levels,levels)
    assert.equal(d.b,b)
    assert.equal(b.suburbHome,'address45')
    assert.equal(d.porch.stairNo,number)
    assert.equal(d.label,'Подъезд № '+number)
    assert.equal(d.theme,'residential')
    const wall=edge(b.p,side)
    assert.ok(u>=1.67&&u<=wall.length-1.67)
    assert.ok(dist(d,wall.point(u,.956))<.001)
    assert.equal(w.layers.doors.at(d.x,d.z).filter(v=>v===d).length,1)
    assert.equal(search(list,address+' подъезд '+number,b)[0].door.id,d.id)
    const group=numbers.get(address)||[]
    group.push(number)
    numbers.set(address,group)
  }
  for(const ns of numbers.values())assert.deepEqual(ns.sort((a,b)=>a-b),ns.map((_,k)=>k+1))
})

test('Уличные и дворовые входы. Прежние номера и перенос места в сохранении',()=>{
  let old=0,moved=0
  for(const {d,key} of entries){
    if(key===null){
      assert.ok(d.id>=survey.first&&d.extra&&!d.previousPorch)
      continue
    }
    assert.equal(key,d.id)
    const p=d.previousPorch
    assert.ok(Number.isFinite(p.x)&&Number.isFinite(p.z))
    old++
    const save={location:{...p},interior:{type:'residential',name:'Подъезд',id:key,...p}}
    const q=updatedEntrance(w,save)
    assert.equal(q.interior.id,key)
    assert.ok(dist(d,q.interior)<=2)
    if(dist(d,p)>2)moved++
  }
  assert.equal(old,196)
  assert.equal(moved,136)
  for(const [id,number,nx]of [[3042,2,.97],[4474,5,-.97],[3090,7,-.91],[2909,7,.91]]){
    const d=w.doors[id]
    assert.equal(d.porch.stairNo,number)
    assert.ok(Math.sign(nx)*d.nx>Math.abs(nx))
  }
})

test('Угловые дома. Ступени, выход и свободная полоса до дворовой дороги',()=>{
  for(const {d,count}of entries){
    const stair=w.steps(d.x,d.z),tag=d.b.addr+' · '+d.label
    assert.ok(stair&&stair.porch===d.porch&&stair.count===count,tag)
    for(const u of [-.61,0,.61]){
      let h=0
      for(let j=0;j<=32;j++){
        const v=stair.depth+.43-(stair.depth-.073)*j/32
        const {x,z}=stair.at(u,v),floor=w.floor(x,z)
        assert.ok(floor-h<=.128&&floor>=h-.002,tag)
        assert.ok(!w.blocked(x,z,.319,h),tag)
        const road=w.nearest(x,z,5,s=>s.r.drive)
        if(road&&v<=stair.depth)assert.ok(road.d>road.s.r.width*.5+.38,tag)
        h=floor
      }
    }
    const route=approachPath(w,d)
    assert.ok(route?.path?.length,tag)
    for(const [j,b] of route.path.entries()){
      if(!j)continue
      const a=route.path[j-1],n=Math.max(1,Math.ceil(dist(a,b)/.14))
      for(let k=0;k<=n;k++){
        const x=a.x+(b.x-a.x)*k/n,z=a.z+(b.z-a.z)*k/n
        assert.ok(!w.blocked(x,z,.318,w.floor(x,z)),tag)
      }
    }
  }
})

test('Оформление адресов, видимых со двора, и оба уровня детализации',()=>{
  let marked=0,hooded=0
  const roofs=new Set()
  for(const b of new Set(entries.map(q=>q.b))){
    if(fronts45[b.id]){
      assert.equal(styleFor(b).med,fronts45[b.id])
      assert.equal(fronts45[b.id].address,b.addr)
      marked++
      if(fronts45[b.id].hoodStyle){
        roofs.add(fronts45[b.id].hoodStyle)
        hooded+=b.doors.filter(d=>d.porch?.suburb==='address45').length
      }
    }
    for(const high of [false,true]){
      const g=new District(w)
      building(g,b,high)
      let count=0
      for(const batch of g.batches.values()){
        assert.ok(batch.pos.every(Number.isFinite)&&batch.rgb.every(Number.isFinite),b.addr)
        assert.ok(batch.idx.every(k=>k>=0&&k*3<batch.pos.length),b.addr)
        count+=batch.idx.length
      }
      assert.ok(count>0,b.addr)
    }
  }
  assert.equal(marked,47)
  assert.equal(hooded,71)
  assert.equal(roofs.size,7)
})

test('Подольских Курсантов, 6 и 8А и Дружбы, 99. Нумерация крыльев и исправленный подход к проезду',()=>{
  const inner=w.buildings[311],north=w.buildings[310]
  assert.deepEqual(inner.p.slice(0,4),[-1159.6,-1908.97,-1157.4,-1994.67])
  assert.deepEqual(data.buildings[311].p.slice(0,4),[-1156.6,-1908.9,-1154.4,-1994.6])
  for(const [b,index]of [[inner,1],[north,7]]){
    assert.deepEqual(b.porches.map(p=>p.stairNo).sort((a,b)=>a-b),Array.from({length:6},(_,k)=>k+index))
    for(const d of b.doors){
      assert.ok(d.nx>.99)
      const s=w.steps(d.x,d.z)
      assert.equal(s.count,5)
      const q=s.at(0,s.depth)
      const road=w.nearest(q.x,q.z,20,s=>s.r.drive)
      if(road)assert.ok(road.d-road.s.r.width*.5>2.31)
    }
  }
  for(const [id,no]of [[3296,1],[3297,3],[3298,4],[3299,6]]){
    assert.equal(w.doors[id].b.id,311)
    assert.equal(w.doors[id].porch.stairNo,no)
  }
  assert.ok(w.buildings[1062].porches.every(p=>p.i===3&&p.nx<-.98))
  for(const p of w.buildings[1053].porches){
    assert.ok(p.stairNo<=4?p.nx>.98:p.nz>.98)
  }
})
