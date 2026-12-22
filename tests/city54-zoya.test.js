import gardens from '../src/geo/zoya-gardens54.json' with {type:'json'}
import {forestTile} from '../src/geo/wood.js'
import test from 'node:test'
import assert from 'node:assert/strict'
import {w,dist,stream,walkers,open,headroom,fixtures} from '../tools/city41/access-core.mjs'
import {zoyaHomes} from '../src/geo/zoya54.js'
import {edge} from '../src/geo/blocks.js'
import {directory,search} from '../src/geo/places.js'
import {approachPath} from '../src/geo/walk.js'
import {insideCar} from '../src/life/math.js'
import {updatedEntrance} from '../src/room-snapshot.js'
import {District} from '../src/render/buildings.js'
import {gradedBuilding} from '../src/render/grade-buildings.js'

const group=w.sites.zoya54

test('Зои Космодемьянской. Нумерация и поиск у шести соседних домов',()=>{
  let next=group.first,old=0
  const homes=new Map(),index=directory(w)
  for(const [id,address,levels,count,rows,start=1]of zoyaHomes){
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
  assert.equal(homes.size,6)
  for(const [name,numbers]of homes)assert.deepEqual(numbers,numbers.map((_,j)=>j+1),name)
  assert.equal(next-group.first,7)
  assert.equal(group.count,7)
  assert.equal(old,17)

})

test('У сохранения снаружи сохраняются координаты, внутри того же дома переносится только прежний вход',()=>{
  let changed=0,stayed=0
  for(const [id,,,,rows]of zoyaHomes)for(const [,,key]of rows){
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
  assert.equal(changed+stayed,17)
  assert.ok(changed>3&&stayed>0)
})

test('Подходы вдоль углов, пристроек и арок свободны при заполненных фургонами стоянках',async()=>{
  await walkers()
  let samples=0
  for(const [id]of zoyaHomes)for(const d of w.buildings[id].doors){
    const path=approachPath(w,d)?.path
    assert.ok(path?.length>1,d.id)
    const routes=[path]
    if(d.ryzhik54)routes.push([d.stairs.at(0,.381),d.stairs.at(0,2.85)])
    if(d.porch)routes.push([d,{x:d.x+d.nx*2.85,z:d.z+d.nz*2.85}])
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
  assert.ok(samples>1100)
})

test('Фасады у домов 126–132 строятся с обоими уровнями детализации',()=>{
  for(const [id]of [...zoyaHomes,[587]])for(const detail of [false,true]){
    const g=new District(w)
    gradedBuilding(g,w.buildings[id],detail)
    const b=[...g.batches.values()]
    assert.ok(b.some(q=>q.pos.length>36),id)
    assert.ok(b.every(q=>q.pos.every(Number.isFinite)),id)
  }
})

test('«Рыжик» у торцевого входа в доме 128, прежние двери Ozon и мастерской сохранены',()=>{
  const b=w.buildings[352],d=w.doors[group.first+group.count]
  assert.equal(d.b,b)
  assert.ok(dist(d,edge(b.p,2).point(5.45))<.001)
  assert.equal(d.tenants.length,1)
  const t=d.tenants[0]
  assert.equal(t.name,'Рыжик')
  assert.equal(t.type,'convenience')
  assert.equal(t.addr,b.addr)
  assert.equal(t.ryzhik54,true)
  assert.equal(t.branchHours,'07:30-21:30')
  assert.equal(d.stairs.count,5)
  assert.equal(w.floor(d.x,d.z),.785)
  assert.equal(w.ryzhik54[0],t)
  assert.equal(w.doors[203].b,b)
  const sign=w.doors[203],stair=b.porches.find(p=>p.stairNo===3)
  const separation=Math.abs((stair.x-sign.x)*sign.nz-(stair.z-sign.z)*sign.nx)
  assert.ok(separation-sign.fasciaLimit*.5>1.635)
  assert.equal(w.doors[204].b,b)
  assert.equal(w.doors[204].tenants[0].name,'Ozon')
})

test('Площадка у магазина, горка у 130 и посадки вдоль подъездов совместимы',()=>{
  const d=w.sites.ryzhik54.doors[0],p=d.stairs.at(4,2),q=d.stairs.at(4,3.9)
  assert.equal(w.courtSurface(p.x,p.z),'tar')
  assert.equal(w.courtSurface(q.x,q.z),null)
  const slides=w.sites.recreation.filter(q=>dist(q,{x:3491.05,z:-757.45})<4)
  assert.equal(slides.length,1)
  assert.equal(slides[0].kind,'slide')
  assert.equal(gardens.tall.length,63)
  for(const [id,x,z,h]of gardens.tall){
    stream({x,z})
    const t=forestTile(w,Math.floor(x/128),Math.floor(z/128))
    assert.ok((h>0?t.plants:t.gardens).some(q=>q.site==='planted'&&q.x===x&&q.z===z),id+' '+x+','+z)
    assert.ok(!fixtures.at(x,z,h>0?.67:.34),id+' '+x+','+z)
  }
})
