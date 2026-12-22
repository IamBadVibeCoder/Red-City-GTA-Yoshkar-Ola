import test from 'node:test'
import assert from 'node:assert/strict'
import {w,dist,stream,walkers,open,headroom,fixtures} from '../tools/city41/access-core.mjs'
import {orayaProfiles} from '../src/geo/oraya58.js'
import {edge} from '../src/geo/blocks.js'
import {directory,search} from '../src/geo/places.js'
import {approachPath} from '../src/geo/walk.js'
import {insideCar} from '../src/life/math.js'
import {updatedEntrance} from '../src/room-snapshot.js'
import {District} from '../src/render/buildings.js'
import {gradedBuilding} from '../src/render/grade-buildings.js'

import {lotClear,laneAt,aisleAt,parkingPath,samplePath} from '../src/life/parking-path.js'
import {residence} from '../src/indoors/landing.js'
import {forestTile} from '../src/geo/wood.js'
import surveyed from '../src/geo/oraya-gardens58.json' with {type:'json'}
const group=w.sites.oraya58

test('Пять дворов на Орая, Толстого, Пролетарской и Прохорова в поиске',()=>{
  let next=group.first,old=0
  const homes=new Map(),index=directory(w)
  for(const [id,address,levels,count,rows,start=1]of orayaProfiles){
    const b=w.buildings[id]
    assert.equal(b.addr,address)
    assert.equal(b.levels,id===200?11:levels)
    for(const [j,[side,u,key,n=count]]of rows.entries()){
      const d=w.doors[key??next++]
      const num=start+j,street=d.porch.lobbyAddress||address
      assert.equal(d.b,b)
      assert.equal(d.porch.stairNo,num)
      assert.equal(d.label,'Подъезд № '+num)
      assert.ok(dist(d,edge(b.p,side).point(u,.956))<.001,d.id)
      assert.equal(w.steps(d.x,d.z)?.porch,d.porch)
      assert.equal(w.steps(d.x,d.z)?.count,n)
      const found=search(index,street+', подъезд '+num,d)
      assert.equal(found[0]?.door?.id,d.id,[d.id,street,num])
      if(!homes.has(street))homes.set(street,[])
      homes.get(street).push(num)
      if(key!=null)old++
    }
  }
  assert.equal(homes.size,5)
  for(const [name,numbers]of homes)assert.deepEqual(numbers,numbers.map((_,j)=>j+1),name)
  assert.equal(next-group.first,3)
  assert.equal(group.count,3)
  assert.equal(old,15)

})

test('У сохранения снаружи сохраняются координаты, внутри того же дома переносится только прежний вход',()=>{
  let changed=0,stayed=0
  for(const [id,,,,rows]of orayaProfiles)for(const [,,key]of rows){
    if(key==null)continue
    const d=w.doors[key],prior=d.previousPorch
    assert.ok(prior&&d.b.id===id,key)
    const outside={location:{...prior},money:1251}
    assert.equal(updatedEntrance(w,outside),outside)
    const old={...outside,interior:{type:'residential',name:'Подъезд',id:key,...prior}}
    const q=updatedEntrance(w,old)
    assert.equal(q.money,old.money)
    assert.equal(q.interior.id,key)
    if(dist(prior,d)<2){
      assert.equal(q,old)
      stayed++
    }else{
      assert.ok(dist(q.interior,d)<.001)
      assert.ok(Math.abs(dist(q.location,d)-1.12)<.001)
      changed++
    }
  }
  assert.equal(changed+stayed,15)
  assert.ok(changed>=2&&stayed>0)
})

test('К каждому подъезду есть свободный подход при полной стоянке',async()=>{
  await walkers()
  let samples=0
  for(const [id]of orayaProfiles)for(const d of w.buildings[id].doors){
    if(!d.porch)continue
    const path=approachPath(w,d)?.path
    assert.ok(path?.length>1,d.id)
    const routes=[path]
    const steps=w.steps(d.x,d.z)
    routes.push([d,steps.at(0,steps.depth+.86)])
    for(const route of routes)for(let i=1;i<route.length;i++){
      const a=route[i-1],b=route[i],n=Math.max(1,Math.ceil(dist(a,b)/.119))
      let previous=w.floor(a.x,a.z)
      for(let j=0;j<=n;j++){
        const p={x:a.x+(b.x-a.x)*j/n,z:a.z+(b.z-a.z)*j/n}
        stream(p)
        const y=w.floor(p.x,p.z),tag=d.id+' '+p.x+', '+p.z
        assert.ok(Math.abs(y-previous)<.241,tag)
        previous=y
        assert.ok(open(p,y)&&headroom(p,y,.31)>1.82,tag)
        assert.ok(!w.near(p.x,p.z,4.7,'parking').some(q=>insideCar(p,{...q,variant:2},.364)),tag)
        samples++
      }
    }
  }
  assert.ok(samples>890)
})

