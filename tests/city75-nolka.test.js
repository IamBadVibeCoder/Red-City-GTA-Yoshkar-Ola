import {directory,search} from '../src/geo/places.js'
import {test} from 'node:test'
import assert from 'node:assert/strict'
import {w,fixtures,walkers,stream,dist,open,headroom} from '../tools/city41/access-core.mjs'
import {tyreSurface} from '../src/geo/tyre-surface.js'
import {shoeSurface} from '../src/geo/shoe-surface.js'
import {lotClear,laneAt,aisleAt,parkingPath,samplePath} from '../src/life/parking-path.js'
import {insideCar} from '../src/life/math.js'
import {approachPath} from '../src/geo/walk.js'
import {Run} from '../src/run.js'
import {warmRooms} from '../src/venue-loader.js'
import {forestTile} from '../src/geo/wood.js'
import garden from '../src/geo/nolka-gardens75.json' with {type:'json'}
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

const bays=w.sites.nolka75
const residences=[5600,18967,18996,18997,19001,19002]
const entries=residences.flatMap(id=>w.buildings[id].doors.filter(d=>d.porch))
const life={world:w,cars:[],people:[],player:{hidden:true},hooks:{fixture:(...p)=>fixtures.at(...p)}}
const slots=w.parking.slice(bays.first,bays.first+bays.count)
const full=w.parking.filter(c=>c.x>793&&c.x<1125&&c.z>5025&&c.z<5320)
  .map(c=>({...c,variant:2,parked:true,uncrewed:true,speed:0}))

test('На Нольке, 2 две лестницы и два жилых этажа. Прежние номера 38, 45, 47, 49 и 51 сохранены',()=>{
  const keys=[[bays.firstDoor,bays.firstDoor+1],[8009,8010],[8011],[6542],[8012],[8013]]
  const block=directory(w)
  for(const [j,id] of residences.entries()){
    const b=w.buildings[id]
    assert.equal(b.addr,'улица Нолька, '+[2,38,45,47,49,51][j])
    assert.equal(b.porches.length,keys[j].length)
    assert.equal(b.levels,j===1?3:2)
    assert.equal(b.structure,'brick')
    for(const [k,index]of keys[j].entries()){
      const d=w.doors[index]
      assert.equal(d.b,b)
      assert.equal(d.porch.stairNo,k+1)
      assert.equal(search(block,b.addr+' подъезд '+(k+1),d)[0]?.door?.id,index)
    }
  }
  const numbered=w.buildings[5600]
  assert.equal(numbered.year,1980)
  assert.deepEqual(numbered.doors.map(d=>d.porch.i),[1,7])
  assert.deepEqual(numbered.doors.map(d=>approachPath(w,d)?.road?.id),[47696,11665])
  for(const [j,d]of numbered.doors.entries()){
    const az=(Math.atan2(d.nx,-d.nz)*180/Math.PI+360)%360
    assert.ok(Math.abs(az-[44,224][j])<.15)
    assert.ok(Math.hypot(d.porch.x-[161.853,135.391][j],d.porch.z-[4383.033,4411.728][j])<1.1)
  }
  assert.equal(w.doors[8014].b.id,18995)
  assert.equal(w.doors[1725].b.id,18997)
})

test('У лесхоза и жилых домов остаётся место для фургона даже при занятой стоянке',t=>{
  let checked=0
  for(const s of [...bays.main,...bays.lanes,w.segments[47689],w.segments[4414],w.segments[40734],w.segments[11665]]){
    const near=full.filter(c=>dist(c,s.a)<s.len+9)
    for(const dir of [-1,1])for(let n=0;n<=Math.ceil(s.len/.13);n++){
      const p=laneAt(s,Math.min(s.len,n*.13),dir)
      stream(p)
      assert.ok(lotClear(life,{variant:2},p,near),[s.id,n,dir])
      checked++
    }
  }
  for(const i of [0,1]){
    const s=bays.lanes[i]
    const t=i===0?10.18:10.47
    assert.ok(headroom(laneAt(s,t,1))>5.12&&headroom(laneAt(s,t,-1))>5.12)
  }
  t.diagnostic('Обе полосы при полной стоянке, проверок '+checked)
})

