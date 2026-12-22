import court from '../src/geo/pushkina-court77.json' with {type:'json'}
import {playPad} from '../src/geo/courts42.js'
import {wingHeight} from '../src/geo/foundation49.js'
import {directory,search} from '../src/geo/places.js'
import {businessHours,venueHours,closedAt} from '../src/geo/opening-hours.js'
import {test} from 'node:test'
import assert from 'node:assert/strict'
import {w,fixtures,walkers,stream,dist,open,along,laneAt,planTurn,driveable} from '../tools/city41/access-core.mjs'
import {tyreSurface} from '../src/geo/tyre-surface.js'
import {shoeSurface} from '../src/geo/shoe-surface.js'
const {lotClear,aisleAt,parkingPath,samplePath}=await import('../src/life/parking-path.js')
import {insideCar} from '../src/life/math.js'
import {approachPath,lay} from '../src/geo/walk.js'
const {Run}=await import('../src/run.js')
import {warmRooms} from '../src/venue-loader.js'
import {District} from '../src/render/buildings.js'
import {gradedBuilding} from '../src/render/grade-buildings.js'
import {updatedEntrance} from '../src/room-snapshot.js'
import {styleFor} from '../src/render/district.js'
import {residence} from '../src/indoors/landing.js'
import {contains} from '../src/geo/index.js'
import {edge} from '../src/geo/blocks.js'

await walkers()
await warmRooms()
const game=(mobile,saved={})=>{
  const g=new Run({world:w,mobile,settings:{quality:0,auto:false},hint(){},sound:{fx(){},speak(){},stopVoice(){}}})
  g.load(true,{explore:saved})
  g.day=4
  g.minutes=754
  return g
}

const {doors,earlier,first,gates}=w.sites.pushkina77
const homes=[13155,13156,13157].map(i=>w.buildings[i])
const bays=w.sites.pushkinaBays77
const life={world:w,cars:[],people:[],player:{hidden:true},hooks:{fixture:(...p)=>fixtures.at(...p)}}
const slots=w.parking.slice(bays.first,bays.first+bays.count)
const full=slots.map(c=>({...c,variant:2,parked:true,uncrewed:true,speed:0}))

test('Пушкина 24. Фургон может выехать с каждого из восьми мест в обе стороны',t=>{
  assert.equal(slots.length,8)
  let poses=0,routes=0
  for(const c of full){
    const hit=aisleAt(w,c)
    assert.equal(hit?.s.id,7945)
    assert.equal(tyreSurface(w,c.x,c.z),'paved')
    assert.equal(shoeSurface({world:w},{ground:0},c.x,c.z),'tar')
    assert.equal(w.courtSurface(c.x,c.z),'tar')
    const near=full.filter(q=>q!==c&&dist(c,q)<19)
    stream(c)
    let ways=0
    for(const dir of [-1,1]){
      const route=parkingPath(c,hit,dir)
      if(!route)continue
      const n=Math.ceil(route.length/.11)
      for(let j=0;j<=n;j++){
        const point=samplePath(route.path,j/n*route.length)
        assert.ok(lotClear(life,c,point,near),[hit.s.id,dir,j])
        poses++
      }
      routes++
      ways++
    }

    assert.equal(ways,2)
  }
  assert.equal(routes,16)
  assert.ok(poses>1400)
  t.diagnostic(JSON.stringify({routes,poses}))
})


