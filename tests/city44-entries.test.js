import test from 'node:test'
import assert from 'node:assert/strict'
import data from '../public/data/world.json' with {type:'json'}
import {courtPassages} from '../src/geo/proletarskaya44.js'
import {cityEntries,indexCorrectedEntries,moreEntries,passageEntries,otherCityEntries} from '../src/geo/addresses44.js'
import {World,along,dist} from '../src/geo/index.js'
import {approachPath} from '../src/geo/walk.js'
import {trackWood} from '../src/geo/wood.js'
import {directory,search} from '../src/geo/places.js'
import {Run} from '../src/run.js'
import {Fixtures} from '../src/destruction.js'
import {updatedEntrance} from '../src/room-snapshot.js'
import {District,building} from '../src/render/buildings.js'
import {styleFor} from '../src/render/district.js'
import {warmRooms} from '../src/venue-loader.js'

const w=new World(data)
const profiles=[...cityEntries.profiles,...moreEntries.profiles,...passageEntries.profiles]
const doors=w.doors.filter(d=>d.porch?.suburb==='address44')

test('24 дома. 54 прежних ключа и 49 добавочных входов в порядке адресных карточек',()=>{
  const places=directory(w)
  let moved=0
  for(const [group,end] of [[cityEntries,8211],[moreEntries,8243],[passageEntries,8255]]){
    let next=group.first
    for(const [id,address,levels,count,rows] of group.profiles){
      const b=w.buildings[id]
      assert.equal(b.addr,address)
      assert.equal(b.levels,levels)
      assert.deepEqual(b.p,data.buildings[id].p,address)
      if(b.surveyedPorches)assert.equal(rows.length,b.surveyedPorches,address)
      assert.equal(b.porches.length,rows.length,address)
      for(const [j,[side,u,key]] of rows.entries()){
        const d=w.doors[key??next++],label=address+' подъезд '+(j+1)
        assert.ok(d.b===b&&doors.includes(d),label)
        assert.deepEqual([d.porch.i,d.porch.u,d.porch.stairNo],[side,u,j+1],label)
        assert.equal(w.steps(d.x,d.z)?.count,count,label)
        assert.ok(search(places,label,d).some(p=>p.door===d),label)
        assert.equal(w.layers.doors.at(d.x,d.z).filter(v=>v===d).length,1)
        if(key==null)continue
        moved++
        const old=d.previousPorch
        const save={cash:4213,location:{...old},interior:{type:'residential',id:key,...old}}
        const fixed=updatedEntrance(w,save)
        assert.equal(fixed.cash,4213)
        assert.ok(dist(fixed.interior,d)<2,label)
        if(dist(old,d)>=2)assert.ok(dist(fixed.location,d)<1.17,label)
      }
    }
    assert.equal(next,end)
  }
  assert.equal(doors.length,103)
  assert.equal(moved,54)
  assert.equal(w.doors[2625].b.id,511)
  assert.ok(w.doors[2625].nx<-.98)
  assert.ok(w.doors[3415].nx>.98)
  assert.ok(w.doors[3442].nx<-.98)
  indexCorrectedEntries(w)
  otherCityEntries(w)
  assert.equal(w.buildings[511].porches.length,4)
  assert.doesNotThrow(()=>indexCorrectedEntries({doors:[]}))
  assert.doesNotThrow(()=>indexCorrectedEntries({doors:Array(cityEntries.first)}))
})

