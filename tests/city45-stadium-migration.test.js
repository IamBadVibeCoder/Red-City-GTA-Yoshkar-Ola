import {test} from 'node:test'
import assert from 'node:assert/strict'
import {World,dist} from '../src/geo/index.js'
import {directory} from '../src/geo/places.js'
import {earlierStadiumShops} from '../src/geo/stadium-blocks45.js'
import {businessHours,venueHours} from '../src/geo/opening-hours.js'
import {weekday} from '../src/calendar.js'
import {Run} from '../src/run.js'
import {updatedEntrance} from '../src/room-snapshot.js'
import {warmRooms} from '../src/venue-loader.js'
import data from '../public/data/world.json' with {type:'json'}

const old=new World(data,{frontier:null}),w=new World(data)
const game=(world,mobile)=>new Run({world,mobile,settings:{quality:0,auto:false},hint(){},sound:{fx(){},speak(){},stopVoice(){}}})
const day=n=>[0,1,2,3,4,5,6].find(d=>weekday(d)===n)
function snapshot(world,id,mobile){
  const g=game(world,mobile),d=world.doors[id]
  g.load(true,{})
  g.day=day(2)
  g.minutes=650
  g.money=73051
  const x=d.x+d.nx*.82,z=d.z+d.nz*.82
  Object.assign(g.player,{x,z,speed:0,ground:world.floor(x,z)})
  g.fixtures.refresh(g.player)
  assert.equal(g.interaction?.[2]?.id,id,'action '+id)
  g.action()
  assert.equal(g.door?.id,id,'door '+id)
  assert.equal(!!g.room?.home,!!d.porch)
  g.save()
  const saved=JSON.parse(JSON.stringify(g.runs))
  assert.equal(saved.explore.interior.id,id)
  const till=g.till
  g.leave()
  return {saved,till}
}

test('Старое сохранение с обеих площадок 16В ведёт на его единственную лестницу, новое с 18 остаётся по адресу',async()=>{
  await warmRooms()
  assert.equal(old.buildings[10537].porches.length,2)
  assert.equal(old.buildings[226].porches.length,0)
  assert.equal(w.buildings[10537].porches.length,1)
  assert.equal(w.buildings[226].porches.length,4)
  const places=directory(w)
  for(const id of [5921,5922])for(const mobile of [false,true]){
    const {saved}=snapshot(old,id,mobile),from=saved.explore
    const target=w.doors[5921]
    assert.equal(target.b.id,old.doors[id].b.id)
    assert.equal(updatedEntrance(w,from).interior.id,5921)
    for(const delta of [{interior:null},{transit:{}},{driving:{}},{rail:{}},
      {interior:{...from.interior,type:'shop'}},{location:{x:1,z:1}},
      {interior:{...from.interior,x:from.interior.x+.06}}]){
      const skip={...from,...delta}
      assert.equal(updatedEntrance(w,skip),skip)
    }
    const g=game(w,mobile)
    g.load(true,saved)
    assert.equal(g.door,target)
    assert.equal(g.money,73051)
    assert.ok(g.room?.home)
    g.save()
    assert.equal(g.runs.explore.interior.id,5921)
    g.leave()
    assert.ok(dist(g.player,target)<4)
    const current=snapshot(w,id,mobile).saved
    assert.equal(updatedEntrance(w,current.explore),current.explore)
    const resumed=game(w,mobile)
    resumed.load(true,current)
    assert.equal(resumed.door?.id,id)
    assert.equal(resumed.door?.b.id,id===5921?10537:226)
    assert.ok(places.some(p=>p.door===w.doors[id]))
    resumed.leave()
  }
})

test('У пяти входов сохраняются прежняя касса и комната. У «Форсаж-К» открывается учебный класс со двора',async()=>{
  await warmRooms()
  for(const [id] of earlierStadiumShops){
    const d=w.doors[id],tenant=d.tenants[0]
    assert.ok(dist(old.doors[id],d)>2)
    for(const mobile of [false,true]){
      const {saved,till}=snapshot(old,id,mobile),from=saved.explore
      const result=updatedEntrance(w,from)
      assert.equal(result.interior.id,id)
      assert.equal(result.interior.x,d.x)
      assert.equal(result.interior.z,d.z)
      for(const field of ['name','type']){
        const other={...from,interior:{...from.interior,[field]:'другое'}}
        assert.equal(updatedEntrance(w,other),other)
      }
      const g=game(w,mobile)
      g.load(true,saved)
      assert.equal(g.door?.id,id)
      assert.equal(g.tenant?.type,tenant.type)
      assert.equal(g.money,73051)
      assert.equal(g.till,till)
      g.save()
      assert.equal(g.runs.explore.interior.type,tenant.type)
      assert.equal(updatedEntrance(w,g.runs.explore),g.runs.explore)
      g.leave()
      assert.ok(dist(g.player,d)<4)
      assert.equal(snapshot(w,id,mobile).till,till)
    }
  }
  const school=w.doors[1314].tenants[0]
  assert.equal(school.type,'driving_school')
  assert.equal(school.addr,'Ленинский проспект, 68')
  assert.equal(businessHours(school).rule,'Mo-Fr 09:00-20:00')
  for(const [n,t,open] of [[1,539,false],[2,540,true],[5,1199,true],[5,1200,false],[6,740,false]])
    assert.equal(venueHours(school,{day:day(n),minutes:t}).open,open)
})
