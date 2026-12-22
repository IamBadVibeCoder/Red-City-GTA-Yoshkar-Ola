import {weekday} from '../src/calendar.js'
import {lotClear,laneAt,aisleAt,parkingPath,samplePath} from '../src/life/parking-path.js'
import {tyreSurface} from '../src/geo/tyre-surface.js'
import test from 'node:test'
import assert from 'node:assert/strict'
import {w,dist,fixtures,stream} from '../tools/city41/access-core.mjs'
import {approachPath} from '../src/geo/walk.js'
import {edge} from '../src/geo/blocks.js'
import {contains} from '../src/geo/index.js'
import {directory,search} from '../src/geo/places.js'
import {makeRoom} from '../src/indoors/index.js'
import {District,building} from '../src/render/buildings.js'
import {updatedEntrance} from '../src/room-snapshot.js'
import {Run} from '../src/run.js'
import {venueHours} from '../src/geo/opening-hours.js'
test('Чавайна. Два старых подъезда и оба старых входа в рестораны сохраняют прогресс',()=>{
  const samples=w.sites.chavayna76.earlier.map(({old,d})=>[old,d])
  assert.equal(samples.length,2)
  for(const id of [5563,5564]){
    const d=w.doors[id]
    samples.push([{id,name:'Подъезд',type:'residential',floor:6,...d.previousPorch},w.doors[d.previousLobby??id]])
  }
  for(const [old,d]of samples){
    const street={location:{x:old.x+.39,z:old.z+.61,yaw:0},money:8151,bank:4265,day:4,minutes:805}
    assert.equal(updatedEntrance(w,street),street)
    const data={...street,interior:{...old}}
    const saved=updatedEntrance(w,data)
    assert.equal(saved.interior.id,d.id)
    if(dist(d,old)<2)assert.equal(saved,data)
    else assert.ok(dist(d,saved.interior)<.001)
    assert.equal(updatedEntrance(w,saved),saved)
    for(const mobile of [true,false]){
      const g=new Run({world:w,mobile,settings:{quality:0,auto:false},hint(){},sound:{fx(){},speak(){},stopVoice(){}}})
      g.load(true,{explore:data})
      assert.equal(g.money,8151)
      assert.equal(g.bank,4265)
      assert.equal(g.door?.id,d.id)
      if(!d.porch)assert.equal(g.tenant?.name,d.tenants[0].name)
      else assert.equal(g.room.home.levels,d.b.levels)
      g.leave()
      assert.ok(!g.door&&dist(g.player,d)<3)
    }
  }
})
test('Чавайна. Орнамент на балконах и закругление торговой части',t=>{
  for(const detail of [false,true])for(const id of [6313,6314,13302]){
    const g=new District(w)
    building(g,w.buildings[id],detail)
    if(detail&&id===13302)for(const text of ['ДОДО ПИЦЦА','Б А Р А Ш Е К'])assert.ok(g.signs.some(s=>s[0]===text),text)
    let triangles=0
    for(const b of g.batches.values()){
      assert.ok(b.pos.every(Number.isFinite)&&b.idx.every(i=>i<b.pos.length/3))
      triangles+=b.idx.length/3
    }
    assert.ok(triangles>=40&&triangles<(detail?27000:6700),id+' '+triangles)
    t.diagnostic([id,detail,triangles].join(' '))
  }
})
test('Чавайна 21 и 23. Полосы, парковка с полностью занятыми местами, встречный проезд',t=>{
  const bays=w.sites.chavaynaBays76
  const life={world:w,cars:[],people:[],player:{hidden:true},hooks:{fixture:(...p)=>fixtures.at(...p)}}
  const cars=w.parking.slice(bays.first,bays.first+bays.count).map(c=>({...c,variant:2,parked:true,uncrewed:true,speed:0}))
  assert.equal(cars.length,25)
  let turns=0,probes=0
  for(const c of cars){
    const hit=aisleAt(w,c)
    assert.ok([6381,6384].includes(hit?.s.id),JSON.stringify([c.x,c.z,hit?.s.id]))
    assert.equal(tyreSurface(w,c.x,c.z),'paved')
    const near=cars.filter(q=>q!==c)
    stream(c)
    for(const dir of [-1,1]){
      const route=parkingPath(c,hit,dir)
      assert.ok(route)
      const n=Math.ceil(route.length/.11)
      for(let j=0;j<=n;j++){
        const point=samplePath(route.path,j/n*route.length)
        assert.ok(lotClear(life,c,point,near),[turns,j])
        probes++
      }
      turns++
    }
  }
  for(const s of [w.segments[6381],w.segments[6384]])
  for(const dir of [-1,1])for(let i=0;i<=Math.ceil(s.len/.13);i++){
    const p=laneAt(s,Math.min(s.len,i*.13),dir)
    stream(p)
    assert.ok(lotClear(life,{variant:2},p,cars),[i,dir])
    probes++
  }
  t.diagnostic('Выездов '+turns+', положений '+probes)
})

test('Чавайна. Два ряда подъездов с адресной нумерацией и лестницы к бульвару',()=>{
  const units=directory(w)
  for(const [id,order]of [[6313,[2,1]],[6314,[1,2,3,4,5,6]]]){
    const b=w.buildings[id]
    assert.deepEqual(b.porches.map(p=>p.stairNo),order)
    for(const d of b.doors)assert.ok(approachPath(w,d)?.path.length>=2,d.id)
  }
  const {doors}=w.sites.chavayna76
  assert.deepEqual(doors.map(d=>d.id),[1604,1605])
  for(const d of doors){
    const {i,u,key}=d.chavayna76,t=d.tenants[0]
    assert.ok(dist(d,edge(d.b.p,i).point(u))<.006&&d.nz<-.92)
    assert.ok(approachPath(w,d)?.path.length>=2,d.id)
    assert.ok(contains(t.x,t.z,d.b))
    assert.ok(search(units,t.name,d).some(entry=>entry.door===d),t.name)
    const r=makeRoom(d,t)
    assert.equal(r.profile.code,key)
    if(key==='ram')for(let day=0;day<7;day++){
      const late=[5,6].includes(weekday(day))
      for(const minutes of [659,660,1259,1260,1319,1320])
        assert.equal(venueHours(t,{day,minutes}).open,minutes>=660&&minutes<(late?1320:1260))
    }
    if(key==='dodo'){
      assert.ok(r.profile.boulevardPizza76)
      for(const minutes of [539,540,1379,1380])assert.equal(venueHours(t,{day:3,minutes}).open,minutes>=540&&minutes<1380)
    }
    for(let j=0;j<=60;j++){
      const a=j/60
      assert.ok(!r.blocked(0,r.exit.z*(1-a)+r.counter.z*a,.337),t.name)
    }
    r.dispose()
  }
})
