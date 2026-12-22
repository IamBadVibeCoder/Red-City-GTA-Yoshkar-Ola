import {test} from 'node:test'
import assert from 'node:assert/strict'
import {w,fixtures,walkers,stream,dist,open} from '../tools/city41/access-core.mjs'
import {updatedEntrance} from '../src/room-snapshot.js'
import {businessHours} from '../src/geo/opening-hours.js'
import {edge} from '../src/geo/blocks.js'
import {approachPath} from '../src/geo/walk.js'
import {lotClear,laneAt,aisleAt,parkingPath,samplePath} from '../src/life/parking-path.js'
import {insideCar} from '../src/life/math.js'
import {District} from '../src/render/buildings.js'
import {gradedBuilding} from '../src/render/grade-buildings.js'
import {Run} from '../src/run.js'
import {warmRooms} from '../src/venue-loader.js'

await walkers()
await warmRooms()
const site=w.sites.eshkinina75,bays=w.sites.eshkininaBays75,shops=w.sites.eshkininaShops75
const entries=[...site.doors,...shops.doors]
const life={world:w,cars:[],people:[],player:{hidden:true},hooks:{fixture:(...p)=>fixtures.at(...p)}}
const slots=w.parking.slice(bays.first,bays.first+bays.count)
const full=slots.map(c=>({...c,variant:2,parked:true,uncrewed:true,speed:0}))
const game=(mobile,saved={})=>{
  const g=new Run({world:w,mobile,settings:{quality:0,auto:false},hint(){},sound:{fx(){},speak(){},stopVoice(){}}})
  g.load(true,{explore:saved})
  g.day=4
  g.minutes=754
  return g
}

test('Эшкинина, 3. Три параллельных места южнее арки и две полосы проезда при полной стоянке',t=>{
  assert.equal(full.length,3)
  const s=w.segments[41942]
  let checks=0
  for(const car of full){
    assert.equal(car.parallel,true)
    assert.equal(w.courtSurface(car.x,car.z),'tar')
    stream(car)
    const aisle=aisleAt(w,car),near=full.filter(c=>c!==car)
    assert.equal(aisle.s,s)
    const paths=[-1,1].map(dir=>parkingPath(car,aisle,dir)).filter(Boolean)
    assert.equal(paths.length,1)
    const route=paths[0],n=Math.ceil(route.length/.091)
    for(let i=0;i<=n;i++){
      const point=samplePath(route.path,route.length*i/n)
      assert.ok(lotClear(life,car,point,near),[car.x,i])
      checks++
    }
  }
  for(const dir of [-1,1])for(let n=0;n<=Math.ceil(s.len/.13);n++){
    const p=laneAt(s,Math.min(s.len,n*.13),dir)
    stream(p)
    assert.ok(lotClear(life,{variant:2},p,full),[dir,n])
    checks++
  }
  t.diagnostic('Положение машины проверено '+checks+' раз')
})

test('Все 13 входов. Прямой подход и по 35 см по сторонам при полной стоянке',t=>{
  let checks=0
  assert.equal(entries.length,13)
  const extra=w.sites.eshkinina76?.gates
  const byId=doors=>doors.map(d=>d.id).sort((a,b)=>a-b)
  assert.deepEqual(byId(site.houses.flatMap(b=>b.doors)),byId(extra?[...entries,extra.indigo,extra.south]:entries))
  for(const d of entries){
    stream(d)
    const {path}=approachPath(w,d)
    assert.ok(path.length>=2)
    for(let i=1;i<path.length;i++){
      const p=path[i-1],q=path[i],n=Math.ceil(dist(p,q)/.1)
      for(let j=0;j<=n;j++)for(const r of [-.35,0,.35]){
        const v=j/Math.max(1,n)
        const point={x:p.x+v*(q.x-p.x)-r*d.nz,z:p.z+v*(q.z-p.z)+r*d.nx}
        assert.ok(open(point,w.floor(point.x,point.z)),[d.id,i,j,r])
        for(const c of full)assert.ok(!insideCar(point,c,.394),[d.id,j])
        checks++
      }
    }
  }
  t.diagnostic('Положение пешехода проверено '+checks+' раз')
})

