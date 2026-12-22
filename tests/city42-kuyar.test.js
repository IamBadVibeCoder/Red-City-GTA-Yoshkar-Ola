import {test} from 'node:test'
import assert from 'node:assert/strict'
import {World,dist} from '../src/geo/index.js'
import {edge} from '../src/geo/blocks.js'
import {kuyarWalk} from '../src/geo/small-stations.js'
import {directory,search,targetFor} from '../src/geo/places.js'
import {throughRoute} from '../src/life/railway-line.js'
import {trackWood} from '../src/geo/wood.js'
import {Fixtures} from '../src/destruction.js'
import {venueHours} from '../src/geo/opening-hours.js'
import {weekday} from '../src/calendar.js'
import {Run} from '../src/run.js'
import {warmRooms} from '../src/venue-loader.js'
import {roomSnapshot,resumeRoom,updatedEntrance} from '../src/room-snapshot.js'
import {District,building} from '../src/render/buildings.js'
import archive from '../public/data/world.json' with {type:'json'}

const w=new World(archive),school=w.doors[1265],station=w.doors[1582]
const tuesday=[0,1,2,3,4,5,6].find(d=>weekday(d)===2)
await warmRooms()

function walk(d,path,radius){
  const fixtures=new Fixtures(w)
  trackWood(w,d)
  fixtures.refresh(d)
  for(let i=1;i<path.length;i++){
    const a=path[i-1],b=path[i],n=Math.ceil(dist(a,b)/.09)
    for(let j=0;j<=n;j++){
      const x=a.x+(b.x-a.x)*j/n,z=a.z+(b.z-a.z)*j/n,y=w.floor(x,z)
      assert.ok(!w.blocked(x,z,radius,y)&&!fixtures.at(x,z,radius),d.id+' '+[x,z])
    }
  }
}

test('Вход в Куярскую школу ведёт через открытый двор, под навесом можно пройти мимо трёх опор',()=>{
  const d=school,b=d.b,s=d.stairs,e=edge(b.p,6),t=d.tenants[0]
  assert.equal(b.id,9644)
  assert.equal(b.addr,'Садовая улица, 20')
  assert.ok(d.nx>.96&&d.nz>.25)
  assert.ok(dist(d,e.point(b.kuyarSchool.entrance,-b.kuyarSchool.inset))<.001)
  assert.equal(w.layers.doors.at(d.x,d.z).filter(v=>v===d).length,1)
  const [row]=search(directory(w),'Куярская средняя школа Садовая 20',d)
  assert.equal(row?.door?.id,1265)
  assert.ok(dist(targetFor(w,row,d),d)<3)
  assert.ok(d.measuredWalk.path.length>=3)
  walk(d,d.measuredWalk.path,.47)
  let height=0
  for(let j=80;j>=0;j--){
    const {x,z}=s.at(s.approach,.68+3*j/80),y=w.floor(x,z)
    assert.ok(!w.blocked(x,z,.47,y)&&!w.solid(x,y+1.85,z))
    assert.ok(y>=height&&y<=s.height)
    height=y
  }
  assert.equal(height,s.height)
  for(const u of b.kuyarSchool.posts){
    const p=e.point(u,-.319)
    assert.ok(w.blocked(p.x,p.z,.19,s.height))
  }
  const cover=s.at(s.approach,.95)
  assert.ok(w.solid(cover.x,b.walkOver.base+.1,cover.z))
  for(const wing of b.groundWings){
    const {x,z}=edge(wing.p,0).point(edge(wing.p,0).length*.5,-.51)
    assert.ok(w.solid(x,wing.h-.04,z))
    assert.ok(!w.solid(x,wing.h+.04,z))
  }
  for(let day=0;day<7;day++){
    const n=weekday(day)
    assert.equal(venueHours(t,{day,minutes:684}).open,n!==0)
    assert.equal(venueHours(t,{day,minutes:900}).open,n>0&&n<6)
  }
})

test('У вокзала Куяр можно пройти от входа к платформе по тротуару между скамьёй и ограждением',()=>{
  const d=station,e=edge(d.b.p,4),s=throughRoute(w).stations.find(s=>s.name==='Куяр')
  assert.equal(d.b.id,13715)
  const a=kuyarWalk.map(([x,z])=>e.point(x,z))
  assert.ok(dist(d,a[0])<1.42)
  walk(d,[...a,s.approach],.716)
})

test('Двери школы и вокзала работают с прежними ID, сохранение из старой школы загружается',()=>{
  const g=new Run({world:w,hint(){},settings:{quality:0},sound:{fx(){},speak(){},stopVoice(){}}})
  g.load(true)
  for(const d of [school,station]){
    g.day=tuesday
    g.minutes=684
    assert.ok(g.travel({x:d.x+d.nx*1.12,z:d.z+d.nz*1.12}))
    assert.equal(g.interaction?.[2]?.id,d.id)
    g.enter(d,d.tenants[0])
    assert.equal(g.tenant,d.tenants[0])
    const r=g.room
    for(let i=0;i<=100;i++)assert.ok(!r.blocked(0,r.exit.z+(r.counter.z-r.exit.z)*i/100,.38))
    const snap=roomSnapshot(g)
    g.leave()
    assert.ok(!g.room&&!w.blocked(g.player.x,g.player.z,.362))
    if(d===school){
      const location={x:5869.42,z:9904.638},old={location,interior:{...snap,...location},money:43210}
      const saved=updatedEntrance(w,old)
      assert.equal(saved.money,43210)
      assert.ok(dist(saved.location,d)<1.13)
      assert.equal(saved.interior.id,d.id)
      assert.ok(resumeRoom(g,saved.interior))
      assert.equal(g.tenant,d.tenants[0])
      g.leave()
      for(const skip of [{...old,driving:true},{...old,location:d},{...old,interior:{...old.interior,name:'Другая школа'}}])
        assert.equal(updatedEntrance(w,skip),skip)
    }
  }
})

test('Куярские фасады валидны в обоих уровнях детализации',()=>{
  for(const d of [school,station])for(const detail of [false,true]){
    const g=new District(w)
    building(g,d.b,detail)
    for(const {pos,idx} of g.batches.values()){
      assert.ok(pos.every(Number.isFinite),d.id)
      assert.ok(idx.every(i=>i>=0&&i*3<pos.length),d.id)
    }
  }
})
