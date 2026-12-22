import test from 'node:test'
import assert from 'node:assert/strict'
import {w,dist,open,headroom,stream,walkers} from '../tools/city41/access-core.mjs'
import {World,contains} from '../src/geo/index.js'
import {directory} from '../src/geo/places.js'
import {edge} from '../src/geo/blocks.js'
import {sportHomes} from '../src/geo/sportivny54.js'
import {approachPath} from '../src/geo/walk.js'
import {District} from '../src/render/buildings.js'
import {gradedBuilding} from '../src/render/grade-buildings.js'
import {roofAt} from '../src/geo/climb-geometry.js'
import {Run} from '../src/run.js'
import {warmRooms} from '../src/venue-loader.js'
import {updatedEntrance} from '../src/room-snapshot.js'
import {readFileSync} from 'node:fs'

const homes=sportHomes.map(([id])=>w.buildings[id])
const doors=homes.flatMap(b=>b.doors.filter(d=>d.porch?.suburb==='sport54'))
const sites=[w.buildings[30204],w.buildings[30062]]

test('Дома 4Б и 8. Жилые входы расположены на обоих крыльях, номера растут по двору',()=>{
  const keys=id=>w.buildings[id].porches.toSorted((a,b)=>a.stairNo-b.stairNo).map(p=>p.i)
  assert.deepEqual(keys(23138),[23,23,24,24,24,24,24,24])
  assert.deepEqual(keys(23676),[2,2,2,5,7,7])
  assert.deepEqual(keys(19133),[1,1])
  assert.deepEqual(keys(23109),[11,15])
  assert.deepEqual(keys(299),[1,1])
  assert.deepEqual(w.buildings[21031].porches.map(p=>+(p.stairNo||p.ref)).sort(),[2,3,4,5,6])
  assert.equal(w.doors[1865].tenants[0].name,'Ozon')
  assert.equal(w.sites.sportivny54.count,9)
  assert.equal(doors.length,27)
  for(const d of doors){
    const p=d.porch
    assert.ok(dist(p,edge(d.b.p,p.i).point(p.u))<.002)
    assert.ok(dist(d,edge(d.b.p,p.i).point(p.u,.956))<.002)
  }
  const b=w.buildings[30037]
  assert.equal(b.year,1998)
  assert.deepEqual(b.volumes.map(v=>v.porches.length),[1,0])
  assert.equal(b.volumes[1].doors.filter(d=>d.tenants.length).length,3)
})

test('Оба строительных пятна по проекту 2023 года, правдоподобный просвет к 7А и 7Б, низкие крыши пристроек',()=>{
  for(const [k,b] of sites.entries()){
    assert.equal(b.doors.length,0)
    assert.equal(b.sportPosition,8+k)
    const [main,low]=b.volumes
    assert.equal(main.h,43.9)
    assert.equal(low.h,k===0?4.2:6.7)
    assert.equal(low.levels,1+k)
    for(const v of b.volumes)for(const [i,index]of v.outerWall.entries()){
      const e=edge(v.p,i)
      const point=e.point(.5*e.length,-.117)
      const {x,z}=point,beyond=e.point(.5*e.length,.074)
      assert.ok(contains(x,z,v)&&contains(x,z,b))
      assert.ok(!contains(beyond.x,beyond.z,v))
      assert.equal(contains(beyond.x,beyond.z,b),index<0)
      assert.ok(w.solid(x,v.h-.068,z))
      assert.ok(!w.solid(x,v.h+.197,z))
      if(v===low&&k===0)assert.equal(roofAt({world:w},x,z)?.top,v.h+.012)
    }
  }
  assert.equal(w.courtSurface(1812,-600),'grit')
  for(const id of [77903,48147,48836,48837,77815,77825]){
    const s=w.segments[id],side=s.r.drive?1.96:.54
    for(let i=0;i<=s.len;i+=.15)for(const dir of [-1,0,1]){
      const x=s.a.x+s.dx*i-s.dz*dir*side,z=s.a.z+s.dz*i+s.dx*dir*side
      for(const b of sites)assert.ok(!contains(x,z,b),[id,i,dir])
    }
  }
})

test('Верхние и нижние объёмы отображаются в обоих уровнях детализации. Таблички жилых дверей на своих стенах',()=>{
  for(const b of [...sites,...homes])for(const detail of [false,true]){
    const g=new District(w)
    gradedBuilding(g,b,detail)
    let size=0
    for(const {pos} of g.batches.values()){
      assert.ok(pos.every(Number.isFinite),b.id)
      size+=pos.length
    }
    assert.ok(size>1000&&size<520000,[b.id,detail,size])
    if(detail)for(const d of doors.filter(d=>d.b===b))
      assert.equal(g.signs.filter(s=>s[0]==='ПОДЪЕЗД '+d.porch.stairNo).length,1,d.id)
  }
})

test('Из каждого подъезда можно выйти к проезду. Прежняя квартира восстанавливается на телефоне и ПК',async()=>{
  await walkers()
  await warmRooms()
  const old=new World(JSON.parse(readFileSync(new URL('../public/data/world.json',import.meta.url))),{frontier:null}),places=directory(w)
  const game=(world,mobile)=>new Run({world,mobile,settings:{quality:0,auto:false},hint(){},sound:{fx(){},speak(){},stopVoice(){}}})
  for(const d of doors){
    const {path,road}=approachPath(w,d)
    assert.ok(road&&path.length>1,d.id)
    for(let i=1;i<path.length;i++){
      const a=path[i-1],z=path[i],n=Math.ceil(dist(a,z)/.125)
      for(let j=0;j<=n;j++){
        const p={x:a.x+(z.x-a.x)*j/n,z:a.z+(z.z-a.z)*j/n}
        stream(p)
        const h=w.floor(p.x,p.z)
        assert.ok(open(p,h)&&headroom(p,h,.33)>1.82,d.id)
      }
    }
    assert.ok(places.some(p=>p.door===d),d.id)
    const legacy=d.id<w.sites.sportivny54.first
    if(legacy)assert.equal(old.doors[d.id].b.id,d.b.id)
    for(const mobile of [false,true]){
      const world=legacy?old:w,src=world.doors[d.id],g=game(world,mobile)
      g.load(true,{})
      g.money=17214
      const x=src.x+.82*src.nx,z=src.z+.82*src.nz
      Object.assign(g.player,{x,z,speed:0,ground:world.floor(x,z)})
      g.fixtures.refresh(g.player)
      assert.equal(g.interaction?.[2]?.id,d.id,'вход '+d.id)
      g.action()
      assert.equal(g.door?.id,d.id)
      g.save()
      const saved=JSON.parse(JSON.stringify(g.runs))
      assert.equal(updatedEntrance(w,saved.explore).interior.id,d.id)
      const r=game(w,mobile)
      r.load(true,saved)
      assert.equal(r.door?.id,d.id)
      assert.equal(r.money,g.money)
      r.leave()
      assert.ok(dist(r.player,d)<3.2,d.id)
      r.fixtures.refresh(r.player)
      assert.equal(r.interaction?.[2]?.id,d.id,'повторный вход '+d.id)
    }
  }
})
