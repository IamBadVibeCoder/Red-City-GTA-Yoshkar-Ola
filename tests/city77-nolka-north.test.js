import {test} from 'node:test'
import assert from 'node:assert/strict'
import {w,fixtures,walkers,stream,dist,open,headroom} from '../tools/city41/access-core.mjs'
import {replay} from '../tools/city41/access-sim.mjs'

const {lotClear,laneAt,aisleAt,parkingPath,samplePath}=await import('../src/life/parking-path.js')
const {collision}=await import("../src/life/road-space.js")
const {approachPath}=await import('../src/geo/walk.js')
const {venueHours}=await import('../src/geo/opening-hours.js')
const {edge}=await import('../src/geo/blocks.js')
const {Run}=await import('../src/run.js')
const {warmRooms,makeRoom}=await import('../src/venue-loader.js')
const {updatedEntrance}=await import('../src/room-snapshot.js')
const {District}=await import('../src/render/buildings.js')
const {gradedBuilding}=await import('../src/render/grade-buildings.js')

await walkers()
await warmRooms()

const site=w.sites.nolkaNorth77
const full=w.parking.filter(c=>c.x>-178&&c.x<65&&c.z>4120&&c.z<4390)
  .map(c=>({...c,variant:2,parked:true,uncrewed:true,speed:0}))
const life={world:w,cars:full,people:[],player:{hidden:true},hooks:{fixture:(...p)=>fixtures.at(...p)}}

test('В мастерской Нольки, 2В можно пройти от входа к стойке приёмки',()=>{
  const d=site.entry,t=d.tenants[0]
  assert.equal(d.id,site.firstDoor)
  assert.equal(d.b.id,17392)
  assert.deepEqual([t.name,t.type,t.addr],['АКПП-12','car_repair','улица Нолька, 2В'])
  assert.equal(w.nolkaNorth77[0],t)
  for(const [day,end] of [[0,1080],[1,840],[2,0],[3,1080]]){
    for(const minutes of [539,540,839,840,1079,1080]){
      const hours=venueHours(t,{day,minutes})
      assert.ok(hours.listed)
      assert.equal(hours.open,minutes>=540&&minutes<end)
    }
  }
  const r=makeRoom(d,t)
  try{
    assert.equal(r.shop.category,'garage')
    assert.ok(r.scene.getObjectByName('Автомобиль на подъёмнике'))
    for(let z=r.counter.z;z<=r.exit.z;z+=.089)assert.ok(!r.blocked(0,z,.46))
  }finally{r.dispose()}
})

test('У кассы АЗС в Нольке сохранены прежние шесть и две новые заправочные позиции',()=>{
  const d=w.doors[873],t=d.tenants[0]
  assert.equal(d.b.id,5576)
  assert.deepEqual([t.name,t.type,t.addr],['Лукойл','fuel','улица Нолька, 3Е'])
  for(const minutes of [0,665,1439])assert.ok(venueHours(t,{day:2,minutes}).open)
  assert.equal(d.fuelPumps.length,8)
  assert.deepEqual(d.fuelPumps.map(p=>p.number),[1,2,3,4,5,6,7,8])
  for(const [i,p] of d.fuelPumps.entries()){
    if(i<6){
      const u=(i%2?1:-1)*2.833,v=[0,-8,8][i>>1],angle=-.038
      const x=-95.9+u*Math.cos(angle)-v*Math.sin(angle),z=4340+v*Math.cos(angle)+u*Math.sin(angle)
      assert.ok(dist(p,{x,z})<1e-5)
    }else{
      assert.deepEqual(p.approaches.map(a=>a[0].road),[11604,6703])
      assert.ok(p.x<-105)
    }
    assert.ok(p.approaches.length)
    assert.ok(headroom(p)>4.47)
    assert.ok(!w.blocked(p.x,p.z,1.42,0,true))
    for(const a of p.approaches)assert.ok(dist(a.at(-1),p)<.003)
  }
})

