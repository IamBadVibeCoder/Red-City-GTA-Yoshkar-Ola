import test from 'node:test'
import assert from 'node:assert/strict'
import {World,contains} from '../src/geo/index.js'
import {directory,search} from '../src/geo/places.js'
import {addressDoors} from '../src/geo/choose-entry.js'
import {edge} from '../src/geo/blocks.js'
import {Run} from '../src/run.js'
import {warmRooms} from '../src/venue-loader.js'
import {updatedEntrance} from '../src/room-snapshot.js'
import {building,District} from '../src/render/buildings.js'
import data from '../public/data/world.json' with {type:'json'}

const world=new World(data),rows=directory(world),site=world.sites.sovetskaya69

const distance=(a,b)=>Math.hypot(a.x-b.x,a.z-b.z)
await warmRooms()
function load(mobile=false,saved={}){
  const g=new Run({world,mobile,settings:{quality:0,auto:false},hint(){},sound:{fx(){},speak(){},stopVoice(){}}})
  g.load(true,saved)
  g.day=4
  g.minutes=14*60
  return g
}


test('Медицинская, 8. Один вход с торца. Оба старых ключа восстанавливают этаж и выход',()=>{
  const {entry,alias}=world.sites.medical69,b=entry.b
  assert.deepEqual(b.porches.map(p=>[p.i,p.stairNo]),[[0,1]])
  assert.equal(entry.id,5082)
  assert.equal(alias.id,5083)
  assert.equal(alias.previousLobby,5082)
  assert.equal(b.structure,'brick')
  assert.deepEqual(addressDoors(world,b),[],'No chooser for a single entrance')
  assert.deepEqual(rows.filter(v=>v.b===b&&v.type==='residential').map(v=>v.door.id),[5082])
  assert.equal(world.steps(entry.x,entry.z).porch,entry.porch)
  for(const d of [alias,entry])for(const mobile of [true,false]){
    const previous=d.previousPorch
    const location={...previous,yaw:0}
    const interior={...previous,name:'Подъезд',id:d.id,type:'residential',floor:5}
    const data={location,interior}
    assert.equal(updatedEntrance(world,data).interior.id,entry.id)
    const saved=load(mobile,{explore:data})
    assert.equal(saved.door?.id,entry.id)
    assert.equal(saved.room?.home?.level,5)
    saved.changeFloor(1)
    saved.leave()
    assert.ok(!world.blocked(saved.player.x,saved.player.z,.329))
    assert.ok(distance(saved.player,entry)<3.15)
    const street={location}
    assert.equal(updatedEntrance(world,street),street)
  }
})
test('Советская, 120. Три адреса в одном доме ведут к отдельным кассам, между флагами есть проход',()=>{
  const b=world.buildings[29876]
  const g=new District(world)
  building(g,b,true)
  const names=g.signs.map(v=>v[0])
  assert.ok(names.includes('Smoking Shop')&&names.includes('ЯБЛОКО')&&names.includes('пекарня  Хлебница'))
  assert.equal(names.filter(q=>q==='ЯБЛОКО').length,1)
  for(const [i,name]of ['Хлебница','Smoking Shop','Яблоко'].entries()){
    const d=site.doors[i],t=d.tenants[0]
    assert.equal(d.id,9358+i)
    assert.equal(t.name,name)
    assert.equal(d.sovetskaya69.i,0)
    assert.ok(contains(t.x,t.z,b))
    assert.match(t.savedTill,new RegExp(name+'$'))
    assert.equal(b.doors.filter(v=>v.tenants.includes(t)).length,1)
    for(const addr of [b.addr,b.otherAddress]){
      const matches=search(rows,name+' '+addr,d).filter(row=>row.b===b&&row.door)
      assert.equal(matches.length,1,addr+' '+name)
      assert.equal(matches[0].door.id,d.id)
    }
    const e=edge(b.p,0)
    for(let k=0;k<69;k++)for(const offset of [0,.38,-.38]){
      const p=e.point(d.sovetskaya69.u+offset,.421+k*.057)
      assert.ok(!world.blocked(p.x,p.z,.374),[i,k,offset].join(' '))
    }
  }
})
test('Советская, 120. Обновление старых сохранений. Две версии холла и отдельный вход с улицы',()=>{
  const past=world.sites.service55.earlier.find(q=>q.old.type==='mall')
  const hall={...past.old,id:past.d.id,x:past.d.x,z:past.d.z}
  const start=load()
  start.save()
  const base=structuredClone(start.runs)
  assert.deepEqual(site.earlier.map(a=>[a.old.name,a.d.id]),[['Хлебница',9358],['Smoking Shop',9359],['Яблоко',9360]])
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
