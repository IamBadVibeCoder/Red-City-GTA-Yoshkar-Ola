import {test} from 'node:test'
import assert from 'node:assert/strict'
import {w,fixtures,walkers,stream,dist,open} from '../tools/city41/access-core.mjs'
import {updatedEntrance} from '../src/room-snapshot.js'
import {businessHours} from '../src/geo/opening-hours.js'
import {edge} from '../src/geo/blocks.js'
import {approachPath,lay} from '../src/geo/walk.js'
import {lotClear,laneAt,aisleAt,parkingPath,samplePath} from '../src/life/parking-path.js'
import {insideCar} from '../src/life/math.js'
import {District} from '../src/render/buildings.js'
import {gradedBuilding} from '../src/render/grade-buildings.js'
import {Run} from '../src/run.js'
import {warmRooms} from '../src/venue-loader.js'

await walkers()
await warmRooms()
const site=w.sites.eshkinina76,bays=w.sites.eshkininaParking76
const entries=[...site.doors,...site.homes]
const life={world:w,cars:[],people:[],player:{hidden:true},hooks:{fixture:(...p)=>fixtures.at(...p)}}
const slots=w.parking.slice(bays.first,bays.first+bays.count)
const full=slots.map(c=>({...c,variant:2,parked:true,uncrewed:true,speed:0}))
const game=(mobile,saved={})=>{
  const g=new Run({world:w,mobile,settings:{quality:0,auto:false},hint(){},sound:{fx(){},speak(){},stopVoice(){}}})
  g.load(true,{explore:saved})
  g.day=4
  g.minutes=657
  return g
}

