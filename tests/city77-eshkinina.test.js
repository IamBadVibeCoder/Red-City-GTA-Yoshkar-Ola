import {test} from 'node:test'
import assert from 'node:assert/strict'
import {w,fixtures,walkers,stream,dist,open} from '../tools/city41/access-core.mjs'
import {streetEdges} from '../tools/city64/street-edges.mjs'
import {businessHours,weeklyStatus} from '../src/geo/opening-hours.js'
import {weekday} from '../src/calendar.js'
import {approachPath} from '../src/geo/walk.js'
import {lotClear,laneAt,aisleAt,parkingPath,samplePath} from '../src/life/parking-path.js'
import {insideCar} from '../src/life/math.js'
import {District} from '../src/render/buildings.js'
import {gradedBuilding} from '../src/render/grade-buildings.js'
import {Run} from '../src/run.js'
import {warmRooms} from '../src/venue-loader.js'
import {updatedEntrance} from '../src/room-snapshot.js'

await walkers()
await warmRooms()
const site=w.sites.eshkinina77
const {homes,schools}=site
const life={world:w,cars:[],people:[],player:{hidden:true},hooks:{fixture:(...p)=>fixtures.at(...p)}}
function game(mobile,save={}){
  const g=new Run({world:w,mobile,settings:{quality:0,auto:false},hint(){},sound:{fx(){},speak(){},stopVoice(){}}})
  g.load(true,{explore:save})
  g.day=3
  g.minutes=657
  return g
}

test('Эшкинина, 5, 5А, 6А. Девять подъездов с раздельной нумерацией',()=>{
  assert.equal(site.first,9499)
  assert.deepEqual(homes.map(d=>[d.id,d.b.id,d.porch.stairNo]),[
    [6763,23567,1],[6764,23567,2],[9499,23567,3],[6777,23576,1],[6776,23576,2],
    [6775,23576,3],[6779,23577,4],[3728,529,1],[3729,529,2]
  ])
  const former=w.doors[6778]
  assert.equal(former.previousLobby,6779)
  assert.equal(former.savedAlias,true)
  assert.equal(former.porch,undefined)
  assert.ok(!w.near(former.x,former.z,1,'doors').includes(former))
  for(const d of homes){
    assert.equal(d.b.year,1977)
    assert.equal(d.b.structure,'panel')
    assert.equal(d.b.levels,9)
    assert.equal(d.porch.number77,d.b.addr.split(', ')[1])
    assert.equal(d.b.porches.length,d.b.id===23577?1:d.b.id===529?2:3)
  }
  assert.deepEqual(schools.map(d=>[d.id,d.b.addr,d.tenants[0].name]),[
    [269,'улица Эшкинина, 7','Детский сад №37 «Красная шапочка» · корпус 2'],
    [271,'улица Эшкинина, 12','Детский сад №37 «Красная шапочка»'],
    [794,'Советская улица, 22А','Детский сад №7 «Золушка»']
  ])
})

test('Сады №37 и №7. Рабочая неделя, два пути на площадку и выход',()=>{
  const days=Array.from({length:7},(_,i)=>i+1).sort((a,b)=>(weekday(a)+6)%7-(weekday(b)+6)%7)
  for(const d of schools){
    const schedule=businessHours(d.tenants[0])
    assert.equal(schedule.listed,true)
    const open=(day,t)=>weeklyStatus(schedule.lines,days[day],t).open
    const longer=d.id===794
    assert.ok(open(0,480)&&open(4,1079)&&!open(6,690))
    assert.equal(open(0,429),longer)
    assert.equal(open(2,32),false)
    assert.equal(open(4,1110),longer)
    assert.ok(!open(4,1140))
  }
  const d=w.doors[271],r=d.nurseryRamp77
  assert.equal(d.stairs.count,2)
  assert.equal(r.count,0)
  assert.equal(r.height,d.stairs.height)
  for(const stair of [r,d.stairs])for(const offset of [-.25,0,.25]){
    let above=0
    for(let i=100;i>=0;i--){
      const p=stair.at(offset,.48+(stair.depth-.48)*i/100)
      stream(p)
      const h=w.floor(p.x,p.z)
      // Treads have a half-riser discontinuity at the first contact.
      const rise=stair.count?stair.height/stair.count:0
      assert.ok(h>=above-.001&&h-above<.012+rise*.5&&open(p,h),[i,p.x,p.z,h])
      above=h
    }
    assert.ok(Math.abs(above-r.height)<.001)
  }
  for(let i=0;i<60;i++){
    const p=d.stairs.at(-2.491*i/59,.991)
    const h=w.floor(p.x,p.z)
    assert.ok(Math.abs(h-r.height)<.001&&open(p,h),i)
  }
})

