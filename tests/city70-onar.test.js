import test from 'node:test'
import assert from 'node:assert/strict'
import {World,contains} from '../src/geo/index.js'
import {directory,search} from '../src/geo/places.js'
import {shoeSurface} from '../src/geo/shoe-surface.js'
import {courtAprons} from '../src/render/court-aprons.js'
import {building,District} from '../src/render/buildings.js'
import {edge} from '../src/geo/blocks.js'
import {curve70,portico70,line70} from '../src/geo/onar70.js'
import {monuments,monumentTarget,monumentAt} from '../src/geo/monuments.js'
import {Run} from '../src/run.js'
import {testDrive} from '../tools/vehicles-drive.mjs'
import {streetEdges} from '../tools/city64/street-edges.mjs'
import {warmRooms} from '../src/venue-loader.js'
import {updatedEntrance} from '../src/room-snapshot.js'
import {makeRoom} from '../src/indoors/index.js'
import data from '../public/data/world.json' with {type:'json'}

const world=new World(data),site=world.sites.onar70,entries=directory(world)
await warmRooms()
function load(mobile,saved={}){
  const g=new Run({world,mobile,settings:{quality:0,auto:false},hint(){},sound:{fx(){},speak(){},stopVoice(){}}})
  g.load(true,saved)
  g.day=3
  g.minutes=14*60
  return g
}

test('Прямой проход через колоннаду. Боковая витрина на Советской 118 закрыта от прохода',()=>{
  const b=world.buildings[3079],front=edge(b.p,6),side=edge(b.p,4)
  assert.equal(1938,b.year)
  assert.deepEqual(b.porches.map(p=>p.stairNo),[1])
  assert.equal(world.doors[9383].porch.i,10)
  const card=monuments(world).find(c=>c.id==='onar70')
  assert.equal(monumentAt(world,monumentTarget(world,card)),card)
  for(const u of portico70){
    const p=front.point(u,line70)
    assert.ok(world.blocked(p.x,p.z,.12))
  }
  for(const [u,v] of curve70()){
    const p=side.point(u,v)
    assert.ok(world.blocked(p.x,p.z,.119))
  }
  for(const off of [-.47,0,.47])for(let n=0;n<221;n++){
    const p=front.point(6.87+off,.444+n*.048)
    assert.ok(!world.blocked(p.x,p.z,.388),[off,n].join(' '))
  }
  for(const id of [3079,8016,29652])for(const detail of [true,false]){
    const g=new District(world)
    building(g,world.buildings[id],detail)
    for(const batch of g.batches.values())if(Array.isArray(batch.pos))assert.ok(batch.pos.every(Number.isFinite))
    if(detail&&id===3079)assert.equal(g.signs.filter(a=>a[0]==="Л'ЭТУАЛЬ").length,1)
  }
})
test('Каждая вывеска доступна с карты. Специализированные интерьеры и шесть ступенек общего входа',()=>{
  assert.equal(site.first,9382)
  assert.equal(world.onar70.length,4)
  assert.equal(site.doors.length,5)
  assert.equal(world.doors[1124].stairs.count,6)
  assert.equal(world.doors[2055].stairs.count,2)
  assert.deepEqual(world.doors[1124].tenants.map(t=>t.name),['Стоматология на Медицинской','Звениговский','Wildberries'])
  const codes={1124:'medten',2055:'rus70',9382:'ceilings70',9384:'sauna70'}
  for(const d of site.doors){
    assert.deepEqual({x:d.x,z:d.z},edge(d.b.p,d.onar70.i).point(d.onar70.u))
    for(const t of d.tenants){
      assert.ok(contains(t.x,t.z,d.b),t.name)
      assert.ok(search(entries,t.name,d).some(v=>v.door===d),t.name)
      const r=makeRoom(d,t)
      if(t===d.tenants[0]&&codes[d.id])assert.equal(r.profile.code,codes[d.id],t.name)
      for(let j=0;j<=96;j++){
        const z=r.exit.z+(r.counter.z-r.exit.z)*j/96
        assert.ok(!r.blocked(0,z,.409),t.name+' '+z)
      }
      r.dispose()
    }
  }
})
test('Миграция предыдущей двери, повторная загрузка и выход на улицу',()=>{
  const start=load(false)
  start.save()
  const base=structuredClone(start.runs)
  assert.equal(site.earlier.length,3)
  for(const {old,t,d} of site.earlier){
    const saved=structuredClone(base),s=saved.explore
    s.location={x:old.x,z:old.z,yaw:0}
    s.interior={...old}
    for(const bad of [{driving:true},{rail:true},{location:{x:50,z:30}},
      {interior:{...s.interior,x:old.x+.3}},{interior:{...s.interior,name:'Другой магазин'}}]){
      const invalid={...s,...bad}
      assert.equal(updatedEntrance(world,invalid),invalid)
    }
    const a=load(true,saved)
    assert.equal(a.door?.id,d.id)
    assert.equal(a.tenant?.name,t.name)
    a.save()
    const b=load(false,structuredClone(a.runs))
    assert.equal(b.tenant?.name,t.name)
    a.room.dispose()
    b.leave()
    assert.ok(!world.blocked(b.player.x,b.player.z,.36))
    assert.ok(Math.hypot(b.player.x-d.x,b.player.z-d.z)<3)
  }
})

test('У щебёночного проезда совпадают границы отрисовки, звук шагов и поверхность',()=>{
  const pads=new Set()
  for(const bin of world.layers.courtAprons.bins.values())for(const pad of bin)
    if(pad.material==='grit'&&pad.p.length>8)pads.add(pad)
  assert.ok(pads.size>=4)
  for(const pad of pads){
    const g=new District(world)
    courtAprons(g,pad.x,pad.z,(x,z)=>pad.x===x&&pad.z===z,false)
    const b=g.use('soil')
    assert.ok(b.idx.length>=(pad.p.length/2-2)*3)
    assert.ok(b.tex.every((n,i)=>Number.isFinite(n)&&(i%2||n>.531&&n<.719)))
    const p=pad.p
    let area=0,drawn=0
    for(let i=0,j=p.length-2;i<p.length;j=i,i+=2)area+=p[i]*p[j+1]-p[j]*p[i+1]
    for(let i=0;i<b.idx.length;i+=3){
      const [a,c,d]=b.idx.slice(i,i+3).map(n=>n*3),v=b.pos
      drawn+=Math.abs((v[c]-v[a])*(v[d+2]-v[a+2])-(v[d]-v[a])*(v[c+2]-v[a+2]))
    }
    assert.ok(Math.abs(Math.abs(area)-drawn)<1e-5)
  }
  for(const [x,z] of [[4358.2,-713.2],[4610,-699],[4605,-705]]){
    assert.equal(world.courtSurface(x,z),'grit')
    assert.equal(shoeSurface({world},{},x,z),'grit')
  }
})

test('Проезд за «Онаром» в обе стороны мимо бокового крыльца',()=>{
  const [,id,margin]=streetEdges(world).rows.find(([d])=>d===9383)
  assert.ok(margin>.8)
  const s=world.segments[id]
  assert.ok(s.len>52&&s.len<55)
  for(const [a,end] of [[s.a,s.b],[s.b,s.a]])for(const variant of [0,2])for(const rain of [0,1]){
    let hits=0
    const b={x:end.x,z:end.z,radius:1.75}
    const ride=testDrive(world,{a,b,path:[a,b]},{variant,rain,fixtures:true,onImpact(){hits++}})
    assert.deepEqual([ride.ok,ride.hp,hits],[true,100,0],JSON.stringify(ride))
  }
})
