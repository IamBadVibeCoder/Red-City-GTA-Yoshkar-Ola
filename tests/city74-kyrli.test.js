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
const site=w.sites.kyrli74,bays=w.sites.kyrliKerb74
const entries=site.houses.flatMap(b=>b.doors)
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

test('Кырли 28А, 32 и 40. Нумерация по дворам и перенос всех старых жилых ключей',()=>{
  let fresh=0,transfers=0
  for(const [id,side,keys]of [[1175,3,[4792,site.first,4793,4794,site.first+1,4795]],
    [1014,1,[4438,site.first+2,4439,4440]],[1110,1,[4638,site.first+3,4639,4640,site.first+4,4641]]]){
    const b=w.buildings[id]
    assert.equal(b.doors.length,keys.length)
    for(const [i,key]of keys.entries()){
      const d=w.doors[key]
      assert.equal(d.b,b)
      assert.equal(d.porch.stairNo,i+1)
      assert.equal(d.porch.i,side)
      assert.equal(w.steps(d.x,d.z).count,1)
      if(!d.previousPorch){
        assert.ok(key>=site.first&&key<site.first+5)
        fresh++
        continue
      }
      const point={...d.previousPorch}
      const saved={cash:5563,location:point,interior:{type:'residential',id:key,...point}}
      const restored=updatedEntrance(w,saved)
      assert.equal(restored.cash,5563)
      assert.equal(restored.interior.id,key)
      // Saves within the two-metre tolerance stay at their former point.
      if(dist(d,point)<2)assert.equal(restored,saved)
      else assert.ok(dist(restored.interior,d)<.002)
      const g=game(i%2===0,saved)
      assert.equal(g.door?.id,key)
      assert.equal(g.room.home.level,1)
      g.leave()
      assert.ok(dist(g.player,d)<4)
      assert.equal(updatedEntrance(w,restored),restored)
      const outside={...saved,interior:null}
      assert.equal(updatedEntrance(w,outside),outside)
      transfers++
    }
  }
  assert.equal(fresh,5)
  assert.equal(transfers,11)
  assert.equal(site.doors.length,16)
})

test('Колокольчик. Восточный вход, пять ступеней и подхват прежней двери 159',()=>{
  const d=site.daycare,t=d.tenants[0]
  assert.equal(d.id,159)
  assert.equal(t.type,'kindergarten')
  assert.equal(businessHours(t).rule,'Mo-Fr 07:30-18:00')
  assert.ok(dist(d,edge(d.b.p,1).point(5.11))<.002)
  assert.equal(d.stairs.count,5)
  assert.equal(d.stairs.height,.747)
  const old={x:-3406.643,z:-584.802}
  const interior={...old,id:159,type:'kindergarten',name:'Детский сад № 67 «Колокольчик»'}
  const saved={money:693,location:old,interior}
  const restored=updatedEntrance(w,saved)
  assert.equal(restored.money,693)
  assert.equal(restored.interior.id,159)
  const g=game(true,saved)
  assert.equal(g.door?.id,159)
  assert.ok(g.room)
  assert.ok(dist(restored.interior,d)<.002)
  assert.equal(updatedEntrance(w,restored),restored)
  assert.equal(updatedEntrance(w,{...saved,interior:{...interior,name:'Другое'}}).location,old)
  assert.ok(w.sites.recreation.some(p=>p.kind==='swing'&&p.x===-3226.07&&p.z===-618.51))
})

test('Кырли 28А. Пять параллельных мест у площадки и две полосы проезда при полной стоянке',t=>{
  assert.equal(full.length,5)
  const s=w.segments[82404]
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

test('Все 24 входа. Прямой подход и по 35 см по сторонам при полной стоянке',t=>{
  let checks=0
  assert.equal(entries.length,24)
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

test('Все шесть корпусов, оба уровня детализации и головы на крыльце',()=>{
  assert.equal(site.houses.length,6)
  for(const b of site.houses){
    for(const detail of [false,true]){
      const group=new District(w)
      gradedBuilding(group,b,detail)
      assert.ok(group.batches.get('district').pos.length>700)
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

test('С двух типов управления входим с улицы в детский сад и выходим обратно',()=>{
  const d=site.daycare
  for(const mobile of [true,false]){
    const g=game(mobile),x=d.x+d.nx*3.494,z=d.z+d.nz*3.494,yaw=Math.atan2(-d.nx,d.nz)
    g.travel({x,z,yaw})
    Object.assign(g.player,{x,z,yaw,car:null,ground:w.floor(x,z),speed:0})
    g.fixtures.refresh(g.player)
    for(let i=0;i<120&&dist(g.player,d)>1.07;i++){
      g.cameraYaw=yaw
      const before=g.player.ground
      g.step(mobile?1/30:1/60,{forward:1})
      assert.ok(Math.abs(g.player.ground-before)<.157)
    }
    assert.equal(g.interaction?.[2]?.id,d.id)
    g.action()
    assert.ok(g.room)
    Object.assign(g.player,{x:g.room.exit.x,z:g.room.exit.z,speed:0,ground:0})
    assert.equal(g.interaction[1],'exit')
    g.action()
    assert.ok(!g.room&&dist(g.player,d)<4)
  }
})
