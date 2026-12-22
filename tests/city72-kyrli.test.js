import test from 'node:test'
import assert from 'node:assert/strict'
import {World,dist,contains} from '../src/geo/index.js'
import {edge} from '../src/geo/blocks.js'
import {approachPath} from '../src/geo/walk.js'
import {updatedEntrance} from '../src/room-snapshot.js'
import {streetEdges} from '../tools/city64/street-edges.mjs'
import {District} from '../src/render/buildings.js'
import {gradedBuilding} from '../src/render/grade-buildings.js'
import {makeRoom} from '../src/indoors/index.js'
import {Run} from '../src/run.js'
import {warmRooms} from '../src/venue-loader.js'
import {localGoods,deliveryGoods} from '../src/indoors/goods.js'
import {payForGoods} from '../src/indoors/retail-desk.js'
import {requestParcel,collectParcel} from '../src/indoors/parcel-orders.js'
import {access} from './floor-access.js'
import {checkBounds} from './interior-bounds.js'
import data from '../public/data/world.json' with {type:'json'}

const w=new World(data),site=w.sites.kyrli72
await warmRooms()
const main=w.doors[514],ples=w.doors[7517]
const game=(mobile,saved={})=>{
  const g=new Run({world:w,mobile,settings:{quality:0,auto:false},hint(){},sound:{fx(){},speak(){},stopVoice(){}}})
  g.load(true,saved)
  g.day=4
  g.minutes=919
  return g
}
function visit(d,t=d.tenants[0],mobile=false){
  const g=game(mobile)
  Object.assign(g.player,{x:d.x+d.nx,z:d.z+d.nz,car:null,ground:0})
  g.visit(d,t)
  return g
}
function stand(g,p){
  Object.assign(g.player,{x:p.x,z:p.z,ground:0})
  return g.interaction
}
function save(g){
  g.save()
  return game(!g.mobile,JSON.parse(JSON.stringify(g.runs)))
}

test('Кырли, 28. Четыре жилых подъезда со двора, торговый корпус с улицы и два отдельных входа в цоколь',()=>{
  const b=w.buildings[970]
  assert.equal(site.home,b)
  assert.deepEqual(b.volumes[0].p,data.buildings[970].p)
  assert.deepEqual(b.volumes.map(p=>p.levels),[5,1,1,1])
  assert.deepEqual(b.porches.map(p=>p.stairNo),[1,2,3,4])
  assert.deepEqual(site.stairs.slice(0,4),[4360,4361,site.first+3,4362])
  const e=edge(b.volumes[0].p,0)
  for(const [j,key]of site.stairs.slice(0,4).entries()){
    const d=w.doors[key],u=[12.46,32.34,47.26,67.14][j]
    assert.ok(dist(d.porch,e.point(u))<.001)
    assert.equal(d.label,'Подъезд № '+(j+1))
  }
  assert.ok(Math.abs(dist(ples,main)-2.74)<.001)
  for(const d of b.doors.filter(d=>d.kyrli72)){
    const row=['five','ples','drug','beer'].includes(d.kyrli72.key)
    assert.equal(d.nz<-.96,row)
    assert.ok(d.tenants.every(t=>contains(t.x,t.z,b)))
  }
})

test('У порогов и во всех вестибюлях есть свободный проход, вся геометрия конечна',()=>{
  const doors=site.doors.concat(site.stairs.map(id=>w.doors[id]))
  assert.equal(doors.length,new Set(doors.map(d=>d.id)).size)
  for(const [id,road,distance]of streetEdges(w).rows)if(doors.includes(w.doors[id]))assert.ok(distance>.38,id+' '+road+' '+distance)
  for(const d of doors){
    assert.ok(approachPath(w,d)?.road,d.id)
    assert.equal(w.blocked(d.x+2*d.nx,d.z+2*d.nz,.5),false,d.id)
    for(const t of d.tenants){
      assert.ok(contains(t.x,t.z,d.b),t.name)
      assert.ok(w.layers.pois.at(t.x,t.z).includes(t),t.name)
      if(t.hallStand)continue
      const r=makeRoom(d,t)
      try{
        const connected=access(r)
        for(const p of [r.start,r.exit,r.counter,...r.portals||[],...r.objects||[]])
          assert.ok(connected(p)&&!r.blocked(p.x,p.z,.385),t.name+' '+p.x+' '+p.z)
        for(const mesh of r.scene.children)if(mesh.geometry)checkBounds(mesh,r,t.name)
      }finally{r.dispose()}
    }
  }
  for(const b of new Set(doors.map(d=>d.b)))for(const detail of [false,true]){
    const g=new District(w)
    gradedBuilding(g,b,detail)
    const a=[...g.batches.values()]
    assert.ok(a.some(q=>q.pos.length>36),b.id)
    assert.ok(a.every(q=>q.pos.every(Number.isFinite)&&q.rgb.every(Number.isFinite)&&q.tex.every(Number.isFinite)),b.id)
  }
})

