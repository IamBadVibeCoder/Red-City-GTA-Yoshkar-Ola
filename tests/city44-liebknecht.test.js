import {test} from 'node:test'
import assert from 'node:assert/strict'
import data from '../public/data/world.json' with {type:'json'}
import {World,along,contains,dist} from '../src/geo/index.js'
import {Fixtures} from '../src/destruction.js'
import {edge} from '../src/geo/blocks.js'
import {approachPath} from '../src/geo/walk.js'
import {building,District} from '../src/render/buildings.js'
import {warmRooms} from '../src/venue-loader.js'
import {Run} from '../src/run.js'
import {roomSnapshot,resumeRoom,updatedEntrance} from '../src/room-snapshot.js'
import {testDrive} from '../tools/vehicles-drive.mjs'

const w=new World(data),f=new Fixtures(w)
const home=w.buildings[402]
const numbered=home.doors.toSorted((a,b)=>a.porch.stairNo-b.porch.stairNo)
const area=p=>Math.abs(p.reduce((a,x,i)=>i%2?a:a+x*p[(i+3)%p.length]-p[i+1]*p[(i+2)%p.length],0))/2

test('Либкнехта, 100 · две двери за поворотом, ещё пять вдоль двора, в пристройке магазин',()=>{
  assert.equal(home.surveyedPorches,7)
  assert.deepEqual(numbered.map(d=>d.id),[8146,3479,3480,3481,3482,3483,3484])
  assert.deepEqual(numbered.map(d=>d.porch.i),[4,5,6,6,6,6,6])
  for(const [i,d] of numbered.entries()){
    const p=d.porch
    assert.equal(p.stairNo,i+1)
    assert.equal(d.label,'Подъезд № '+(i+1))
    assert.ok(dist(d,edge(home.p,p.i).point(p.u,.956))<.001)
    assert.equal(w.steps(d.x,d.z).count,[3,4,3,4,5,5,5][i])
    assert.ok(w.near(d.x,d.z,.15,'doors').includes(d))
    assert.ok(approachPath(w,d)?.path.length>=2)
    assert.ok(contains(p.x-p.nx*.06,p.z-p.nz*.06,home))
    assert.equal(w.solid(p.x+p.nx*2,3.257,p.z+p.nz*2),true)
    f.refresh(d)
    for(const offset of [-.361,0,.361])for(let v=.585;v<4.96;v+=.092){
      const x=p.x+p.nx*v+p.nz*offset,z=p.z+p.nz*v-p.nx*offset
      const floor=w.floor(x,z)
      assert.ok(!w.blocked(x,z,.281,floor)&&!f.at(x,z,.281),[d.label,v,offset].join(' '))
      assert.ok(w.clearance(x,z,.281,floor)-floor>1.86,d.label)
    }
  }
  const shop=w.doors[7493],t=shop.tenants[0]
  assert.equal(shop.b.id,13989)
  assert.equal(shop.b.addr,home.addr)
  assert.equal(shop.b.levels,1)
  assert.equal(t.name,'Сернурский сырзавод')
  assert.equal(t.building,shop.b.id)
  assert.ok(contains(t.x,t.z,shop.b))
  assert.ok(w.near(t.x,t.z,.2,'pois').includes(t))
  assert.ok(approachPath(w,shop)?.path.length>=2)
  const cell=w.layers.doors.at(shop.x,shop.z)
  assert.equal(cell.filter(d=>d===shop).length,1)
  assert.ok(!cell.some(d=>Math.hypot(d.x-3035.351,d.z-123.298)<1))
  const rack=w.sites.bikeRacks[0]
  f.refresh(rack)
  assert.equal(f.at(rack.x,rack.z,.03)?.kind,'cycleRack')
})

test('У седьмого подъезда по пандусу можно подняться, а ступени справа заканчиваются раньше',()=>{
  const d=numbered[6],s=w.steps(d.x,d.z)
  let y=0
  for(let v=4.26;v>.64;v-=.037){
    const {x,z}=s.at(-.584,v),level=w.floor(x,z)
    assert.ok(level>=y-.001&&level-y<.011)
    assert.ok(!w.blocked(x,z,.276,level))
    if(v>2.72)assert.equal(w.floor(s.at(.451,v).x,s.at(.451,v).z),0)
    y=level
  }
  assert.equal(y,s.height)
})