test('У каждого нового и перенесённого входа совпадают видимый номер и точка действия',()=>{
  for(const [id,address,,,rows] of profiles){
    const b=w.buildings[id],p=styleFor(b)
    assert.ok(p.housing&&!p.home&&p.med?.address===address,address)
    for(const detail of [true,false]){
      const g=new District(w)
      building(g,b,detail)
      for(const batch of g.batches.values())assert.ok(batch.pos.every(Number.isFinite),address)
      if(!detail)continue
      const signs=g.signs.filter(a=>a[0].startsWith('ПОДЪЕЗД '))
      assert.equal(signs.length,rows.length,address)
      for(const d of b.doors.filter(d=>d.porch?.suburb==='address44')){
        const hit=signs.find(([title])=>title==='ПОДЪЕЗД '+d.porch.stairNo)
        assert.ok(hit&&Math.hypot(hit[1]-d.x,hit[3]-d.z)<1,address)
      }
    }
  }
})
test('Выход из подъезда до оси дороги и обратный путь по всем 103 подходам',()=>{
  const fixtures=new Fixtures(w),avatar={world:w,fixtures,life:{cars:[]},player:{ground:0}}
  for(const d of doors){
    const tag=d.id+' '+d.b.addr,q=approachPath(w,d)
    assert.ok(q?.road&&!q.road.indoor,tag)
    const s=q.road,end=q.path.at(-1),u=Math.max(0,Math.min(s.len,(end.x-s.a.x)*s.dx+(end.z-s.a.z)*s.dz))
    assert.ok(dist(d,q.path[0])<1.17,tag)
    const path=[...q.path,along(s,u)]
    for(let i=0;i<2;i++,path.reverse()){
      avatar.player.ground=w.floor(path[0].x,path[0].z)
      for(let j=1;j<path.length;j++){
        const a=path[j-1],b=path[j],n=Math.max(1,Math.ceil(dist(a,b)/.15))
        fixtures.refresh(a)
        trackWood(w,a)
        for(let k=0;k<=n;k++){
          const x=a.x+(b.x-a.x)*k/n,z=a.z+(b.z-a.z)*k/n
          assert.ok(Run.prototype.open.call(avatar,x,z),tag)
          const h=w.floor(x,z,avatar.player.ground)
          assert.ok(w.clearance(x,z,.28,h)-h>1.85,tag)
          avatar.player.ground=h
        }
      }
    }
  }
})

test('Мобильная и настольная игра. Все жилые входы открывают фойе нужной высоты, выход возвращает на улицу',async()=>{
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
    assert.equal(g.room.home.levels,d.lobbyFloors??d.b.levels,tag)
    g.leave()
    assert.ok(dist(g.player,d)<2.13,tag)
  }
})

test('Пролетарская. Три линии прохода в обе стороны, чистый просвет под жилыми этажами и непрерывный потолок',()=>{
  const fixtures=new Fixtures(w),run={world:w,fixtures,life:{cars:[]},player:{ground:0}}
  for(const [north,south,id] of courtPassages){
    for(const key of [north,south]){
      const b=w.buildings[key]
      assert.deepEqual(b.p,data.buildings[key].p,b.addr)
      assert.ok(b.courtPassage,b.addr)
      assert.equal(b.porches.length,4)
    }
    const s=w.segments[id+1],centre=along(s,s.len/2)
    fixtures.refresh(centre)
    trackWood(w,centre)
    assert.equal(w.clearance(centre.x,centre.z,.267,0),3.08)
    for(const sign of [-1,1]){
      const side=along(s,s.len/2,sign*1.52)
      assert.ok(w.solid(side.x,1.66,side.z),'Простенок за границей прохода')
    }
    for(const dir of [1,-1])for(const offset of [0,.82,-.82])for(let j=0;j<3;j++){
      const leg=w.segments[id+(dir>0?j:2-j)],n=Math.ceil(leg.len/.12)
      for(let k=0;k<=n;k++){
        const d=(dir>0?k:n-k)/n
        const {x,z}=along(leg,leg.len*d,offset)
        const label=id+' '+j+' '+k+' '+offset
        assert.ok(Run.prototype.open.call(run,x,z),label)
        assert.ok(!w.solid(x,1.67,z),label)
        assert.ok(w.clearance(x,z,.353,0)>=3, label)
        if(j===1&&k!==0&&k!==n)assert.ok(w.solid(x,3.54,z),label)
      }
    }
  }
})
