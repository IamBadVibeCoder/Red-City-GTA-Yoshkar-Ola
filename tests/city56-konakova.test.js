import test from 'node:test'
import assert from 'node:assert/strict'
import {w,dist,stream,walkers,open,headroom,fixtures} from '../tools/city41/access-core.mjs'
import {konakovaProfiles} from '../src/geo/konakova56.js'
import {edge} from '../src/geo/blocks.js'
import {directory,search} from '../src/geo/places.js'
import {approachPath} from '../src/geo/walk.js'
import {insideCar} from '../src/life/math.js'
import {updatedEntrance} from '../src/room-snapshot.js'
import {District} from '../src/render/buildings.js'
import {gradedBuilding} from '../src/render/grade-buildings.js'

import {lotClear,laneAt,aisleAt,parkingPath,samplePath} from '../src/life/parking-path.js'
const group=w.sites.konakova56

test('Нумерация и поиск на Конакова и Первомайской',()=>{
  let next=group.first,old=0
  const homes=new Map(),index=directory(w)
  for(const [id,address,levels,count,rows,start=1]of konakovaProfiles){
    const b=w.buildings[id]
    assert.equal(b.addr,address)
    assert.equal(b.levels,levels)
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
  assert.equal(homes.size,2)
  for(const [name,numbers]of homes)assert.deepEqual(numbers,numbers.map((_,j)=>j+1),name)
  assert.equal(next-group.first,8)
  assert.equal(group.count,8)
  assert.equal(old,5)

})

test('У сохранения снаружи сохраняются координаты, внутри того же дома переносится только прежний вход',()=>{
  let changed=0,stayed=0
  for(const [id,,,,rows]of konakovaProfiles)for(const [,,key]of rows){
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
  assert.equal(changed+stayed,5)
  assert.ok(changed>=2&&stayed>0)
})

test('К каждому подъезду есть свободный подход при полной стоянке',async()=>{
  await walkers()
  let samples=0
  for(const [id]of konakovaProfiles)for(const d of w.buildings[id].doors){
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
  assert.ok(samples>750)
})

test('Обе детализации двух крыльев, башни, арки и новых домов на Конакова',()=>{
  for(const [id]of [...konakovaProfiles,[5201]])for(const detail of [false,true]){
    const g=new District(w)
    gradedBuilding(g,w.buildings[id],detail)
    const b=[...g.batches.values()]
    assert.ok(b.some(q=>q.pos.length>36),id)
    assert.ok(b.every(q=>q.pos.every(Number.isFinite)),id)
  }
})



test('На Первомайской, 79 пятиэтажные крылья, угловая башня и арочный проезд',()=>{
  const north=w.buildings[29885],south=w.buildings[29886]
  assert.equal(south.levels,5)
  assert.equal(south.structure,'brick')
  assert.equal(north.structure,'brick')
  assert.deepEqual(north.volumes.map(b=>b.levels),[9,5,1,5])
  assert.deepEqual(north.volumes.map(b=>b.doors.map(d=>d.porch.stairNo).sort((a,b)=>a-b)),[[9],[10,11],[],[6,7,8]])
  const span=north.spans[0]
  assert.deepEqual(span.p,north.parts[3].p)
  assert.equal(span.base,3.8)
  assert.equal(span.h,south.h)
  assert.ok(span.silicateBridge)
  assert.equal(w.doors[832].b.id,5122)
  assert.equal(w.doors[5303].b.id,5201)
})

test('Оба направления под аркой и во дворах на фургоне при занятых четырёх парковочных местах',async()=>{
  await walkers()
  const cars=w.parking.map(c=>({...c,variant:2,parked:true,uncrewed:true,speed:0}))
  const life={world:w,cars,people:[],player:{hidden:true},hooks:{fixture:(...p)=>fixtures.at(...p)}}
  const {first,count}=w.sites.konakovaParking
  assert.equal(count,4)
  for(const c of cars.slice(first,first+count)){
    stream(c)
    const near=cars.filter(q=>q!==c&&dist(c,q)<19),hit=aisleAt(w,c)
    assert.ok(hit)
    const route=parkingPath(c,hit,-1)
    assert.ok(route)
    const n=Math.ceil(route.length/.11)
    for(let i=0;i<=n;i++)assert.ok(lotClear(life,c,samplePath(route.path,route.length*i/n),near))
  }
  let samples=0
  for(const id of [6830,6831,6832,6833,6834,15485,15486,15487,24997,24998,83087,83088,83089,12388,12389,81715]){
    const s=w.segments[id],near=cars.filter(c=>dist(c,s.a)<s.len+9)
    for(const dir of [-1,1])for(let j=0;j<=Math.ceil(s.len/.1);j++){
      const p=laneAt(s,Math.min(s.len,j*.1),dir)
      stream(p)
      assert.ok(lotClear(life,{variant:2},p,near),id+' '+dir+' '+j)
      samples++
    }
  }
  assert.ok(samples>8200)
})
