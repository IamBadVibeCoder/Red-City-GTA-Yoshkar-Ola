import test from 'node:test'
import assert from 'node:assert/strict'
import {w,fixtures,walkers,stream,open,headroom,along,dist,tiled} from '../tools/city41/access-core.mjs'
import {approachPath} from '../src/geo/walk.js'
import {slotKey} from '../src/life/bays.js'
import {collision} from '../src/life/road-space.js'
import {aisleAt,parkingPath,lotClear,samplePath,laneAt} from '../src/life/parking-path.js'
import {insideCar} from '../src/life/math.js'
import {updatedEntrance} from '../src/room-snapshot.js'
import {District,building} from '../src/render/buildings.js'
import {service,sweep} from '../tools/city41/access-transit.mjs'
import {publicLines} from '../src/life/transit.js'

const rail=w.sites.stationBanks,coach=w.sites.coachBanks
const cars=w.parking.slice(rail.first,coach.first+coach.count).map(p=>({...p,variant:2,parked:true,uncrewed:true,speed:0}))
const life={world:w,cars,people:[],player:{hidden:true},hooks:{fixture:(...p)=>fixtures.at(...p)}}
const margin=(p,near)=>near.every(c=>!insideCar(p,c,.82))

test('Переход над путями. С тротуара Яналова через боковой портал до платформы, на верхней площадке выход к мосту',async()=>{
  await walkers()
  const {at,width,length,top,sides}=w.sites.stationStair
  for(const [u,v,U,V]of sides){
    const p=at((u+U)/2,(v+V)/2)
    assert.ok(w.blocked(p.x,p.z,.33))
    assert.ok(w.solid(p.x,top-.24,p.z))
  }
  for(const [u,v]of [[width,24.8],[2.124,length]]){
    const p=at(u,v)
    assert.ok(!w.blocked(p.x,p.z,.39,u===width?0:7.28))
  }
  for(const id of [68780,68781,68782,28109,28108]){
    const s=w.segments[id]
    for(let i=0;i<=Math.ceil(s.len/.13);i++){
      const p=along(s,Math.min(s.len,i*.13))
      stream(p)
      assert.ok(open(p,0)&&headroom(p,0)>1.85,id+' '+i)
    }
  }
})

test('Стоянки у железнодорожного и автобусного вокзалов. Выезд фургона и проход к дверям при полной загрузке',async t=>{
  await walkers()
  assert.equal(rail.first,9249)
  assert.equal(slotKey(w.parking[rail.first-1]),1136989518)
  assert.equal(rail.count,77)
  assert.equal(coach.first,rail.first+rail.count)
  assert.equal(coach.count,37)
  const keys=new Set(w.parking.slice(0,rail.first).map(slotKey))
  let turns=0
  for(const [i,c]of cars.entries()){
    const key=slotKey(c),hit=aisleAt(w,c)
    assert.ok(!keys.has(key))
    keys.add(key)
    stream(c)
    const near=cars.filter(q=>q!==c&&dist(c,q)<19)
    for(let j=0;j<=36;j++){
      const p={x:c.x+j*.16*Math.sin(c.yaw),z:c.z-j*.16*Math.cos(c.yaw),yaw:c.yaw}
      assert.ok(lotClear(life,c,p,near),String(key))
    }
    // Four pick-up spaces face the short arcs of the alighting loop.
    if(i>=cars.length-4)continue
    assert.ok(hit,String(key))
    let ways=0
    for(const dir of [1,-1]){
      const route=parkingPath(c,hit,dir)
      if(!route)continue
      ways++
      const n=Math.ceil(route.length/.13)
      for(let j=0;j<=n;j++)assert.ok(lotClear(life,c,samplePath(route.path,j/n*route.length),near),String(key))
    }
    assert.ok(ways,String(key))
    turns+=ways
  }
  const roads=new Set(cars.flatMap(c=>w.layers.segments.around(c.x,c.z,15)))
  for(const s of roads){
    const near=cars.filter(c=>dist(c,s.a)<s.len+9)
    if(s.r.drive){
      for(const dir of [-1,1])for(let u=0;u<=s.len;u+=.25){
        const p=laneAt(s,u,dir)
        assert.ok(near.every(q=>!collision({variant:2},p,p.yaw,q,.24)),String(s.id))
      }
    }else for(let u=0;u<=s.len;u+=.22)assert.ok(margin(along(s,u),near),String(s.id))
  }
  const doors=w.doors.filter(d=>cars.some(q=>dist(d,q)<54)).sort(tiled)
  assert.ok(doors.length>8)
  for(const d of doors){
    const q=approachPath(w,d),a=q.path.at(-1),s=q.road
    const t=Math.max(0,Math.min(s.len,(a.x-s.a.x)*s.dx+(a.z-s.a.z)*s.dz))
    const path=[...q.path,along(s,t)]
    for(let dir=0;dir<2;dir++,path.reverse()){
      let y=w.floor(path[0].x,path[0].z)
      for(let i=1;i<path.length;i++){
        const a=path[i-1],b=path[i],n=Math.max(1,Math.ceil(dist(a,b)/.16))
        const near=cars.filter(c=>dist(c,a)<dist(a,b)+5)
        for(let j=0;j<=n;j++){
          const p={x:a.x+(b.x-a.x)*j/n,z:a.z+(b.z-a.z)*j/n}
          stream(p)
          assert.ok(open(p,y)&&margin(p,near)&&headroom(p,y)>1.85,String(d.id))
          y=w.floor(p.x,p.z,y)
        }
      }
    }
  }
  t.diagnostic(cars.length+' мест, '+turns+' выездов с поворотом, '+doors.length+' дверей')
})