test('Три жилые секции и три пристройки вблизи и издалека, запас высоты над каждым крыльцом',()=>{
  assert.equal(site.houses.length,6)
  for(const b of site.houses){
    for(const detail of [false,true]){
      const group=new District(w)
      gradedBuilding(group,b,detail)
      assert.ok(group.batches.get('district').pos.length>(b.levels===9?2800:200))
      assert.ok(group.batches.get('venue').pos.length>1000)
      if(detail)assert.ok(group.signs.length>=b.doors.length)
      for(const batch of group.batches.values()){
        assert.ok(batch.pos.every(Number.isFinite))
        assert.ok(batch.tex.every(Number.isFinite))
      }
    }
    for(const d of b.doors){
      const x=d.x+d.nx,z=d.z+d.nz,ground=w.floor(x,z)
      assert.ok(w.clearance(x,z,.27,ground)-ground>2.04)
    }
  }
})

test('Эшкинина, 3. Нумерация во дворе, единый адрес и входы с торговой стороны',()=>{
  assert.equal(site.doors.length,7)
  const sides=[[23580,0,11.63],[23578,0,1.75],[23578,0,16.40],[23578,0,41.69],
    [23579,3,11.94],[23579,3,37.22],[23579,3,55.92]]
  for(const [j,d]of site.doors.entries()){
    const [id,i,u]=sides[j]
    assert.equal(d.id,site.first+j)
    assert.equal(d.b.id,id)
    assert.equal(d.b.levels,9)
    assert.equal(d.b.year,1979)
    assert.equal(d.porch.stairNo,j+1)
    assert.ok(dist(d,edge(d.b.p,i).point(u,.956))<.001)
    assert.equal(w.steps(d.x,d.z).count,2)
  }
  assert.equal(shops.doors.length,6)
  assert.equal(w.eshkininaShops75.length,3)
  for(const [j,d] of shops.doors.entries()){
    assert.equal(d.id,j<3?1958+j:shops.first+j-3)
    const {i,u}=d.eshkininaShops75
    assert.ok(dist(d,edge(d.b.p,i).point(u))<.001)
    assert.equal(d.b.addr,'улица Эшкинина, 3')
    assert.equal(d.b.levels,1)
    if(d.eshkinina76?.key==='west')assert.deepEqual(d.tenants.map(t=>t.name),
      ['Ozon','Кабинет подологии Дудиновой О. Д.','Бали','Гладкое место','Совкомбанк страхование жизни'])
    else assert.equal(d.tenants.length,1)
    assert.equal(d.tenants[0].building,d.b.id)
    assert.ok(businessHours(d.tenants[0]).listed)
    assert.equal(w.steps(d.x+d.nx,d.z+d.nz),d.stairs)
  }
})

test('Открываются прежние три сохранения, в том числе у старого названия аптеки',()=>{
  for(const [id,x,z,name,type] of [
    [1958,1041.242,581.864,'Поликлиника № 1 · женская консультация','clinic'],
    [1959,1067.388,509.768,'Марий Эл-Фармация','pharmacy'],
    [1960,1058.875,533.254,'Самолет Плюс','estate_agent']
  ]){
    const d=w.doors[id],interior={id,x,z,type,name},save={location:{x,z},interior,money:632}
    const moved=updatedEntrance(w,save)
    assert.equal(moved.money,632)
    assert.ok(dist(moved.interior,d)<.002)
    assert.equal(updatedEntrance(w,moved),moved)
    const g=game(id===1959,save)
    assert.equal(g.door?.id,id)
    assert.ok(g.room)
    g.leave()
    assert.ok(dist(g.player,d)<4)
    assert.equal(updatedEntrance(w,{...save,interior:{...interior,name:'Другое'}}).location,save.location)
  }
})