test('Все 11 мест на щебне позволяют выехать с занятой стоянки',t=>{
  assert.equal(slots.length,11)
  assert.equal(bays.groups.length,4)
  assert.equal(bays.pads.length,14)
  const all=full.filter(c=>slots.some(slot=>dist(slot,c)<.01))
  let k=0,poses=0,routes=0
  for(const row of bays.groups)for(let j=0;j<row.n;j++){
    const c=slots[k++],hit=aisleAt(w,c)
    assert.equal(hit?.s.id,row.id)
    assert.equal(!!c.parallel,row.parallel)
  }
  for(const c of all){
    const hit=aisleAt(w,c)
    assert.ok(hit)
    assert.equal(tyreSurface(w,c.x,c.z),'gravel')
    assert.equal(shoeSurface({world:w},{ground:0},c.x,c.z),'grit')
    assert.equal(w.courtSurface(c.x,c.z),'grit')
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

    assert.equal(ways,c.parallel?1:2,hit.s.id)
  }
  assert.equal(routes,17)
  assert.ok(poses>1450)
  t.diagnostic(JSON.stringify({routes,poses}))
})

test('Перед жилыми входами свободны все линии подхода',()=>{
  assert.equal(entries.length,8)
  for(const d of entries.concat([8014,1725].map(id=>w.doors[id]))){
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

test('Из двора в восемь подъездов и обратно без застреваний',t=>{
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
  assert.equal(n,16)
  t.diagnostic(JSON.stringify({n,frames}))
})

test('У дома, лесхоза и сарая полные стены и конечные координаты на обоих уровнях',()=>{
  for(const id of [...residences,18995,bays.shed.id])for(const detail of [true,false]){
    const b=w.buildings[id],g=new District(w)
    gradedBuilding(g,b,detail)
    let triangles=0
    for(const batch of g.batches.values()){
      assert.ok(batch.pos.every(Number.isFinite))
      assert.ok(batch.idx.every(k=>k>=0&&k*3<batch.pos.length))
      triangles+=batch.idx.length/3
    }
    assert.ok(triangles>38&&triangles<30000,[id,detail,triangles])
  }
})

test('Новые посадки остались за бордюрами проходов и асфальтовой стоянки',()=>{
  assert.equal(garden.tall.length,30)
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

test('Огород и отдельный сарай Нольки, 38 остаются между улицей и домом',()=>{
  const b=bays.shed
  assert.equal(w.buildings[b.id],b)
  assert.equal(b.doors.length,0)
  assert.equal(b.type,'shed')
  assert.ok(w.blocked(b.x,b.z,.376))
  const beds=w.sites.courts42.beds.filter(p=>p.kitchenGarden75)
  assert.equal(beds.length,6)
  for(const p of beds){
    assert.equal(w.floor(p.x,p.z),.134)
    assert.ok(!w.parkingLane(p.x,p.z,.8))
  }
})

test('Металлическая рама в Руэме не мешает проходу под перекладинами',()=>{
  const [rack,bars]=w.sites.recreation.filter(q=>q.court&&q.ref===75)
  assert.equal(rack.kind,'yardFrame')
  assert.equal(bars.kind,'workout')
  assert.equal(w.courtSurface(rack.x,rack.z),'stone')
  stream(rack)
  for(const k of [-1,1]){
    const d=k*rack.depth*.5
    const a={x:rack.x-rack.s*d,z:rack.z+rack.c*d}
    assert.ok(open(a)&&headroom(a)>2.1&&headroom(a)<2.21)
    assert.ok(w.blocked(a.x+rack.c*rack.width*.5,a.z+rack.s*rack.width*.5,.13))
  }
})

test('Старое сохранение на крыше Нольки, 2 безопасно возвращает игрока к подъезду',()=>{
  const b=w.buildings[5600]
  for(const d of b.doors){
    const x=d.x-d.nx*2.166,z=d.z-d.nz*2.166
    assert.ok(w.blocked(x,z,.01))
    const g=game(false,{location:{x,z,ground:9.9},high:{id:'roof_5600',below:{x:d.x+d.nx*2,z:d.z+d.nz*2,ground:0}}})
    const p=g.player
    assert.ok(!p.support&&p.ground<.4,d.id)
    assert.ok(!w.blocked(p.x,p.z,.37,p.ground),d.id)
    assert.ok(dist(p,d)<8,d.id)
  }
})
