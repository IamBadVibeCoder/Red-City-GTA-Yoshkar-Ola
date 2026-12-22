import test from 'node:test'
import assert from 'node:assert/strict'
import {w,fixtures,walkers,stream,open,headroom,dist,along} from '../tools/city41/access-core.mjs'
import {edge} from '../src/geo/blocks.js'
import {approachPath} from '../src/geo/walk.js'
import {directory,search} from '../src/geo/places.js'
import {insideCar,vehicleWidth} from '../src/life/math.js'
import {updatedEntrance} from '../src/room-snapshot.js'
import {District,building} from '../src/render/buildings.js'
import {styleFor} from '../src/render/district.js'
import courts from '../src/geo/razina-courts49.json' with {type:'json'}
import survey from '../src/geo/shiryaykovo49.json' with {type:'json'}

const {first,count}=w.sites.shiryaykovo49
const entries=[]
let next=first
for(const [id,address,levels,steps,rows,n] of survey.profiles)
  for(const [j,[side,u,key]] of rows.entries())
    entries.push({id,address,levels,steps,side,u,key,n:n+j,d:w.doors[key??next++]})

test('Входы Ширяйкова и Героев Сталинградской битвы сохраняют нумерацию и позиции давних сохранений',()=>{
  const list=directory(w),seen=new Set()
  assert.equal(new Set(entries.map(q=>q.address)).size,23)
  assert.equal(new Set(entries.map(q=>q.id)).size,23)
  assert.equal(count,29)
  assert.equal(next,first+count)
  assert.equal(new Set(entries.map(q=>q.d.id)).size,61)
  for(const {id,address,n,d,side,u,key,levels}of entries){
    const tag=address+' подъезд '+n
    assert.ok(!seen.has(tag),tag)
    seen.add(tag)
    assert.equal(d.label,'Подъезд № '+n,tag)
    assert.equal(d.b.id,id,tag)
    assert.equal(d.b.addr,address,tag)
    assert.equal(d.b.levels,levels,tag)
    assert.equal(d.porch.stairNo,n,tag)
    const at=edge(d.b.p,side)
    assert.ok(dist(d,at.point(u,.956))<.001,tag)
    assert.ok(d.nx*at.nx+d.nz*at.nz>.9999,tag)
    assert.equal(search(list,tag,d.b)[0]?.door?.id,d.id,tag)
    assert.equal(w.layers.doors.at(d.x,d.z).filter(v=>v===d).length,1,tag)
    if(key===null)continue
    assert.equal(d.id,key)
    const {x,z}=d.previousPorch
    const saved={location:{x,z},interior:{id:key,name:'Подъезд',type:'residential',x,z}}
    const after=updatedEntrance(w,saved)
    assert.equal(after.interior.id,key)
    assert.ok(dist(after.interior,d)<=2,tag)
    assert.equal(updatedEntrance(w,after),after)
  }
})

test('На ступенях и вдоль каждого подхода хватает места пешеходу рядом с припаркованными машинами',async()=>{
  await walkers()
  for(const d of [...entries.map(e=>e.d),...w.buildings[30210].doors.filter(d=>!d.porch)]){
    const tag=d.id+' '+d.b.addr
    const q=approachPath(w,d)
    assert.ok(q?.road&&q.path.length>1,tag)
    const check=(p,y=w.floor(p.x,p.z))=>{
      stream(p)
      assert.ok(open(p,y)&&headroom(p,y,.33)>1.82,tag)
      assert.ok(!w.near(p.x,p.z,4.7,'parking').some(c=>insideCar(p,{...c,variant:2},.366)),tag)
    }
    if(d.porch){
      const s=w.steps(d.x,d.z)
      assert.ok(s&&s.porch===d.porch&&s.count===2,tag)
      for(const u of [-.47,0,.47]){
        let h=0
        for(let j=0;j<=16;j++){
          const v=s.depth+.43-(s.depth-.073)*j/16,p=s.at(u,v),floor=w.floor(p.x,p.z)
          check(p,h)
          assert.ok(floor-h<=.128&&floor>=h-.002,tag)
          h=floor
          const lane=w.nearest(p.x,p.z,5,r=>r.r.drive)
          if(v<=s.depth&&lane)assert.ok(lane.d>=lane.s.r.width*.5+.38,tag)
        }
      }
    }
    for(let i=1;i<q.path.length;i++){
      const a=q.path[i-1],b=q.path[i],n=Math.max(1,Math.ceil(dist(a,b)/.159))
      for(let j=0;j<=n;j++)check({x:a.x+(b.x-a.x)*j/n,z:a.z+(b.z-a.z)*j/n})
    }
  }
})


test('Низкое крыло Магнита на Луначарского, 91 имеет свою крышу и примыкает к пятиэтажному дому',()=>{
  const b=w.buildings[30210]
  assert.deepEqual(b.volumes.map(p=>p.levels),[5,1])
  const [upper,store]=b.volumes
  const area=p=>Math.abs(p.reduce((a,x,i)=>i%2?a:a+x*p[(i+3)%p.length]-p[(i+2)%p.length]*p[i+1],0))/2
  assert.ok(Math.abs(area(b.p)-area(upper.p)-area(store.p))<.002)
  assert.equal(b.wingHeights,store.h)
  assert.equal(store.doors[0].id,2402)
  assert.equal(upper.doors.filter(d=>d.porch).length,4)
  for(const door of b.doors)assert.equal(b.volumes.filter(p=>p.doors.includes(door)).length,1)
  for(const [id]of survey.profiles)for(const detail of [false,true]){
    const home=w.buildings[id],g=new District(w)
    building(g,home,detail)
    assert.equal(styleFor(home).med.address,home.addr)
    assert.ok(g.batches.size,id)
    for(const batch of g.batches.values()){
      assert.ok(batch.pos.every(Number.isFinite)&&batch.rgb.every(Number.isFinite),id)
      assert.ok(batch.idx.every(k=>k>=0&&k*3<batch.pos.length),id)
    }
  }
})

