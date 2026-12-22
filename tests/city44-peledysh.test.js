import {test} from 'node:test'
import assert from 'node:assert/strict'
import {World,contains,dist} from '../src/geo/index.js'
import {directory,search,targetFor} from '../src/geo/places.js'
import {approachPath} from '../src/geo/walk.js'
import {trackWood} from '../src/geo/wood.js'
import {businessHours,venueHours} from '../src/geo/opening-hours.js'
import {Fixtures} from '../src/destruction.js'
import {weekday} from '../src/calendar.js'
import {Run} from '../src/run.js'
import {warmRooms} from '../src/venue-loader.js'
import {roomSnapshot,resumeRoom,updatedEntrance} from '../src/room-snapshot.js'
import {localMenu} from '../src/indoors/refreshment.js'
import {parcelBrand} from '../src/geo/parcels.js'
import {localGoods} from '../src/indoors/goods.js'
import {District,building} from '../src/render/buildings.js'
import archive from '../public/data/world.json' with {type:'json'}
import {access} from './floor-access.js'
import {order,stationMenu} from '../src/indoors/refreshment.js'
import {payForGoods} from '../src/indoors/retail-desk.js'

const world=new World(archive),shops=world.buildings[354].doors.filter(d=>d.peledysh)
const all=shops.flatMap(d=>d.tenants)
const door=t=>shops.find(d=>d.tenants.includes(t))
const tuesday=[0,1,2,3,4,5,6].find(d=>weekday(d)===2)
function game(mobile=true){
  const g=new Run({world,mobile,hint(){},settings:{quality:0,auto:false},sound:{fx(){},speak(){},stopVoice(){}}})
  g.load(true)
  g.day=tuesday
  g.minutes=646
  return g
}
await warmRooms()
test('Карла Либкнехта, 62. Шесть уличных дверей, одиннадцать точек центрального зала, расписания и навигация',()=>{
  const list=directory(world)
  assert.deepEqual(shops.map(d=>d.id),[205,206,8255,8256,8257,8258])
  assert.deepEqual(shops.map(d=>d.tenants.length),[11,2,1,1,1,1])
  assert.equal(world.peledyshVenues.length,14)
  assert.equal(all.length,17)
  assert.equal(world.buildings[354].doors.filter(d=>d.porch).length,4)
  assert.equal(all.filter(t=>t.hallStand).length,8)
  const open=(code,minutes)=>venueHours(all.find(t=>t.peledysh===code),{day:tuesday,minutes}).open
  assert.ok(open('zdrav',2)&&!open('plus',2))
  assert.ok(!open('yola',793)&&open('yola',827))
  assert.ok(open('hall',1274)&&!open('hall',1275))
  for(const t of all){
    const d=door(t)
    assert.ok(contains(t.x,t.z,d.b)&&businessHours(t).listed,t.name)
    const row=search(list,t.name+' '+t.addr,d).find(r=>r.door===d)
    assert.ok(row,t.name)
    const p=targetFor(world,row,d)
    assert.ok(dist(p,d)<4&&!world.blocked(p.x,p.z,.47),t.name)
    assert.equal(world.layers.doors.at(d.x,d.z).filter(v=>v===d).length,1)
  }
  for(const detail of [false,true]){
    const g=new District(world)
    building(g,world.buildings[354],detail)
    for(const batch of g.batches.values())assert.ok(batch.pos.every(Number.isFinite))
  }
})
test('Пешеходный подход к двери не задевает бордюр, деревья, остановку и вывески',()=>{
  const fixtures=new Fixtures(world)
  for(const d of new Set(all.map(door))){
    trackWood(world,d)
    fixtures.refresh(d)
    const a=approachPath(world,d)
    assert.ok(a?.path.length>=2,d.id)
    for(let i=1;i<a.path.length;i++){
      const p=a.path[i-1],q=a.path[i],n=Math.max(1,Math.ceil(dist(p,q)/.1))
      for(let j=0;j<=n;j++){
        const x=p.x+(q.x-p.x)*j/n,z=p.z+(q.z-p.z)*j/n,y=world.floor(x,z)
        assert.ok(!world.blocked(x,z,.37,y)&&!fixtures.at(x,z,.37),d.id+' '+[x,z])
      }
    }
    assert.ok(d.stairs?.height>0)
  }
})
test('Общие залы. Проход ко всем стойкам и окнам, кассы, курьерские пункты, возврат к двери',()=>{
  const g=game()
  for(const d of shops){
    const t=d.tenants[0]
    assert.ok(g.travel({x:d.x+d.nx*1.04,z:d.z+d.nz*1.04}))
    assert.equal(g.interaction?.[2]?.id,d.id)
    g.visit(d,t)
    let r=g.room
    assert.ok(r.width*r.depth<r.footprint,t.name)
    const walk=access(r)
    for(const p of [r.start,r.exit,r.counter,r.clerk,...(r.portals||[]),...(r.objects||[])]){
      const label=t.name+' '+[p.x,p.z,p.prompt]
      assert.ok(!r.blocked(p.x,p.z,.379),label)
      if(p!==r.clerk||r.profile.sharedHall)assert.ok(walk(p),label)
    }
    for(const unit of r.directory||[]){
      const portal=r.portals.find(o=>o.tenant===unit.tenant)
      Object.assign(g.player,{x:portal.x,z:portal.z,ground:0})
      assert.equal(g.interaction?.[1],'unit')
      g.action()
      assert.equal(g.tenant,unit.tenant)
      assert.equal(g.room.profile.brand,parcelBrand(g.tenant))
      const save=roomSnapshot(g)
      assert.equal(save.lobby.name,'Пеледыш')
      g.leave()
      r=g.room
      assert.equal(g.tenant,t)
      assert.ok(dist(g.player,portal)<.08)
    }
    Object.assign(g.player,r.exit)
    g.action()
    assert.ok(!g.room)
    assert.ok(dist(g.player,d)<2.13)
  }
})
test('Выбор островка не переносит в вымышленное помещение, товар выдаёт только его продавец в рабочие часы',()=>{
  const g=game(false)
  g.money=75800
  for(const t of all.filter(t=>t.hallStand)){
    const d=door(t)
    g.visit(d,t)
    const r=g.room,stand=r.objects.find(o=>o.seller===t)
    assert.ok(r.profile.sharedHall&&stand,t.name)
    assert.equal(g.tenant,d.tenants[0])
    assert.equal(g.interaction?.[1],'look',t.name)
    assert.equal(g.interaction?.[2]===stand,true,t.name)
    const before=g.money
    const food=stand.station==='screen'
    const list=food?stationMenu(g,stand):localGoods(t)
    assert.ok(list.length>=3&&list.every(o=>o?.price>0),t.name)
    const item=list[0]
    const sell=s=>food?order(g,r,item.id,true,s):payForGoods(g,r,t,item.id,s)
    assert.ok(!sell({...stand}))
    g.minutes=40
    assert.ok(!sell(stand))
    assert.equal(g.money,before)
    g.minutes=646
    assert.ok(sell(stand),t.name)
    assert.equal(g.money,before-item.price)
    assert.equal(g.inventory[item.title],1)
    g.leave()
    assert.ok(!sell(stand))
  }
})
test('Старые ключи касс и сохранений «Пеледыша», выдачи и «Йола-маркета»',()=>{
  const g=game()
  for(const [id,index,x,z,key] of [
    [205,0,3808.479,-684.037,'3808|-684.5|Пеледыш'],
    [205,1,3808.479,-684.037,'3811.7|-690.2|Ozon'],
    [206,0,3821.074,-697.069,'3819.8|-698.3|Йола-маркет']
  ]){
    const d=world.doors[id],t=d.tenants[index]
    const before={location:{x,z},money:5810,interior:{id,x,z,name:t.name,type:t.type}}
    const saved=updatedEntrance(world,before)
    assert.ok(dist(d,before.location)>3)
    assert.ok(dist(d,saved.location)<1.13)
    assert.equal(saved.money,5810)
    assert.ok(g.travel(saved.location))
    assert.ok(resumeRoom(g,saved.interior))
    assert.equal(g.tenant,t)
    assert.equal(g.till,key)
    if(t.peledysh==='yola')assert.ok(localMenu(g).some(i=>i.id==='y-dok'))
    g.leave()
  }
})
