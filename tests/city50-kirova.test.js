import {earlierLobbies50} from '../src/geo/kirova50.js'
import homes from '../src/geo/kirova50.json' with {type:'json'}
import {test} from 'node:test'
import assert from 'node:assert/strict'
import {World,dist} from '../src/geo/index.js'
import {directory} from '../src/geo/places.js'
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

test('Кирова, Ураева и Кирпичная. Прежние сохранения возвращают в тот же дом, новые комнаты открываются по своей двери',async()=>{
  await warmRooms()
  const previous=new Map(earlierLobbies50.map(([id,lobby])=>[id,lobby]))
  const moved=homes.profiles.flatMap(([b,,,,rows])=>rows.filter(r=>r[2]!=null).map(r=>r[2]))
  const added=Array.from({length:26},(_,i)=>w.sites.kirova50.first+i)
  const places=directory(w)
  assert.equal(moved.length,77)
  assert.equal(w.sites.kirova50.count,added.length)
  for(const mobile of [false,true]){
    for(const id of moved){
      const {saved}=snapshot(old,id,mobile),from=saved.explore
      const target=w.doors[previous.get(id)??id]
      assert.equal(target.b.id,old.doors[id].b.id)
      assert.equal(updatedEntrance(w,from).interior.id,target.id)
      for(const delta of [{interior:null},{transit:{}},{driving:{}},{rail:{}},
        {interior:{...from.interior,type:'shop'}},{location:{x:1,z:1}},
        {interior:{...from.interior,x:from.interior.x+.06}}]){
        const skip={...from,...delta}
        assert.equal(updatedEntrance(w,skip),skip)
      }
      const g=game(w,mobile)
      g.load(true,saved)
      assert.equal(g.door?.id,target.id,'old '+id)
      assert.equal(g.money,73051)
      assert.ok(g.room?.home)
      g.save()
      assert.equal(g.runs.explore.interior.id,target.id)
      g.leave()
      assert.ok(dist(g.player,target)<4)
    }
    for(const id of [...moved,...added]){
      const current=snapshot(w,id,mobile).saved
      assert.equal(updatedEntrance(w,current.explore),current.explore)
      const resumed=game(w,mobile)
      resumed.load(true,current)
      assert.equal(resumed.door?.id,id,'new '+id)
      assert.ok(places.some(p=>p.door===w.doors[id]))
      resumed.leave()
      assert.ok(dist(resumed.player,w.doors[id])<4)
    }
  }
})

test('Воинов-Интернационалистов, 19 и 21. Прежние кассы и комнаты остаются в пристройках, в башнях открываются подъезды',async()=>{
  await warmRooms()
  const {first,count}=w.sites.towers50
  assert.equal(count,2)
  for(const [k,id]of [2114,2115].entries()){
    const d=w.doors[id],home=w.doors[first+k],b=d.b
    const [low,tower]=b.volumes
    assert.deepEqual(low.doors.map(d=>d.id),[id])
    assert.deepEqual(tower.doors.map(d=>d.id),[home.id])
    assert.equal(tower.levels,17)
    assert.equal(low.levels,1)
    assert.equal(home.porch.stairNo,1)
    assert.ok(home.nx<-.93&&d.nz<-.92)
    assert.ok(dist(d,home)>30)
    for(const mobile of [false,true]){
      const {saved,till}=snapshot(old,id,mobile)
      const current=snapshot(w,id,mobile)
      assert.equal(current.till,till)
      assert.equal(updatedEntrance(w,current.saved.explore),current.saved.explore)
      const resumed=game(w,mobile)
      resumed.load(true,saved)
      assert.equal(resumed.door?.id,id)
      assert.equal(resumed.till,till)
      resumed.leave()
      assert.ok(dist(resumed.player,d)<4)
      const inside=snapshot(w,home.id,mobile).saved
      resumed.load(true,inside)
      assert.equal(resumed.door?.id,home.id)
      assert.equal(resumed.room.home.levels,17)
      resumed.leave()
      assert.ok(dist(resumed.player,home)<4)
    }
  }
})
