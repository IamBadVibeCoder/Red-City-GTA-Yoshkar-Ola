import test from 'node:test'
import assert from 'node:assert/strict'
import {World,dist} from '../src/geo/index.js'
import {businessHours,closedAt} from '../src/geo/opening-hours.js'
import {Run} from '../src/run.js'
import {warmRooms} from '../src/venue-loader.js'
import {updatedEntrance} from '../src/room-snapshot.js'
import {makeRoom} from '../src/indoors/index.js'
import {localGoods} from '../src/indoors/goods.js'
import {access} from './floor-access.js'
import {checkBounds} from './interior-bounds.js'
import data from '../public/data/world.json' with {type:'json'}

const w=new World(data),q=w.sites.service55
const centres=[
  {id:9113,building:29876,floors:3,counts:[13,9,3],title:'Дом Быта «Смена»',target:'Сфера'},
  {id:2216,building:29900,floors:4,counts:[15,4,3,2],title:'Дом Быта',target:'Стиль'}
]
const game=(mobile,saved={})=>{
  const g=new Run({world:w,mobile,settings:{quality:0,auto:false},hint(){},sound:{fx(){},speak(){},stopVoice(){}}})
  g.load(true,saved)
  g.day=4
  g.minutes=689
  return g
}
function visit(g,d,hall){
  Object.assign(g.player,{x:d.x+d.nx,z:d.z+d.nz,car:null,ground:0})
  g.enter(d,hall)
}
await warmRooms()

test('Оба дома быта. Панель у правильного входа и единый список отделов при входе с другой стороны',()=>{
  assert.equal(q.doors.length,1)
  assert.equal(q.doors[0],w.doors[9113])
  assert.equal(w.service55.length,12)
  const shop=w.sites.sovetskaya69.doors.find(d=>d.sovetskaya69.key==='apple')
  assert.equal(shop.b,w.doors[2193].b)
  assert.ok(shop.tenants.some(t=>t.name==='Яблоко'))
  assert.ok(!w.doors[2193].tenants.some(t=>t.name==='Яблоко'))
  assert.ok(!w.doors[2193].tenants.some(t=>t.type==='mall'))
  assert.ok(dist(w.doors[9113],w.doors[2193])>41)
  for(const {id,building,title,counts,floors} of centres){
    const d=w.doors[id],tenant=d.tenants.find(t=>t.name===title)
    assert.equal(d.b.id,building)
    const entries=[d,...d.b.doors.filter(a=>a.retailEntry?.tenant===tenant)]
    assert.equal(entries.length,id===2216?3:1)
    for(const door of entries){
      const g=game(true)
      visit(g,door,tenant)
      const r=g.room,b=r.balcony
      assert.equal(b.flights.length,floors-1)
      assert.ok(Math.abs(r.height-floors*3.1)<.001)
      assert.ok(r.width*r.depth<r.footprint)
      const units=r.portals.filter(p=>p.tenant)
      assert.ok(!units.some(p=>p.tenant.streetAccessOnly))
      assert.equal(units.length,r.directory.length)
      assert.equal(new Set(units.map(p=>p.tenant)).size,units.length)
      for(let i=0;i<floors;i++){
        const level=i*b.rise,f=b.flights[i-1]
        const reachable=access(r,level,i?{x:f.x,z:f.end-.846}:r.start)
        const branch=units.filter(a=>a.ground===level)
        assert.equal(branch.length,counts[i])
        if(!i)assert.ok(reachable(r.counter)&&reachable(r.exit))
        if(i<floors-1)assert.ok(reachable({x:b.flights[i].x,z:b.start+.972}))
        for(const p of branch){
          const t=p.tenant
          assert.equal(t.level,i+1,t.name)
          assert.ok(p.door.tenants.includes(t)&&reachable(p),t.name)
          assert.ok(!r.blocked(p.x,p.z,.394,level),t.name)
          Object.assign(g.player,{x:p.x,z:p.z,ground:level})
          assert.ok(g.interaction?.[2]===p,t.name)
        }
      }
      g.leave()
      assert.ok(dist(g.player,door)<4)
    }
  }
})

