import test from 'node:test'
import assert from 'node:assert/strict'
import {w,dist,open,headroom,walkers,stream} from '../tools/city41/access-core.mjs'
import {contains,World} from '../src/geo/index.js'
import {directory,search} from '../src/geo/places.js'
import {edge} from '../src/geo/blocks.js'
import {approachPath} from '../src/geo/walk.js'
import {District} from '../src/render/buildings.js'
import {gradedBuilding} from '../src/render/grade-buildings.js'
import {localGoods} from '../src/indoors/goods.js'
import {Run} from '../src/run.js'
import {warmRooms} from '../src/venue-loader.js'
import {updatedEntrance} from '../src/room-snapshot.js'
import {readFileSync} from 'node:fs'
import {access} from './floor-access.js'

const {main,side,endDoor,bakery,corner,night}=w.sites.liebRow64
const game=(world,mobile)=>new Run({world,mobile,settings:{quality:0,auto:false},hint(){},sound:{fx(){},speak(){},stopVoice(){}}})

test('Улица Карла Либкнехта, 63–63Б. Общий вход, адреса, две двери пекарни и ночной бар',()=>{
  const listing=directory(w),list=listing.filter(p=>[6324,6339,10204].includes(p.door?.b.id))
  assert.equal(main.b.levels,1)
  assert.equal(main.b.h,5.09)
  assert.equal(w.buildings[470].levels,5)
  assert.equal(w.buildings[470].doors.length,8)
  assert.equal(side.tenants[0],main.tenants[0])
  assert.equal(bakery.tenants[0],corner.tenants[0])
  assert.deepEqual(main.tenants.map(q=>q.name),['Пятёрочка','Ozon','Панда','5Post','Love Clip'])
  assert.equal(main.tenants[2].type,'toys')
  assert.ok(localGoods(main.tenants[2]).length>=7)
  assert.deepEqual(list.map(q=>q.label).sort(),['Пятёрочка','Ozon','Панда','5Post','Love Clip','Хлебница','На работе','Пивпункт'].sort())
  for(const p of list){
    assert.equal(p.where,'Йошкар-Ола')
    assert.equal(p.detail,p.b.addr)
    assert.ok(p.door.tenants.some(q=>q.name===p.label&&contains(q.x,q.z,p.b)),p.label)
  }
  for(const [text,door] of [['Пивпункт',9244],['Хлебница',1025],['На работе',9270],['Ozon',1022],['Пятёрочка',1022]]){
    const first=search(listing,text,main)[0]
    assert.equal(first.door.id,door,text)
  }
  assert.equal(search(listing,'Антошка',main).length,0)
  assert.equal(main.stairs.count,8)
  assert.ok(dist(main,{x:3194.3,z:6.92})<.74)
  assert.equal(night.tenants[0].branchHours,'24/7')
  for(const d of [main,endDoor,side,bakery,corner,night]){
    const {i,u}=d.liebRow64
    assert.ok(dist(edge(d.b.p,i).point(u),d)<.001)
    assert.ok(approachPath(w,d)?.road,d.id)
  }
})

test('Центр, оба края и стык пандуса с крыльцом без скачка высоты. Проход к 63Б по плитке',async()=>{
  await walkers()
  for(const p of [main.stairs,main.liebRamp,endDoor.stairs,side.stairs,bakery.stairs,corner.stairs,night.stairs]){
    for(const k of [0,p.half-.421,.421-p.half]){
      let h=0
      for(let d=p.depth+.03;d>.41;d-=.037){
        const q=p.at(k,d)
        stream(q)
        const y=w.floor(q.x,q.z,h)
        const id=[p.x,p.z,d,k,h,y].join(' ')
        assert.ok(Math.abs(y-h)<.151,id)
        assert.ok(open(q,y)&&headroom(q,y,.312)>1.82,id)
        h=y
      }
    }
  }
  const board=main.stairs,r=main.liebRamp
  for(let u=-.91;u<1.38;u+=.026){
    const q=r.at(0,u),h=w.floor(q.x,q.z)
    assert.ok(!w.blocked(q.x,q.z,.352))
    assert.ok(Math.abs(h-board.height*(1-Math.max(0,u)/r.depth))<.01)
  }
  const e=edge(w.buildings[10204].p,2)
  for(let u=0;u<e.length;u+=.16){
    const p=e.point(u,2.4)
    assert.equal(w.courtSurface(p.x,p.z),'stone')
  }
})

