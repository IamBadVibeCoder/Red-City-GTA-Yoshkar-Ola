import {test} from 'node:test'
import assert from 'node:assert/strict'
import {w,dist} from '../tools/city41/access-core.mjs'
import {approachPath} from '../src/geo/walk.js'
import {contains} from '../src/geo/index.js'
import {venueHours} from '../src/geo/opening-hours.js'
import {directory,search} from '../src/geo/places.js'
import {makeRoom} from '../src/indoors/index.js'
import {District,building} from '../src/render/buildings.js'
import {updatedEntrance} from '../src/room-snapshot.js'
import {Run} from '../src/run.js'
import {access} from './floor-access.js'

const b=w.buildings[30242]
const site=w.sites.begemot77
const game=mobile=>new Run({world:w,mobile,settings:{quality:0,auto:false},hint(){},sound:{fx(){},speak(){},stopVoice(){}}})

test('Эшкинина, 14. Открытие старого сохранения для двух магазинов и торгового зала',()=>{
  assert.equal(site.earlier.length,3)
  for(const {old,d,t} of site.earlier){
    assert.equal(d.id,old.id===2412?2413:old.id)
    assert.equal(old.name,t.name)
    if(old.id===2414)assert.deepEqual([old.type,t.type],['toys','mall'])
    const street={location:{x:old.x+.39,z:old.z+.61,yaw:0},money:8151,bank:4265,day:4,minutes:805}
    assert.equal(updatedEntrance(w,street),street)
    const data={...street,interior:{...old}}
    const saved=updatedEntrance(w,data)
    assert.equal(saved.interior.id,d.id)
    assert.ok(dist(d,saved.interior)<.001)
    assert.equal(updatedEntrance(w,saved),saved)
    for(const mobile of [true,false]){
      const g=game(mobile)
      g.load(true,{explore:data})
      assert.equal(g.money,8151)
      assert.equal(g.bank,4265)
      assert.equal(g.door?.id,d.id)
      assert.equal(g.tenant?.name,t.name)
      g.leave()
      assert.ok(!g.door&&dist(g.player,d)<3)
    }
  }
})

test('У «Бегемота» три крыльца с улицы. Все 16 точек находятся на карте и открываются днём',()=>{
  const units=directory(w)
  assert.equal(w.begemot77.length,13)
  assert.deepEqual(site.doors.map(d=>[d.id,d.tenants.length]),[[2412,6],[2413,6],[2414,4]])
  for(const d of site.doors){
    assert.ok(d.nz>.9&&d.nx<-.29)
    assert.ok(approachPath(w,d)?.path.length>=2)
    assert.ok(d.stairs?.count===5&&d.stairs.height>.72)
    for(const t of d.tenants){
      assert.ok(contains(t.x,t.z,d.b))
      assert.ok(search(units,t.name,d).some(entry=>entry.door===d),t.name)
      assert.ok(venueHours(t,{day:3,minutes:998}).open,t.name)
      assert.ok(!venueHours(t,{day:3,minutes:245}).open,t.name)
      const r=makeRoom(d,t)
      try{
        const clear=access(r)
        assert.ok(clear(r.exit)&&clear(r.counter),t.name)
        if(t.name==='Праздник Проказник')assert.equal(r.shop.item,'Набор воздушных шаров')
        if(t.name==='Лунтик')assert.equal(r.profile.code,'children77')
        if(t.name==='Фитнеслайн')assert.equal(r.profile.code,'line77')
        if(t.type==='mall'){
          assert.equal(r.directory.length,15)
          assert.equal(r.balcony.flights.length,2)
          const units=r.portals.filter(p=>p.tenant)
          assert.equal(units.length,15)
          for(const p of units)assert.ok(Math.abs((p.ground||0)-(p.tenant.level-1)*r.balcony.rise)<.002)
        }
      }finally{r.dispose()}
    }
  }
})

test('Торговый фасад и угловая башня. У Fix Price отдельные вывески на торце и у входа',t=>{
  for(const detail of [false,true]){
    const g=new District(w)
    building(g,b,detail)
    for(const name of ['БЕГЕМОТ','OZON','FIX   price'])
      assert.equal(g.signs.filter(a=>a[0]===name).length,1,name)
    const signs=g.signs.filter(a=>a[0]==='FIX price')
    assert.equal(signs.length,2)
    assert.ok(Math.hypot(signs[0][1]-signs[1][1],signs[0][3]-signs[1][3])>2)
    let triangles=0
    for(const a of g.batches.values()){
      assert.ok(a.pos.every(Number.isFinite)&&a.idx.every(i=>i<a.pos.length/3))
      triangles+=a.idx.length/3
    }
    assert.ok(triangles>=240&&triangles<6700,triangles)
    t.diagnostic([detail,triangles].join(' '))
  }
})

test('Пандус «Пятёрочки» соединён с верхней площадкой и свободен на всей длине',()=>{
  const d=w.doors[2412],r=d.sideRamp77
  let prev=0
  for(let i=100;i>=-12;i--){
    const p=r.at(0,i*r.depth/100)
    const y=w.floor(p.x,p.z)
    assert.ok(y>=prev-.001&&y-prev<.024,[i,prev,y])
    assert.ok(!w.blocked(p.x,p.z,.343,y),i)
    prev=y
  }
  assert.equal(prev,d.stairs.height)
})