test('Пушкина 20, 22 и 24. У каждого дома два пятиэтажных подъезда и отдельная секция с лифтом',()=>{
  const listing=directory(w)
  for(const b of homes){
    assert.deepEqual(b.volumes.map(v=>v.levels),[8,5])
    assert.equal(b.doors.length,3)
    assert.deepEqual(b.doors.map(d=>d.porch.stairNo).sort(),[1,2,3])
    for(const d of b.doors){
      const high=d.porch.stairNo===3
      assert.equal(residence(d).levels,high?8:5)
      assert.equal(residence(d).hasLift,high)
      assert.ok(b.volumes[high?0:1].doors.includes(d))
      assert.equal(search(listing,b.addr+' подъезд '+d.porch.stairNo,d)[0]?.door,d)
      assert.ok(d.nx<-.95)
      assert.ok(w.layers.doors.at(d.x,d.z).includes(d))
    }
    for(const v of b.volumes){
      assert.equal(styleFor(v).peak,v.roofHeight)
      const roof=wingHeight(v,v.x,v.z)
      assert.ok(roof>v.h)
      assert.ok(w.solid(v.x,roof-.084,v.z))
      assert.ok(!w.solid(v.x,roof+.084,v.z))
    }
  }
  assert.equal(w.doors[first].porch.stairNo,2)
  assert.equal(w.doors[6149].porch.stairNo,1)
  assert.equal(w.doors[6148].porch.stairNo,3)
  const [block,retail]=[w.buildings[13157],w.buildings[21050]]
  assert.equal(retail.levels,1)
  assert.equal(styleFor(retail).peak,0)
  for(const b of [block,retail])for(let i=0;i<b.p.length/2;i++){
    const wall=edge(b.p,i)
    for(let j=.1;j<wall.length;j+=.323){
      const p=wall.point(j,-.084)
      assert.ok(w.layers.buildings.at(p.x,p.z).includes(b))
      assert.ok(!contains(p.x,p.z,b===block?retail:block))
      assert.ok(w.blocked(p.x,p.z,.125))
    }
  }
})

test('Один зал по каждому адресу, магазинные входы на срезах углов Советской и свободный двор',()=>{
  const index=directory(w)
  assert.equal(doors.length,5)
  assert.equal(w.pushkina77.length,2)
  const rows=[
    ['five',1872,21050,'Пятёрочка',1],['zebra',1161,21052,'Зебра',0],
    ['garibaldi',first+1,21051,'Гарибальди',0],['ples',7523,29685,'Плёс',0],
    ['magnit',first+2,29685,'Магнит',8]
  ]
  for(const [key,id,house,title,wall] of rows){
    const d=gates[key],t=d.tenants[0]
    assert.equal(d.id,id)
    assert.equal(d.b.id,house)
    assert.equal(d.pushkina77.i,wall)
    assert.equal(t.name,title)
    assert.equal(t.building,house)
    assert.ok(contains(t.x,t.z,d.b)&&w.near(t.x,t.z,2,'pois').includes(t))
    assert.ok(w.layers.doors.at(d.x,d.z).includes(d))
    assert.ok(search(index,title+' '+t.addr,d).some(a=>a.door===d),id)
    const s=d.stairs
    for(const u of [-.35,0,.35])for(let j=0;j<20;j++){
      const p=s.at(u,.401+j*.131)
      stream(p)
      assert.ok(open(p,w.floor(p.x,p.z)),id)
    }
  }
  for(const query of ['Серая зебра','Зебра Пушкина 18','Зебра Пушкина 20'])
    assert.ok(search(index,query,gates.zebra).some(a=>a.door===gates.zebra),query)
  assert.ok(!w.buildings[8288].doors.includes(gates.zebra))
  assert.equal(w.pois.filter(t=>t.name==='Серая зебра').length,0)
  assert.ok(w.buildings[29685].volumes[1].doors.includes(gates.magnit))
  assert.ok(w.buildings[29685].volumes[2].doors.includes(gates.ples))
  for(const d of [...doors,...homes.flatMap(b=>b.doors)]){
    const q=approachPath(w,d)||lay(w,d,true)
    assert.ok(q?.path.length>=2,d.id)
    for(let i=1;i<q.path.length;i++){
      const a=q.path[i-1],b=q.path[i],n=Math.ceil(dist(a,b)/.09)
      for(let j=0;j<=n;j++){
        const p={x:a.x+j*(b.x-a.x)/n,z:a.z+j*(b.z-a.z)/n}
        stream(p)
        assert.ok(open(p,w.floor(p.x,p.z)),d.id)
        assert.ok(!full.some(c=>insideCar(p,c,.396)),d.id)
      }
    }
  }
})

test('Вывескам соответствуют часы работы и входы заданий у переехавших заведений',()=>{
  for(const [key,a,b] of [['zebra',10,23],['five',8,22],['magnit',8,22],['ples',8,20]]){
    const d=gates[key],t=d.tenants[0]
    assert.equal(businessHours(t).listed,true)
    for(const day of [1,6,7]){
      for(const [minutes,open] of [[a*60-1,false],[a*60,true],[b*60-1,true],[b*60,false]])
        assert.equal(venueHours(t,{day,minutes}).open,open,key)
    }
    const now={day:3,minutes:250,goal:{kind:'enter',x:d.x,z:d.z,venue:t.name}}
    assert.equal(closedAt(now,d,t),null)
    assert.equal(closedAt({...now,goal:undefined},d,t).open,false)
  }
  assert.equal(businessHours(gates.garibaldi.tenants[0]).listed,false)
})

