import {edge} from '../src/geo/blocks.js'
import test from 'node:test'
import assert from 'node:assert/strict'
import data from '../public/data/world.json' with {type:'json'}
import survey from '../src/geo/suburb-homes41.json' with {type:'json'}
import {World,along,dist} from '../src/geo/index.js'
import {approachPath} from '../src/geo/walk.js'
import {trackWood} from '../src/geo/wood.js'
import {directory,search} from '../src/geo/places.js'
import {Run} from '../src/run.js'
import {Fixtures} from '../src/destruction.js'
import {updatedEntrance} from '../src/room-snapshot.js'
import {District,building} from '../src/render/buildings.js'
import {styleFor} from '../src/render/district.js'
import {suburbFronts} from '../src/render/suburb-homes41.js'
import {warmRooms} from '../src/venue-loader.js'

const w=new World(data),doors=w.doors.filter(d=>d.porch?.suburb&&['ruem','znamen'].includes(d.b.suburbHome)),fixtures=new Fixtures(w)
const avatar={world:w,fixtures,life:{cars:[]},player:{ground:0}}
const ready=p=>{fixtures.refresh(p);trackWood(w,p)}

test('Руэм и Знаменский. Номера подъездов идут по фасаду, старые ID и точки OSM сохранены',()=>{
  let next=survey.ruem.first
  const places=directory(w),seen=new Set()
  assert.equal(survey.source,w.sourceSha256)
  for(const name of ['ruem','znamen']){
    const group=survey[name]
    assert.equal(next,group.first)
    for(const [id,address,levels,count,rows] of group.profiles){
      const b=w.buildings[id]
      assert.equal(b.suburbHome,name,address)
      assert.equal(b.addr,address)
      assert.equal(b.levels,levels)
      if(id===21043){
        const p=data.buildings[id].p,l=edge(p,0)
        const a=l.point(l.length+6.1),c=edge(p,2).point(-6.1)
        assert.deepEqual(b.p,[...p.slice(0,2),a.x,a.z,c.x,c.z,...p.slice(6)])
      }else assert.deepEqual(b.p,data.buildings[id].p)
      assert.equal(b.porches.length,rows.length,address)
      for(const [j,[side,u,key,steps=count,origin]] of rows.entries()){
        const d=w.doors[key??next++],label=address+' подъезд '+(j+1)
        assert.ok(d.b===b&&!seen.has(d),label)
        seen.add(d)
        assert.deepEqual([d.porch.i,d.porch.u,d.porch.stairNo],[side,u,j+1],label)
        assert.equal(search(places,label,d)[0]?.door?.id,d.id,label)
        assert.equal(w.steps(d.x,d.z)?.count,steps,label)
        assert.equal(w.layers.doors.at(d.x,d.z).filter(v=>v===d).length,1)
        if(origin==='osm'){
          assert.ok(!d.porch.estimated&&!d.previousPorch,label)
          assert.ok(data.buildings[id].porches.some(p=>dist(p,d.porch)<.001),label)
        }else if(key!=null){
          const old=d.previousPorch
          const save={cash:4213,location:{...old},interior:{type:'residential',id:key,...old}}
          const moved=updatedEntrance(w,save)
          assert.equal(moved.cash,4213)
          assert.ok(dist(moved.interior,d)<2,label)
          if(dist(old,d)>=2)assert.ok(dist(moved.location,d)<1.17,label)
          const street={...save,interior:null}
          assert.equal(updatedEntrance(w,street),street)
        }
      }
    }
  }
  assert.equal(seen.size,doors.length)
  assert.equal(doors.length,155)
  assert.equal(next-survey.ruem.first,46)
  assert.equal(w.buildings[13265].addr,'улица Шумелёва, 30')
  assert.equal(w.buildings[13266].addr,'улица Шумелёва, 31')
  assert.equal(w.buildings[30038].levels,2)
  assert.equal(w.buildings[5962].levels,2)
  assert.deepEqual(w.buildings[21037].doors.slice(0,4).map(d=>d.id),[2709,2710,2711,2712])
})

test('Через крыльцо и двор можно пройти в обе стороны до оси улицы',()=>{
  for(const d of doors){
    const tag=d.id+' '+d.b.addr
    const stair=w.steps(d.x,d.z),q=approachPath(w,d)
    assert.ok(stair&&q?.road&&!q.road.indoor,tag)
    for(const side of [-1,1]){
      const corner=stair.at(stair.half*side,stair.depth)
      const r=w.nearest(corner.x,corner.z,15,t=>t.r.drive&&!t.r.bridge)
      if(r)assert.ok(r.d>=r.s.r.width*.5+.35,tag)
    }
    const s=q.road,end=q.path.at(-1),u=Math.max(0,Math.min(s.len,(end.x-s.a.x)*s.dx+(end.z-s.a.z)*s.dz))
    const path=[d,...q.path,along(s,u)]
    for(let i=0;i<2;i++){
      avatar.player.ground=w.floor(path[0].x,path[0].z)
      for(let j=1;j<path.length;j++){
        const a=path[j-1],b=path[j],n=Math.max(1,Math.ceil(dist(a,b)/.14))
        ready(a)
        for(let k=0;k<=n;k++){
          const x=a.x+(b.x-a.x)*k/n,z=a.z+(b.z-a.z)*k/n
          assert.ok(Run.prototype.open.call(avatar,x,z),tag)
          const h=w.floor(x,z,avatar.player.ground)
          assert.ok(w.clearance(x,z,.28,h)-h>1.85,tag)
          avatar.player.ground=h
        }
      }
      path.reverse()
    }
  }
})