test('Девять подъездов и три входа. Прямой подход и по 35 см по сторонам при полной стоянке',t=>{
  let checks=0
  for(const d of [...homes,...schools]){
    stream(d)
    const {path}=approachPath(w,d)
    assert.ok(path.length>=2)
    const parked=w.near(d.x,d.z,54,'parking').map(c=>({...c,variant:2,parked:true,uncrewed:true,speed:0}))
    for(let i=1;i<path.length;i++){
      const a=path[i-1],b=path[i],gap=dist(a,b)
      if(gap<.001)continue
      const rx=(a.z-b.z)/gap,rz=(b.x-a.x)/gap,n=Math.ceil(gap/.089)
      for(let j=0;j<=n;j++)for(const r of [-.35,0,.35]){
        const x=a.x+(b.x-a.x)*j/n,z=a.z+(b.z-a.z)*j/n
        const p={x:x+rx*r,z:z+rz*r}
        stream(p)
        assert.ok(open(p,w.floor(x,z)),[d.id,i,j,r,p.x,p.z])
        assert.ok(!parked.some(c=>insideCar(p,c,.414)),[d.id,j])
        checks++
      }
    }
  }
  for(const row of streetEdges(w).rows)if(homes.some(d=>d.id===row[0]))assert.ok(row[2]>=.38,row.join(' '))
  t.diagnostic('Положение пешехода проверено '+checks+' раз')
})

test('Проезд через арку дома №5А не перекрывают оконные рамы и крыльца',t=>{
  let checks=0
  const b=w.buildings[23576]
  assert.equal(b.spans.length,1)
  assert.equal(b.spans[0].base,3.8)
  for(const id of [20891,87237,87243,23602,79025,79026,79027,79036,23630]){
    const s=w.segments[id]
    assert.ok(s.r.drive,id)
    for(const dir of [-1,1])for(let i=0;i<=Math.ceil(s.len/.089);i++){
      const p=laneAt(s,Math.min(s.len,i*.089),dir)
      stream(p)
      assert.ok(lotClear(life,{variant:2},p,[]),[id,i,dir,p.x,p.z])
      if(id===87237)assert.ok(w.clearance(p.x,p.z,.48,0)>3.59)
      checks++
    }
  }
  t.diagnostic('Положение фургона проверено '+checks+' раз')
})

test('Нумерация над дверями, облицовка и примыкание арки при обоих уровнях детализации',()=>{
  const signs=[]
  for(const id of [23567,23576,23577,529,523,526,3674])for(const detail of [false,true]){
    const group=new District(w)
    gradedBuilding(group,w.buildings[id],detail)
    for(const batch of group.batches.values()){
      assert.ok(batch.pos.every(Number.isFinite),[id,detail])
      assert.ok(batch.idx.every(n=>n>=0&&n*3<batch.pos.length),[id,detail])
    }
    if(detail)signs.push(...group.signs.map(s=>s[0]))
  }
  for(const name of ['КРАСНАЯ ШАПОЧКА','37','1','2','3','4','5','5А','6А'])assert.ok(signs.includes(name),name)
})