test('Наружные углы, фронтоны и торговые двери проходят отрисовку в обеих детализациях',()=>{
  for(const b of [...homes,...new Set(doors.map(d=>d.b))])for(const detail of [false,true]){
    const g=new District(w)
    gradedBuilding(g,b,detail)
    let triangles=0
    for(const batch of g.batches.values()){
      assert.ok(batch.pos.every(Number.isFinite))
      assert.ok(batch.idx.every(k=>k>=0&&k*3<batch.pos.length))
      triangles+=batch.idx.length/3
    }
    assert.ok(triangles>90,b.id)
  }
})

test('Обе игровые площадки свободны от стен, участки поперечных дорожек проходимы',t=>{
  for(const [kind,x,z,ang,width,depth] of court.rows){
    assert.ok(w.sites.recreation.some(p=>p.kind===kind&&p.x===x&&p.z===z))
    assert.equal(playPad(w,x,z)?.style,1)
    assert.equal(shoeSurface({world:w},{ground:0},x,z),'sand')
    // The equipment has its own solid posts. Check clearance from
    // building walls around its footprint, independently of those posts.
    const facing=w.near(x,z,12,'buildings')
    for(const i of [-.5,0,.5])for(const j of [-.5,0,.5]){
      const u=i*(width+.74),v=j*(depth+.74)
      const px=x+Math.cos(ang)*u-Math.sin(ang)*v,pz=z+Math.sin(ang)*u+Math.cos(ang)*v
      assert.ok(!facing.some(b=>contains(px,pz,b)),kind)
    }
    assert.ok(!w.parkingLane(x,z,1.387))
  }
  for(const [x,z] of court.benches){
    stream({x,z})
    assert.equal(fixtures.at(x,z,.05)?.kind,'bench')
  }
  let samples=0
  for(const p of court.paths)for(const k of [.26,.5,.74]){
    const x=(a,b)=>a+(b-a)*k
    const a={x:x(p[0],p[6]),z:x(p[1],p[7])},b={x:x(p[2],p[4]),z:x(p[3],p[5])}
    const n=Math.ceil(dist(a,b)/.114)
    for(let i=0;i<=n;i++){
      const v={x:a.x+i*(b.x-a.x)/n,z:a.z+i*(b.z-a.z)/n}
      stream(v)
      assert.ok(open(v,w.floor(v.x,v.z)),[v.x,v.z])
      samples++
    }
  }
  assert.ok(samples>400)
  t.diagnostic('Шаг проверки до 11,4 см, точек '+samples)
})

test('Старое сохранение у Зебры, Пятёрочки и Плёса сохраняет номер двери и состояние кассы',()=>{
  assert.equal(earlier.length,3)
  for(const {old,d,t} of earlier){
    const {x,z}=old,key=t.savedTill
    assert.ok(key?.endsWith('|'+old.name))
    const data={location:{x,z},money:7851,bank:4265,interior:{...old},robbed:{[key]:true}}
    const saved=updatedEntrance(w,data)
    assert.equal(saved.interior.id,d.id)
    assert.ok(dist(d,saved.interior)<.01)
    const wrong={...data,interior:{...old,z:z+.07}}
    assert.equal(updatedEntrance(w,wrong),wrong)
    const outside={...data,interior:null}
    assert.equal(updatedEntrance(w,outside),outside)
    const g=game(true,data)
    assert.equal(g.money,7851)
    assert.equal(g.bank,4265)
    assert.equal(g.door,d)
    assert.equal(g.tenant,t)
    assert.equal(g.till,key)
    assert.equal(g.emptyTill,true)
    g.leave()
    assert.ok(!g.room&&dist(g.player,d)<3)
    assert.ok(!w.blocked(g.player.x,g.player.z,.362,g.player.ground))
  }
})

