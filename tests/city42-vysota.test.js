import test from 'node:test'
import assert from 'node:assert/strict'
import data from '../public/data/world.json' with {type:'json'}
import {World,contains,dist} from '../src/geo/index.js'
import {approachPath} from '../src/geo/walk.js'
import {directory,search} from '../src/geo/places.js'
import {venueHours} from '../src/geo/opening-hours.js'
import {Fixtures} from '../src/destruction.js'
import {District,building} from '../src/render/buildings.js'
import {Run} from '../src/run.js'
import {warmRooms} from '../src/venue-loader.js'
import {localMenu,order} from '../src/indoors/refreshment.js'
import {resumeRoom,roomSnapshot} from '../src/room-snapshot.js'

const world=new World(data),b=world.buildings[10453],d=world.doors[7891]
await warmRooms()
const game=()=>new Run({world,hint(){},settings:{quality:0},sound:{fx(){},speak(){},stopVoice(){}}})

test('Шумелёва, 25А · общая торцевая дверь, разные кассы и графики двух организаций',()=>{
  assert.equal(d.b,b)
  assert.equal(b.addr,'улица Шумелёва, 25А')
  assert.deepEqual(b.p,data.buildings[b.id].p)
  assert.ok(b.vysota&&d.nx>.99)
  assert.equal(b.doors.length,1)
  assert.equal(d.stairs.count,2)
  assert.deepEqual(d.tenants.map(t=>t.name),['Высота','Центральный'])
  assert.ok(dist(...d.tenants)>7)
  const entries=directory(world),night={day:2,minutes:220}
  for(const t of d.tenants){
    assert.ok(contains(t.x,t.z,b))
    assert.ok(world.village.includes(t))
    assert.ok(search(entries,t.name,d).some(p=>p.door===d))
    assert.ok(world.near(t.x,t.z,.17,'pois').includes(t))
    assert.equal(venueHours(t,night).open,t.type==='bar')
  }
})

test('Проход к ступеням без глухого ограждения, тыльная граница двора сохранена',()=>{
  const fixtures=new Fixtures(world),q=approachPath(world,d)
  fixtures.refresh(d)
  const rows=[]
  world.layers.plotFence.queryYards(b.x,b.z,18,row=>rows.push(row))
  assert.ok(rows.some(s=>s.origin===1&&s.n===8))
  assert.equal(q.road.r.type,'footway')
  for(let i=1;i<q.path.length;i++){
    const a=q.path[i-1],z=q.path[i]
    for(let j=0;j<=32;j++){
      const x=a.x+(z.x-a.x)*j/32,y=a.z+(z.z-a.z)*j/32
      assert.ok(!world.blocked(x,y,.38,world.floor(x,y)))
      assert.ok(!fixtures.at(x,y,.39))
    }
  }
  for(const detail of [true,false]){
    const g=new District(world)
    building(g,b,detail)
    for(const id of ['district','venue','retail']){
      const pos=g.batches.get(id)?.pos
      assert.ok(pos?.length&&pos.every(Number.isFinite),id)
    }
    if(detail)assert.ok(g.signs.some(([text])=>text.includes('ВЫСОТА')))
  }
})

test('Обе точки открываются, обслуживают посетителя и восстанавливают выбранный зал из сохранения',()=>{
  const g=game(),keys=new Set()
  g.load(true)
  let area=0
  for(const t of d.tenants){
    g.day=1;g.minutes=710
    assert.ok(g.travel(d.stairs.at(0,.92)))
    assert.equal(g.interaction?.[2]?.id,d.id)
    g.enter(d,t)
    try{
      assert.equal(g.tenant,t)
      const r=g.room
      area+=r.width*r.depth
      assert.ok(area<=r.footprint)
      for(let j=0;j<90;j++)assert.ok(!r.blocked(0,r.exit.z+(r.counter.z-r.exit.z)*j/89,.38))
      const item=localMenu(g).find(i=>i.id===(t.type==='bar'?'berry':'apple'))
      Object.assign(g.player,r.counter)
      g.inventory={}
      const before=g.money
      assert.equal(order(g,r,item.id,true)?.item,item)
      assert.equal(g.money,before-item.price)
      assert.equal(g.inventory[item.title],1)
      keys.add(g.till)
      const save=roomSnapshot(g)
      g.leave()
      assert.ok(resumeRoom(g,save))
      assert.equal(g.tenant,t)
      assert.ok(keys.has(g.till))
    }finally{if(g.room)g.leave()}
    assert.ok(dist(g.player,d)<4&&!world.blocked(g.player.x,g.player.z,.362))
  }
  assert.equal(keys.size,2)
})