test('Переход из Пятёрочки в Плёс, возврат к тому же входу и выдача посылки у терминала',()=>{
  for(const mobile of [false,true]){
    const g=visit(main,main.tenants[0],mobile),r=g.room
    const unit=r.portals.find(q=>q.door===ples)
    assert.equal(g.room.profile.kyrli72,true)
    assert.equal(stand(g,unit)[1],'unit')
    g.action()
    assert.equal(g.lobby?.door,main)
    assert.equal(g.door,ples)
    const loaded=save(g)
    assert.equal(loaded.lobby?.door,main)
    assert.equal(loaded.door,ples)
    loaded.leave()
    assert.ok(dist(loaded.player,unit)<.15)
    const a=loaded.room
    const [post,toy]=['locker','goods'].map(key=>a.objects.find(x=>x.station===key))
    const item=deliveryGoods(post.seller)[0],gift=localGoods(toy.seller)[0]
    loaded.money=30000
    requestParcel(loaded,main,post.seller,item.id)
    loaded.minutes+=100
    const o=loaded.parcelOrders[0]
    assert.equal(stand(loaded,toy)[1],'look')
    assert.equal(collectParcel(loaded,o,a,post),undefined)
    assert.equal(payForGoods(loaded,a,toy.seller,gift.id,toy),gift)
    stand(loaded,post)
    assert.equal(collectParcel(loaded,o,a,post).id,item.id)
    assert.equal(collectParcel(loaded,o,a,post),undefined)
    assert.equal(loaded.money,30000-gift.price-item.price)
    stand(loaded,a.exit)
    loaded.action()
    assert.ok(!loaded.room&&dist(loaded.player,main)<4)
    g.leave()
    g.leave()
  }
})

test('Загрузка из прежних дверей сохраняет деньги и отдел. Киоск сохраняет старую кассу',()=>{
  for(const id of [514,515,7517,1374])assert.ok(site.earlier.some(({old})=>old.id===id))
  for(const {old,d,t}of site.earlier){
    const street={location:{x:old.x+.39,z:old.z+.61,yaw:0},money:7851,bank:4265,day:4,minutes:805}
    assert.equal(updatedEntrance(w,street),street)
    const data={...street,interior:{...old}}
    const saved=updatedEntrance(w,data)
    assert.equal(saved.interior.id,d.id)
    assert.ok(dist(d,saved.interior)<.001)
    assert.equal(updatedEntrance(w,saved),saved)
    const g=game(true,{explore:data})
    assert.equal(g.money,7851)
    assert.equal(g.bank,4265)
    assert.equal(g.door,d)
    assert.equal(g.tenant,t)
    g.leave()
    assert.ok(dist(g.player,d)<4)
  }
  const flower=w.doors[1374],old=site.earlier.find(q=>q.d===flower).old
  assert.ok(flower.tenants[0].savedTill.endsWith('|Семицветик'))
  for(const id of [1371,1373]){
    const d=w.doors[id],hall=w.doors[1373].tenants.find(t=>t.type==='department_store')
    const previous=w.sites.kyrli71.earlier.find(q=>q.old.id===id).old
    for(const {x,z}of [previous,d]){
      const location={x:x+.39,z:z+.49,yaw:0},lobby={id,x,z,name:hall.name,type:hall.type}
      const g=game(true,{explore:{location,day:4,minutes:805,interior:{...old,lobby}}})
      assert.equal(g.tenant,flower.tenants[0])
      assert.equal(g.door,flower)
      assert.ok(!g.lobby)
      g.leave()
      assert.ok(dist(g.player,flower)<4)
    }
  }
})

