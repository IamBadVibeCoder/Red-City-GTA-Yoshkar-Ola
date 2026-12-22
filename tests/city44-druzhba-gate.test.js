import test from 'node:test'
import assert from 'node:assert/strict'
import {World,dist,along} from '../src/geo/index.js'
import {druzhbaArch,gateAxis,gateDepth,gateSill,gymAxis} from '../src/geo/druzhba-gate44.js'
import {forestTile,trackWood} from '../src/geo/wood.js'
import {approachPath} from '../src/geo/walk.js'
import {businessHours,venueHours} from '../src/geo/opening-hours.js'
import {directory,search,targetFor} from '../src/geo/places.js'
import {Fixtures} from '../src/destruction.js'
import {Run} from '../src/run.js'
import {updatedEntrance} from '../src/room-snapshot.js'
import {warmRooms} from '../src/venue-loader.js'
import {building,District} from '../src/render/buildings.js'
import data from '../public/data/world.json' with {type:'json'}

const w=new World(data),gate=w.sites.druzhbaGate,fixtures=new Fixtures(w)
const local=(u,d)=>druzhbaArch.at(gateAxis+u,gateDepth+d)
const run=mobile=>new Run({world:w,mobile,settings:{quality:0,auto:false},hint(){},sound:{fx(){},speak(){},stopVoice(){}}})

function traverse(a,b,r=.423){
  const n=Math.max(1,Math.ceil(dist(a,b)/.068))
  fixtures.refresh({x:(a.x+b.x)*.5,z:(a.z+b.z)*.5})
  for(let i=0;i<=n;i++){
    const t=i/n,x=a.x+(b.x-a.x)*t,z=a.z+(b.z-a.z)*t
    trackWood(w,{x,z})
    const obstacle=fixtures.at(x,z,r)
    assert.ok(!obstacle&&!w.blocked(x,z,r),[x,z,obstacle?.id].join(' '))
  }
}

test('Дружба. Арка соединяет обе стороны кольца с площадью, а колоннада и ограды материальны',()=>{
  assert.equal(gate.north.id,8015)
  assert.equal(gate.south.id,8014)
  for(const u of [-1.76,0,1.76])traverse(local(u,12.25),local(u,-6.15),.627)
  for(const [u,y] of [[0,gateSill],[-1.95,gateSill],[1.95,gateSill]]){
    const p=local(u,0)
    assert.equal(w.clearance(p.x,p.z,.17),y)
    assert.ok(!w.solid(p.x,y-.1,p.z)&&w.solid(p.x,y+.12,p.z))
  }
  for(const row of gate.grilles.concat(gate.perimeter)){
    const p=along(row,row.len*.5)
    assert.ok(w.blocked(p.x,p.z,.13))
    assert.ok(w.solid(p.x,1.22,p.z))
  }
  assert.equal(gate.grilles.length,12)
  assert.equal(gate.lamps.length,4)
  assert.equal(gate.pad.holes.length,6)
  assert.equal(w.courtSurface(-1102.71,-711.8),'stone')
  for(const id of [454,455,456,21241,21242,21245,21246,21247,21248,21249,21250,25992,25993,73545]){
    const s=w.segments[id]
    // 21241 and 21242 terminate precisely in the doorway planes. Check
    // the walkable portion, leaving half a metre for the player's radius.
    traverse(along(s,id===21241?.56:0),along(s,s.len-(id===21242?.56:0)))
  }
  const avenue=[-9,-8].flatMap(i=>forestTile(w,i,-6).plants)
    .filter(p=>p.avenue&&p.street==='бульвар Победы')
  assert.ok(avenue.length>9)
  for(const p of avenue){
    fixtures.refresh(p)
    assert.ok(!fixtures.at(p.x,p.z,.38))
    assert.ok(!w.courtSurface(p.x,p.z,.3))
  }
})

