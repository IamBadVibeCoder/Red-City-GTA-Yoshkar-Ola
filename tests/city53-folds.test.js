import test from 'node:test'
import assert from 'node:assert/strict'
import {w,fixtures,dist,stream,walkers,open,headroom} from '../tools/city41/access-core.mjs'
import {forestTile} from '../src/geo/wood.js'
import gardens from '../src/geo/fold-gardens53.json' with {type:'json'}
import courts from '../src/geo/fold-courts53.json' with {type:'json'}
import {foldHomes} from '../src/geo/folds53.js'
import {edge} from '../src/geo/blocks.js'
import {directory,search} from '../src/geo/places.js'
import {approachPath} from '../src/geo/walk.js'
import {insideCar} from '../src/life/math.js'
import {updatedEntrance} from '../src/room-snapshot.js'
import {District} from '../src/render/buildings.js'
import {gradedBuilding} from '../src/render/grade-buildings.js'

const group=w.sites.folds53

test('Девяносто один подъезд в шестнадцати домах. Нумерация проходит через все корпуса',()=>{
  let next=group.first,old=0
  const homes=new Map(),index=directory(w)
  for(const [id,address,levels,count,rows,start=1]of foldHomes){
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
  assert.equal(homes.size,16)
  for(const [name,numbers]of homes)assert.deepEqual(numbers,numbers.map((_,j)=>j+1),name)
  assert.equal(next-group.first,47)
  assert.equal(group.count,47)
  assert.equal(old,44)
  assert.equal(w.buildings[7884].doors.find(d=>d.porch)?.porch.i,2)
  assert.equal(w.doors[4529].b.id,1068)
  const other=search(index,'Ленинский проспект, 19, подъезд 3',w.doors[5483])
  assert.ok(other.some(r=>r.door?.id===5483))
})

test('У сохранения снаружи сохраняются координаты, внутри того же дома переносится только прежний вход',()=>{
  let changed=0,stayed=0
  for(const [id,,,,rows]of foldHomes)for(const [,,key]of rows){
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
  assert.equal(changed+stayed,44)
  assert.ok(changed>10&&stayed>3)
})

test('Подходы вдоль углов, пристроек и арок свободны при заполненных фургонами стоянках',async()=>{
  await walkers()
  let samples=0
  for(const [id]of foldHomes)for(const d of w.buildings[id].doors){
    const path=approachPath(w,d)?.path
    assert.ok(path?.length>1,d.id)
    const routes=[path]
    if(d.porch)routes.push([d,{x:d.x+d.nx*2.85,z:d.z+d.nz*2.85}])
    for(const route of routes)for(let i=1;i<route.length;i++){
      const a=route[i-1],b=route[i],n=Math.max(1,Math.ceil(dist(a,b)/.119))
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
  assert.ok(samples>5000)
})

test('Составные фасады со стороны дворов строятся с обоими уровнями детализации',()=>{
  for(const [id]of foldHomes)for(const detail of [false,true]){
    const g=new District(w)
    gradedBuilding(g,w.buildings[id],detail)
    const b=[...g.batches.values()]
    assert.ok(b.some(q=>q.pos.length>36),id)
    assert.ok(b.every(q=>q.pos.every(Number.isFinite)),id)
  }
})

test('Низкая ограда на Суворова и посадки перед домами не пересекаются с объектами',()=>{
  assert.equal(courts.rails.length,9)
  for(const [x,z,u,v] of courts.rails){
    const a={x:.5*(x+u),z:.5*(z+v)}
    stream(a)
    assert.equal(fixtures.at(a.x,a.z,.11)?.kind,'edging')
  }
  assert.equal(gardens.tall.length,122)
  for(const [id,x,z,h]of gardens.tall){
    stream({x,z})
    const t=forestTile(w,Math.floor(x/128),Math.floor(z/128))
    assert.ok((h>0?t.plants:t.gardens).some(q=>q.site==='planted'&&q.x===x&&q.z===z),id+' '+x+','+z)
    assert.ok(!fixtures.at(x,z,h>0?.67:.34),id+' '+x+','+z)
  }
})

test('После переноса каждое крыльцо принадлежит ровно одному фасаду своего корпуса',()=>{
  let n=0
  for(const [id]of foldHomes){
    const b=w.buildings[id]
    if(!b.volumes)continue
    for(const d of b.doors){
      const parts=b.volumes.filter(v=>v.doors.includes(d))
      assert.equal(parts.length,1,d.id)
      if(!d.porch)continue
      const part=parts[0],p=d.porch
      assert.equal(b.volumes.filter(v=>v.porches.includes(p)).length,1,d.id)
      assert.ok(part.porches.includes(p),d.id)
      assert.ok(part.outerWall.some((index,i)=>{
        if(index!==p.i)return false
        const e=edge(part.p,i),u=(p.x-e.x)*e.nz-(p.z-e.z)*e.nx
        return u>0&&u<e.length&&dist(p,e.point(u))<.002
      }),d.id)
      n++
    }
  }
  assert.equal(n,13)
})
