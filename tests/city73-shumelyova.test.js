import {businessHours,weeklyStatus} from '../src/geo/opening-hours.js'
import {updatedEntrance} from '../src/room-snapshot.js'
import {directory,search} from '../src/geo/places.js'
import {test} from 'node:test'
import assert from 'node:assert/strict'
import {w,fixtures,walkers,stream,dist,open} from '../tools/city41/access-core.mjs'
import {tyreSurface} from '../src/geo/tyre-surface.js'
import {shoeSurface} from '../src/geo/shoe-surface.js'
import {lotClear,laneAt,aisleAt,parkingPath,samplePath} from '../src/life/parking-path.js'
import {insideCar} from '../src/life/math.js'
import {approachPath} from '../src/geo/walk.js'
import {Run} from '../src/run.js'
import {warmRooms} from '../src/venue-loader.js'
import {forestTile} from '../src/geo/wood.js'
import garden from '../src/geo/shumelyova-gardens73.json' with {type:'json'}
import {District} from '../src/render/buildings.js'
import {gradedBuilding} from '../src/render/grade-buildings.js'

await walkers()
await warmRooms()
const game=mobile=>{
  const g=new Run({world:w,mobile,settings:{quality:0,auto:false},hint(){},sound:{fx(){},speak(){},stopVoice(){}}})
  g.load(true,{explore:{}})
  g.day=4
  g.minutes=754
  return g
}


const bays=w.sites.shumelyova73
const residences=[7397,8942,8938,8937,13269]
const entries=residences.flatMap(id=>w.buildings[id].doors)
const life={world:w,cars:[],people:[],player:{hidden:true},hooks:{fixture:(...p)=>fixtures.at(...p)}}
const slots=w.parking.slice(bays.first,bays.first+bays.count)
const full=w.parking.filter(c=>c.x<-8220&&c.x>-8417&&c.z>440&&c.z<700)
  .map(c=>({...c,variant:2,parked:true,uncrewed:true,speed:0}))


test('Шумелёва, 24, 25 и 24А. Восстановление девяти входов и три дополнительных номера',()=>{
  const keys=[5828,bays.firstDoor,5829,5830,5824,5825,bays.firstDoor+1,5826,5827,bays.firstDoor+2,6254,6255]
  const block=directory(w)
  for(const [id,side,n] of [[8938,2,4],[8937,0,6],[13269,0,2]]){
    const b=w.buildings[id]
    assert.equal(b.doors.length,n)
    for(let i=1;i<=n;i++){
      const d=w.doors[keys.shift()]
      assert.equal(d.b,b)
      assert.equal(d.porch.i,side)
      assert.equal(d.porch.stairNo,i)
      assert.equal(search(block,b.addr+' подъезд '+i,d)[0]?.door?.id,d.id)
      assert.equal(w.steps(d.x,d.z).count,2)
      if(!d.previousPorch){
        assert.ok(d.id>=bays.firstDoor&&d.id<bays.firstDoor+3)
        continue
      }
      const pos={...d.previousPorch},s={cash:1293,location:pos,interior:{type:'residential',id:d.id,...pos}}
      const restored=updatedEntrance(w,s)
      assert.equal(restored.cash,1293)
      assert.equal(restored.interior.id,d.id)
      assert.ok(dist(restored.interior,d)<2)
      assert.equal(updatedEntrance(w,restored),restored)
      const outside={...s,interior:null}
      assert.equal(updatedEntrance(w,outside),outside)
    }
  }
  assert.equal(keys.length,0)
})

test('У дома 22 сохраняется проезд от улицы до двора и заезд в тупик со стоянкой',t=>{
  const {head,tail,aisle}=bays
  assert.equal(tail,w.segments[23720])
  assert.equal(head.a,w.nodes[23255])
  assert.equal(tail.b,w.nodes[23256])
  assert.equal(head.b,tail.a)
  assert.equal(aisle.a,head.b)
  assert.equal(aisle.b.links.length,1)
  let checked=0
  for(const id of [23720,23721,23722,23723,23724,23725,23726,23727,23728,42418,42419,
    68920,68921,68922,68923,68924,head.id,aisle.id]){
    const s=w.segments[id],near=full.filter(c=>dist(c,s.a)<s.len+9)
    for(const dir of [-1,1])for(let n=0;n<=Math.ceil(s.len/.13);n++){
      const p=laneAt(s,Math.min(s.len,n*.13),dir)
      stream(p)
      assert.ok(lotClear(life,{variant:2},p,near),[id,n,dir])
      checked++
    }
  }
  assert.equal(checked,9702)
  t.diagnostic('Обе полосы при полной стоянке, проверок '+checked)
})


