import {test} from 'node:test'
import assert from 'node:assert/strict'
import {World,contains,dist} from '../src/geo/index.js'
import {directory,search,targetFor} from '../src/geo/places.js'
import {approachPath,clearPath} from '../src/geo/walk.js'
import {trackWood} from '../src/geo/wood.js'
import {businessHours,venueHours} from '../src/geo/opening-hours.js'
import {Fixtures} from '../src/destruction.js'
import {weekday} from '../src/calendar.js'
import {localMenu,order} from '../src/indoors/refreshment.js'
import {Run} from '../src/run.js'
import {warmRooms} from '../src/venue-loader.js'
import {roomSnapshot,resumeRoom} from '../src/room-snapshot.js'
import {District,building} from '../src/render/buildings.js'
import archive from '../public/data/world.json' with {type:'json'}

const world=new World(archive),entries=directory(world),doors=world.sites.frontierEntries
const active=doors.flatMap(d=>d.tenants)
const tuesday=[0,1,2,3,4,5,6].find(d=>weekday(d)===2)
await warmRooms()

test('Пемба, Шеклянур и Куяр сохраняют старые точки, проверяются по адресу и названию',()=>{
  assert.equal(world.frontierVenues.length,13)
  assert.equal(active.length,15)
  assert.deepEqual(doors.map(d=>d.id),[7880,7881,7882,7883,7884,7885,7886,7887,7890,7892,7893,7894])
  assert.deepEqual(doors.filter(d=>d.tenants.length>1).map(d=>d.id),[7886,7892,7894])
  assert.deepEqual(world.doors[1583].tenants.map(t=>t.name),['У дороги','Ozon'])
  const ozon=world.doors[1583].tenants[1]
  assert.equal(ozon.addr,'Центральная улица, 26')
  assert.equal(search(entries,'Озон '+ozon.addr,ozon)[0]?.door?.id,1583)
  for(const d of doors){
    assert.equal(world.layers.doors.at(d.x,d.z).filter(v=>v===d).length,1)
    for(const t of d.tenants){
      assert.ok(contains(t.x,t.z,d.b),d.id)
      assert.equal(world.pois.filter(v=>v.name===t.name&&v.building===d.b.id).length,1)
      assert.ok(t.addr===d.b.addr||t.addr===d.b.otherAddress)
      const [row]=search(entries,t.name+' '+t.addr,d)
      assert.equal(row?.door?.id,d.id,t.name+' '+t.addr)
      const p=targetFor(world,row,d)
      assert.ok(dist(p,d)<3&&!world.blocked(p.x,p.z,.47),t.addr)
    }
  }
})

test('Один вход, различные расписания, обед и дни выдачи отправлений',()=>{
  const hours=(k,day,m)=>venueHours(active.find(t=>t.frontierUnit===k),{day,minutes:m}).open
  for(const t of active){
    assert.ok(businessHours(t).listed,t.name)
    assert.ok(venueHours(t,{day:tuesday,minutes:684}).open,t.name)
    assert.ok(!venueHours(t,{day:tuesday,minutes:21*60}).open,t.name)
  }
  for(let day=0;day<7;day++){
    const n=weekday(day)
    assert.equal(hours('kuyarWb',day,11*60),[2,4,6].includes(n))
    assert.equal(hours('kuyarMail',day,11*60),n>=2)
    assert.equal(hours('kuyarMail',day,13*60),n===6)
    assert.equal(hours('kuyarHall',day,12*60),false)
    assert.equal(hours('kuyarHall',day,13*60),n>=2)
    assert.equal(hours('kuyarBooks',day,13*60),false)
    assert.equal(hours('kuyarBooks',day,17*60+11),n>=2)
    assert.equal(hours('kuyarBooks',day,17*60+12),false)
    assert.equal(hours('fap',day,10*60+29),n!==0&&n!==2)
    assert.equal(hours('fap',day,10*60+30),n!==0)
    assert.equal(hours('pickup',day,8*60+30),n===6||n===0)
  }
})

test('Реальные площадки входов не пересекают улицы и проходимы, вывески учитывают обе организации',()=>{
  const fixtures=new Fixtures(world)
  for(const d of doors){
    trackWood(world,d)
    fixtures.refresh(d)
    const a=approachPath(world,d)
    assert.ok(a?.path.length>=2,d.id)
    for(let i=1;i<a.path.length;i++){
      const p=a.path[i-1],q=a.path[i]
      assert.ok(clearPath(world,p,q,.369),d.id)
      const n=Math.max(1,Math.ceil(dist(p,q)/.1))
      for(let j=0;j<=n;j++){
        const x=p.x+(q.x-p.x)*j/n,z=p.z+(q.z-p.z)*j/n
        assert.ok(!fixtures.at(x,z,.368),d.id)
      }
    }
    const s=d.stairs
    let last=0
    for(let j=40;j>=0;j--){
      const v=s.at(0,.72+(s.depth-.51)*j/40),h=world.floor(v.x,v.z)
      assert.ok(!world.blocked(v.x,v.z,.46),d.id)
      assert.ok(h>=last&&h<=s.height,d.id)
      last=h
    }
    assert.equal(last,s.height)
    for(const u of [-s.half,0,s.half]){
      const p=s.at(u,s.depth),r=world.nearest(p.x,p.z,24)
      if(r)assert.ok(r.d>r.s.r.width*.5+1,d.id)
    }
    for(const detail of [false,true]){
      const g=new District(world)
      building(g,d.b,detail)
      if(detail)for(const t of d.tenants)assert.ok(g.signs.some(s=>s[0]===t.name),d.id)
      for(const {pos,idx} of g.batches.values()){
        assert.ok(pos.every(Number.isFinite),d.id)
        assert.ok(idx.every(i=>i>=0&&i*3<pos.length),d.id)
      }
    }
  }
})