test('Старое сохранение в АЗС открывает зал с выходом к колонкам, снаружи координаты сохраняются',()=>{
  const d=w.doors[873],x=-69.848,z=4339.729
  assert.ok(d.nx<-.98)
  const street={location:{x:x+.71,z,yaw:0},money:8151,bank:4265,day:4,minutes:805}
  assert.equal(updatedEntrance(w,street),street)
  const data={...street,interior:{id:873,x,z,name:'Лукойл',type:'fuel'}}
  const saved=updatedEntrance(w,data)
  assert.ok(dist(d,saved.interior)<.001)
  assert.equal(updatedEntrance(w,saved),saved)
  for(const mobile of [true,false]){
    const g=new Run({world:w,mobile,settings:{quality:0,auto:false},hint(){},sound:{fx(){},speak(){},stopVoice(){}}})
    g.load(true,{explore:data})
    assert.equal(g.money,8151)
    assert.equal(g.bank,4265)
    assert.equal(g.door,d)
    assert.equal(g.tenant,d.tenants[0])
    assert.equal(g.room.profile.station12009,true)
    assert.equal(g.room.profile.evidence,'part')
    assert.equal(g.room.shop.category,'fuel')
    g.leave()
    assert.ok(!g.door&&dist(g.player,d)<3)
    assert.ok(g.player.x<d.x)
  }
})

test('Из мастерской и с кассы АЗС есть свободный проход к проезду',()=>{
  for(const d of [site.entry,w.doors[873]]){
    const access=approachPath(w,d)
    assert.ok(access.road.r.drive)
    const {path}=access
    for(let i=1;i<path.length;i++){
      const a=path[i-1],b=path[i],n=Math.ceil(dist(a,b)/.126)
      for(let j=0;j<=n;j++){
        const p={x:a.x+(b.x-a.x)*j/n,z:a.z+(b.z-a.z)*j/n}
        stream(p)
        assert.ok(open(p),[d.id,p.x,p.z])
      }
    }
  }
})

test('У ангара на северной границе Нольки свободны подъезд и площадка для погрузки',()=>{
  const b=site.shed,e=edge(b.p,0)
  assert.equal(w.buildings[b.id],b)
  assert.equal(b.type,'hangar')
  for(const f of [.15,.5,.85]){
    const p=e.point(e.length*f,-5)
    assert.ok(w.near(p.x,p.z,1,'buildings').includes(b))
    assert.ok(w.blocked(p.x,p.z,.12))
    for(let i=2;i<21;i+=.3){
      const q=e.point(e.length*f,i)
      stream(q)
      assert.ok(!w.blocked(q.x,q.z,1.151,0,true),[q.x,q.z])
    }
  }
})

test('Фургон сохраняет свободный ход между АЗС, автосервисом и северным перекрёстком',t=>{
  let samples=0
  for(const id of [32668,32669,32670,44380,44381,44382,44383,44384,4384,4385,4386,
    6704,6705,6706,6707,6708,71796,71797,71798,11577,11612]){
    const s=w.segments[id],near=full.filter(c=>dist(c,s.a)<s.len+9)
    for(const dir of [-1,1])for(let n=0;n<=Math.ceil(s.len/.13);n++){
      const p=laneAt(s,Math.min(s.len,n*.13),dir)
      stream(p)
      assert.ok(lotClear(life,{variant:2},p,near),[id,n,dir])
      samples++
    }
  }
  t.diagnostic(JSON.stringify({samples}))
})

test('Ангар, автосервис и касса на обоих уровнях детализации имеют конечные геометрию и текстуры',()=>{
  for(const id of [17392,5576,5567,17393,23554,site.shed.id])
    for(const detail of [true,false]){
      const b=w.buildings[id],g=new District(w)
      gradedBuilding(g,b,detail)
      if(id===17392)assert.equal(g.signs.filter(a=>a[0]==='АКПП-12').length,1)
      if(id===5576){
        const {x,z,angle,islands}=b.filling
        const [u,v]=islands[3]
        const placards=g.signs.filter((a)=>['7','8'].includes(a[0])&&a[9]==='#c7232e')
        assert.equal(placards.length,2)
        for(const [,X,,Z] of placards){
          // A number plate has to touch the pylon, not hang at the
          // opposite end of the island when the player approaches it.
          const advance=(Z-z)*Math.cos(angle)-(X-x)*Math.sin(angle)
          const side=(Z-z)*Math.sin(angle)+(X-x)*Math.cos(angle)
          assert.ok(Math.abs(advance-v-1.512)<.01)
          assert.ok(Math.abs(Math.abs(side-u)-.424)<.01)
        }
      }
      let triangles=0
      for(const batch of g.batches.values()){
        assert.ok(batch.pos.every(Number.isFinite))
        assert.ok(batch.tex.every(Number.isFinite))
        assert.ok(batch.idx.every(k=>k>=0&&k*3<batch.pos.length))
        triangles+=batch.idx.length/3
      }
      assert.ok(triangles>35&&triangles<30000,[id,detail,triangles])
    }
})