test('Шумелёва, 22–25А. Все 27 мест имеют асфальт и свободный выезд при полной стоянке',t=>{
  assert.equal(slots.length,24)
  assert.equal(full.length,27)
  const all=full
  let k=0,poses=0,routes=0
  for(const row of bays.groups)for(let j=0;j<row.n;j++){
    const c=slots[k++],hit=aisleAt(w,c)
    assert.equal(hit?.s.id,row.id)
    assert.equal(!!c.parallel,!!row.parallel)
  }
  for(const c of all){
    const hit=aisleAt(w,c)
    assert.ok(hit)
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
    // The first historical bay at the raised pipes has a single exit before
    // the junction. Parallel spaces also leave along their own lane.
    const short=hit.s.id===42418&&hit.t>111
    assert.equal(ways,c.parallel||short?1:2,hit.s.id)
  }
  assert.equal(routes,53)
  assert.ok(poses>4800)
  t.diagnostic(JSON.stringify({routes,poses}))
})

test('Перед жилыми входами свободны все линии подхода',()=>{
  assert.equal(entries.length,22)
  for(const d of entries){
    const a=approachPath(w,d)
    assert.ok(a?.path?.length>=2,d.id)
    for(let i=1;i<a.path.length;i++){
      const p=a.path[i-1],q=a.path[i],n=Math.ceil(dist(p,q)/.1)
      for(let j=0;j<=n;j++){
        const t=j/Math.max(1,n),point={x:p.x+t*(q.x-p.x),z:p.z+t*(q.z-p.z)}
        for(const c of full)assert.ok(!insideCar(point,c,.394),[d.id,j])
      }
    }
  }
})

test('Из двора в 22 подъезда и обратно без застреваний',t=>{
  let frames=0,n=0
  for(const d of entries.filter(d=>d.porch))for(const mobile of [false,true]){
    const g=game(mobile),p=g.player,dt=mobile?1/30:1/60
    const stair=w.steps(d.x,d.z)
    const at=v=>stair.at(0,v)
    const start=at(3.98),goal=at(1.07)
    Object.assign(p,start,{speed:0,ground:w.floor(start.x,start.z)})
    const go=target=>{
      for(let i=0;i<220&&dist(p,target)>.146;i++){
        const before=p.ground
        g.cameraYaw=Math.atan2(target.x-p.x,p.z-target.z)
        g.step(dt,mobile?{forward:.83,runBlend:.21}:{forward:1})
        frames++
        assert.ok(!p.climb&&!p.y&&Math.abs(before-p.ground)<.146,d.id+' шаг '+i)
      }
      assert.ok(dist(p,target)<.16,d.id+' '+[p.x,p.z,p.ground])
    }
    go(goal)
    assert.equal(g.interaction?.[2]?.id,d.id)
    g.action()
    assert.equal(g.door?.id,d.id)
    assert.equal(g.room.home.level,1)
    g.leave()
    go(start)
    n++
  }
  assert.equal(n,44)
  t.diagnostic(JSON.stringify({n,frames}))
})


test('Оба режима детализации оставляют все номера подъездов при приближении',()=>{
  for(const id of residences)for(const detail of [true,false]){
    const b=w.buildings[id],g=new District(w)
    gradedBuilding(g,b,detail)
    let triangles=0
    for(const batch of g.batches.values()){
      assert.ok(batch.pos.every(Number.isFinite))
      assert.ok(batch.idx.every(k=>k>=0&&k*3<batch.pos.length))
      triangles+=batch.idx.length/3
    }
    assert.ok(triangles>90&&triangles<30000,[id,detail,triangles])
    if(detail&&b.shumelyova73)for(const d of b.doors.filter(d=>d.porch))
      assert.ok(g.signs.some(a=>a[0]==='ПОДЪЕЗД '+d.porch.stairNo),[id,d.id])
  }
})


