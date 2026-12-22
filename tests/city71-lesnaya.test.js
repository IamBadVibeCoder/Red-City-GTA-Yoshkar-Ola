import {test} from 'node:test'
import assert from 'node:assert/strict'
import {w,fixtures,walkers,stream,dist} from '../tools/city41/access-core.mjs'
import {tyreSurface} from '../src/geo/tyre-surface.js'
import {shoeSurface} from '../src/geo/shoe-surface.js'
import {lotClear,laneAt,aisleAt,parkingPath,samplePath} from '../src/life/parking-path.js'
import {insideCar} from '../src/life/math.js'
import {approachPath} from '../src/geo/walk.js'

import {Run} from '../src/run.js'
import {warmRooms} from '../src/venue-loader.js'
import {edge} from '../src/geo/blocks.js'
import {forestTile} from '../src/geo/wood.js'
import garden from '../src/geo/lesnaya-gardens71.json' with {type:'json'}
import {District} from '../src/render/buildings.js'
import {gradedBuilding} from '../src/render/grade-buildings.js'

await walkers()
await warmRooms()
const game=(mobile,saved={})=>{
  const g=new Run({world:w,mobile,settings:{quality:0,auto:false},hint(){},sound:{fx(){},speak(){},stopVoice(){}}})
  g.load(true,{explore:saved})
  g.day=4
  g.minutes=754
  return g
}

const bays=w.sites.lesnayaBays71,house=w.sites.house71,mos=w.sites.mosolova71
const residences=[16931,16932,16933]
const entries=residences.flatMap(id=>w.buildings[id].doors)
const life={world:w,cars:[],people:[],player:{hidden:true},hooks:{fixture:(...p)=>fixtures.at(...p)}}
const slots=w.parking.slice(bays.first,bays.first+bays.count)
const full=w.parking.filter(c=>c.x<-8100&&c.x>-8700&&c.z>40&&c.z<600)
  .map(c=>({...c,variant:2,parked:true,uncrewed:true,speed:0}))

test('За Мосолова, 4–7 можно доехать до всех четырёх рядов гаражей с Лесной',()=>{
  const {aisle,units}=mos,turn=w.segments[40008].b
  assert.equal(aisle.length,3)
  assert.equal(aisle[0].a,turn)
  assert.equal(turn,w.segments[40009].a)
  assert.equal(aisle[1].a,aisle[0].b)
  assert.equal(aisle[2].a,aisle[1].b)
  assert.deepEqual(aisle[2].b.links,[aisle[2]])
  assert.ok(Math.abs(aisle.reduce((s,p)=>s+p.len,0)-213.08)<.01)
  assert.equal(mos.shed.levels,1)
  assert.deepEqual(units.map(b=>[b.id,b.garages71.n]),[[10439,10],[10397,13],[10377,11],[10423,12]])
  for(const s of aisle){
    assert.equal(s.r.width,4.54)
    assert.equal(tyreSurface(w,s.b.x,s.b.z),'gravel')
    assert.equal(shoeSurface({world:w},{ground:0},s.b.x,s.b.z),'grit')
  }
  for(const b of units){
    const {i,n}=b.garages71,e=edge(b.p,i)
    assert.equal(b.levels,1)
    for(let j=0;j<n;j++)for(let v=.84;v<7.7;v+=.15){
      const p=e.point(e.length*(j+.5)/n,v)
      stream(p)
      assert.ok(!w.blocked(p.x,p.z,.47)&&!fixtures.at(p.x,p.z,.41),[b.id,j,v])
    }
  }
})

test('Оба направления доступны для фургона при полной стоянке',t=>{
  let checked=0
  for(const s of [...mos.aisle,...[40008,40009,40001,40002,40003,40004,40005,
    47097,47098,47099,47100,40010,40011,23748,39973].map(id=>w.segments[id])]){
    const near=full.filter(c=>dist(c,s.a)<s.len+9)
    for(const dir of [-1,1])for(let n=0;n<=Math.ceil(s.len/.13);n++){
      const p=laneAt(s,Math.min(s.len,n*.13),dir)
      stream(p)
      assert.ok(lotClear(life,{variant:2},p,near),[s.id,n,dir])
      checked++
    }
  }
  assert.equal(checked,13776)
  t.diagnostic('Обе полосы при полной стоянке, проверок '+checked)
})

test('Лесная, 11, 13 и 15. Стоянки открыты к проездам и свободны перед подъездами',t=>{
  assert.equal(slots.length,35)
  assert.deepEqual(bays.groups.map(r=>[r.house,r.id,r.n]),[
    [16931,40001,5],[16931,40003,4],[16931,40003,6],[16933,47097,2],
    [16933,47098,6],[16933,47098,7],[16933,47098,1],[16932,47100,4]])
  let k=0,poses=0
  for(const {n,id}of bays.groups)for(let j=0;j<n;j++,k++){
    const slot=slots[k],car=full.find(c=>dist(c,slot)<.01)
    const hit=aisleAt(w,car)
    assert.equal(hit?.s.id,id)
    assert.equal(tyreSurface(w,car.x,car.z),'paved')
    assert.equal(shoeSurface({world:w},{ground:0},car.x,car.z),'tar')
    const near=full.filter(c=>c!==car)
    stream(car)
    for(const dir of [-1,1]){
      const route=parkingPath(car,hit,dir)
      assert.ok(route,[k,id,dir])
      const steps=Math.ceil(route.length/.11)
      for(let i=0;i<=steps;i++){
        const point=samplePath(route.path,i/steps*route.length)
        assert.ok(lotClear(life,car,point,near),[id,k,dir,i])
        poses++
      }
    }
  }
  let paths=0
  for(const id of entries.map(d=>d.id)){
    const d=w.doors[id],a=approachPath(w,d)
    assert.ok(a?.path?.length>=2,id)
    for(const p of a.path)for(const car of full)assert.ok(!insideCar(p,car,.394),id)
    paths++
  }
  assert.equal(paths,14)
  assert.ok(poses>7000)
  t.diagnostic('Пробы въезда и выезда на занятых рядах '+poses)
})