test('ФАП Пембы расположен в свободном месте, с пандуса можно перейти на крыльцо без скачка высоты',()=>{
  const d=world.doors[7890],b=d.b,r=d.clinicRamp
  assert.ok(b.estimated&&b.pembaFap)
  assert.equal(d.tenants[0].addr,'Зелёная улица, 45А')
  for(let i=0;i<b.p.length;i+=2){
    const x=b.p[i],z=b.p[i+1],road=world.nearest(x,z,38)
    assert.ok(!world.wet(x,z))
    if(road)assert.ok(road.d>road.s.r.width*.5+2)
    assert.ok(world.near(x,z,2,'buildings').every(q=>q===b||!contains(x,z,q)))
  }
  let last=0
  for(let k=100;k>=-21;k--){
    const v=r.at(0,k*r.depth/100),h=world.floor(v.x,v.z)
    assert.ok(!world.blocked(v.x,v.z,.44,h))
    assert.ok(h>=last&&h-last<.006)
    last=h
  }
  assert.equal(last,d.stairs.height)
  for(const sign of [-1,1]){
    const v=r.at(sign*r.half,r.depth*.57)
    assert.ok(world.blocked(v.x,v.z,.21))
  }
})

test('У каждого арендатора работают вход, зал и выход. В торговых залах доступна покупка',()=>{
  const g=new Run({world,hint(){},settings:{quality:0},sound:{fx(){},speak(){},stopVoice(){}}})
  g.load(true)
  for(const d of doors)for(const t of d.tenants){
    g.day=tuesday
    g.minutes=684
    assert.ok(g.travel(d.stairs.at(0,.875)),d.id)
    assert.equal(g.interaction?.[2]?.id,d.id)
    g.enter(d,t)
    const r=g.room
    try{
      assert.equal(g.tenant,t)
      assert.ok(r.width>=5.2&&r.depth>=6.4&&r.height>=3.2,d.id)
      assert.ok(r.width*r.depth<=r.footprint)
      for(let i=0;i<=100;i++){
        const z=r.exit.z+(r.counter.z-r.exit.z)*i/100
        assert.ok(!r.blocked(0,z,.38),d.id)
      }
      const snap=roomSnapshot(g)
      assert.equal(snap.id,d.id)
      assert.equal(snap.name,t.name)
      const items=localMenu(g)
      if(t.type==='convenience'||t.type==='butcher'){
        assert.equal(new Set(items.map(item=>item.id)).size,items.length)
        assert.ok(items.length>=20)
        const item=items[0]
        if(t.type==='butcher')assert.equal(item.id,'z-dok')
        Object.assign(g.player,r.counter)
        g.inventory={}
        const before=g.money
        assert.equal(order(g,r,item.id,true)?.item,item)
        assert.equal(g.money,before-item.price)
        assert.equal(g.inventory[item.title],1)
      }else{
        assert.equal(items.length,0)
        if(t.type==='post_office'){
          assert.equal(r.shop.category,'parcel')
          assert.equal(r.profile.code,d.id===7887?'424920':'424930')
        }
        else assert.equal(r.profile.family,({outpost:'pickup',community_centre:'stage',clinic:'care',library:'library'})[t.type])
      }
      if(d.tenants.length>1){
        g.leave()
        assert.ok(resumeRoom(g,snap),d.id)
        assert.equal(g.tenant,t)
      }
    }finally{if(g.room)g.leave()}
    assert.ok(!g.room&&!world.blocked(g.player.x,g.player.z,.362),d.id)
  }
})

test('Руэм, Победы, 3. Часы амбулатории, МФЦ и почты разделены, номера прежних дверей сохранены',()=>{
  const front=world.doors[1056],end=world.doors[1057]
  assert.equal(front.b.id,7404)
  assert.equal(front.b,end.b)
  assert.equal(search(entries,'МФЦ Победы 3',front)[0]?.door?.id,1056)
  const [clinic,police,service]=front.tenants,post=end.tenants[0]
  assert.deepEqual(front.tenants.map(t=>t.type),['hospital','police','government'])
  const open=(t,day,minutes)=>venueHours(t,{day,minutes}).open
  for(let day=0;day<7;day++){
    const n=weekday(day)
    assert.equal(open(police,day,5),true)
    assert.equal(open(service,day,13*60),n>=1&&n<=4)
    assert.equal(open(clinic,day,13*60),n>=1&&n<=5)
    assert.equal(open(service,day,12*60),false)
    assert.equal(open(clinic,day,12*60),false)
    assert.equal(open(post,day,13*60),n===6)
    assert.equal(open(post,day,14*60),n>=2)
  }
  const g=new District(world)
  building(g,front.b,true)
  for(const name of ['Амбулатория','Мои документы','Участковый','ПОЧТА РОССИИ'])
    assert.ok(g.signs.some(s=>s[0]===name),name)
})