test('Петрова, 12Б · подъезд в углу без изменения внешней границы, борта с двумя калитками',()=>{
  const ids=[519,520]
  const sum=blocks=>ids.reduce((sum,id)=>sum+area(blocks[id].p),0)
  // Raw outlines share a six-centimetre sliver along the old seam.
  // Compare to the outer ring; adding both raw areas counts it twice.
  const tower=data.buildings[520].p,slab=data.buildings[519].p
  const outline=[...tower.slice(0,16),...slab.slice(0,6),...tower.slice(16)]
  assert.ok(Math.abs(area(outline)-sum(w.buildings))<1e-5)
  assert.ok(Math.abs(sum(data.buildings)-area(outline)-.805)<1e-5)
  const d=w.doors[3710]
  assert.ok(d.z>200&&d.nz>.9&&d.porch.i===7)
  assert.ok(Math.abs(d.previousPorch.z-170.05393)<.001)
  for(const id of [519,557]){
    const b=w.buildings[id]
    assert.equal(b.porches.length,5)
    assert.ok(b.porches.every(p=>p.petrovaHall&&p.stairNo))
  }
  const rink=w.sites.recreation.find(p=>p.area===1225)
  assert.equal(rink.kind,'rink')
  assert.equal(rink.redBoards.length,14)
  assert.equal(rink.lamps.length,4)
  assert.equal(rink.walks.length,2)
  for(const {start:a,end:b} of rink.redBoards)assert.ok(w.blocked((a.x+b.x)*.5,(a.z+b.z)*.5,.28))
  for(const {a,b} of rink.walks){
    f.refresh(a)
    for(let i=0;i<=24;i++){
      const x=a.x+(b.x-a.x)*i/24,z=a.z+(b.z-a.z)*i/24
      assert.ok(!w.blocked(x,z,.45)&&!f.at(x,z,.45))
    }
  }
})

test('Загрузка внутри старого подъезда и магазина сохраняет адрес, этаж и деньги',async()=>{
  await warmRooms()
  const fresh=()=>{
    const g=new Run({world:w,hint(){},settings:{quality:0},sound:{fx(){},speak(){},stopVoice(){}}})
    g.load(true)
    g.minutes=720
    return g
  }
  const before={x:3035.351,z:123.298}
  for(const id of [3479,3480,3481,3482,3483,3484,3705,3706,3707,3708,3709,3710,3775,3776,3777,3778,3779,7493]){
    const d=w.doors[id],shop=id===7493
    const old=shop?before:d.previousPorch
    const interior={id,...old,name:shop?'Сернурский сырзавод':'Подъезд',type:shop?'dairy':'residential',floor:shop?1:4}
    const data={location:{...old},interior,cash:25784}
    const moved=updatedEntrance(w,data)
    assert.equal(moved.cash,25784)
    assert.ok(dist(moved.interior,d)<=2)
    const g=fresh()
    Object.assign(g.player,moved.location)
    assert.ok(resumeRoom(g,moved.interior),'old '+id)
    assert.equal(g.door,d)
    const s=roomSnapshot(g)
    assert.equal(s.id,id)
    if(!shop)assert.equal(s.floor,4)
    assert.equal(updatedEntrance(w,moved),moved)
    const next=fresh()
    Object.assign(next.player,{x:d.x,z:d.z})
    assert.ok(resumeRoom(next,s),'new '+id)
    assert.equal(next.door,d)
  }
})

test('Либкнехта и Петрова · в обоих уровнях детализации построены стены, ступени и козырьки',()=>{
  for(const detail of [true,false])for(const id of [402,519,520,557,13989,20074]){
    const g=new District(w)
    building(g,w.buildings[id],detail)
    assert.ok(g.batches.size)
    for(const b of g.batches.values())assert.ok(b.pos.every(Number.isFinite))
  }
})

test('Седан и фургон проходят из двора в обе стороны и поворачивают у Павленко, 53',()=>{
  for(const [i,j] of [[41974,41980],[23882,41979],[51490,41974],[81448,81450],[23845,23848],[23848,81448]]){
    for(const [u,v] of [[i,j],[j,i]]){
      const A=w.segments[u],B=w.segments[v]
      const a=along(A,A.len/2),b={...along(B,B.len/2),radius:4},path=w.path(a,b)
      for(const variant of [0,2]){
        const s=testDrive(w,{a,b,path},{variant,rain:variant?1:0,fixtures:true,parking:true})
        assert.ok(s.ok&&s.peak===0,[u,v,variant,s.reason,s.x,s.z].join(' '))
      }
    }
  }
})

test('Старое название «Белоснежка» восстанавливает комнату по тому же адресу',async()=>{
  await warmRooms()
  const g=new Run({world:w,hint(){},settings:{quality:0},sound:{fx(){},speak(){},stopVoice(){}}})
  g.load(true)
  g.day=2
  g.minutes=630
  const d=w.doors[252]
  const {x,z}=d
  Object.assign(g.player,{x,z})
  assert.ok(resumeRoom(g,{id:d.id,x,z,name:'Детский сад № 28 «Белоснежка»',type:'kindergarten'}))
  assert.equal(g.door,d)
  assert.equal(g.tenant.name,'Детский сад №55 «Ёлочка» · корпус на Либкнехта')
})