test('Все три места у АЗС допускают парковку и выезд при занятом соседнем ряду',t=>{
  const {first,groups}=w.sites.nolkaParking77
  assert.deepEqual(groups.map(r=>r.id),[71797,71797,71796])
  let probes=0
  for(const [k,row] of groups.entries()){
    const s=w.segments[row.id],c=full.find(c=>dist(c,w.parking[first+k])<.001)
    assert.equal(w.courtSurface(c.x,c.z,.02),'tar')
    assert.equal(!!c.parallel,!!row.parallel)
    const hit=aisleAt(w,c)
    assert.equal(hit.s,s)
    if(c.parallel)assert.equal(parkingPath(c,hit,1),null)
    for(const dir of c.parallel?[-1]:[-1,1]){
      const route=parkingPath(c,hit,dir)
      assert.ok(route,[k,dir])
      const n=Math.ceil(route.length/.11)
      for(let j=0;j<=n;j++){
        const p=samplePath(route.path,j/n*route.length)
        stream(p)
        assert.ok(lotClear(life,c,p,full),[k,dir,j])
        probes++
      }
    }
  }
  assert.ok(probes>=400)
  t.diagnostic(JSON.stringify({probes}))
})

test('Оба подъезда фургона к каждой заправочной позиции свободны с запасом',t=>{
  const van={variant:2}
  let ways=0,poses=0
  for(const lane of w.doors[873].fuelPumps)for(const path of lane.approaches){
    ways++
    for(let i=1;i<path.length;i++){
      const a=path[i-1],b=path[i],n=Math.ceil(dist(a,b)/.107)
      for(let j=0;j<=n;j++){
        const p={x:a.x+(b.x-a.x)*j/n,z:a.z+(b.z-a.z)*j/n,yaw:Math.atan2(b.x-a.x,a.z-b.z)}
        stream(p)
        assert.ok(lotClear(life,van,p,full),[lane.number,path[0].road])
        assert.ok(full.every(c=>!collision(van,p,p.yaw,c,.17)),[lane.number,path[0].road])
        poses++
      }
    }
  }
  assert.equal(ways,16)
  t.diagnostic(JSON.stringify({ways,poses}))
})

test('Колонны из легковых и фургонов свободно поворачивают у въезда в сервис и АЗС',()=>{
  let count=0
  for(const [id,dir,to] of [[32669,1,44380],[44380,-1,32669],[32670,-1,44380],[44380,-1,32670],
    [44383,1,44384],[44384,-1,44383],[6704,1,71796],[71796,1,71797],[71797,1,71798],
    [6705,1,6706],[6706,1,6707],[71798,1,6708]]){
    const s=w.segments[id],p=dir>0?s.b:s.a
    for(const model of ['sedan','van'])for(const queue of [true,false]){
      const q=replay([id,dir,to,p.x,p.z,'yard',model],model,queue)
      assert.ok(q.ok,[id,dir,to,model,queue,q.stall])
      count++
    }
  }
  assert.equal(count,48)
})

