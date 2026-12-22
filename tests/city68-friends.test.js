import test from 'node:test'
import assert from 'node:assert/strict'
import {World,contains} from '../src/geo/index.js'
import {directory,search} from '../src/geo/places.js'
import {venueHours} from '../src/geo/opening-hours.js'
import {edge} from '../src/geo/blocks.js'
import {Run} from '../src/run.js'
import {warmRooms} from '../src/venue-loader.js'
import {updatedEntrance} from '../src/room-snapshot.js'
import {building,District} from '../src/render/buildings.js'
import data from '../public/data/world.json' with {type:'json'}

const world=new World(data),rows=directory(world),site=world.sites.friends68
const [shoes,bee,pub]=site.doors
const distance=(a,b)=>Math.hypot(a.x-b.x,a.z-b.z)
await warmRooms()
function load(mobile=false,saved={}){
  const g=new Run({world,mobile,settings:{quality:0,auto:false},hint(){},sound:{fx(){},speak(){},stopVoice(){}}})
  g.load(true,saved)
  g.day=4
  g.minutes=14*60
  return g
}

test('На углу Советской, 120 у «ФрендЫ» один вход со двора и витрины по Советской',()=>{
  assert.equal(pub.id,7656)
  assert.ok(distance(pub,edge(pub.b.p,1).point(9.94))<.001)
  for(const name of ['Лагуна','Френды Советская 120','Friends Чавайна 36'])
    assert.equal(search(rows,name,pub)[0].door,pub,name)
  assert.ok(!world.pois.some(p=>p.building===29876&&p.name==='Лагуна'))
  for(const detail of [true,false]){
    const g=new District(world)
    building(g,pub.b,detail)
    assert.ok(!g.signs.some(([text])=>/ЛАГУНА/i.test(text)))
    if(detail){
      assert.ok(g.signs.some(([text])=>text==='ФрендЫ'))
      assert.ok(g.signs.some(([text])=>text==='СВЭНС'))
    }
  }
  for(const d of site.doors){
    const t=d.tenants[0]
    assert.ok(contains(t.x,t.z,d.b))
    assert.ok(world.layers.pois.at(t.x,t.z).includes(t))
    assert.equal(world.doors[d.id],d)
    assert.ok(world.layers.doors.at(d.x,d.z).includes(d))
    for(let i=0;i<60;i++)for(const offset of [0,.36,-.36]){
      const r=.481+i*.051
      assert.ok(!world.blocked(d.x+d.nx*r-d.nz*offset,d.z+d.nz*r+d.nx*offset,.371),d.id+' '+i)
    }
  }
})
test('У «Свэнса» и «Билайна» отдельные входы по бульвару, вывески и продавцы',()=>{
  assert.deepEqual([shoes.id,bee.id],[9350,9351])
  assert.equal(shoes.tenants[0].type,'shoes')
  for(const q of ['Свэнс','Свенс','svens'])assert.equal(search(rows,q,shoes)[0].door,shoes)
  assert.equal(search(rows,'Билайн Чавайна 36',bee)[0].door,bee)
  const open=(day,h)=>venueHours(shoes.tenants[0],{day,minutes:h*60}).open
  assert.ok(open(3,19)&&!open(3,20))
  for(const d of site.doors)for(const mobile of [false,true]){
    const g=load(mobile)
    Object.assign(g.player,{x:d.x+d.nx,z:d.z+d.nz,car:null,ground:0})
    g.visit(d,d.tenants[0])
    assert.equal(g.tenant?.name,d.tenants[0].name)
    assert.ok(g.room?.counter)
    g.leave()
    assert.ok(!world.blocked(g.player.x,g.player.z,.36))
  }
})
test('Обновление старых сохранений. Две версии холла и отдельный вход с улицы',()=>{
  const past=world.sites.service55.earlier.find(q=>q.old.type==='mall')
  const hall={...past.old,id:past.d.id,x:past.d.x,z:past.d.z}
  const start=load()
  start.save()
  const base=structuredClone(start.runs)
  assert.deepEqual(site.earlier.map(a=>[a.old.name,a.d.id]),[['Лагуна',7656],['Билайн',9351],['Гастропаб ФрендЫ',7656]])
  for(const {old,t,d} of site.earlier)for(const lobby of [null,hall,past.old]){
    const saved=structuredClone(base),s=saved.explore,anchor=lobby||old
    s.location={x:anchor.x,z:anchor.z,yaw:0}
    s.interior=lobby?{...old,lobby}:{...old}
    for(const bad of [{driving:true},{transit:true},{rail:true},{location:{x:50,z:30}},
      {interior:{...s.interior,x:old.x+.3}},{interior:{...s.interior,name:'Чужой магазин'}}]){
      const invalid={...s,...bad}
      assert.equal(updatedEntrance(world,invalid),invalid)
    }
    const a=load(true,saved)
    assert.equal(a.door?.id,d.id)
    assert.equal(a.tenant?.name,t.name)
    assert.equal(a.lobby?.door?.id,lobby?9113:undefined)
    a.save()
    const b=load(false,structuredClone(a.runs))
    assert.equal(b.tenant?.name,t.name)
    a.room.dispose()
    a.lobby?.room?.dispose()
    if(lobby){
      b.leave()
      assert.equal(b.door?.id,9113)
      assert.ok(!b.room.blocked(b.player.x,b.player.z,.28,b.player.ground))
    }
    b.leave()
    assert.ok(!world.blocked(b.player.x,b.player.z,.36))
    assert.ok(distance(b.player,lobby?past.d:d)<3)
  }
})