test('Старые ключи жилых подъездов остаются в тех же домах. Обе прежние «Золушки» открывают соответствующие вестибюли',()=>{
  const cases=[
    [269,1120.935,559.721,'Детский сад №7 «Золушка»'],
    [794,1193.399,-1636.643,'Детский сад №28 "Золушка"']
  ]
  for(const id of [3728,3729,6763,6764,6775,6776,6777,6778,6779]){
    const {x,z}=w.doors[id].previousPorch
    cases.push([id,x,z,'Подъезд'])
  }
  for(const [id,x,z,name]of cases){
    const d=w.doors[w.doors[id].previousLobby??id]
    assert.equal(d.b,w.doors[id].b)
    const type=d.porch?'residential':'kindergarten'
    const street={location:{x:x+.32,z:z+.76,yaw:0},money:8151,bank:4265,day:3,minutes:657}
    assert.equal(updatedEntrance(w,street),street)
    const save={...street,interior:{id,x,z,type,name,floor:3}}
    const saved=updatedEntrance(w,save)
    assert.equal(updatedEntrance(w,saved),saved)
    for(const mobile of [true,false]){
      const g=game(mobile,save)
      assert.equal(g.money,8151)
      assert.equal(g.bank,4265)
      assert.equal(g.door?.id,d.id,id)
      if(!d.porch)assert.equal(g.tenant?.name,d.tenants[0].name)
      else assert.equal(g.room.home.levels,d.b.levels)
      g.leave()
      assert.ok(!g.door&&dist(g.player,d)<3)
    }
  }
})

test('Вход и возврат через каждую дверь с клавиатуры и с телефона',()=>{
  for(const mobile of [false,true]){
    const g=game(mobile)
    for(const d of [...homes,...schools]){
      const yaw=Math.atan2(-d.nx,d.nz),depth=1.96
      const x=d.x+depth*d.nx,z=d.z+depth*d.nz
      g.travel({x,z,yaw})
      Object.assign(g.player,{x,z,yaw,speed:0,car:null,ground:w.floor(x,z)})
      g.fixtures.refresh(g.player)
      for(let j=0;j<175&&dist(g.player,d)>.91;j++){
        const before=g.player.ground
        g.cameraYaw=yaw
        g.step(mobile?1/30:1/60,{forward:1})
        assert.ok(Math.abs(g.player.ground-before)<.171,d.id)
      }
      assert.equal(g.interaction?.[2]?.id,d.id,d.id)
      g.action()
      assert.equal(g.door?.id,d.id,d.id)
      assert.ok(g.room&&!g.room.blocked(g.player.x,g.player.z,.292,g.player.ground),d.id)
      g.leave()
      assert.ok(!g.door&&dist(g.player,d)<3,d.id)
    }
  }
})


test('Эшкинина, 5А. Пять мест у улицы, обход за машинами и выезд на обе свободные полосы',t=>{
  const bays=w.sites.eshkininaBays77,s=w.segments[6373]
  const full=w.parking.slice(bays.first,bays.first+bays.count).map(c=>({...c,variant:2,parked:true,uncrewed:true,speed:0}))
  assert.equal(full.length,5)
  let checks=0
  for(const car of full){
    assert.equal(w.courtSurface(car.x,car.z),'tar')
    stream(car)
    const aisle=aisleAt(w,car),near=full.filter(c=>c!==car)
    assert.equal(aisle.s,s)
    for(const dir of [-1,1]){
      const route=parkingPath(car,aisle,dir)
      assert.ok(route,[car.x,dir])
      const n=Math.ceil(route.length/.088)
      for(let i=0;i<=n;i++){
        const point=samplePath(route.path,route.length*i/n)
        assert.ok(lotClear(life,car,point,near),[car.x,i,dir])
        checks++
      }
    }
  }
  for(const dir of [-1,1])for(let n=0;n<=Math.ceil(s.len/.13);n++){
    const p=laneAt(s,Math.min(s.len,n*.13),dir)
    stream(p)
    assert.ok(lotClear(life,{variant:2},p,full),[dir,n])
    checks++
  }
  const walks=w.segments.filter(v=>v.id===62671||v.walkOrigin===62671)
  assert.equal(walks.length,5)
  for(const v of walks)for(let i=0;i<=Math.ceil(v.len/.09);i++){
    const t=Math.min(v.len,i*.09)
    const p={x:v.a.x+t*v.dx,z:v.a.z+t*v.dz}
    stream(p)
    assert.ok(open(p,w.floor(p.x,p.z))&&!full.some(c=>insideCar(p,c,.485)),[v.id,t])
  }
  t.diagnostic('Положение машины проверено '+checks+' раз')
})