test('У подъездов Разина сохранены общие узлы проездов и тротуаров',()=>{
  for(const [ids,x,z,u,v]of courts){
    const hits=w.segments.filter(s=>s.a.x===u&&s.a.z===v||s.b.x===u&&s.b.z===v)
    assert.ok(hits.length>=ids.length,[x,z])
    const nodes=new Set(hits.map(s=>s.a.x===u&&s.a.z===v?s.a:s.b))
    assert.equal(nodes.size,1)
    for(const s of hits)assert.ok(s.a.links.includes(s)&&s.b.links.includes(s),s.id)
    for(const id of ids){
      const p=w.roads[id].p
      assert.ok(!p.some((a,i)=>!(i%2)&&a===x&&p[i+1]===z))
    }
  }
  for(const id of [74689,10178,86255,42058,82782,43030]){
    const s=w.segments[id]
    for(let j=0;j<=Math.ceil(s.len/.27);j++){
      const q=along(s,j*s.len/Math.ceil(s.len/.27))
      assert.ok(!w.blocked(q.x,q.z,1.22),id)
    }
  }
})

test('На Героев Сталинградской Битвы видны адресные таблички, гаражи и скатные крыши',async()=>{
  const {roofAt}=await import('../src/geo/climb-geometry.js')
  const rows=[[1386,74,1],[1390,70,2],[1393,72,1],[6329,61,1],[6340,63,1]]
  assert.deepEqual(w.buildings.filter(b=>b.bitvy49&&b.cottageRise).map(b=>b.id),rows.map(([id])=>id))
  const area=p=>Math.abs(p.reduce((a,x,i)=>i%2?a:a+x*p[(i+3)%p.length]-p[(i+2)%p.length]*p[i+1],0))/2
  for(const [id,n,levels]of rows){
    const b=w.buildings[id]
    assert.equal(b.bitvy49,n)
    assert.equal(b.levels,levels)
    assert.ok(styleFor(b.volumes?.[0]??b).peak>2)
    if(n===74||n===63){
      assert.equal(b.volumes.length,2)
      const [main,shed]=b.volumes
      assert.ok(Math.abs(area(b.p)-area(main.p)-area(shed.p))<.002)
      assert.ok(shed.h<main.h)
      assert.equal(shed.h,b.wingHeights)
      assert.equal(styleFor(shed).peak,0)
      const a=edge(shed.p,0),t=a.point(a.length*.52,-1.23)
      assert.ok(Math.abs(roofAt({world:w},t.x,t.z).top-shed.h-.012)<.001)
    }
    for(const detail of [true,false]){
      const group=new District(w)
      building(group,b,detail)
      if(detail)assert.equal(group.signs.filter(a=>a[0]===String(n)).length,1,id)
      for(const batch of group.batches.values()){
        assert.ok(batch.pos.every(Number.isFinite)&&batch.rgb.every(Number.isFinite),id)
        assert.ok(batch.idx.every(k=>k>=0&&k*3<batch.pos.length),id)
      }
    }
  }
})

test('У дома 16 в переулке Голикова целые проходы между новыми и прежними снарядами',async()=>{
  await walkers()
  const list=w.sites.recreation.filter(q=>Math.hypot(q.x-753.3,q.z-1786.9)<12)
  for(const kind of ['swing','slide','tower','climb','arcLadder'])assert.equal(list.filter(q=>q.kind===kind).length,1,kind)
  for(const [x,z]of [[751.97,1783.06],[754.16,1786],[754.46,1788.41],[751.1,1790.67]]){
    stream({x,z})
    assert.ok(open({x,z},w.floor(x,z)),x)
  }
})

import {exitPoint} from '../src/life/alarm.js'
test('Клары Цеткин, 3. При выходе герой остаётся до ограды, затем может повернуть в калитку',()=>{
  const d=w.buildings[6257].doors.find(d=>d.porch?.stairNo===1)
  stream(d)
  const dest=w.safe(d.x+1.74*d.nx,d.z+1.74*d.nz)
  assert.equal(fixtures.at(dest.x,dest.z,.33)?.kind,'picket')
  const life={world:w,cars:[],people:[]}
  for(const ready of [false,true]){
    if(ready)life.hooks={fixture:(...p)=>fixtures.at(...p)}
    const at=exitPoint(life,dest,d),path=d.measuredWalk.path
    assert.deepEqual(at,path[1])
    assert.ok(open(at,w.floor(at.x,at.z)))
    for(let i=0;i<16;i++){
      const a=i*Math.PI/8
      assert.ok(open({x:at.x+.134*Math.cos(a),z:at.z+.134*Math.sin(a)},0))
    }
  }
})
