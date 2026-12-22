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
import {localMenu} from '../src/indoors/refreshment.js'
import {parcelBrand} from '../src/geo/parcels.js'
import {localGoods} from '../src/indoors/goods.js'
import {District,building} from '../src/render/buildings.js'
import archive from '../public/data/world.json' with {type:'json'}

const world=new World(archive),directoryEntries=directory(world)
const retail=[...world.sites.petrovaShops,...world.sites.petrovaMarket]
const all=retail.flatMap(d=>d.tenants)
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

test('На Петрова, 22, 23, 26 и 29 за тридцатью дверями открываются сорок два разных зала',()=>{
  assert.equal(world.petrovaVenues.length,19)
  assert.equal(world.sites.petrovaShops.length,16)
  assert.equal(world.sites.petrovaMarket.length,14)
  assert.equal(world.morePetrovaVenues.length,15)
  assert.equal(retail.length,30)
  assert.equal(all.length,42)
  assert.deepEqual(world.sites.petrovaMarket.filter(d=>d.id>=8137).map(d=>d.id),Array.from({length:9},(_,i)=>8137+i))
  assert.deepEqual(world.doors[1429].tenants.map(t=>t.name),['Пятёрочка','Time Smoke','5Post'])
  assert.deepEqual(world.doors[1696].tenants.map(t=>t.name),['Ozon','Студия английского языка на 5'])
  assert.equal(world.doors[7513].b.id,19131)
  assert.equal(world.doors[1429].b.id,19131)
  assert.equal(world.doors[1698].b.id,15456)
  assert.equal(world.doors[1696].b.id,15456)
  assert.ok(world.doors[1698].x!==world.doors[1696].x)
  assert.deepEqual(world.sites.petrovaShops.filter(d=>d.id>=8066).map(d=>d.id),Array.from({length:14},(_,i)=>8066+i))
  assert.equal(world.doors[7451].petrovaShop.u,22.61)
  assert.equal(world.sites.petrovaBooks.b.id,31548)
  assert.deepEqual(world.doors[286].tenants.map(t=>t.name),['Почта России','Wildberries'])
  for(const t of all){
    const d=door(t)
    assert.equal(world.layers.doors.at(d.x,d.z).filter(v=>v===d).length,1)
    assert.ok(contains(t.x,t.z,d.b),t.name)
    assert.equal(world.pois.filter(v=>v.name===t.name&&v.building===d.b.id).length,1)
    const row=search(directoryEntries,t.name+' '+(t.addr||d.b.addr),d).find(r=>r.door===d)
    assert.ok(row,t.name+' '+t.addr)
    const p=targetFor(world,row,d)
    assert.ok(dist(p,d)<4&&!world.blocked(p.x,p.z,.47),t.name)
    if(t.petrovaUnit!=='hardware29')assert.ok(businessHours(t).listed,t.name)
  }
  const open=(unit,day,minutes)=>venueHours(all.find(t=>t.petrovaUnit===unit),{day,minutes}).open
  for(let day=0;day<7;day++){
    const n=weekday(day)
    assert.equal(open('post',day,640),n>=2&&n<=6)
    assert.equal(open('wbPost',day,795),n===6)
    assert.equal(open('studio',day,560),n>=1&&n<=6)
    assert.equal(open('cat',day,709),false)
    assert.equal(open('cat',day,721),true)
    assert.equal(open('max',day,1230),true)
    assert.equal(open('pawn',day,1230),false)
    assert.equal(open('five26',day,1290),true)
    assert.equal(open('post26',day,1321),false)
    assert.equal(open('ples26',day,1210),false)
    assert.equal(open('stroy26',day,1150),n>=1&&n<=5)
    assert.equal(open('cdek29',day,1100),n>=1&&n<=5)
    assert.equal(open('fav29',day,640),n>=1&&n<=5)
    assert.equal(open('language29',day,1225),true)
    assert.equal(open('red29',day,1322),true)
  }
})
test('Биосфера и Мир книги расположены в пристройке, тротуар и проезд свободны',()=>{
  const b=world.sites.petrovaBooks.b,e=edge(b.p,0),wall=edge(world.buildings[549].p,29)
  assert.equal(b.levels,1)
  assert.equal(b.addr,'улица Петрова, 23')
  for(let i=0;i<100;i++){
    const p=e.point(e.length*(i+.5)/100)
    assert.ok(Math.abs((p.x-wall.x)*wall.nx+(p.z-wall.z)*wall.nz-7.198)<.001)
    for(const n of [1.01,2.72,4.32]){
      const x=p.x+e.nx*n,z=p.z+e.nz*n,road=world.nearest(x,z,38)
      if(road)assert.ok(road.d>road.s.r.width*.5+.5)
      assert.ok(world.near(x,z,3,'buildings').every(q=>q===b||!contains(x,z,q)))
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
      if(r.mirror)assert.ok(!r.blocked(r.mirror.pose.x,r.mirror.pose.z,.35),t.name)
      if(t.petrovaUnit==='post'||t.petrovaUnit==='wbPost')assert.equal(r.profile.code,'424008')
      if(t.petrovaUnit==='cool')assert.equal(r.profile.kind,'climate')
      if(t.petrovaUnit==='bass')assert.equal(r.profile.kind,'audio')
      if(t.petrovaUnit==='pawn')assert.equal(r.cases.length,2)
      if(t.petrovaUnit==='books')assert.equal(r.profile.code,'petrova23')
      if(t.petrovaUnit==='studio')assert.equal(r.profile.code,'ok23')
      if(t.petrovaUnit==='vita')assert.equal(r.profile.code,'vita22')
      if(t.petrovaUnit==='cat')assert.equal(r.profile.blueTaps,true)
      if(t.petrovaUnit==='ples26'){
        assert.equal(r.profile.code,'ples')
        assert.equal(r.profile.evidence,'hall')
        assert.ok(localGoods(t).some(o=>o.id==='mascara'))
      }
      if(t.petrovaUnit==='five26')assert.equal(r.width,24.76)
      if(t.petrovaUnit==='lavash29'){
        assert.equal(r.profile.menu,'grill')
        const menu=localMenu(g)
        assert.ok(menu.some(o=>o.id==='lm-classic'&&o.price===200))
        assert.ok(menu.some(o=>o.id==='lm-caesar'))
        assert.ok(!menu.some(o=>o.id==='big-hit'))
      }
      if(t.type==='outpost'){
        assert.equal(r.shop.category,'parcel')
        if(t.petrovaUnit==='post26')assert.equal(parcelBrand(t),'fivepost')
        if(t.petrovaUnit==='ozon29'||t.petrovaUnit==='post26'){
          assert.equal(r.profile.code,t.petrovaUnit)
          assert.equal(r.profile.evidence,'hall')
        }
        if(t.petrovaUnit==='wbPost')assert.equal(r.profile.brand,'wb')
      }
      if(t.petrovaUnit==='house29')assert.equal(r.shop.label,'Агентство недвижимости')
      if(t.petrovaUnit==='fav29')assert.equal(r.shop.label,'Строительство домов')
      const snap=roomSnapshot(g)
      assert.equal(snap.id,d.id)
      assert.equal(snap.name,t.name)
      g.leave()
      assert.ok(resumeRoom(g,snap),d.id)
      assert.equal(g.tenant,t)
    }finally{if(g.room)g.leave()}
    assert.ok(!g.room&&!world.blocked(g.player.x,g.player.z,.362),t.name)
  }
})


