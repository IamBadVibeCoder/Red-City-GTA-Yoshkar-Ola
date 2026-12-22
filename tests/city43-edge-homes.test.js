import test from 'node:test'
import assert from 'node:assert/strict'
import data from '../public/data/world.json' with {type:'json'}
import survey from '../src/geo/edge-homes43.json' with {type:'json'}
import {World,along,contains,dist} from '../src/geo/index.js'
import {approachPath} from '../src/geo/walk.js'
import {trackWood} from '../src/geo/wood.js'
import {directory,search} from '../src/geo/places.js'
import {Run} from '../src/run.js'
import {Fixtures} from '../src/destruction.js'
import {updatedEntrance} from '../src/room-snapshot.js'
import {District,building} from '../src/render/buildings.js'
import {styleFor} from '../src/render/district.js'
import {edgeFronts} from '../src/render/edge-homes43.js'
import {warmRooms} from '../src/venue-loader.js'

const w=new World(data)
const doors=w.doors.filter(d=>d.porch?.suburb==='edge43')
const forest=w.doors[8014]
const cottages=w.buildings.filter(b=>b.cottageRise&&/(?:^улица Нолька, |^Центральная улица, |^улица Марий Ял, |^Солнечная улица, )/.test(b.addr))

test('Ясная Поляна, Нолька и Полевая, 4. Подъезды сохраняют адрес, старый ID и позицию для переноса сохранения',()=>{
  const places=directory(w)
  const moved=[]
  for(const group of [survey,survey.polevaya]){
    let next=group.first
    for(const [id,address,,count,rows,firstNumber=1] of group.profiles){
      const b=w.buildings[id]
      assert.equal(b.addr,address)
      assert.deepEqual(b.p,data.buildings[id].p)
      for(const [j,[side,u,key,steps=count]] of rows.entries()){
        const d=w.doors[key??next++]
        const number=firstNumber+j
        const ref=id===30254&&number>6?number-6:id===30253&&number>8?number===12?6:number-8:number
        const label=address+' подъезд '+ref
        assert.ok(d.b===b&&doors.includes(d),label)
        assert.deepEqual([d.porch.i,d.porch.u,d.porch.stairNo],[side,u,ref],label)
        assert.equal(w.steps(d.x,d.z)?.count,steps,label)
        const found=search(places,label,d)
        assert.ok(found.some(p=>p.door===d),label)
        assert.equal(w.layers.doors.at(d.x,d.z).filter(v=>v===d).length,1)
        if(key==null)continue
        moved.push(d)
        const old=d.previousPorch
        const save={cash:4213,location:{...old},interior:{type:'residential',id:key,...old}}
        const fixed=updatedEntrance(w,save)
        assert.equal(fixed.cash,4213)
        assert.ok(dist(fixed.interior,d)<2,label)
        if(dist(old,d)>=2)assert.ok(dist(fixed.location,d)<1.17,label)
      }
    }
    assert.equal(next,group===survey?8014:8046)
  }
  assert.equal(doors.length,54)
  assert.equal(moved.length,22)
  assert.equal(w.buildings[1327].porches.length,8)
  assert.equal(w.doors[638].b.id,1327)
  assert.equal(w.doors[1725].b.id,18997)
  assert.equal(forest.b.id,18995)
  assert.equal(forest.tenants[0].name,'Учебно-опытный лесхоз ПГТУ')
  assert.equal(doors.filter(d=>d.opposite).length,20)
  for(const d of doors)if(d.opposite){
    assert.equal(d.opposite.opposite.id,d.id)
    assert.equal(d.lobbyFloors,d.opposite.lobbyFloors)
    assert.notEqual(d.porch.side,d.opposite.porch.side)
  }
})