test('Прохорова, 50 — этажи лифтов по подъездам. Толстого, 51 — отдельный объём у торца',()=>{
  const west=w.buildings[200],north=w.buildings[29884]
  assert.deepEqual(west.volumes.map(b=>b.levels),[9,7,11])
  assert.deepEqual(west.volumes.map(b=>b.doors.map(d=>d.porch.stairNo)),[[2,3],[1],[4]])
  assert.deepEqual(west.doors.map(d=>residence(d,{floor:22}).floor),[7,9,9,10])
  assert.deepEqual(north.volumes.map(b=>b.levels),[5,1])
  assert.deepEqual(north.volumes.map(b=>b.doors.length),[4,0])
  assert.equal(w.doors[1651].b.id,13555)
  assert.equal(w.doors[1938].b.id,23225)
  assert.equal(w.doors[49].b.id,83)
  assert.equal(w.doors[6745].porch.i,2)
  assert.equal(w.doors[6744].porch.i,1)
  assert.equal(w.doors[6743].porch.i,0)
})

test('Обе детализации трёх новых силуэтов, фасадов и подземных въездов',()=>{
  for(const id of [...orayaProfiles.map(a=>a[0]),19236,28901])for(const detail of [false,true]){
    const g=new District(w)
    gradedBuilding(g,w.buildings[id],detail)
    const b=[...g.batches.values()]
    assert.ok(b.some(q=>q.pos.length>36),id)
    assert.ok(b.every(q=>q.pos.every(Number.isFinite)&&q.rgb.every(Number.isFinite)&&q.tex.every(Number.isFinite)),id)
    if(id===19236||id===28901)assert.ok(b.every(q=>q.pos.every((n,i)=>i%3!==1||n<3.12)))
  }
  for(const [id,x,z,h]of surveyed.tall){
    const t=forestTile(w,Math.floor(x/128),Math.floor(z/128))
    assert.ok((h>0?t.plants:t.gardens).some(p=>p.x===x&&p.z===z&&p.site==='planted'),[id,x,z])
  }
})

test('Фургон выезжает из каждого кармана и проходит все прилегающие дороги',async()=>{
  await walkers()
  const cars=w.parking.map(c=>({...c,variant:2,parked:true,uncrewed:true,speed:0}))
  const life={world:w,cars,people:[],player:{hidden:true},hooks:{fixture:(...p)=>fixtures.at(...p)}}
  const {first,count}=w.sites.orayaLots58
  const spaces=cars.slice(first,first+count)
  assert.equal(count,42)
  assert.equal(spaces.filter(c=>c.parallel).length,4)
  let probes=0,samples=0
  for(const c of spaces){
    stream(c)
    const near=cars.filter(q=>q!==c&&dist(c,q)<19),hit=aisleAt(w,c)
    assert.ok(hit)
    let exits=0
    for(const dir of [-1,1]){
      const route=parkingPath(c,hit,dir)
      if(!route)continue
      exits++
      const n=Math.ceil(route.length/.11)
      for(let j=0;j<=n;j++){
        const p=samplePath(route.path,j/n*route.length)
        assert.ok(lotClear(life,c,p,near),[hit.s.id,dir,j])
        probes++
      }
    }
    assert.ok(exits>0,[c.x,c.z])
  }
  assert.ok(probes>7100)
  for(const id of [9041,41384,41385,12384,12385,12386,12387,12388,12389,83174,20685,20686,41826,41827,41828,41829,41830,41831,41832,41833,41834,41835,24996,25041]){
    const s=w.segments[id],near=cars.filter(c=>dist(c,s.a)<s.len+9)
    for(const dir of [-1,1])for(let j=0;j<=Math.ceil(s.len/.1);j++){
      const p=laneAt(s,Math.min(s.len,j*.1),dir)
      stream(p)
      assert.ok(lotClear(life,{variant:2},p,near),[id,dir,j])
      samples++
    }
  }
  assert.ok(samples>17000)
})

test('Шлагбаум на Орая открывается в обе стороны. Узкий въезд Прохорова принимает один фургон',async()=>{
  await walkers()
  const cars=w.parking.map(c=>({...c,variant:2,parked:true,uncrewed:true,speed:0}))
  const life={world:w,cars,people:[],player:{hidden:true},hooks:{fixture:(...p)=>fixtures.at(...p)}}
  const q=w.sites.liftGates.find(p=>p.osm===13042135112)
  assert.ok(q.width>4.7)
  assert.deepEqual(w.sites.below58.garages,[19236,28901])
  for(const id of [83172,83173,60466]){
    const s=w.segments[id],near=cars.filter(c=>dist(c,s.a)<s.len+9)
    for(const dir of [-1,1]){
      if(id!==60466){
        stream(q)
        const car={variant:2,hp:100,driven:true,speed:3.74,yaw:q.angle+(dir<0?Math.PI:0),
          x:q.x-dir*6.5*Math.sin(q.angle),z:q.z+dir*6.5*Math.cos(q.angle)}
        for(let i=0;i<36;i++)fixtures.senseLifts(1/30,{...life,cars:[car]})
        assert.equal(fixtures.lifts.find(o=>o.osm===q.osm).lift,1)
      }
      for(let j=0;j<=Math.ceil(s.len/.1);j++){
        const t=Math.min(s.len,j*.1),p=laneAt(s,t,dir)
        // The narrow single ramp is centred on the OSM entrance node.
        if(id===60466)Object.assign(p,{x:s.a.x+s.dx*t,z:s.a.z+s.dz*t})
        stream(p)
        assert.ok(lotClear(life,{variant:2},p,near),[id,dir,j])
      }
    }
  }
})
