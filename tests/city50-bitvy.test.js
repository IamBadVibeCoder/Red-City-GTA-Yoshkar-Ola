import {playPad} from '../src/geo/courts42.js'
import {canFit,collision} from '../src/life/road-space.js'
import {slotKey} from '../src/life/bays.js'
import {forestTile} from '../src/geo/wood.js'
import plantings from '../src/geo/bitvy-gardens50.json' with {type:'json'}
import courts from '../src/geo/bitvy-courts50.json' with {type:'json'}
import test from 'node:test'
import assert from 'node:assert/strict'
import {w,dist,stream,walkers,open,headroom} from '../tools/city41/access-core.mjs'
import {edge} from '../src/geo/blocks.js'
import {bitvyHomes} from '../src/geo/bitvy50.js'
import {elevation} from '../src/geo/elevation.js'
import {foundation,cappedHeight,wingHeight,floorShift} from '../src/geo/foundation49.js'
import {approachPath} from '../src/geo/walk.js'
import {insideCar} from '../src/life/math.js'
import {updatedEntrance} from '../src/room-snapshot.js'
import {District} from '../src/render/buildings.js'
import {gradedBuilding} from '../src/render/grade-buildings.js'

const ids=new Set(bitvyHomes.map(a=>a[0]))
test('ГСБ. Сохранены 51 действующий номер, добавлены 37 входов, в том числе четыре в доме № 8',()=>{
  let {first,count}=w.sites.bitvy50,added=0,old=0
  assert.equal(count,37)
  assert.equal(ids.size,30)
  const used=new Set()
  for(const [id,address,levels,n,rows]of bitvyHomes){
    const b=w.buildings[id]
    assert.equal(b.addr,address)
    assert.equal(b.levels,levels)
    for(const [j,[i,u,key,steps=n]]of rows.entries()){
      const d=w.doors[key??first+added++]
      assert.ok(d&&!used.has(d.id))
      used.add(d.id)
      assert.equal(d.b,b)
      assert.ok(dist(d,edge(b.p,i).point(u,.956))<.001)
      assert.equal(d.porch.stairNo,j+1)
      const stair=w.steps(d.x,d.z)
      assert.equal(stair.porch,d.porch)
      assert.equal(stair.count,steps)
      assert.ok(Math.abs(w.floor(d.x,d.z)-steps*.144)<.001,d.id)
      if(key!=null){
        old++
        const {x,z}=d.previousPorch
        const outside={location:{x,z}}
        assert.equal(updatedEntrance(w,outside),outside)
        if(dist(d.previousPorch,d)>2){
          const saved=updatedEntrance(w,{...outside,interior:{type:'residential',name:'Подъезд',id:key,x,z}})
          assert.equal(saved.interior.id,key)
          assert.ok(dist(saved.interior,d)<.002)
          assert.equal(updatedEntrance(w,saved),saved)
        }
      }
    }
  }
  assert.equal(old,51)
  assert.equal(added,count)
  assert.deepEqual(w.buildings[576].doors.map(d=>w.steps(d.x,d.z).count),[2,4,3,5])
  assert.equal(w.buildings[493].doors.filter(d=>d.opposite).length,4)
})

