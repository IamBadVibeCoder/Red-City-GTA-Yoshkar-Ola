import {test} from 'node:test'
import assert from 'node:assert/strict'
import {World,contains} from '../src/geo/index.js'
import {additionalDining} from '../src/geo/dining-additions41.js'
import {dining41} from '../src/geo/dining41.js'
import {directory,search,targetFor} from '../src/geo/places.js'
import {businessHours,venueHours} from '../src/geo/opening-hours.js'
import {restaurantPlan} from '../src/indoors/restaurant-plan.js'
import {localMenu,order} from '../src/indoors/refreshment.js'
import {personInSight} from '../src/indoor-sight.js'
import {bearing} from '../src/render/mesh.js'
import {resumeRoom,roomSnapshot} from '../src/room-snapshot.js'
import {warmRooms,makeRoom} from '../src/venue-loader.js'
import {Run} from '../src/run.js'
import {building,District} from '../src/render/buildings.js'
import archive from '../public/data/world.json' with {type:'json'}

const world=new World(archive),rows=directory(world)
await warmRooms()
const tables=[
  [1,2,'Терраса','terrace','ear',11,24,'Терасса'],
  [446,830,'Дип-дип','deep','cake',7,22],
  [845,5336,'Честер паб','chester','grill',12,25,'Старый Амбар'],
  [2009,28858,'Наири','nairi','grill',12,24],
  [2042,29040,'Мидийное место','shell','shell',11,22],
].map(([id,b,name,house,first,start,end,before])=>{
  const d=world.doors[id],t=d.tenants.find(t=>t.name===name)
  return {d,t,id,b,name,house,first,start,end,before}
})
const added=[
  ['Театр Вкуса',6228,'улица Волкова, 164','premiere','ct-premiere',10,22],
  ['Shavi',29801,'бульвар Чавайна, 31к1','shavi','knots',11,23],
  ['Вася из Гуанчжоу',29801,'бульвар Чавайна, 31к1','guang','ct-dumplings',11,23],
  ['Шкаф',857,'бульвар Чавайна, 32','shkaf','coffee',8,22],
  ['Yoma Izakaya',29876,'бульвар Чавайна, 36','yoma','ct-ramen',12,25],
  ['Гастропаб ФрендЫ',29876,'Советская улица, 120','friends','beef',12,24],
  ['Пивная Культура',2,'Первомайская улица, 109','culture','grill',17,26],
].map(([name,b,addr,house,first,start,end])=>{
  const t=world.additionalDining.find(t=>t.name===name)
  const d=world.buildings[b].doors.find(d=>d.tenants.includes(t))
  return {d,t,b,name,addr,house,first,start,end}
})

test('Семь новых заведений. Подписи входов, общая дверь, номера угловых домов и отсутствие дубликатов',()=>{
  assert.equal(new Set(added.map(a=>a.d)).size,6)
  assert.equal(added[1].d,added[2].d)
  assert.notEqual(added[3].d.id,2635)
  assert.equal(world.doors[2635].theme,'residential')
  const districts=new Map()
  for(const {d,t,b,name,addr,start,end} of added){
    const house=world.buildings[b]
    assert.ok(contains(t.x,t.z,house),name)
    assert.equal(t.addr,addr,name)
    assert.equal(world.pois.filter(p=>p.name===name&&p.building===b).length,1,name)
    assert.equal(world.doors[d.id],d)
    const [hit]=search(rows,name,d)
    assert.equal(hit.door,d,name)
    assert.equal(hit.detail,addr,name)
    const p=targetFor(world,hit,d)
    assert.ok(!world.blocked(p.x,p.z,.41),name)
    for(let i=0;i<30;i++){
      const gap=.58+i*.1
      assert.ok(!world.blocked(d.x+d.nx*gap,d.z+d.nz*gap,.406),name+' '+gap)
    }
    if(!districts.has(b)){
      const district=new District(world)
      building(district,house,true)
      districts.set(b,district)
    }
    const sign=districts.get(b).signs.find(([s])=>s===name)
    assert.ok(sign,name)
    assert.ok(Math.hypot(d.x-sign[1],d.z-sign[3])<1.4,name)
    const at=minutes=>venueHours(t,{day:Math.floor(minutes/1440),minutes:minutes%1440}).open
    assert.ok(businessHours(t).listed,name)
    assert.ok(!at(start*60-1)&&at(start*60),name)
    assert.ok(at(end*60-1)&&!at(end*60),name)
  }
  assert.deepEqual(additionalDining(world,contains),[])
})