test('Перенос жилых подъездов со стороны площадки на западную стену сохраняет обе квартиры',()=>{
  for(const id of [6148,6149]){
    const d=w.doors[id],old=d.previousPorch
    assert.ok(dist(old,d)>26)
    const g=game(false)
    Object.assign(g.player,{x:d.x,z:d.z,speed:0,ground:w.floor(d.x,d.z)})
    g.fixtures.refresh(g.player)
    g.action()
    assert.equal(g.door,d)
    g.save()
    const saved=JSON.parse(JSON.stringify(g.runs.explore))
    Object.assign(saved.location,old)
    Object.assign(saved.interior,old,{name:'Подъезд'})
    const restored=game(false,saved)
    assert.equal(restored.door,d)
    assert.equal(restored.room.home.levels,residence(d).levels)
    restored.leave()
    assert.ok(dist(restored.player,d)<3)
  }
})

test('Персонаж подходит к каждой двери, сохраняется и возвращается к тротуару',t=>{
  let frames=0,n=0
  for(const mobile of [false,true])for(const d of doors)for(const tenant of d.tenants){
    const g=game(mobile),p=g.player,dt=mobile?1/30:1/60
    const {path}=approachPath(w,d)
    g.day=3
    g.minutes=14*60+17
    Object.assign(p,{...path.at(-1),car:null,ground:0,y:0,speed:0})
    const walk=(q,points)=>{
      const p=q.player
      for(const goal of points){
        for(let i=0;i<380&&dist(p,goal)>.12;i++){
          const before=p.ground
          q.cameraYaw=Math.atan2(goal.x-p.x,p.z-goal.z)
          q.step(dt,mobile?{forward:.83,runBlend:.21}:{forward:1})
          frames++
          assert.ok(!p.climb&&!p.y&&Math.abs(before-p.ground)<.17,[d.id,i,before,p.ground])
        }
        assert.ok(dist(p,goal)<.155,d.id+' '+[p.x,p.z,p.ground,goal.x,goal.z])
      }
    }
    walk(g,path.slice().reverse())
    assert.equal(g.interaction?.[2]?.id,d.id,d.id+' '+tenant.name)
    if(d.tenants.length===1)g.action()
    else g.enter(d,tenant)
    assert.ok(g.room&&g.tenant===tenant,d.id)
    g.save()
    const saved=JSON.parse(JSON.stringify(g.runs.explore))
    const r=game(mobile,saved)
    assert.equal(r.door,d)
    assert.equal(r.tenant,tenant)
    r.leave()
    assert.ok(!r.room&&dist(r.player,d)<3)
    assert.ok(!w.blocked(r.player.x,r.player.z,.362,r.player.ground))
    walk(r,path)
    n++
  }
  assert.equal(n,10)
  t.diagnostic(JSON.stringify({n,frames}))
})

function* sweep(points,s,dir,next,sign){
  let last
  for(const [i,p]of points.entries()){
    const a=points[i-1]||{x:p.x-dir*s.dx,z:p.z-dir*s.dz}
    const b=points[i+1]||{x:p.x+sign*next.dx,z:p.z+sign*next.dz}
    const yaw=p.yaw??Math.atan2(b.x-a.x,a.z-b.z)
    if(!last)yield {...p,yaw}
    else{
      const n=Math.max(1,Math.ceil(dist(p,last)/.1))
      const turn=Math.atan2(Math.sin(yaw-last.yaw),Math.cos(yaw-last.yaw))
      for(let j=1;j<=n;j++){
        const f=j/n
        yield {x:last.x+f*(p.x-last.x),z:last.z+f*(p.z-last.z),yaw:last.yaw+f*turn}
      }
    }
    last={...p,yaw}
  }
}