test('Калитки 2А и 2Б и весь поворот тропинки к проезду доступны пешеходам',()=>{
  assert.equal(site.walls.length,54)
  for(const p of site.walls){
    stream(p)
    assert.equal(fixtures.at(p.x,p.z,.067)?.kind,'picket',[p.x,p.z])
    assert.ok(!w.structural(p.x,p.z,.15))
    const r=w.nearest(p.x,p.z,13,s=>s.r.drive)
    if(r)assert.ok(r.d>r.s.r.width*.5+2.98)
  }
  for(const id of [5567,17393]){
    const b=w.buildings[id],lot=b.plot,e=edge(b.p,lot.edge)
    const u=e.length*(lot.bay+.5)/Math.round(e.length/3.033),gate=e.point(u,lot.offset)
    const to=w.nearest(gate.x,gate.z,37)
    assert.equal(to.s.id,60661)
    for(const [a,end] of [[e.point(u,1.47),gate],[gate,to]]){
      const n=Math.ceil(dist(a,end)/.088)
      for(let j=0;j<=n;j++){
        const p={x:a.x+(end.x-a.x)*j/n,z:a.z+(end.z-a.z)*j/n}
        stream(p)
        assert.ok(open(p),[id,p.x,p.z])
      }
    }
  }
})

test('Флагштоки на газоне у АЗС имеют опоры и не мешают проезду или проходу',()=>{
  const flags=w.buildings[5576].nolkaFlags77
  assert.equal(flags.length,4)
  for(const p of flags){
    stream(p)
    assert.ok(w.blocked(p.x,p.z,.12))
    assert.ok(!w.courtSurface(p.x,p.z,1.3))
    const r=w.nearest(p.x,p.z,35)
    assert.ok(r.d-r.s.r.width*.5>13)
    for(let i=0;i<16;i++){
      const a=i*Math.PI/8
      assert.ok(open({x:p.x+.96*Math.cos(a),z:p.z+.96*Math.sin(a)}))
    }
  }
})

test('На проезде к 2А и 2Б изменилась поверхность, ширина и обе связи с улицей сохранены',async()=>{
  const {tyreSurface}=await import('../src/geo/tyre-surface.js')
  const {surfaceKind}=await import('../src/render/road-soil.js')
  const s=w.segments[60661],join=s.b
  assert.equal(surfaceKind(s.r),1)
  assert.equal(s.r.width,4.5)
  assert.equal(tyreSurface(w,join.x,join.z),'paved')
  for(const id of [4385,4386]){
    const r=w.segments[id]
    assert.ok(join.links.includes(r))
    assert.equal(surfaceKind(r.r),-1)
  }
  for(let d=0;d<s.len-6;d+=.104){
    const x=s.a.x+d*s.dx,z=s.a.z+d*s.dz
    assert.equal(tyreSurface(w,x,z),'earth')
    stream({x,z})
    for(const k of [-1,1])assert.ok(lotClear(life,{variant:2},laneAt(s,d,k),full),[d,k])
  }
})

test('Остановка «Сидорово». Вход под свод, посадка и движение 14-С',async()=>{
  const {sweep}=await import('../tools/city41/access-transit.mjs')
  const {publicLines}=await import('../src/life/transit.js')
  const {nearPlatform,linesAt}=await import('../src/life/departures.js')
  const {sidorovoShelter77}=await import('../src/render/nolka-walls77.js')
  const q=w.stops[368],f=site.shelter
  assert.deepEqual([q.name,q.x,q.z],['Сидорово',6.8,4358.2])
  stream(q)
  assert.equal(fixtures.at(q.x,q.z,.085)?.kind,'stop')
  assert.equal(nearPlatform({world:w},f.at(.33,.628),publicLines),q)
  for(const u of [-1.22,0,1.22]){
    const seat=f.at(u,-.389)
    assert.ok(w.blocked(seat.x,seat.z,.16))
    for(let d=.31;d<3.86;d+=.067){
      const a=f.at(u,d),h=w.floor(a.x,a.z)
      stream(a)
      assert.ok(open(a,h),[u,d])
      if(d<.89){
        assert.ok(headroom(a,h,.057)>2.0,[u,d])
        assert.ok(w.solid(a.x,2.576-.531*d*d-.019,a.z),[u,d])
      }
    }
  }
  for(const detail of [true,false]){
    const g=new District(w)
    sidorovoShelter77(g,f.x,f.z,()=>true,detail)
    const b=g.use('venue')
    assert.ok(b.pos.length>512&&b.pos.every(Number.isFinite))
    assert.ok(b.idx.length>420&&b.idx.every(n=>n*3<b.pos.length))
  }
  const lines=linesAt(publicLines,q)
  assert.deepEqual(lines.map(a=>a.number),['14-С'])
  for(const {line,stop:p,i} of lines){
    const n=publicLines.indexOf(line)
    const report=sweep(w,[n,line.ref,368,Math.max(42,p.at),Math.min(line.length-24,p.at)],{hz:40})
    assert.ok(report.complete&&report.arrivals.some(([k])=>k===i),line.ref)
    assert.deepEqual(report.hits,[],line.ref)
  }
})