test('Оба входа в Ледовый и вход в Центр гимнастики доступны с дорожек и находятся в расписании',()=>{
  const d=w.doors[900],ice=w.doors[899].tenants[0]
  assert.equal(d.b,w.buildings[5813])
  assert.equal(d.b.levels,3)
  assert.equal(d.tenants[0].name,'Центр гимнастики')
  assert.equal(ice,w.doors[7469].tenants[0])
  assert.equal(businessHours(ice).rule,'06:30-22:00')
  const open=(t,day,minutes)=>venueHours(t,{day,minutes}).open
  assert.ok(!open(ice,1,389)&&open(ice,1,390)&&open(ice,1,1319)&&!open(ice,1,1320))
  const gym=d.tenants[0]
  assert.ok(!open(gym,0,479)&&open(gym,0,480)&&open(gym,0,1199)&&!open(gym,0,1200))
  assert.ok(!open(gym,1,800)&&!open(gym,2,815)&&open(gym,3,830))
  const result=search(directory(w),'Центр гимнастики',d)[0]
  assert.equal(result.door,d)
  const p=targetFor(w,result,d)
  assert.ok(dist(p,d)<3&&!w.blocked(p.x,p.z,.49))
  for(const id of [899,900,7469]){
    const door=w.doors[id]
    const {path}=approachPath(w,door)
    for(let i=1;i<path.length;i++)traverse(path[i-1],path[i])
    assert.equal(w.near(door.x,door.z,1,'doors').filter(o=>o===door).length,1)
    if(!door.landing)continue
    for(let v=.9;v<4;v+=.106){
      const x=door.x+door.nx*v,z=door.z+door.nz*v
      assert.ok(!w.blocked(x,z,.76))
      if(v<door.landing.start)assert.equal(w.floor(x,z),door.landing.height)
    }
  }
  for(const u of [-17.386,-12.24,13.416,18.447]){
    const inWall=gymAxis.at(u,-1.23),outside=gymAxis.at(u,-.327)
    assert.ok(w.blocked(inWall.x,inWall.z,.1))
    assert.ok(!w.blocked(outside.x,outside.z,.325))
  }
})

test('Старая точка 900 переносится на западный вход только для сохранения внутри здания',async()=>{
  await warmRooms()
  // Captured at the former, street-facing tennis door in the preceding release.
  const snapshot={id:900,x:-993.812,z:-678.854,type:'sports_centre',name:'Теннисный корт',
    position:{x:0,z:6.33,yaw:0,ground:0},view:0,pitch:.1}
  const location={x:-994.1943788,z:-677.78004134,yaw:.351,ground:0}
  const d=w.doors[900]
  for(const mobile of [false,true]){
    const g=run(mobile)
    g.load(true,{})
    g.day=0
    g.minutes=810
    g.money=73948
    Object.assign(g.player,{...gymAxis.at(0,1.26),speed:0,ground:d.landing.height})
    g.fixtures.refresh(g.player)
    assert.equal(g.interaction?.[2],d)
    g.action()
    assert.equal(g.door,d)
    g.save()
    const original=structuredClone(g.runs)
    g.leave()
    assert.ok(!w.blocked(g.player.x,g.player.z,.329)&&dist(d,g.player)<4)
    assert.equal(updatedEntrance(w,original.explore),original.explore)
    const legacy={...original.explore,interior:snapshot,location}
    const moved=updatedEntrance(w,legacy)
    assert.equal(moved.interior.x,d.x)
    assert.equal(moved.interior.z,d.z)
    for(const delta of [{interior:null},{transit:{}},{driving:{}},{rail:{}},
      {interior:{...snapshot,type:'shop'}},{location:{x:1,z:1}},
      {interior:{...snapshot,z:snapshot.z+.06}}]){
      const skip={...legacy,...delta}
      assert.equal(updatedEntrance(w,skip),skip)
    }
    const restored=run(mobile)
    restored.load(true,{explore:legacy})
    assert.equal(restored.money,73948)
    assert.equal(restored.door,d)
    assert.equal(restored.tenant.name,'Центр гимнастики')
    restored.save()
    assert.equal(restored.runs.explore.interior.name,'Центр гимнастики')
    restored.leave()
    assert.ok(!w.blocked(restored.player.x,restored.player.z,.37)&&dist(d,restored.player)<4)
  }
})

test('Павильоны, колоннада, оба зала и ограду не растягивает на соседние кварталы при смене детализации',()=>{
  for(const id of [8014,8015,5812,5813]){
    const b=w.buildings[id]
    for(const detail of [false,true]){
      const g=new District(w)
      building(g,b,detail)
      let triangles=0
      for(const batch of g.batches.values()){
        triangles+=batch.idx.length/3
        assert.ok(batch.tex.every(Number.isFinite))
        for(let i=0;i<batch.pos.length;i+=3){
          const x=batch.pos[i],y=batch.pos[i+1],z=batch.pos[i+2]
          assert.ok(Math.abs(x-b.x)<86&&Math.abs(z-b.z)<86&&y>-.6&&y<13)
        }
      }
      assert.ok(triangles>=500&&triangles<(detail?11000:4500))
    }
  }
})