test('Во всех четырнадцати подъездах те же дома, номера и высота ступеней',()=>{
  for(const [id,year,keys,steps]of [[16931,2016,[7828,7829,6503,7830,6504,6505],6],
    [16932,2017,[6506,7831,6507,6508],5],[16933,2017,[6509,7832,6510,6511],5]]){
    const b=w.buildings[id]
    assert.equal(b.structure,'brick')
    assert.equal(b.year,year)
    assert.equal(b.levels,5)
    assert.equal(b.doors.length,keys.length)
    for(const [i,key]of keys.entries()){
      const d=w.doors[key],s=w.steps(d.x,d.z)
      assert.equal(d.b,b)
      assert.equal(d.porch.stairNo,i+1)
      assert.equal(s.count,steps)
      assert.equal(d.theme,'residential')
    }
  }
})

test('Сохранения с коротким крыльцом в доме 11 остаются в своём подъезде',()=>{
  for(const id of [7828,7829]){
    const d=w.doors[id],location={x:d.x,z:d.z,yaw:.33}
    const interior={id,name:'Подъезд',type:'residential',x:d.x,z:d.z}
    for(const mobile of [false,true]){
      const g=game(mobile,{location,interior,view:.33})
      assert.equal(g.door?.id,id)
      assert.equal(g.room?.home?.level,1)
      g.save()
      const current=JSON.parse(JSON.stringify(g.runs.explore))
      assert.equal(current.interior.id,id)
      const next=game(mobile,current)
      assert.equal(next.door?.id,id)
      next.leave()
      assert.equal(next.room,null)
      assert.ok(dist(next.player,d)<3.5)
      assert.ok(!w.blocked(next.player.x,next.player.z,.362,next.player.ground))
      g.leave()
    }
  }
})

test('Из двора в четырнадцать подъездов и обратно без застреваний',t=>{
  let frames=0,n=0
  for(const d of entries)for(const mobile of [false,true]){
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
  assert.equal(n,28)
  t.diagnostic(JSON.stringify({n,frames}))
})


test('Лесная, 6. Калитка и въезд под арочный навес открываются отдельно',()=>{
  const b=w.buildings[16930]
  assert.equal(b.doors.length,0)
  assert.equal(b.levels,2)
  assert.equal(house.porch.stairs.count,7)
  assert.equal(house.porch.stairs.height,1.05)
  assert.equal(house.posts.length,4)
  for(const p of house.posts)assert.ok(w.blocked(p.x,p.z,.17))
  for(let j=0;j<6;j++){
    const p=house.frame.at(9.539+(j+.5)*.716,3.8)
    const y=2.525+Math.sin((j+.5)*Math.PI/6)*.546
    assert.ok(w.solid(p.x,y,p.z))
    assert.ok(!w.solid(p.x,2.14,p.z))
  }
  for(const u of [7.08,11.69])for(let d=.96;d<12;d+=.14){
    const p=house.frame.at(u,d)
    stream(p)
    assert.ok(!w.blocked(p.x,p.z,.44)&&!fixtures.at(p.x,p.z,.402),[u,d])
  }
})

test('У площадок стоят светильники и контейнеры, все посадки сохранились',()=>{
  assert.equal(bays.carts.length,4)
  assert.equal(bays.lamps.length,3)
  assert.equal(w.sites.courts42.beds.filter(p=>p.lesnaya71).length,3)
  const play=w.sites.recreation.filter(t=>t.court&&t.ref===71&&t.area===-2)
  assert.deepEqual(play.map(c=>c.kind),['sand','arcLadder','tower','climb','workout','workout'])
  const plants=[],shrubs=[]
  for(let u=-68;u<=-64;u++)for(let v=0;v<=4;v++){
    const tile=forestTile(w,u,v)
    plants.push(...tile.plants)
    shrubs.push(...tile.gardens)
  }
  assert.equal(garden.tall.length,147)
  for(const [id,x,z,h,kind]of garden.tall)
    assert.ok((h>0?plants:shrubs).some(p=>p.x===x&&p.z===z&&p.kind===kind&&p.site==='planted'),[id,x,z])
})

test('Оба режима детализации оставляют все номера подъездов при приближении',()=>{
  for(const id of [...residences,16930,10389,...mos.units.map(b=>b.id)])for(const detail of [true,false]){
    const b=w.buildings[id],g=new District(w)
    gradedBuilding(g,b,detail)
    let triangles=0
    for(const batch of g.batches.values()){
      assert.ok(batch.pos.every(Number.isFinite))
      assert.ok(batch.idx.every(k=>k>=0&&k*3<batch.pos.length))
      triangles+=batch.idx.length/3
    }
    assert.ok(triangles>90&&triangles<30000,[id,detail,triangles])
    if(detail&&b.lesnaya71)for(const d of b.doors)
      assert.ok(g.signs.some(a=>a[0]==='ПОДЪЕЗД '+d.porch.stairNo),[id,d.id])
  }
})
