import {test} from 'node:test'
import assert from 'node:assert/strict'
import {World,contains,dist} from '../src/geo/index.js'
import {edge} from '../src/geo/blocks.js'
import {directory,search,targetFor} from '../src/geo/places.js'
import {approachPath} from '../src/geo/walk.js'
import {trackWood} from '../src/geo/wood.js'
import {businessHours,venueHours} from '../src/geo/opening-hours.js'
import {Fixtures} from '../src/destruction.js'
import {weekday} from '../src/calendar.js'
import {Run} from '../src/run.js'
import {warmRooms} from '../src/venue-loader.js'
import {roomSnapshot,resumeRoom,updatedEntrance} from '../src/room-snapshot.js'
import {shopBands} from '../src/render/sem-shops43.js'
import {District,building} from '../src/render/buildings.js'
import archive from '../public/data/world.json' with {type:'json'}

const world=new World(archive),directoryEntries=directory(world),pickup=world.doors[1669]
const retail=world.sites.semShops
const all=[pickup.tenants[0],...world.semVenues,...retail.flatMap(d=>d.tenants)]
const door=t=>world.buildings[t.building].doors.find(d=>d.tenants.includes(t))
const tuesday=[0,1,2,3,4,5,6].find(d=>weekday(d)===2)
const game=()=>{
  const g=new Run({world,hint(){},settings:{quality:0},sound:{fx(){},speak(){},stopVoice(){}}})
  g.load(true)
  g.day=tuesday
  g.minutes=640
  return g
}
await warmRooms()

test('Семёновка. Пункт выдачи отделён от подъезда №4, прежние сохранение и ключ кассы переносятся',()=>{
  const d=pickup,t=d.tenants[0],g=game()
  assert.equal(d.b.id,1815)
  assert.equal(t.addr,'Молодёжная улица, 3А')
  assert.equal(t.name,'Сайт покупок')
  assert.equal(world.buildings[13875].doors.includes(d),false)
  const location={x:5011.054,z:-2111.746}
  assert.ok(!world.layers.doors.at(location.x,location.z).includes(d))
  const old={location,money:12999,interior:{id:1669,...location,name:'Пункт выдачи',type:'outpost'}}
  const saved=updatedEntrance(world,old)
  assert.equal(saved.money,12999)
  assert.equal(saved.interior.id,1669)
  assert.ok(dist(saved.location,d)<1.13)
  assert.ok(g.travel(saved.location))
  assert.ok(resumeRoom(g,saved.interior))
  assert.equal(g.tenant,t)
  assert.equal(g.till,'5014.1|-2112.6|Пункт выдачи')
  assert.equal(g.room.profile.brand,'local')
  g.leave()
  assert.ok(!world.blocked(g.player.x,g.player.z,.362))
  for(const skip of [{...old,driving:true},{...old,location:d},{...old,interior:{...old.interior,name:'Ozon'}}])
    assert.equal(updatedEntrance(world,skip),skip)
})
test('Семёновка. Нумерация, имена и часы, включая субботу и обед МФЦ',()=>{
  assert.equal(world.semVenues.length,12)
  const keys=['admin','academy','olympic','pyat16','market3','simple','market14']
  const fresh=world.sites.semEntries.filter(d=>d!==pickup)
  assert.deepEqual(fresh.map(d=>d.semUnit),keys)
  for(const t of all){
    const d=door(t)
    assert.equal(world.layers.doors.at(d.x,d.z).filter(v=>v===d).length,1)
    assert.ok(contains(t.x,t.z,d.b),t.name)
    assert.equal(world.pois.filter(v=>v.name===t.name&&v.building===d.b.id).length,1)
    const row=search(directoryEntries,t.name+' '+(t.addr||d.b.addr),d).find(r=>r.door===d)
    assert.ok(row,t.name+' '+t.addr)
    const p=targetFor(world,row,d)
    assert.ok(dist(p,d)<3&&!world.blocked(p.x,p.z,.47),t.name)
    assert.ok(businessHours(t).listed,t.name)
  }
  const open=(unit,day,minutes)=>venueHours(all.find(t=>t.semUnit===unit),{day,minutes}).open
  for(let day=0;day<7;day++){
    const n=weekday(day)
    assert.equal(open('mfc',day,600),n===2||n===5)
    assert.equal(open('mfc',day,756),false)
    assert.equal(open('admin',day,870),n>=1&&n<=5)
    assert.equal(open('olympic',day,1137),n!==0)
    assert.equal(open('academy',day,730),false)
    assert.equal(open('med3',day,910),n!==0)
  }
})
test('Молодёжная, 3Г и 14Д. Новые магазины оставляют место соседним проездам',()=>{
  for(const [id,n] of [[31544,'3Г'],[31545,'14Д']]){
    const b=world.buildings[id]
    assert.equal(b.addr,'Молодёжная улица, '+n)
    assert.ok(b.estimated)
    for(let i=0;i<4;i++){
      const e=edge(b.p,i)
      for(let j=0;j<=120;j++){
        const {x,z}=e.point(j*e.length/120),road=world.nearest(x,z,38)
        assert.ok(!world.wet(x,z))
        if(road)assert.ok(road.d>road.s.r.width*.5+1.6,id)
        assert.ok(world.near(x,z,2,'buildings').every(q=>q===b||!contains(x,z,q)))
      }
    }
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
    for(const detail of [false,true]){
      const g=new District(world)
      building(g,d.b,detail)
      assert.ok(g.batches.size)
      for(const {pos,idx} of g.batches.values()){
        assert.ok(pos.every(Number.isFinite),d.id)
        assert.ok(idx.every(i=>i>=0&&i*3<pos.length),d.id)
      }
    }
  }
})
test('Вход и возврат из каждого зала. Свободный коридор до кассы, конторки и стойки',()=>{
  const g=game()
  for(const t of all){
    const d=door(t)
    g.day=tuesday
    g.minutes=700
    assert.ok(g.travel({x:d.x+d.nx*1.04,z:d.z+d.nz*1.04}))
    assert.equal(g.interaction?.[2]?.id,d.id)
    g.enter(d,t)
    const r=g.room
    try{
      assert.equal(g.tenant,t)
      assert.ok(r.width>=5.2&&r.depth>=6.4&&r.height>=3.2,t.name)
      assert.ok(r.width*r.depth<=r.footprint+.01,t.name)
      for(let i=0;i<=100;i++){
        const z=r.exit.z+(r.counter.z-r.exit.z)*i/100
        assert.ok(!r.blocked(0,z,.38),t.name)
      }
      const snap=roomSnapshot(g)
      assert.equal(snap.id,d.id)
      assert.equal(snap.name,t.name)
      if(d.tenants.length>1){
        g.leave()
        assert.ok(resumeRoom(g,snap),d.id)
        assert.equal(g.tenant,t)
      }
    }finally{if(g.room)g.leave()}
    assert.ok(!g.room&&!world.blocked(g.player.x,g.player.z,.362),t.name)
  }
})