test('Адресная карточка, часы работы и подход к пяти входам',()=>{
  for(const {d,t,b,name,house,start,end,before} of tables){
    assert.equal(t.building,b,name)
    assert.equal(d.b.id,b,name)
    assert.ok(world.pois.includes(t),name)
    assert.equal(d.tenants.filter(a=>a.name===name).length,1,name)
    if(before)assert.ok(!d.tenants.some(a=>a.name===before))
    const [hit]=search(rows,name,d)
    assert.equal(hit.door,d,name)
    const p=targetFor(world,hit,d)
    assert.ok(!world.blocked(p.x,p.z,.406),name)
    for(let i=0;i<30;i++){
      const gap=.58+i*.1
      assert.ok(!world.blocked(d.x+d.nx*gap,d.z+d.nz*gap,.406),name+' '+gap)
    }
    const plan=restaurantPlan(d,t)
    assert.equal(plan.evidence,'hall',name)
    assert.equal(plan.house,house,name)
    assert.notEqual(restaurantPlan(d,{...t,addr:'Другой адрес'})?.evidence,'hall',name)
    assert.ok(businessHours(t).listed,name)
    const at=(day,minutes)=>venueHours(t,{day,minutes}).open
    for(let day=0;day<7;day++){
      assert.ok(!at(day,start*60-1)&&at(day,start*60),name)
      const close=(end+(day<2&&house==='terrace'?1:0))*60
      for(const delta of [-1,0]){
        const when=close+delta
        assert.equal(at(day+Math.floor(when/1440),when%1440),delta<0,name+' '+day)
      }
    }
  }
})

test('Миграция только по прежнему имени, типу, зданию и адресу. Сохранены интерьер и старая касса',()=>{
  for(const {d,t,id,name,before} of tables.filter(a=>a.before)){
    const old={name:before,type:t.type}
    const other={doors:{[id]:{b:{...d.b,addr:'Другое здание'},tenants:[old]}}}
    dining41(other)
    assert.equal(old.name,before)
    const player={x:d.x,z:d.z,hp:100,ground:0}
    const g=Object.assign(Object.create(Run.prototype),{
      player,world,life:{},enemies:[],robbed:{},enter(door,tenant){
        this.door=door
        this.tenant=tenant
        this.room=makeRoom(door,tenant)
        Object.assign(player,this.room.start)
      }
    })
    const position={x:.075,z:.74,ground:0,yaw:.91}
    const snap={id,x:d.x,z:d.z,name:before,type:t.type,position,view:.79,pitch:.16}
    try{
      assert.ok(!resumeRoom(g,{...snap,name:'Другой арендатор'}))
      assert.ok(resumeRoom(g,snap),name)
      assert.equal(g.tenant,t)
      assert.deepEqual(roomSnapshot(g).position,position)
      assert.equal(roomSnapshot(g).name,name)
      const key=[t.x,t.z,before].join('|')
      assert.equal(g.till,key)
      g.robbed[key]=true
      assert.ok(g.emptyTill)
    }finally{g.room?.dispose()}
  }
})

test('Свободный проход до кассира и выхода, подача и вынос заказов, выгрузка зала',()=>{
  for(const {d,t,name,first,house} of [...tables,...added]){
    const room=makeRoom(d,t)
    try{
      const p={...room.start,hp:82,ground:0,y:0,speed:0}
      const g={door:d,tenant:t,room,player:p,money:3000,inventory:{},save(){},roomLine(){},sound:{fx(){}}}
      for(let z=room.counter.z;z<room.exit.z;z+=.061){
        for(const x of [-.289,0,.289])assert.ok(!room.blocked(x,z,.408),name+' '+z)
      }
      assert.ok(!room.blocked(room.clerk.x,room.clerk.z,.42),name)
      assert.equal(room.profile.code,house,name)
      assert.equal(room.waiting.length,4,name)
      for(const a of room.waiting)assert.ok(room.blocked(a.x,a.z),name)
      Object.assign(p,room.counter)
      g.cameraYaw=bearing(p,room.clerk)
      assert.equal(personInSight(g)?.n,room.clerk,name)
      const menu=localMenu(g)
      assert.equal(menu[0].id,first,name)
      assert.ok(menu.length>=10&&menu.every(m=>m.price>0&&m.heal>0),name)
      const cost=menu[0].price
      assert.ok(order(g,room,first,true),name)
      assert.equal(g.money,3000-cost,name)
      if(house==='culture'){
        const o=room.objects[0]
        assert.match(o.prompt,/боулинг/)
        Object.assign(p,o)
        o.read(g)
        room.update(.032,p,824)
        assert.match(o.read(g),/шар/)
        room.alarm=true
        room.update(.032,p,824)
        assert.match(o.prompt,/боулинг/)
      }else if(house!=='deep'){
        const place=room.objects.find(a=>a.station==='dining')
        assert.ok(!room.blocked(place.x,place.z,.41),name)
        Object.assign(p,place)
        assert.ok(order(g,room,first,false,place),name)
        const staff=room.visitors.find(a=>a.job==='server')
        for(let i=0;i<245;i++){
          room.update(1/30,p,824)
          assert.ok(!room.blocked(staff.x,staff.z,.41),name+' '+staff.z)
        }
        assert.ok(!place.busy,name)
      }
      room.scene.traverse(n=>{
        if(!n.isMesh)return
        assert.ok(n.geometry.attributes.position.array.every(Number.isFinite),name)
        if(n.instanceMatrix)assert.ok(n.instanceMatrix.array.every(Number.isFinite),name)
      })
    }finally{
      room.dispose()
      assert.equal(room.scene.children.length,0,name)
    }
  }
})