test('Все жилые входы открываются и выпускают игрока на улицу',async()=>{
  await warmRooms()
  const games=[false,true].map(mobile=>{
    const game=new Run({world:w,mobile,settings:{quality:0,auto:false},hint(){},sound:{fx(){},speak(){},stopVoice(){}}})
    game.load(true)
    return game
  })
  for(const d of doors){
    const g=games[d.id%2],tag=d.id+' '+d.b.addr
    trackWood(w,d)
    assert.ok(g.travel({x:d.x,z:d.z}),tag)
    assert.equal(g.interaction?.[2]?.id,d.id,tag)
    g.action()
    assert.equal(g.door?.id,d.id,tag)
    assert.equal(g.room.home.levels,d.b.levels,tag)
    g.leave()
    assert.ok(dist(g.player,d)<2.13,tag)
  }
})

test('В ближней и дальней моделях дома совпадают. Номера попадают на жилые двери',()=>{
  const seen=new Set(doors.map(d=>d.b))
  for(const [id,front] of Object.entries(suburbFronts)){
    const b=w.buildings[id]
    if(front.address)assert.ok(styleFor(b).med===front,id+' '+b.addr)
    seen.add(b)
  }
  for(const b of seen)for(const detail of [true,false]){
    const g=new District(w)
    building(g,b,detail)
    for(const batch of g.batches.values())assert.ok(batch.pos.every(Number.isFinite),b.addr)
    if(detail&&b.suburbHome)assert.equal(g.signs.filter(a=>a[0].startsWith('ПОДЪЕЗД ')).length,b.porches.length,b.addr)
  }
})

test('Опоры теплотрасс обходят улицы и тротуары, для проезда есть поднятая секция',()=>{
  let roads=0
  for(const {f,posts,spans} of w.sites.suburbPipes){
    for(const p of posts){
      const r=w.nearest(p.x,p.z,10,s=>!s.r.bridge)
      if(r)assert.ok(r.d>=r.s.r.width*.5+.85,JSON.stringify(p))
      assert.ok(w.structural(p.x,p.z,.042))
    }
    for(const [a,b,y] of spans){
      for(let t=a;t<b;t+=.25){
        const p=f.at(t,0)
        const r=w.nearest(p.x,p.z,9,s=>s.r.drive&&!s.r.bridge)
        if(!r||r.d>=r.s.r.width*.5+1)continue
        roads++
        assert.ok(y>=5.2,JSON.stringify(p))
        assert.ok(w.clearance(p.x,p.z,.23,0)>5,JSON.stringify(p))
      }
    }
  }
  assert.ok(roads>32)
})

test('Фрагменты оград обходят улицы и остаются разрушаемыми при выгрузке дворов',()=>{
  const keys=new Set(),origins=new Map()
  const f=new Fixtures(w)
  for(const p of w.sites.suburbFences){
    f.refresh(p)
    const door=f.at(p.x,p.z,.12)
    assert.equal(door?.kind,'picket',String(p.way))
    assert.ok(!keys.has(door.id))
    keys.add(door.id)
    if(!origins.has(p.way))origins.set(p.way,p)
    for(const dir of [-1,0,1]){
      const x=p.x+dir*p.width*.5*Math.cos(p.angle),z=p.z+dir*p.width*.5*Math.sin(p.angle)
      const r=w.nearest(x,z,10,()=>true)
      if(r)assert.ok(r.d>=r.s.r.width*.5+1.67,String(p.way))
    }
  }
  assert.equal(keys.size,843)
  assert.equal(origins.size,15)
  for(const {x,z,angle} of origins.values()){
    f.refresh({x,z})
    const fence=f.at(x,z,.1)
    const dir={x:-Math.sin(angle),z:Math.cos(angle),y:0}
    const eye={x:x-dir.x*.68,y:1,z:z-dir.z*.68}
    assert.equal(f.trace(eye,dir,.8)?.o?.id,fence.id)
    assert.equal(f.damage(fence,80,dir),true)
    const saved=f.snapshot()
    f.restore(saved)
    f.refresh({x,z})
    assert.equal(f.at(x,z,.12),null)
    assert.equal(f.objects.get(fence.id)?.hp,0)
  }
})