test('Все 42 растения остались за бордюрами проходов и асфальтовой стоянки',()=>{
  assert.equal(garden.tall.length,42)
  const patches=new Map()
  for(const [id,x,z,h,kind] of garden.tall){
    const tx=Math.floor(x/128),tz=Math.floor(z/128),k=tx+','+tz
    if(!patches.has(k))patches.set(k,forestTile(w,tx,tz))
    const tile=patches.get(k)
    const p=(h>0?tile.plants:tile.gardens).find(q=>q.x===x&&q.z===z&&q.site==='planted')
    assert.equal(p?.kind,kind,[id,x,z])
    assert.equal(w.courtSurface(x,z,.64),null,[id,x,z])
  }
})

test('Парикмахерская №22А. Вход на западной стене, проход вдоль автомата и короткая суббота',()=>{
  const {salon:d,kiosk:b}=bays
  assert.ok(d&&d.b===b)
  assert.equal(w.salon73.length,1)
  assert.equal(d.tenants[0],w.salon73[0])
  assert.equal(w.doors[d.id],d)
  assert.equal(b.plot,undefined)
  assert.ok(Math.hypot(d.x+8312.65,d.z-482.59)<.001)
  assert.ok(d.nx<-.99&&d.nz<0)
  assert.equal(d.tenants[0].type,'hairdresser')
  const h=businessHours(d.tenants[0])
  assert.equal(h.listed,true)
  for(const [day,time,expected]of [[3,539,false],[3,540,true],[0,1139,true],[0,1140,false],
    [1,539,false],[1,959,true],[1,960,false],[2,770,false]]){
    assert.equal(weeklyStatus(h.lines,day,time).open,expected,[day,time])
  }
  const f=b.waterKiosk73
  assert.ok(w.blocked(f.x,f.z,.341))
  for(const dir of [-1,1])for(let n=-17;n<=17;n++){
    const p=f.at(n*.1,1.29*dir)
    stream(p)
    assert.ok(open(p,0),[n,dir])
  }
  const approach=approachPath(w,d)
  assert.equal(approach.road.id,23736)
  const g=game(false),p=g.player
  Object.assign(p,approach.path[0],{speed:0,ground:0})
  g.cameraYaw=Math.atan2(-d.nx,d.nz)
  g.step(1/60,{})
  assert.equal(g.interaction?.[2]?.id,d.id)
  g.action()
  assert.equal(g.door?.id,d.id)
  assert.ok(g.room&&!g.room.blocked(g.room.start.x,g.room.start.z,.36))
  const r=g.room
  assert.ok(r.profile.compact&&r.waiting[0].styleVisitor)
  assert.equal(r.visitors.filter(n=>n.job==='barber').length,1)
  assert.ok(Math.abs(r.visitors.find(n=>n.job==='barber').x)>1)
  for(const a of [r.objects[0],r.mirror.pose,r.counter,r.exit]){
    for(let i=0;i<=60;i++){
      const t=i/60
      assert.ok(!r.blocked(r.start.x*(1-t)+a.x*t,r.start.z*(1-t)+a.z*t,.36))
    }
  }
  g.leave()
  assert.ok(!g.door&&dist(p,d)<2.321)
})

test('Переход у дома 25А соединён с тротуаром и свободен между двумя знаками',()=>{
  const {crossing:c,street}=bays,s=w.segments[68923]
  stream(c)
  const signs=Array.from(fixtures.objects.values()).filter(f=>f.signal===c)
  assert.equal(signs.length,2)
  assert.ok(w.crossings.includes(c))
  assert.ok(s.kerbAccess.some(([side,from,to])=>side===1&&from<31.25&&to>34))
  for(const p of [street.pole,street.foot,street.lamp,street.sign])
    assert.ok(w.blocked(p.x,p.z,.12))
  for(const side of [-.54,0,.54])for(let n=-60;n<=151;n++){
    const d=n*.1,t=side-Math.max(0,d-5)*.601
    const p={x:c.x-d*s.dz+t*s.dx,z:c.z+d*s.dx+t*s.dz}
    stream(p)
    assert.ok(open(p,0),[n,side])
    if(n>=31&&n<=148)assert.equal(w.courtSurface(p.x,p.z),'stone')
    for(const slot of full)assert.ok(!insideCar(p,slot,.394))
  }
})
