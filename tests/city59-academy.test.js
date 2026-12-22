import test from 'node:test'
import assert from 'node:assert/strict'
import {w,dist,open,headroom,stream,walkers,fixtures} from '../tools/city41/access-core.mjs'
import {District} from '../src/render/buildings.js'
import {gradedBuilding} from '../src/render/grade-buildings.js'
import {Run} from '../src/run.js'
import {warmRooms} from '../src/venue-loader.js'
import {updatedEntrance} from '../src/room-snapshot.js'
const blocks=[29941,29947,5833,826].map(id=>w.buildings[id])
const game=mobile=>new Run({world:w,mobile,settings:{quality:0,auto:false},hint(){},sound:{fx(){},speak(){},stopVoice(){}}})
import {lotClear,laneAt} from '../src/life/parking-path.js'
test('Красноармейская. Сохраняются жилые секции, отдельная торговая галерея и проезд под домом 50',()=>{
  const [a,b,c,clinic]=blocks
  assert.deepEqual(a.volumes.map(p=>p.levels),[5,1])
  assert.deepEqual(a.volumes[1].doors.map(p=>p.id),[2270,2271])
  assert.equal(a.spans[0].base,3.8)
  for(const [house,n] of [[a,4],[b,3],[c,1]]){
    assert.equal(house.structure,'brick')
    assert.deepEqual(house.porches.map(p=>p.stairNo).sort(),Array.from({length:n},(_,i)=>i+1))
  }
  assert.equal(b.levels,8)
  assert.equal(clinic.type,'hospital')
  for(const item of blocks)for(const detail of [true,false]){
    const g=new District(w)
    gradedBuilding(g,item,detail)
    let n=0
    for(const {pos} of g.batches.values()){
      assert.ok(pos.every(Number.isFinite))
      n+=pos.length
    }
    assert.ok(n>1500&&n<435000,[item.id,n])
    if(detail)for(const label of item===a?['НЬЮ ТРЕЙД','ПРОСТАЯ ЕДА']:item===b?['Пятёрочка']:item===c?['Пекарня    Хлебница','СЕРНУРСКИЙ СЫРЗАВОД']:[])
      assert.equal(g.signs.filter(s=>s[0]===label).length,1,label)
  }
})

test('Пандус закрыт сверху жилым корпусом, обе кромки, площадка и ступени доступны пешком',async()=>{
  await walkers()
  const d=w.sites.academy59.store
  assert.equal(d.id,9178)
  assert.ok(d.academyRamp)
  assert.equal(d.tenants[0].branchHours,'08:00-22:00')
  for(const s of [d.academyRamp,d.stairs,w.doors[907].stairs,w.doors[7494].stairs]){
    for(const u of [-.47,0,.47]){
      let h=s.height
      for(let j=0;j<=Math.ceil((s.depth-.6)/.05);j++){
        const p=s.at(u,.6+j*.05)
        stream(p)
        const y=w.floor(p.x,p.z)
        assert.ok(y>=-.003&&y<=h+.001&&h-y<=.19,[s.count,u,j,h,y])
        assert.ok(open(p,y)&&headroom(p,y,.33)>1.82,[s.count,u,j,y])
        h=y
      }
      assert.ok(h<.02)
    }
  }
  const p=d.stairs.at(0,1.08)
  assert.ok(Math.abs(headroom(p,.412,.28)-3.295)<.002)
})

test('Проезд к подъездам через арку дома 50 доступен фургону в обе стороны',async()=>{
  await walkers()
  const cars=w.parking.map(c=>({...c,variant:2,parked:true,uncrewed:true,speed:0}))
  const life={world:w,cars,people:[],player:{hidden:true},hooks:{fixture:(...p)=>fixtures.at(...p)}}
  let count=0
  for(const id of [9458,26633,26634,9441]){
    const s=w.segments[id],near=cars.filter(c=>dist(c,s.a)<s.len+9)
    for(const dir of [-1,1])for(let j=0;j<=Math.ceil(s.len/.08);j++){
      const p=laneAt(s,Math.min(s.len,j*.08),dir)
      stream(p)
      assert.ok(lotClear(life,{variant:2},p,near),id+' '+dir+' '+j)
      count++
    }
  }
  assert.ok(count>490)
})
test('Старое сохранение на Красноармейской, 61 открывает прежний зал, выход ведёт к новой двери',async()=>{
  await warmRooms()
  for(const [id,x,z] of [[907,-246.564,-922.273],[7494,-238.39982632418702,-919.3499378052832]]){
    const d=w.doors[id]
    for(const mobile of [false,true])for(const t of d.tenants){
      const g=game(mobile)
      g.load(true,{})
      g.money=24301
      Object.assign(g.player,{x:d.x+d.nx,z:d.z+d.nz,car:null,ground:0})
      g.enter(d,t)
      g.save()
      const saved=JSON.parse(JSON.stringify(g.runs)),data=saved.explore
      Object.assign(data.interior,{x,z})
      Object.assign(data.location,{x:x+.7,z:z-.9})
      const changed=updatedEntrance(w,data)
      assert.ok(dist(changed.interior,d)<.01)
      assert.equal(updatedEntrance(w,changed),changed)
      const other={...data,interior:{...data.interior,name:'Другой магазин'}}
      assert.equal(updatedEntrance(w,other),other)
      const r=game(mobile)
      r.load(true,saved)
      assert.equal(r.door?.id,id)
      assert.equal(r.tenant.name,t.name)
      assert.equal(r.money,g.money)
      r.leave()
      assert.ok(dist(r.player,d)<3.2)
      r.fixtures.refresh(r.player)
      assert.equal(r.interaction?.[2]?.id,id,'повторный вход '+id)
    }
  }
})