test('Посещение верхних кабинетов с улицы и обратно пешком, с сохранением на последнем этаже',t=>{
  let frames=0
  for(const {id,title,target,floors} of centres)for(const mobile of [false,true]){
    const d=w.doors[id],hall=d.tenants.find(t=>t.name===title)
    const g=game(mobile),p=g.player,dt=mobile?1/30:1/60
    visit(g,d,hall)
    const b=g.room.balcony,unit=g.room.portals.find(q=>q.tenant?.name===target)
    const close=y=>assert.ok(Math.abs(p.ground-y)<.001)
    function walk(x,z){
      for(let i=0;i<1300&&dist(p,{x,z})>.084;i++){
        g.cameraYaw=Math.atan2(x-p.x,p.z-z)
        const y=p.ground
        g.step(dt,mobile?{forward:.83,runBlend:.21}:{forward:1})
        frames++
        assert.ok(Math.abs(y-p.ground)<.117&&!p.climb&&!p.y,title)
      }
      assert.ok(dist(p,{x,z})<.12,'Остановка '+[p.x,p.z,p.ground]+' на пути к '+[x,z])
    }
    for(const f of b.flights){
      walk(0,5.4)
      walk(f.x,5.4)
      walk(f.x,-5.4)
      close(f.to)
      walk(0,-5.4)
    }
    const flank=Math.sign(unit.x)*4.484
    walk(flank,-5.4)
    walk(flank,unit.z)
    walk(unit.x,unit.z)
    close((floors-1)*b.rise)
    assert.ok(g.interaction?.[2]===unit)
    g.action()
    assert.ok(g.tenant===unit.tenant&&g.lobby?.tenant===hall)
    walk(g.room.counter.x,g.room.counter.z)
    g.save()
    const resumed=game(mobile,JSON.parse(JSON.stringify(g.runs)))
    assert.ok(resumed.tenant===g.tenant&&resumed.lobby?.tenant===hall)
    resumed.leave()
    assert.equal(resumed.player.ground,unit.ground)
    assert.ok(dist(resumed.player,unit)<.15)
    resumed.leave()
    walk(g.room.exit.x,g.room.exit.z)
    g.action()
    close(unit.ground)
    assert.ok(g.tenant===hall)
    walk(flank,unit.z)
    walk(flank,-5.4)
    walk(0,-5.4)
    for(const f of b.flights.slice().reverse()){
      walk(0,-5.4)
      walk(f.x,-5.4)
      walk(f.x,5.4)
      close(f.from)
      walk(0,5.4)
    }
    walk(0,g.room.exit.z)
    assert.equal(g.interaction[1],'exit')
    g.action()
    assert.ok(!g.room&&dist(g.player,d)<4)
  }
  t.diagnostic(frames+' шагов симуляции')
})

test('Мастерские и офисы. Часы работы и услуги соответствуют кабинетам, проход к стойкам свободен',()=>{
  const offices=new Map([['ФотоDom','210'],['Взгляд','230'],['Центр бизнеса','242'],
    ['Сфера','309'],['Волга','350'],['Магазин черенков и саженцев винограда','206'],
    ['Стиль','412'],['MobiRound','423']])
  const codes=new Set()
  for(const t of w.service55){
    assert.ok(businessHours(t).listed)
    const d=w.doors[t.service55==='dom'?2216:9113]
    assert.ok(d.tenants.includes(t))
    if(offices.has(t.name))assert.equal(t.suite55,offices.get(t.name))
    const r=makeRoom(d,t)
    try{
      codes.add(r.profile.code)
      const reach=access(r)
      assert.ok(reach(r.exit)&&reach(r.counter)&&!r.blocked(r.clerk.x,r.clerk.z,.344),t.name)
      if(t.type==='craft'||t.type==='garden_centre'||t.type==='tailor')assert.deepEqual(localGoods(t),[])
      if(t.name==='Сервис дом')assert.equal(r.shop.item,'Дубликат ключа')
      if(t.name==='Студия гравировки')assert.equal(r.shop.item,'Жетон с гравировкой')
      if(t.name==='Стиль'){
        assert.equal(r.shop.action,'Зашить куртку')
        assert.ok(!closedAt({day:4,minutes:745},d,t))
        assert.ok(closedAt({day:4,minutes:810},d,t))
      }
      if(t.name==='MobiRound')assert.ok(localGoods(t).some(a=>a.id==='phone-case'))
      for(const m of r.scene.children)if(m.isMesh&&m.isInstancedMesh){
        assert.ok(m.instanceMatrix.array.every(Number.isFinite),t.name)
        checkBounds(m,r,t.name)
      }
    }finally{r.dispose()}
  }
  assert.equal(codes.size,12)
})

test('Переезд «Смены» обновляет только точные старые ключи зала и его подразделений',()=>{
  const {old:lobby}=q.earlier.find(a=>a.old.type==='mall')
  const location={x:lobby.x,z:lobby.z,yaw:0}
  const move=s=>updatedEntrance(w,{location,interior:s})
  assert.equal(q.earlier.length,4)
  for(const {old,t,d} of q.earlier){
    let out=move(old)
    assert.equal(out.interior.name,t.name)
    assert.equal(out.interior.id,d.id)
    assert.ok(dist(out.location,d)<2)
    if(t.type!=='mall'){
      out=move({...old,lobby})
      assert.equal(out.interior.lobby.id,d.id)
      assert.equal(out.interior.id,d.id)
    }
    assert.equal(move({...old,x:old.x+1}).location,location)
    assert.equal(move({...old,name:'Иное заведение'}).location,location)
  }
  for(const id of [2193,7656]){
    const door=w.doors[id],tenant=door.tenants[0]
    const note={id,name:tenant.name,type:tenant.type,x:door.x,z:door.z,lobby}
    const now=move(note)
    assert.equal(now.interior.id,id)
    assert.equal(now.interior.lobby.id,9113)
    assert.equal(move({...note,z:note.z+1}).location,location)
  }
})