test('Лермонтова, 6. Обе полосы и повороты фургона мимо торца к Школьной',async t=>{
  const {makeCar}=await import('../src/life/traffic.js')
  const road=w.segments[43335],b=w.buildings[21045]
  const cars=w.parking.filter(c=>dist(c,road.a)<60).map(c=>({...c,variant:2,parked:true,uncrewed:true,speed:0}))
  const l={...life,time:1,random:()=>.6,cars}
  assert.equal(road.r.width,4.5)
  assert.equal(road.a,w.segments[43334].b)
  assert.equal(road.b,w.segments[19380].b)
  let gap=Infinity,runs=0,moves=0,poses=0
  for(let i=0;i<b.p.length;i+=2){
    const x=b.p[i]-road.a.x,z=b.p[i+1]-road.a.z
    const u=Math.max(0,Math.min(road.len,x*road.dx+z*road.dz))
    gap=Math.min(gap,Math.hypot(x-u*road.dx,z-u*road.dz)-road.r.width*.5)
  }
  assert.ok(gap>=.38,gap)
  for(const id of [43332,43333,43334,43335,19380,19381]){
    const s=w.segments[id]
    for(const dir of [-1,1]){
      const node=dir>0?s.b:s.a
      stream(node)
      if(id>=43332&&id<=43335){
        // Exercise both lanes at their nominal offset. The adaptive traffic
        // planner used to fall back to the centreline at this blind corner.
        const off=dir*s.r.width*.25
        if(s===road)assert.equal(laneAt(l,s,dir),off)
        const n=Math.ceil(s.len/.113)
        for(let i=0;i<=n;i++){
          const p=along(s,s.len*i/n,off)
          stream(p)
          const yaw=Math.atan2(dir*s.dx,-dir*s.dz)
          assert.ok(lotClear(l,{variant:2},{...p,yaw},cars),[s.id,dir,i,p.x,p.z])
          runs++
        }
      }
      stream(node)
      for(const next of node.links){
        if(next===s||!driveable(next))continue
        if(id===19380||id===19381){if(next!==road)continue}
        const sign=next.a===node?1:-1
        if(sign<0&&next.r.oneway)continue
        const dot=dir*sign*(s.dx*next.dx+s.dz*next.dz)
        if(dot<-.76)continue
        const from=Math.min(s.len*.89,20)
        const c=makeCar(l,s,dir>0?s.len-from:from,dir,2)
        planTurn(l,c.route,c,{s:next,dir:sign,dot})
        assert.ok(c.route.points.length)
        moves++
        for(const p of sweep(c.route.points,s,dir,next,sign)){
          assert.ok(lotClear(l,c,p,cars),[id,dir,next.id,sign,p.x,p.z])
          poses++
        }
      }
    }
  }
  assert.ok(moves>=10&&poses>250&&runs>1500)
  t.diagnostic(JSON.stringify({gap,runs,moves,poses}))
})

test('Лермонтова, 6. Ozon отделён от Яндекс Маркета и Надо, сохранены кассы и выходы',()=>{
  const site=w.sites.lermontova77,shop=w.buildings[8288]
  const [ozon,market]=site.doors
  const index=directory(w)
  for(const detail of [true,false]){
    const mesh=new District(w)
    gradedBuilding(mesh,shop,detail)
    for(const batch of mesh.batches.values()){
      assert.ok(batch.pos.every(Number.isFinite))
      assert.ok(batch.idx.every(k=>k>=0&&k*3<batch.pos.length))
    }
  }

  assert.deepEqual(ozon.tenants.map(t=>t.name),['Ozon'])
  assert.deepEqual(market.tenants.map(t=>t.name),['Надо','Яндекс Маркет'])
  assert.equal(ozon.id,1163)
  assert.equal(market.id,1164)
  assert.ok(ozon.nz<-.96&&market.nz<-.96)
  assert.equal(site.earlier.length,3)
  for(const d of site.doors){
    assert.equal(d.b,shop)
    const s=d.stairs,q=approachPath(w,d)||lay(w,d,true)
    assert.ok(q?.path.length>=2,d.id)
    for(const i of [-.35,0,.35])for(let n=0;n<31;n++){
      const p=s.at(i,.39+n*.092)
      stream(p)
      assert.ok(open(p,w.floor(p.x,p.z)),d.id)
    }
  }
  for(const {old,d,t} of site.earlier){
    assert.ok(d.tenants.includes(t)&&t.savedTill.endsWith('|'+old.name))
    assert.ok(contains(t.x,t.z,shop)&&w.near(t.x,t.z,2,'pois').includes(t))
    assert.equal(old.id,t.name==='Надо'?1164:1163)
    assert.ok(search(index,t.name+' Лермонтова 6',d).some(a=>a.door===d),t.name)
    const saved={location:{x:old.x,z:old.z},money:6155,interior:{...old},robbed:{[t.savedTill]:true}}
    const wrong={...saved,interior:{...old,x:old.x+.17}}
    assert.equal(updatedEntrance(w,wrong),wrong)
    const g=game(true,saved)
    assert.equal(g.money,6155)
    assert.equal(g.door,d)
    assert.equal(g.tenant,t)
    assert.equal(g.till,t.savedTill)
    assert.equal(g.emptyTill,true)
    g.leave()
    assert.ok(dist(g.player,d)<3&&!w.blocked(g.player.x,g.player.z,.362,g.player.ground))
    assert.equal(venueHours(t,g).listed,true)
  }
})
