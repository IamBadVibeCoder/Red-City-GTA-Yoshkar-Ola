import {miraHomes} from '../src/geo/mira51.js'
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

test('Мира, Ураева и старые кварталы. Игра открывает каждый номер по старому и новому сохранению',async()=>{
  await warmRooms()

  const moved=miraHomes.flatMap(([,,,,rows])=>rows.filter(r=>r[2]!=null).map(r=>r[2]))
  const added=Array.from({length:11},(_,i)=>w.sites.mira51.first+i)
  const places=directory(w)
  assert.equal(moved.length,10)
  assert.equal(w.sites.mira51.count,added.length)
  for(const mobile of [false,true]){
    for(const id of moved){
      const {saved}=snapshot(old,id,mobile),from=saved.explore
      const target=w.doors[id]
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


test('Мира, 70Б. Касса переносится в одноэтажное крыло, доступ в магазин восстанавливается',async()=>{
  await warmRooms()
  const id=2268,d=w.doors[id],b=d.b
  assert.ok(b.volumes[0].doors.includes(d))
  assert.equal(b.volumes[0].levels,1)
  assert.equal(b.volumes[1].doors.filter(q=>q.porch).length,2)
  assert.equal(d.tenants[0].name,'Звениговский')
  for(const mobile of [false,true]){
    const {saved,till}=snapshot(old,id,mobile)
    const current=snapshot(w,id,mobile)
    assert.equal(current.till,till)
    assert.equal(updatedEntrance(w,current.saved.explore),current.saved.explore)
    const resumed=game(w,mobile)
    resumed.load(true,saved)
    assert.equal(resumed.door?.id,id)
    assert.equal(resumed.tenant?.name,d.tenants[0].name)
    assert.equal(resumed.till,till)
    resumed.leave()
    assert.ok(dist(resumed.player,d)<4)
  }
})