test('МедПрокат 12. За стойкой есть место сотруднику, указатель и обе стороны прохода доступны',()=>{
  const d=w.buildings[12787].doors.find(d=>d.tenants.some(t=>t.name==='МедПрокат 12'))
  const t=d.tenants.find(t=>t.name==='МедПрокат 12')
  const g=visit(d,t,true),r=g.room
  assert.equal(r.profile.code,'medprokat72')
  assert.equal(r.blocked(r.clerk.x,r.clerk.z,.344),false)
  for(const mesh of r.scene.children)if(mesh.geometry)checkBounds(mesh,r,t.name)
  const o=r.objects[0]
  assert.ok(access(r)(o))
  assert.equal(stand(g,o)[1],'look')
  assert.match(o.read(),/ходунки/)
  assert.match(o.read(),/коляски/)
  g.leave()
})

test('Дома 22, 24 и 26. Номера подъездов идут по дворовой стене, старые ключи открывают тот же дом',()=>{
  const units=[
    [254,[8.08,27.95,46.18,66.05],[3179,null,3178,3177]],
    [973,[7.22,26.54,47.55,67.43],[4368,4369,null,4370]],
    [1010,[6.74],[4432]]
  ]
  for(const [id,locations,keys]of units){
    const b=w.buildings[id],side=edge(b.p,0)
    assert.equal(b.porches.length,locations.length)
    for(const [j,x]of locations.entries()){
      const d=b.doors.find(d=>d.porch?.stairNo===j+1)
      assert.ok(site.stairs.includes(d.id))
      assert.ok(dist(d,side.point(x,.956))<.001)
      if(!keys[j])continue
      assert.equal(d.id,keys[j])
    }
  }
  for(const id of site.stairs){
    const d=w.doors[id],p=d.previousPorch
    if(!p)continue
    const old={location:{...p},interior:{type:'residential',name:d.label,id,...p}}
    const saved=updatedEntrance(w,old)
    assert.equal(saved.interior.id,id)
    assert.equal(updatedEntrance(w,saved),saved)
    const g=game(true,{explore:old})
    assert.equal(g.door,d)
    assert.ok(g.room?.home)
    g.leave()
    assert.ok(!g.room&&dist(g.player,d)<3)
  }
})

test('Уличные входы к мебели, в «Народный», «Чижик», «Звениговский» и парикмахерскую',()=>{
  const hall=w.doors[516],furniture=w.doors[160]
  assert.deepEqual(hall.tenants.map(t=>t.name),['Йола-маркет','Семол','Бристоль','Котофей','1000 мелочей','9микро','Галантерея'])
  assert.equal(furniture.tenants[0].name,'Мебель для вас')
  assert.equal(furniture.stairs.count,4)
  assert.deepEqual(hall.b.volumes.map(b=>b.levels),[5,1])
  const pick=key=>site.doors.find(d=>d.kyrli72.key===key)
  assert.equal(pick('chizhik').tenants[0].type,'supermarket')
  assert.equal(pick('zven').tenants[0].type,'butcher')
  for(const [d,t,code]of [[furniture,furniture.tenants[0],'kyrli22'],[pick('chizhik'),pick('chizhik').tenants[0],'bird'],[hall,hall.tenants[0],'yola']]){
    const r=makeRoom(d,t)
    try{
      assert.equal(r.profile.code,code)
      assert.equal(r.profile.evidence,code==='yola'?'chain':'part')
      assert.equal(access(r)(r.counter),true)
    }finally{r.dispose()}
  }
  const salon=pick('uspekh')
  assert.equal(salon.b.id,1010)
  assert.equal(salon.stairs.count,6)
  assert.equal(salon.kyrli72.i,2)
  const g=visit(salon)
  assert.equal(g.room.profile.code,'uspekh72')
  assert.equal(g.room.profile.evidence,'part')
  g.leave()
  assert.ok(!g.room&&dist(g.player,salon)<4)
})