test('Эшкинина, 3. Четыре парковочных места напротив офисной пристройки и две полосы проезда при полной стоянке',t=>{
  assert.equal(full.length,4)
  const s=w.segments[23609]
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

test('Все 16 входов. Прямой подход и по 35 см по сторонам при полной стоянке',t=>{
  let checks=0
  assert.equal(entries.length,16)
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

test('Эшкинина, 6. Пять подъездов со стороны двора и новые входы без изменения ранних номеров',()=>{
  assert.equal(site.first,9489)
  assert.deepEqual(site.homes.map(d=>d.id),[6771,6772,6773,6774,9491])
  assert.deepEqual(entries.filter(d=>d.id>=site.first).map(d=>d.id).sort(),[9489,9490,9491,9492,9493,9494])
  assert.equal(w.eshkinina76.length,22)
  for(const [j,d]of site.homes.entries()){
    const b=d.b
    assert.deepEqual([b.year,b.levels,b.structure],[1978,9,'panel'])
    assert.equal(d.porch.stairNo,j+1)
    assert.equal(d.porch.i,j<3?6:5)
    assert.equal(d.porch.u,[13.65,38.95,64.23,9.33,29.67][j])
    const e=edge(b.p,d.porch.i)
    assert.ok(dist(d,e.point(d.porch.u,.956))<.001)
    assert.ok(d.nx>.9&&d.nz>.24)
    assert.equal(!!d.previousPorch,j<4)
    assert.equal(w.steps(d.x,d.z).porch,d.porch)
  }
  for(const d of site.doors){
    assert.ok(d.tenants.length>0&&d.eshkinina76)
    const {i,u}=d.eshkinina76
    assert.ok(dist(d,edge(d.b.p,i).point(u))<.003,d.id)
    for(const t of d.tenants){
      assert.equal(t.building,d.b.id)
      if(!['Триест','Супер звезда','Hair Room'].includes(t.name))assert.ok(businessHours(t).listed,t.name)
    }
  }
  assert.equal(site.gates.gallery.alternate,1957)
  assert.equal(site.gates.gallery.shop41,site.gates.cosmetic.shop41)
  assert.equal(site.gates.gallery.stairs.at,site.gates.magnit.stairs.at)
  for(const d of [site.gates.gallery,site.gates.magnit])
    assert.ok(dist(d,d.stairs.at(d.stairs.approach,0))<.001)
})

test('У почты на Эшкинина не прерываются оба марша прохода во двор. Боковая дверь выходит на площадку',t=>{
  let checks=0
  assert.equal(site.flights.length,2)
  for(const s of site.flights){
    stream(s)
    for(const side of [-.35,0,.35]){
      let last=s.height
      for(let i=1;i<=200;i++){
        const p=s.at(side,i*s.depth/200),h=w.floor(p.x,p.z)
        assert.ok(open(p,h),[s.x,i,side,h])
        assert.ok(h>=-.002&&h<=last+.002&&last-h<.116,[s.x,i,last,h])
        assert.ok(w.clearance(p.x,p.z,.264,h)-h>2.206)
        last=h
        checks++
      }
      const end=s.at(side,s.depth+.024)
      assert.ok(last<=.074&&w.floor(end.x,end.z)<.003)
    }
    for(let i=0;i<s.count;i++){
      const v=s.start+(i+.5)*(s.depth-s.start)/s.count,p=s.at(0,v)
      assert.ok(Math.abs(w.floor(p.x,p.z)-s.height*(1-i/s.count))<.002)
    }
  }
  const d=site.gates.vet
  // At this angled entrance the true walking axis differs from the exit
  // direction, so a clear doorway alone does not ensure shoulder room.
  for(const {path} of [lay(w,d),approachPath(w,d)]){
    for(let i=1;i<path.length;i++){
      const a=path[i-1],b=path[i],gap=dist(a,b)
      if(gap<.001)continue
      const rx=(a.z-b.z)/gap,rz=(b.x-a.x)/gap,n=Math.ceil(gap/.09)
      for(let j=0;j<=n;j++)for(const r of [-.35,0,.35]){
        const x=a.x+(b.x-a.x)*j/n,z=a.z+(b.z-a.z)*j/n
        assert.ok(open({x:x+rx*r,z:z+rz*r},w.floor(x,z)),[d.id,i,j,r])
        checks++
      }
    }
  }
  for(const v of [.88,1.12,1.44,2]){
    const x=d.x+d.nx*v,z=d.z+d.nz*v
    assert.ok(!w.blocked(x,z,.457))
    assert.ok(Math.abs(w.floor(x,z)-1.022)<.002)
  }
  t.diagnostic('Положение пешехода проверено '+checks+' раз')
})

test('Дворовая полоса и арка у дома 6 остаются проезжими для фургона',t=>{
  let checks=0
  for(const id of [23611,23612,23613,1250,41954,41953,23631,79037,79038,79039,79040]){
    const s=w.segments[id]
    for(const dir of [-1,1])for(let i=0;i<=Math.ceil(s.len/.089);i++){
      const p=laneAt(s,Math.min(s.len,i*.089),dir)
      stream(p)
      assert.ok(lotClear(life,{variant:2},p,full),[id,i,dir,p.x,p.z])
      if(id===41954)assert.ok(w.clearance(p.x,p.z,.48,0)>3.59)
      checks++
    }
  }
  t.diagnostic('Положение фургона проверено '+checks+' раз')
})

test('Проёмы, остекление, вывески и габариты подъездов не пропадают в отдельных секциях',()=>{
  const signs=[]
  for(const id of [23571,23572,23573,23574,23575,23579,23581])for(const detail of [false,true]){
    const group=new District(w)
    gradedBuilding(group,w.buildings[id],detail)
    for(const batch of group.batches.values()){
      assert.ok(batch.pos.every(Number.isFinite),[id,detail])
      assert.ok(batch.idx.every(n=>n>=0&&n*3<batch.pos.length),[id,detail])
    }
    if(detail)signs.push(...group.signs.map(s=>s[0]))
  }
  for(const name of ['ВХОД 1','ВХОД 2','АРЕНДА','ПОЧТА РОССИИ','М.Косметик','Красное&Белое',
    'ЛОХМАТЫЕ ЛАПЫ','РЕМОНТ ОБУВИ','СТУДИЯ КРАСОТЫ ИНДИГО','АПТЕКА','МАКСАВИТ','ЭМГУДО','МАГНИТ','Восход-Мари','Konica'])
    assert.ok(signs.includes(name),name)
})

test('Сохранения трёх переехавших входов открывают те же предприятия, включая оба прежних имени косметического магазина',()=>{
  for(const [id,x,z,name,type]of [
    [1955,1106.702,414.568,'Почтовое отделение №33','post_office'],
    [1956,1087.862,466.631,'Магнит','supermarket'],
    [1956,1087.862,466.631,'Максавит','pharmacy'],
    [1957,1089.127,476.66,'М.Косметик','cosmetics'],
    [1957,1089.127,476.66,'Магнит Косметик','cosmetics']
  ]){
    const d=w.doors[id],interior={id,x,z,type,name},save={location:{x,z},interior,money:632}
    const moved=updatedEntrance(w,save)
    assert.equal(moved.money,632)
    assert.ok(dist(moved.interior,d)<.002)
    assert.equal(updatedEntrance(w,moved),moved)
    const g=game(id===1956,save)
    assert.equal(g.door?.id,id)
    assert.equal(g.tenant?.name,id===1957?'М.Косметик':name)
    assert.ok(g.room)
    g.leave()
    assert.ok(dist(g.player,d)<4)
    assert.equal(updatedEntrance(w,{...save,interior:{...interior,name:'Другое'}}).location,save.location)
  }
})

test('От уличного входа через выбор офиса в нужный зал, к стойке и на улицу',t=>{
  let checks=0
  const codes=new Map()
  for(const mobile of [false,true]){
    const g=game(mobile)
    for(const d of site.doors)for(const tenant of d.tenants){
      const label=[d.id,tenant.name,mobile]
      const yaw=Math.atan2(-d.nx,d.nz),depth=(d.stairs?.depth??1.07)+.68
      const x=d.x+depth*d.nx,z=d.z+depth*d.nz
      g.travel({x,z,yaw})
      Object.assign(g.player,{x,z,yaw,speed:0,car:null,ground:w.floor(x,z)})
      g.fixtures.refresh(g.player)
      for(let j=0;j<175&&dist(g.player,d)>1.03;j++){
        const before=g.player.ground
        g.cameraYaw=yaw
        g.step(mobile?1/30:1/60,{forward:1})
        assert.ok(Math.abs(g.player.ground-before)<.171,label)
      }
      assert.equal(g.interaction?.[2]?.id,d.id,label)
      let chosen=false
      g.ui={exits:()=>{
        assert.equal(tenant.name,'М.Косметик')
        assert.equal(g.otherExit.id,d.id===1957?7728:1957)
        g.leave(true,false,d)
      },directory:door=>{
        assert.equal(door,d)
        chosen=true
        g.visit(door,tenant)
      }}
      g.action()
      assert.equal(chosen,d.tenants.length>1,label)
      assert.equal(g.tenant,tenant,label)
      const r=g.room
      assert.ok(r&&!r.blocked(g.player.x,g.player.z,.292,0),label)
      codes.set(tenant.name,r.profile?.code)
      for(let n=0;n<=45;n++){
        const q=n/45,x=r.exit.x*(1-q)+r.counter.x*q,z=r.exit.z*(1-q)+r.counter.z*q
        assert.ok(!r.blocked(x,z,.276,0),[...label,x,z])
      }
      Object.assign(g.player,{x:r.exit.x,z:r.exit.z,speed:0,ground:0})
      assert.equal(g.interaction[1],'exit',label)
      g.action()
      assert.ok(!g.room&&dist(g.player,d)<4,label)
      checks++
    }
  }
  for(const [name,code]of Object.entries({'Индиго':'indigo76','Бали':'bali76','Гладкое место':'smooth76','Ремонт обуви':'cobbler76',
    'Восход-Мари':'papers76',Konica:'konica76','Почтовое отделение №33':'424033',Wildberries:'424033'}))assert.equal(codes.get(name),code,name)
  t.diagnostic('Проверено '+checks+' входов и выходов')
})

test('Игрок поднимается со двора Эшкинина, 6, выходит к фотостудии и возвращается',()=>{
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
      assert.ok(Math.abs(top-1.022)<.002)
      assert.ok(g.player.ground<.011)
    }
  }
})