test('Оба конца рейса с проходом мимо стоянки и отправлением с платформ 5, 6 и 7',()=>{
  for(const ref of ['174-С','184-С','124К','140-П']){
    const i=publicLines.findIndex(l=>l.ref===ref),line=publicLines[i]
    const car=service(i)
    for(const base of [41,line.length-221]){
      const poses=[]
      const q=sweep(w,[i,ref,0,base,base+201],{poses})
      assert.ok(q.complete&&poses.length>80,ref)
      assert.deepEqual(q.hits,[])
      for(const p of poses){
        for(const c of cars)if(Math.abs(c.x-p.x)<11&&Math.abs(c.z-p.z)<11)
          assert.ok(!collision(car,p,Math.atan2(p.u,p.v),c,.23),ref)
      }
    }
  }
})

test('Два входа Яналова, фасады по обе стороны площади и прежнее сохранение внутри «Мюллер Холл»',()=>{
  const {first,count}=w.sites.stationEntries
  assert.equal(count,2)
  assert.equal(w.doors[first].b.id,19427)
  assert.equal(w.doors[first+1].b.id,600)
  assert.equal(w.stationVenues.length,10)
  const old={id:2027,x:2397.482,z:974.594,name:'Мюллер Холл',type:'bar'}
  const before={interior:old,location:{x:old.x,z:old.z+1}}
  const moved=updatedEntrance(w,before)
  const d=w.doors[old.id]
  assert.equal(moved.interior.id,d.id)
  assert.equal(dist(d,moved.interior),0)
  assert.ok(dist(d,old)>16)
  assert.ok(!w.blocked(moved.location.x,moved.location.z,.38))
  const other={...before,interior:{...old,name:'Иной магазин'}}
  assert.equal(updatedEntrance(w,other),other)
  for(const detail of [true,false]){
    const g=new District(w)
    for(const id of [28932,19427,3132,600,29651])building(g,w.buildings[id],detail)
    for(const s of ["O'fresh",'МЮЛЛЕР ХОЛЛ','ГРУЗОВОЙ ТЕРМИНАЛ'])assert.ok(g.signs.some(q=>q[0]===s))
    for(const b of g.batches.values())assert.ok(b.pos.every(Number.isFinite))
  }
})

test('Сохранённая игра до переноса двери 2027 восстанавливает зал, деньги, кассу и свободный выход на ПК и телефоне',async()=>{
  const {Run}=await import('../src/run.js')
  const {warmRooms}=await import('../src/venue-loader.js')
  await warmRooms()
  for(const mobile of [false,true]){
    function game(saved){
      const g=new Run({world:w,mobile,settings:{quality:0,auto:false},hint(){},sound:{fx(){},speak(){},stopVoice(){}}})
      g.load(true,saved||{})
      return g
    }
    const original=game(),d=w.doors[2027],prior={...d,x:2397.482,z:974.594}
    Object.assign(original.player,{x:prior.x+prior.nx,z:prior.z+prior.nz,car:null})
    original.enter(prior,d.tenants[0])
    original.money=16902
    const till=original.till
    original.save()
    const saved=JSON.parse(JSON.stringify(original.runs))
    original.leave()
    assert.equal(saved.explore.interior.x,prior.x)
    const resumed=game(saved)
    assert.equal(resumed.door?.id,d.id)
    assert.equal(resumed.tenant?.name,'Мюллер Холл')
    assert.equal(resumed.money,16902)
    assert.equal(resumed.till,till)
    resumed.leave()
    assert.ok(dist(resumed.player,d)<4&&!w.blocked(resumed.player.x,resumed.player.z,.38))
  }
})