test('У секционных домов подъезд и крыша относятся к одной высотной части, над низкой частью нет невидимой стены',()=>{
  const levels=new Map([[23166,[14,10]],[29813,[12,14]],[29810,[16,3,14]],[29811,[3,14,16]],
    [29812,[14,1]],[29926,[15,14]],[30253,[12,9,9]]])
  for(const [id,heights] of levels){
    const b=w.buildings[id]
    assert.deepEqual(b.volumes.map(p=>p.levels),heights,b.addr)
    for(const v of b.volumes){
      let samples=0
      for(let x=v.left+1;x<v.right-1;x+=2.8)for(let z=v.top+1;z<v.bottom-1;z+=2.8){
        if(!contains(x,z,v)||!contains(x-.18,z-.18,v)||!contains(x+.18,z+.18,v))continue
        assert.ok(w.solid(x,v.h-.13,z),b.addr)
        assert.ok(!w.solid(x,v.h+.343,z),b.addr)
        samples++
        assert.ok(w.structural(x,z,.025,0,false,v.h-.13),b.addr)
        assert.ok(!w.structural(x,z,.025,0,false,v.h+.343),b.addr)
      }
      assert.ok(samples>=2,b.addr+' '+v.levels)
    }
    for(const d of b.doors)if(d.porch?.suburb==='edge43'){
      const q=b.volumes.filter(v=>v.doors.includes(d)&&v.type==='apartments')
      assert.equal(q.length,1,b.addr+' '+d.id)
      assert.equal(d.lobbyFloors??b.levels,q[0].levels,b.addr+' '+d.id)
    }
  }
})

test('Нолька и Крутой Овраг. Материал, число этажей, цвет кровли и ограда согласованы с видом от улицы',()=>{
  assert.equal(cottages.length,33)
  for(const id of [5567,17393])assert.ok(cottages.includes(w.buildings[id]))
  assert.deepEqual(cottages.filter(b=>b.nolkaWest76).map(b=>b.id),[5591,5594])
  for(const b of cottages){
    const p=styleFor(b)
    assert.ok(p.home&&!p.factory,b.addr)
    assert.equal(p.timber,b.material==='wood',b.addr)
    assert.equal(p.cap,parseInt(b.roof.slice(1),16))
    assert.equal(p.tint,parseInt(b.color.slice(1),16))
    assert.equal(p.peak,b.cottageRise)
  }
  for(const id of [18959,18962,17105,17114])assert.equal(w.buildings[id].levels,1)
  for(const id of [18971,18972,19007,17090,25482])assert.equal(w.buildings[id].levels,2)
  for(const id of [18996,18997,19001,19002]){
    const b=w.buildings[id]
    assert.equal(b.levels,2)
    assert.ok(!b.plot)
    assert.ok(b.doors.some(d=>d.measuredWalk))
  }
})

test('Вблизи и вдали совпадают фасады, порталы и количество номеров подъездов',()=>{
  for(const [id,front] of Object.entries(edgeFronts))
    assert.ok(styleFor(w.buildings[id]).med===front,front.address)
  for(const b of [...new Set(doors.map(d=>d.b)),forest.b,...cottages])for(const detail of [true,false]){
    const g=new District(w)
    building(g,b,detail)
    for(const batch of g.batches.values())assert.ok(batch.pos.every(Number.isFinite),b.addr)
    if(detail&&b.plot?.home){
      const number=b.addr.split(', ').at(-1)
      assert.equal(g.signs.filter(a=>a[0]===number).length,1,b.addr)
    }
    if(detail&&b.suburbHome)assert.equal(g.signs.filter(a=>a[0].startsWith('ПОДЪЕЗД ')).length,
      b.porches.filter(p=>p.suburb==='edge43').length,b.addr)
  }
})

test('К каждому входу можно пройти от оси дороги и обратно, включая четыре обхода в Нольке',()=>{
  const fixtures=new Fixtures(w),avatar={world:w,fixtures,life:{cars:[]},player:{ground:0}}
  for(const d of [...doors,forest]){
    const tag=d.id+' '+d.b.addr,q=approachPath(w,d)
    assert.ok(q?.road&&!q.road.indoor,tag)
    const s=q.road,end=q.path.at(-1),u=Math.max(0,Math.min(s.len,(end.x-s.a.x)*s.dx+(end.z-s.a.z)*s.dz))
    // Commercial door coordinates are on the wall. Their pedestrian
    // approach begins just outside the threshold.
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