test('Старые сохранения в магазине, пункте выдачи, аптеке, пекарне и на месте бара',async()=>{
  await warmRooms()
  const old=new World(JSON.parse(readFileSync(new URL('../public/data/world.json',import.meta.url))),{frontier:null})
  for(const mobile of [true,false]){
    for(const [id,index,to,current] of [[1022,0,1022,'Пятёрочка'],[1023,0,1022,'Пятёрочка'],[1024,0,1022,'Ozon'],
      [1025,0,1025,'Хлебница'],[1025,1,1025,'Хлебница'],[1026,0,9270,'На работе']]){
      const prev=old.doors[id],g=game(old,mobile)
      g.load(true,{})
      g.money=87192
      g.minutes=918
      Object.assign(g.player,{x:prev.x+prev.nx,z:prev.z+prev.nz})
      g.enter(prev,prev.tenants[index])
      g.save()
      const saved=JSON.parse(JSON.stringify(g.runs)),copy=JSON.stringify(saved)
      const now=game(w,mobile)
      now.load(true,saved)
      assert.equal(now.money,87192)
      assert.equal(now.tenant?.name,current,[id,index])
      assert.equal(now.door.id,to)
      if(current===g.tenant.name)assert.equal(now.till,g.till)
      now.leave()
      assert.ok(dist(w.doors[to],now.player)<3.54)
      assert.equal(w.blocked(now.player.x,now.player.z,.36),false)
      const outside=JSON.parse(copy).explore
      delete outside.interior
      assert.equal(updatedEntrance(w,outside),outside)
    }
  }
})

test('Оба входа в одно помещение ведут к одной кассе. Все посетители могут попасть обратно на улицу',async()=>{
  await warmRooms()
  for(const mobile of [false,true])for(const door of [main,side,endDoor,bakery,corner,night]){
    const q=door.stairs.at(0,1.016)
    const g=game(w,mobile)
    g.load(true,{})
    g.minutes=932
    for(const t of door.tenants){
      Object.assign(g.player,{...q,speed:0,ground:w.floor(q.x,q.z)})
      g.fixtures.refresh(g.player)
      assert.equal(g.interaction?.[2]?.id,door.id,door.id)
      g.visit(door,t)
      assert.equal(g.door.id,door.id)
      const r=g.room,can=access(r)
      for(const to of [r.start,r.exit,r.counter])assert.ok(can(to),[t.name,door.id])
      g.leave()
      if(t.marketUnit65){
        assert.equal(g.tenant,main.tenants[0])
        assert.equal(g.interaction[2].tenant,t)
        g.leave()
      }
      assert.equal(g.room,null)
      assert.ok(!w.blocked(g.player.x,g.player.z,.36),door.id)
    }
  }
})

test('На обоих уровнях детализации целая кровля, нет старых табличек и пересечения витрин с домом',()=>{
  for(const b of [main.b,night.b,w.buildings[470]])for(const detail of [false,true]){
    const g=new District(w)
    gradedBuilding(g,b,detail)
    let size=0
    for(const {pos} of g.batches.values()){
      assert.ok(pos.every(Number.isFinite))
      size+=pos.length
    }
    assert.ok(size>150&&size<285000,[b.id,detail,size])
    if(!detail)continue
    const text=g.signs.map(s=>s[0].toLowerCase()).join(' ')
    if(b===night.b)assert.match(text,/на работе/)
    if(b===main.b)assert.match(text,/пятёрочка/)
    assert.doesNotMatch(text,/антошка|наша аптека/)
  }
})