test('Молодёжная. Три старые точки сохраняют ключи и возвращают в правильный зал',()=>{
  const g=game()
  for(const [id,x,z,key] of [
    [1941,4861.544,-2190.895,'4857.6|-2195.2|Йола-маркет'],
    [1942,4836.707,-2200.307,'4838.3|-2194.4|Ozon'],
    [2310,4544.070,-1681.479,'4544|-1680.5|Ozon']
  ]){
    const d=world.doors[id],t=d.tenants[0]
    const before={location:{x,z},money:5810,interior:{id,x,z,name:t.name,type:t.type}}
    const saved=updatedEntrance(world,before)
    assert.ok(dist(d,before.location)>10)
    assert.ok(dist(d,saved.location)<1.13)
    assert.equal(saved.money,5810)
    assert.ok(g.travel(saved.location))
    assert.ok(resumeRoom(g,saved.interior))
    assert.equal(g.tenant,t)
    assert.equal(g.till,key)
    g.leave()
    for(const skip of [{...before,transit:true},{...before,interior:{...before.interior,name:'Пункт'}}])
      assert.equal(updatedEntrance(world,skip),skip)
  }
})
test('Молодёжная. Витрины, порядок дверей и адресные профили торгового ряда',()=>{
  assert.equal(world.semShops.length,27)
  assert.equal(retail.length,30)
  const fresh=retail.filter(d=>d.tenants[0].source==='semshops43')
  assert.deepEqual(fresh.map(d=>d.id),Array.from({length:26},(_,j)=>8015+j))
  const k=world.semShops.find(t=>t.name==='King Smoke')
  assert.equal(door(k),door(world.semShops.find(t=>t.name==='Авокадо')))
  assert.equal(venueHours(k,{day:tuesday,minutes:580}).open,false)
  assert.equal(venueHours(door(k).tenants[0],{day:tuesday,minutes:580}).open,true)
  const counts=new Map()
  for(const d of retail){
    const {i}=d.semShop,e=edge(d.b.p,i)
    const u=(d.x-e.x)*e.nz-(d.z-e.z)*e.nx
    const bands=shopBands(d.b,e,i)
    assert.ok(bands.some(([a,b])=>a<u-1&&b>u+1),d.id)
    for(const [a,b] of bands){
      assert.ok(a>=0&&b<=e.length&&a<b,d.id)
      assert.ok(!bands.some(([c,h])=>a!==c&&Math.min(h,b)-Math.max(c,a)>.003),d.id)
    }
    const exterior=new District(world)
    building(exterior,d.b,true)
    assert.ok(exterior.signs.length,d.id)
    const n=d.b.addr.split(', ')[1]
    counts.set(n,(counts.get(n)||0)+1)
  }
  assert.deepEqual(Object.fromEntries(counts),{'1В':7,'2В':2,'15':3,'16А':2,'17':8,'19':3,'24':5})
})

test('Без листа Пембы Куяр, Высота и новые магазины не получают чужие номера',()=>{
  const base=new World(archive,{frontier:null}),first=world.sites.frontier42
  assert.equal(base.doors.length,first.firstDoor)
  for(const key of ["vasilyeva72","prokhorova72","kyrli72","proletarskaya72"])assert.equal(base.sites[key],undefined)
  assert.equal(base.buildings.length,first.firstBuilding)
  assert.equal(base.frontierVenues.length+base.semShops.length+base.semVenues.length,0)
  assert.ok(!base.buildings[10453].vysota)
  assert.ok(!base.buildings[9664].doors.some(d=>d.frontierUnit))
  for(const id of [1265,1669,1941,1942,2310]){
    const a=base.doors[id],b=world.doors[id]
    assert.deepEqual([a.id,a.b.id,a.x,a.z],[b.id,b.b.id,b.x,b.z])
    assert.equal(a.tenants[0].name,b.tenants[0].name)
    assert.equal(a.tenants[0].savedTill,b.tenants[0].savedTill)
  }
})

test('Отсутствующие дома и отделения не меняют маленькую карту без адресов',()=>{
  const mini=new World({bounds:[-400,-400,400,-400,400,400,-400,400],buildings:[],areas:[],lights:[],
    roads:[{p:[0,300,0,-300],type:'secondary',width:10}]})
  assert.deepEqual(mini.semVenues,[])
  assert.deepEqual(mini.semShops,[])
  assert.deepEqual(mini.sites.semEntries,[])
  assert.deepEqual(mini.polevayaVenues,[])
  assert.equal(mini.doors.length,0)
})
