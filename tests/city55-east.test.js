import test from 'node:test'
import assert from 'node:assert/strict'
import {w,dist,stream,walkers,open,headroom,fixtures} from '../tools/city41/access-core.mjs'
import {eastHomes55} from '../src/geo/telmana55.js'
import {edge} from '../src/geo/blocks.js'
import {directory,search} from '../src/geo/places.js'
import {approachPath} from '../src/geo/walk.js'
import {insideCar} from '../src/life/math.js'
import {updatedEntrance} from '../src/room-snapshot.js'
import {District} from '../src/render/buildings.js'
import {gradedBuilding} from '../src/render/grade-buildings.js'

import {lotClear,laneAt} from '../src/life/parking-path.js'
const group=w.sites.eastHomes55

test('Нумерация и поиск на Тельмана и 8 Марта',()=>{
  let next=group.first,old=0
  const homes=new Map(),index=directory(w)
  for(const [id,address,levels,count,rows,start=1]of eastHomes55){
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
  assert.equal(homes.size,4)
  for(const [name,numbers]of homes)assert.deepEqual(numbers,numbers.map((_,j)=>j+1),name)
  assert.equal(next-group.first,6)
  assert.equal(group.count,6)
  assert.equal(old,7)

})

test('У сохранения снаружи сохраняются координаты, внутри того же дома переносится только прежний вход',()=>{
  let changed=0,stayed=0
  for(const [id,,,,rows]of eastHomes55)for(const [,,key]of rows){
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
  assert.equal(changed+stayed,7)
  assert.ok(changed>=2&&stayed>0)
})

test('Все проходы открыты, на боковых крыльцах есть площадка для поворота между ступенями и штакетником',async()=>{
  await walkers()
  let samples=0
  for(const [id]of eastHomes55)for(const d of w.buildings[id].doors){
    const path=approachPath(w,d)?.path
    assert.ok(path?.length>1,d.id)
    const routes=[path]
    const steps=w.steps(d.x,d.z)
    // Go straight to a point 86 cm beyond the last tread. At no. 27
    // the footpath then turns north between the house and the fence.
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
  assert.ok(samples>1010)
})

test('Обе детализации жилых домов, включая два этажа и надземную теплотрассу на Тюленина',()=>{
  for(const [id]of [...eastHomes55,[2583],[588]])for(const detail of [false,true]){
    const g=new District(w)
    gradedBuilding(g,w.buildings[id],detail)
    const b=[...g.batches.values()]
    assert.ok(b.some(q=>q.pos.length>36),id)
    assert.ok(b.every(q=>q.pos.every(Number.isFinite)),id)
  }
})


test('Опоры у Тюленина, 19 стоят у дома, калитка и проезд свободны',async()=>{
  await walkers()
  const b=w.buildings[2583],e=edge(b.p,2)
  assert.equal(b.levels,2)
  assert.equal(b.suburbPipe.length,1)
  const [pipe]=b.suburbPipe
  assert.equal(pipe.posts.length,3)
  for(const p of pipe.posts){
    stream(p)
    assert.ok(w.structural(p.x,p.z,.042))
    assert.ok(!fixtures.at(p.x,p.z,.42))
    const r=w.nearest(p.x,p.z,10,s=>s.r.drive)
    assert.equal(r.s.id,2261)
    assert.ok(r.d>r.s.r.width*.5+.85)
  }
  for(const x of [8.705,11.413,13.07,14.61])for(let d=.96;d<6.12;d+=.14){
    const p=e.point(x,d)
    stream(p)
    const y=w.floor(p.x,p.z)
    assert.ok(open(p,y)&&headroom(p,y,.33)>1.82,x+' '+d)
  }
})

test('Школа № 17, проход из двора по восьми ступеням до двухстворчатой двери и обратно',async()=>{
  await walkers()
  const d=w.doors[296],p=d.stairs
  assert.equal(d.b.id,588)
  assert.equal(d.b.addr,'улица 8 Марта, 19')
  assert.deepEqual([d.x,d.z],[3523.013,-926.484])
  assert.equal(p.count,8)
  for(const sign of [-1,1])for(const x of [-.47,0,.47]){
    let prior=null
    for(let i=0;i<=235;i++){
      const n=(sign===1?i:235-i)*.098+.39,q=p.at(x,n)
      stream(q)
      const h=w.floor(q.x,q.z)
      assert.ok(open(q,h)&&headroom(q,h,.32)>1.82,n)
      if(prior!==null)assert.ok(Math.abs(h-prior)<.19,n)
      prior=h
    }
  }
})

test('По грунтовому участку Тельмана и соседним улицам проходят фургоны в обоих направлениях',async()=>{
  for(const id of [4927,4928]){
    const s=w.segments[id]
    assert.equal(s.r.surface,'gravel')
    assert.ok(s.r.unmarked&&s.r.bareVerge)
  }
  const cars=w.parking.map(c=>({...c,variant:2,parked:true,uncrewed:true,speed:0}))
  const life={world:w,cars,people:[],player:{hidden:true},hooks:{fixture:(...p)=>fixtures.at(...p)}}
  await walkers()
  let samples=0
  for(const id of [4927,4928,7151,7152,2261,32366,32368]){
    const s=w.segments[id],near=cars.filter(c=>dist(c,s.a)<s.len+9)
    assert.ok(s.r.drive,id)
    for(const dir of [-1,1])for(let j=0;j<=Math.ceil(s.len/.142);j++){
      const t=Math.min(s.len,j*.142),p=laneAt(s,t,dir)
      stream(p)
      assert.ok(lotClear(life,{variant:2},p,near),id+' '+dir+' '+t)
      samples++
    }
  }
  assert.ok(samples>6300,samples)
})