test('Старое сохранение различает прежнюю общую дверь почты и книжного, кассы не меняются',()=>{
  const g=game()
  for(const [id,target,x,z,key] of [
    [7451,7451,2074.2,-488.701,'2076.847|-487.699|Экспресс Ломбард'],
    [1429,1429,2148.601,-647.7,'2131.3|-639.1|Пятёрочка'],
    [7513,7513,2159.822,-644.638,'2158.913|-641.958|Плёс'],
    [1696,1696,2120.819,-874.627,'2122.8|-873.9|Ozon'],
    [1698,1698,2111.444,-849.095,'2114.7|-847.9|СДЭК'],
    [286,8078,1972.57,-460.951,'1970.23|-461.82|Мир книги']
  ]){
    const d=world.doors[target],t=d.tenants[0]
    const before={location:{x,z},money:5810,interior:{id,x,z,name:t.name,type:t.type}}
    const saved=updatedEntrance(world,before)
    assert.ok(dist(d,before.location)>3)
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

test('Старый адрес без дополнительного листа и новое расположение на полной карте',()=>{
  const base=new World(archive,{frontier:null})
  assert.equal(base.petrovaVenues.length,0)
  assert.equal(base.sites.petrovaShops.length,0)
  assert.equal(base.sites.petrovaMarket.length,0)
  assert.equal(base.morePetrovaVenues.length,0)
  assert.equal(base.doors[286].tenants[1].type,'books')
  for(const [d,tenant] of [[286,0],[286,1],[7451,0],[1429,0],[7513,0],[1696,0],[1698,0]]){
    const a=base.doors[d],t=a.tenants[tenant],{x,z}=a
    const saved={location:{x,z},interior:{id:d,x,z,name:t.name,type:t.type}}
    assert.equal(updatedEntrance(base,saved),saved)
    if(d===286&&!tenant)assert.equal(updatedEntrance(world,saved),saved)
  }
})
test('Автозвук и климатическая техника имеют разные разделы каталога',()=>{
  for(const [id,kind] of [[8076,'bass-'],[8075,'climate-']]){
    const items=localGoods(world.doors[id].tenants[0])
    assert.ok(items.length>=3&&items.every(item=>item.id.startsWith(kind)))
  }
})
test('Обе галереи имеют по две действующие двери на одной площадке и не пересекаются со спуском',()=>{
  for(const [a,b] of [[8067,8068],[8070,8071]]){
    const x=world.doors[a],y=world.doors[b]
    assert.equal(x.petrovaShop.gallery,y.petrovaShop.gallery)
    for(const d of [x,y]){
      const q=approachPath(world,d)
      assert.ok(dist(q.path[0],d)<1.4)
      assert.ok(Math.abs(world.floor(q.path[0].x,q.path[0].z)-d.stairs.height)<.01)
      assert.ok(dist(q.path.at(-2),q.path.at(-1))<10)
    }
  }
})