test('Эшкинина. Два лестничных марша пешеходной арки и боковой пандус не имеют ступени в воздухе',t=>{
  let checks=0
  for(const s of [...site.flights,site.stair,site.ramp]){
    stream(s)
    for(const side of [-.35,0,.35]){
      let last=s.height
      const foot=s===site.stair?.516:0
      for(let i=1;i<=180;i++){
        const p=s.at(side,foot+i*(s.depth-foot)/180),h=w.floor(p.x,p.z)
        assert.ok(open(p,h),[s.x,i,side,h])
        assert.ok(h>=-.002&&h<=last+.002&&last-h<.096,[s.x,i,last,h])
        assert.ok(w.clearance(p.x,p.z,.264,h)-h>2.206)
        last=h
        checks++
      }
      const end=s.at(side,s.depth+.014)
      assert.ok(last<=.074&&w.floor(end.x,end.z)<.003)
    }
  }
  t.diagnostic('Положение пешехода проверено '+checks+' раз')
})

test('Под южной аркой фургон проходит по обеим полосам вплоть до перекрёстка',t=>{
  let checks=0
  for(const id of [62666,41951,41952,62661]){
    const s=w.segments[id]
    for(const dir of [-1,1])for(let i=0;i<=Math.ceil(s.len/.075);i++){
      const p=laneAt(s,Math.min(s.len,i*.075),dir)
      stream(p)
      assert.ok(lotClear(life,{variant:2},p,full),[id,i,dir,p.x,p.z])
      if(id===41951||id===41952)assert.ok(w.clearance(p.x,p.z,.49,0)>3.59)
      checks++
    }
  }
  t.diagnostic('Положение фургона проверено '+checks+' раз')
})

test('Шесть общественных входов. Подъём с улицы, вход, выход с клавиатуры и с касания',()=>{
  for(const d of shops.doors)for(const mobile of [true,false]){
    const g=game(mobile),x=d.x+d.nx*(d.stairs.depth+.413),z=d.z+d.nz*(d.stairs.depth+.413),yaw=Math.atan2(-d.nx,d.nz)
    g.travel({x,z,yaw})
    Object.assign(g.player,{x,z,yaw,car:null,ground:w.floor(x,z),speed:0})
    g.fixtures.refresh(g.player)
    for(let i=0;i<120&&dist(g.player,d)>1.07;i++){
      g.cameraYaw=yaw
      const before=g.player.ground
      g.step(mobile?1/30:1/60,{forward:1})
      assert.ok(Math.abs(g.player.ground-before)<.157)
    }
    assert.equal(g.interaction?.[2]?.id,d.id,[d.id,mobile,dist(g.player,d)])
    if(d.eshkinina76?.key==='west')(g.ui??={}).directory=door=>{
      assert.equal(door,d)
      g.visit(door,d.tenants[0])
    }
    g.action()
    assert.ok(g.room)
    Object.assign(g.player,{x:g.room.exit.x,z:g.room.exit.z,speed:0,ground:0})
    assert.equal(g.interaction[1],'exit')
    g.action()
    assert.ok(!g.room&&dist(g.player,d)<4)
  }
})

test('Сквозной проход через двор по двум маршам с движением игрока в обе стороны',()=>{
  const [a,b]=site.flights
  for(const mobile of [true,false]){
    const g=game(mobile)
    for(const [from,to]of [[a,b],[b,a]]){
      const start=from.at(0,from.depth+.784),target=to.at(0,to.depth+.695)
      const yaw=Math.atan2(-from.nx,from.nz),dt=mobile?1/30:1/60
      g.travel({...start,yaw})
      Object.assign(g.player,{...start,yaw,car:null,ground:0,speed:0})
      g.fixtures.refresh(g.player)
      let top=0
      for(let i=0;i<980&&dist(g.player,target)>.26;i++){
        g.cameraYaw=yaw
        const base=g.player.ground
        g.step(dt,{forward:1})
        top=Math.max(top,g.player.ground)
        assert.ok(Math.abs(g.player.ground-base)<.161)
      }
      assert.ok(dist(g.player,target)<.28,[mobile,from.nx,g.player.x,g.player.z])
      assert.ok(top>1&&top<1.05)
      assert.ok(g.player.ground<.011)
    }
  }
})
