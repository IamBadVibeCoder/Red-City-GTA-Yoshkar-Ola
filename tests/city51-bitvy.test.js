import test from 'node:test'
import assert from 'node:assert/strict'
import {w,fixtures,dist,stream,walkers,open,headroom} from '../tools/city41/access-core.mjs'
import {edge} from '../src/geo/blocks.js'
import {bitvyPorches51} from '../src/geo/bitvy51.js'
import {forestTile} from '../src/geo/wood.js'
import {approachPath} from '../src/geo/walk.js'
import {insideCar} from '../src/life/math.js'
import {updatedEntrance} from '../src/room-snapshot.js'
import {District} from '../src/render/buildings.js'
import {gradedBuilding} from '../src/render/grade-buildings.js'
import courts from '../src/geo/bitvy-courts51.json' with {type:'json'}
import gardens from '../src/geo/bitvy-gardens51.json' with {type:'json'}

const group=w.sites.bitvy51
const monitored=new Set([...group.painted,6489,475,469,499,485,5983])

test('Два подъезда Московской, 59 и существующий вход на ГСБ, 24А имеют ступени в точках регистра',()=>{
  let next=group.first
  for(const [id,address,levels,n,rows]of bitvyPorches51){
    const b=w.buildings[id]
    assert.equal(b.addr,address)
    assert.equal(b.levels,levels)
    assert.equal(b.doors.length,rows.length)
    for(const [j,[side,u,key]]of rows.entries()){
      const d=w.doors[key??next++]
      assert.equal(d.b,b)
      assert.equal(d.label,'Подъезд № '+(j+1))
      assert.ok(dist(d,edge(b.p,side).point(u,.956))<.001)
      assert.equal(w.steps(d.x,d.z).porch,d.porch)
      assert.equal(w.steps(d.x,d.z).count,n)
      assert.ok(Math.abs(w.floor(d.x,d.z)-n*.144)<.001)
    }
  }
  assert.equal(next-group.first,2)
  assert.equal(w.buildings[6353].year,1958)
  const d=w.doors[5576]
  assert.ok(dist(d,d.previousPorch)<.31)
  const old={location:{...d.previousPorch}}
  assert.equal(updatedEntrance(w,old),old)
})

test('Оба уровня детализации строятся для домов, детских садов и цеха с адресной табличкой',()=>{
  assert.equal(group.painted.length,10)
  assert.equal(group.cottages.length,8)
  for(const id of [...group.painted,...group.cottages]){
    const b=w.buildings[id]
    assert.ok(b.bitvy51,id)
    if(group.cottages.includes(id)){
      assert.equal(b.type,'house')
      assert.ok(b.cottageRise>2)
      assert.equal(b.doors.length,0)
    }
    for(const detail of [false,true]){
      const g=new District(w)
      gradedBuilding(g,b,detail)
      const batches=[...g.batches.values()]
      assert.ok(batches.some(q=>q.pos.length>36),id)
      assert.ok(batches.every(q=>q.pos.every(Number.isFinite)),id)
    }
  }
  assert.equal(w.buildings[6442].levels,2)
  assert.equal(w.buildings[6334].levels,2)
})

test('Все подходы от проезда до дверей с лестницами и полными стоянками свободны',async()=>{
  await walkers()
  let samples=0
  for(const id of monitored)for(const d of w.buildings[id].doors){
    const path=approachPath(w,d)?.path
    assert.ok(path?.length>=2,d.id)
    for(let i=1;i<path.length;i++){
      const a=path[i-1],b=path[i],n=Math.max(1,Math.ceil(dist(a,b)/.135))
      for(let j=0;j<=n;j++){
        const p={x:a.x+(b.x-a.x)*j/n,z:a.z+(b.z-a.z)*j/n}
        stream(p)
        const y=w.floor(p.x,p.z),tag=d.id+' '+p.x+', '+p.z
        assert.ok(open(p,y)&&headroom(p,y,.31)>1.82,tag)
        assert.ok(!w.near(p.x,p.z,4.7,'parking').some(q=>insideCar(p,{...q,variant:2},.364)),tag)
        samples++
      }
    }
  }
  assert.ok(samples>900)
})

test('У детских садов и частных домов есть проходы в ограде, игровые площадки и посадки',()=>{
  assert.equal(group.fences.length,88)
  const ids=new Set()
  for(const p of group.fences){
    stream(p)
    const panel=fixtures.at(p.x,p.z,.1)
    assert.equal(panel?.kind,'picket',p.house)
    assert.equal(ids.has(panel.id),false,panel.id)
    ids.add(panel.id)
    assert.ok(p.width>0&&p.width<=2.42)
    for(let t=-p.width*.49;t<=p.width*.5;t+=.14){
      const x=p.x+t*Math.cos(p.angle),z=p.z+t*Math.sin(p.angle)
      assert.ok(!w.structural(x,z,.411),p.house)
      assert.ok(!w.parkingLane(x,z,.33)&&!w.steps(x,z),p.house)
      const s=w.nearest(x,z,44)
      if(s)assert.ok(s.d>=s.s.r.width*.5+.52,p.house)
    }
  }
  assert.equal(courts.rows.length,8)
  for(const [kind,x,z,,,,,,style]of courts.rows){
    const prop=w.near(x,z,7,'recreation').find(p=>p.x===x&&p.z===z)
    assert.equal(prop?.kind,kind)
    assert.equal(prop.style,style)
  }
  assert.equal(gardens.tall.length,121)
  for(const [id,x,z,h]of gardens.tall){
    const tile=forestTile(w,Math.floor(x/128),Math.floor(z/128))
    assert.ok((h>0?tile.plants:tile.gardens).some(p=>p.site==='planted'&&p.x===x&&p.z===z),[id,x,z].join())
  }
})