test('Новое озеленение вокруг Сидорово, площадки 2В и грунтовки не заходит на покрытие',async()=>{
  const {forestTile}=await import('../src/geo/wood.js')
  const {default:garden}=await import('../src/geo/nolka-north-gardens77.json',{with:{type:'json'}})
  assert.equal(garden.tall.length,98)
  assert.equal(garden.tall.filter(a=>a[3]>0).length,50)
  for(const [id,x,z,h,kind] of garden.tall){
    const t=forestTile(w,Math.floor(x/128),Math.floor(z/128))
    const p=(h>0?t.plants:t.gardens).find(q=>q.x===x&&q.z===z&&q.site==='planted')
    assert.equal(p?.kind,kind,[id,x,z])
    assert.equal(w.courtSurface(x,z,.64),null,[id,x,z])
    const r=w.nearest(x,z,38)
    assert.ok(r&&r.d>r.s.r.width*.5+.82,[id,x,z])
    if(h>0){
      stream(p)
      assert.ok(!fixtures.at(x,z,.67),[id,x,z])
    }
  }
})

test('По старым сохранениям на месте ската или мансарды игрок возвращается на землю',async()=>{
  const {roofAt}=await import('../src/geo/climb-geometry.js')
  for(const [id,i] of [[5567,5],[17393,2]]){
    const e=edge(w.buildings[id].p,i),u=e.length*.5
    const location={...e.point(u,-1.27),ground:3.721},below={...e.point(u,2.053),ground:0}
    assert.equal(roofAt(life,location.x,location.z),null)
    const g=new Run({world:w,mobile:false,settings:{quality:0,auto:false},hint(){},sound:{fx(){},speak(){},stopVoice(){}}})
    g.load(true,{explore:{location,high:{id:'roof_'+id,below}}})
    const p=g.player
    assert.ok(!p.support&&p.ground<.4,id)
    assert.ok(!w.blocked(p.x,p.z,.37,p.ground),id)
    assert.ok(dist(p,below)<2.1,id)
    stream(p)
    assert.ok(open(p),id)
  }
})

test('На обоих местах отдельной колонки работают навигация, шланг и одна оплата за заправку',async()=>{
  const {catalogue}=await import('../src/garage.js')
  const {level,pumpAt,attachPump,fillingStep,quoteService}=await import('../src/vehicles/fuel.js')
  const {servicePin,laneAt}=await import('../src/geo/service-route.js')
  const door=w.doors[873]
  for(const point of door.fuelPumps.slice(-2)){
    const pin=servicePin({door,type:'fuel',lane:point.number,label:'Лукойл'})
    assert.equal(laneAt(w,JSON.parse(JSON.stringify(pin))),point)
    for(const dir of [0,Math.PI]){
      const car={driven:true,...catalogue[0].shape,hp:79,x:point.x,z:point.z,speed:0,yaw:point.yaw+dir}
      const g={world:w,settings:{fuel:true},player:{car},life:{},free:true,money:3000,sound:{fx(){}},hint(){},save(){}}
      const station=pumpAt(g),litres=level(car),bill=quoteService(g,'five')
      assert.equal(station.door,door)
      assert.equal(station.point,point)
      assert.ok(attachPump(g,station,'five'))
      assert.ok(!attachPump(g,station,'five'))
      for(let i=0;i<200;i++)fillingStep(g,1/30,{})
      assert.equal(g.money,3000-bill.price)
      assert.equal(level(car),litres+5)
      assert.equal(g.filling,null)
    }
  }
})
