import test from 'node:test'
import assert from 'node:assert/strict'
import {w,fixtures,dist,stream,walkers,open,headroom} from '../tools/city41/access-core.mjs'
import {edge} from '../src/geo/blocks.js'
import {forestTile} from '../src/geo/wood.js'
import {approachPath} from '../src/geo/walk.js'
import {insideCar} from '../src/life/math.js'
import {District} from '../src/render/buildings.js'
import {gradedBuilding} from '../src/render/grade-buildings.js'
import {elevation} from '../src/geo/elevation.js'
import {bays} from '../src/render/grade-bands52.js'
import {canFit,collision} from '../src/life/road-space.js'
import {lebedevaBays} from '../src/geo/lebedeva-parking52.js'
import courts from '../src/geo/lebedeva-courts52.json' with {type:'json'}
import gardens from '../src/geo/lebedeva-gardens52.json' with {type:'json'}

const group=w.sites.lebedeva52
const monitored=new Set([...group.painted,372,369])

test('Лебедева, 37А. Один подъезд в северной нише и сохранность обоих соседних магазинов',()=>{
  const b=w.buildings[10475],d=w.doors[group.first]
  assert.equal(d.b,b)
  assert.equal(b.doors.length,1)
  assert.equal(b.levels,7)
  assert.equal(d.label,'Подъезд № 1')
  assert.ok(d.nz<-.96)
  assert.ok(dist(d,edge(b.p,15).point(3.15,.956))<.001)
  assert.equal(w.steps(d.x,d.z).porch,d.porch)
  assert.equal(w.steps(d.x,d.z).count,3)
  assert.ok(Math.abs(w.floor(d.x,d.z)-.432)<.001)
  for(const key of [1300,1301,5894])assert.equal(w.doors[key].b.id,10471)
  assert.equal(w.buildings[6420].levels,1)
  for(const key of [5579,5580])assert.equal(w.doors[key].b.id,6553)
})

test('Уклон перед цоколем совпадает с рельефом по всей длине стены в пределах 5 мм',()=>{
  for(const [id,index] of [[6353,0],[10464,3],[10524,0],[5983,2],[25820,3],[24398,2],[464,0],[453,7],
    [454,4],[491,1],[10471,0],[10475,10],[370,1],[371,0],[680,2],[681,2]]){
    const e=edge(w.buildings[id].p,index)
    const height=u=>{const p=e.point(u);return elevation(p.x,p.z)}
    let start=0
    bays(e.length,(u,v)=>{
      assert.ok(v<=3.00001&&Math.abs(u-.5*v-start)<.00001)
      const bottom=height(start),end=height(start+v)
      for(let j=1;j<25;j++){
        const expected=bottom+(end-bottom)*j/25
        assert.ok(Math.abs(expected-height(start+v*j/25))<.005,id)
      }
      start+=v
    })
    assert.ok(Math.abs(start-e.length)<.00001)
  }
})

test('Оба уровня детализации строятся для домов на Лебедева, Энгельса и Нагорной',()=>{
  assert.equal(group.painted.length,8)
  for(const id of [6336,6335,6439,6545,6562,23262,6405,6431,6410,6407])assert.ok(group.cottages.includes(id),id)
  for(const id of [...group.painted,...group.cottages]){
    const b=w.buildings[id]
    assert.ok(b.lebedeva52,id)
    if(group.cottages.includes(id)){
      assert.equal(b.type,'house')
      assert.ok(b.cottageRise>1.3)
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
})

test('Три кармана Лебедева. Из каждого места можно выехать обоими концами между фургонов',()=>{
  const {first,count}=w.sites.lebedevaParking
  assert.equal(count,13)
  const vans=w.parking.slice(first,first+count).map(space=>({...space,variant:2}))
  let n=0
  for(const [id,side,offsets]of lebedevaBays)for(const t of offsets){
    const lane=w.segments[id],p=vans[n++]
    assert.ok(w.courtSurface(p.x,p.z)&&p.parallel)
    assert.ok(Math.abs((p.x-lane.a.x)*lane.dx+(p.z-lane.a.z)*lane.dz-t)<.001)
    for(const dir of [-1,1])for(let i=0;i<=100;i++){
      const a=i*Math.PI/100,dt=side*8.61*i*.01*dir,d=-side*2.011*(1-Math.cos(a))
      const q={x:p.x+lane.dx*dt-lane.dz*d,z:p.z+lane.dz*dt+lane.dx*d}
      const yaw=p.yaw-dir*Math.atan(Math.sin(a)*Math.PI*2.011/8.61)
      stream(q)
      assert.ok(canFit(w,p,q,yaw))
      assert.ok(!vans.some(r=>p!==r&&collision(p,q,yaw,r,.08)))
    }
  }
  assert.equal(n,count)
})

test('Три клумбы, секции ограды и точечные посадки дворов свободны от препятствий',()=>{
  assert.equal(courts.beds.length,3)
  assert.equal(courts.rails.length,20)
  for(const [x,z,u,v] of courts.rails){
    const a={x:.5*(x+u),z:.5*(z+v)}
    stream(a)
    assert.equal(fixtures.at(a.x,a.z,.11)?.kind,'edging')
  }
  assert.ok(gardens.tall.length>=112)
  for(const [id,x,z,h]of gardens.tall){
    stream({x,z})
    const t=forestTile(w,Math.floor(x/128),Math.floor(z/128))
    assert.ok((h>0?t.plants:t.gardens).some(q=>q.site==='planted'&&q.x===x&&q.z===z),id+' '+x+','+z)
    assert.ok(!fixtures.at(x,z,h>0?.67:.34),id+' '+x+','+z)
  }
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
  assert.ok(samples>2000)
})