test('Уклон и ступени шести секций дома № 38. Крыша, подписи, нижняя кромка, обе детализации и коллизии совпадают',()=>{
  const b=w.buildings[29906],v=b.volumes
  assert.equal(v.length,8)
  assert.equal(v[6].h,6.7)
  assert.equal(v[7].h,3.6)
  const tops=[]
  for(const [j,s]of v.slice(0,6).entries()){
    assert.equal(s.terrace38,j+1)
    assert.equal(s.doors.length,1)
    const plane=foundation(s)
    assert.ok(plane)
    const heights=[]
    for(let i=0;i<s.p.length;i+=2){
      const x=s.p[i],z=s.p[i+1],top=wingHeight(s,x,z)
      heights.push(top+elevation(x,z))
      assert.ok(cappedHeight(b,x,z)>top)
      assert.equal(floorShift(plane,x,3.62,z),0)
      const a=x*.87+s.x*.13,c=z*.87+s.z*.13,y=wingHeight(s,a,c)
      assert.ok(w.solid(a,y-.026,c),[j,i,'under'].join())
      assert.ok(!w.solid(a,y+.026,c),[j,i,'over'].join())
      assert.ok(!w.structural(a,c,.025,0,false,y+.026))
    }
    assert.ok(Math.max(...heights)-Math.min(...heights)<.12)
    if(j)assert.ok(tops[j-1]>heights[0]+.43)
    tops.push(heights[0])
  }
  assert.ok(tops[0]-tops[5]>5)
  for(const detail of [true,false]){
    const g=new District(w)
    gradedBuilding(g,b,detail)
    const vertices=[...g.batches.values()].map(q=>q.pos)
    for(const s of v.slice(0,6)){
      const [x,z]=s.p,y=wingHeight(s,x,z)
      assert.ok(vertices.some(p=>{
        for(let i=0;i<p.length;i+=3)if(Math.hypot(p[i]-x,p[i+1]-y,p[i+2]-z)<.008)return true
      }),[detail,s.terrace38,'eaves'].join())
    }
    if(detail){
      for(const d of b.doors){
        const {x,z}=d,ground=w.floor(x,z)
        assert.ok(g.signs.some(a=>Math.hypot(a[1]-x,a[3]-z)<1.9&&a[2]-ground<3.49),d.id)
      }
    }
  }
})

test('Крыльца на склоне. Подходы с учётом деревьев, парковок, высоты и малых форм',async()=>{
  await walkers()
  let samples=0
  for(const id of ids)for(const d of w.buildings[id].doors){
    const path=approachPath(w,d)?.path
    assert.ok(path?.length>1,d.id)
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
  assert.ok(samples>2900)
})

test('На ГСБ, 5/63 к парадной можно подойти прямо из открытого двора',()=>{
  const b=w.buildings[575],e=edge(b.p,3)
  for(const u of [7.95,8.26,8.57])for(let t=.89;t<=5.2;t+=.1){
    const p=e.point(u,t)
    stream(p)
    assert.ok(open(p,w.floor(p.x,p.z)),u+' '+t)
  }
})

test('Шесть параллельных мест у № 38. Выход на полосу носом и кормой при соседних фургонах',()=>{
  const {first,count}=w.sites.bitvyParking,lane=w.segments[19651]
  assert.equal(count,6)
  const vans=w.parking.slice(first,first+count).map(space=>({...space,variant:2}))
  assert.equal(vans.filter(p=>(slotKey(p)&511)<512*p.occupancy).length,4)
  for(const p of vans){
    assert.ok(p.parallel&&w.courtSurface(p.x,p.z))
    for(const dir of [-1,1])for(let i=0;i<=100;i++){
      const a=i*Math.PI/100,t=-8.61*i*.01*dir,d=2.011*(1-Math.cos(a))
      const q={x:p.x+lane.dx*t-lane.dz*d,z:p.z+lane.dz*t+lane.dx*d}
      const yaw=p.yaw-dir*Math.atan(Math.sin(a)*Math.PI*2.011/8.61)
      stream(q)
      assert.ok(canFit(w,p,q,yaw))
      assert.ok(!vans.some(r=>p!==r&&collision(p,q,yaw,r,.08)))
    }
  }
})

test('Открытая горка и рукоход на ГСБ, 10А стоят на отдельных основаниях, деревья и кусты вне проездов',()=>{
  assert.equal(courts.rows.length,2)
  for(const [kind,x,z,,,,,,style]of courts.rows){
    const p=w.near(x,z,1,'recreation').find(p=>p.x===x&&p.z===z)
    assert.equal(p.kind,kind)
    assert.equal(p.style,style)
    assert.equal(playPad(w,x,z)?.style,1)
  }
  assert.equal(plantings.tall.length,178)
  for(const [id,x,z,h]of plantings.tall){
    assert.ok(ids.has(id))
    const tile=forestTile(w,Math.floor(x/128),Math.floor(z/128))
    assert.ok((h>0?tile.plants:tile.gardens).some(p=>p.site==='planted'&&p.x===x&&p.z===z),[id,x,z].join())
  }
})
