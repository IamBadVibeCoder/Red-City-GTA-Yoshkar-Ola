import {test} from 'node:test'
import assert from 'node:assert/strict'
import {World,dist,along} from '../src/geo/index.js'
import {approachPath,clearPath} from '../src/geo/walk.js'
import {trackWood} from '../src/geo/wood.js'
import {directory,search} from '../src/geo/places.js'
import {Fixtures} from '../src/destruction.js'
import {District,building} from '../src/render/buildings.js'
import {styleFor} from '../src/render/district.js'
import {updatedEntrance,resumeRoom,roomSnapshot} from '../src/room-snapshot.js'
import {Run} from '../src/run.js'
import {warmRooms} from '../src/venue-loader.js'
import data from '../public/data/world.json' with {type:'json'}
import survey from '../src/geo/medvedevo-homes41.json' with {type:'json'}

const w=new World(data),f=new Fixtures(w)
const local=w.doors.filter(d=>d.porch?.medvedevo||d.b.polevaya)
const run=mobile=>{
  const g=new Run({world:w,mobile,settings:{quality:0,auto:false},hint(){},sound:{fx(){},speak(){},stopVoice(){}}})
  g.load(true)
  return g
}

test('Медведево. Порядок подъездов с улиц и из дворов сохраняет исходные ID и нумерацию',()=>{
  assert.equal(w.buildings[5806].structure,'brick')
  assert.equal(styleFor(w.buildings[5806]).housing,true)
  assert.equal(survey.source,w.sourceSha256)
  assert.equal(survey.first,7659)
  const places=directory(w)
  const later=survey.more
  assert.equal(later.first,7730)
  let next=survey.first,additional=later.first,count=0
  for(const group of [survey,later])for(const [id,address,levels,steps,entries] of group.profiles){
    const b=w.buildings[id]
    assert.ok(b.medvedevoHome,address)
    assert.equal(b.addr,address)
    if(id===13155||id===13156){
      assert.equal(levels,5)
      assert.equal(b.levels,8)
      assert.deepEqual(b.volumes.map(v=>v.levels),[8,5])
    }else assert.equal(b.levels,levels)
    assert.deepEqual(b.p,data.buildings[id].p,address)
    assert.equal(b.porches.length,entries.length,address)
    if(b.surveyedPorches)assert.equal(b.surveyedPorches,entries.length,address)
    for(const [j,[edge,u,key]] of entries.entries()){
      const index=key??(group===survey?next++:additional++)
      const d=w.doors[index]
      const text=address+' подъезд '+(j+1)
      assert.ok(d.b===b,text)
      assert.equal(d.theme,'residential')
      assert.equal(d.porch.stairNo,j+1,text)
      assert.equal(d.porch.i,edge)
      assert.equal(d.porch.u,u)
      assert.equal(!!d.previousPorch,key!==null)
      assert.equal(w.steps(d.x,d.z).count,steps)
      assert.equal(search(places,text,d)[0]?.door?.id,d.id,text)
      count++
    }
  }
  assert.equal(next,7714)
  assert.equal(additional,7797)
  assert.equal(count+4,local.length)
  assert.deepEqual([5021,5022,7606,5023].map(id=>w.doors[id].porch.u),[12,27.5,43,57.75])
})

test('У порогов нет стен, деревьев или въездов, ступени ведут к двери',()=>{
  for(const d of local){
    const key=d.id+' '+d.b.addr
    f.refresh(d)
    trackWood(w,d)
    assert.equal(w.layers.doors.at(d.x,d.z).filter(v=>v===d).length,1,key)
    const s=w.steps(d.x,d.z)
    assert.ok(s&&s.porch===d.porch,key)
    const path=approachPath(w,d)
    assert.ok(path?.road&&!path.road.indoor,key)
    assert.ok(path.path.every((p,i,a)=>!i||clearPath(w,a[i-1],p,.369)),key)
    for(const side of [-1,1]){
      const p=s.at(side*s.half,s.depth)
      const r=w.nearest(p.x,p.z,15,t=>t.r.drive&&!t.r.bridge)
      if(r)assert.ok(r.d>=r.s.r.width*.5+.35,key)
    }
    let h=0
    for(let i=0;i<36;i++){
      const p=s.at(0,3.38-i*.08),y=w.floor(p.x,p.z,h)
      assert.ok(y>=h-.001&&y-h<.135,key)
      assert.ok(!w.blocked(p.x,p.z,.47,y)&&!f.at(p.x,p.z,.339),key)
      h=y
    }
    assert.ok(Math.abs(s.height-h)<.001,key)
  }
})

test('Пешеход проходит в обе стороны от ступеней до оси улицы с активным окружением',()=>{
  const g={world:w,fixtures:f,life:{cars:[]},player:{ground:0}}
  for(const d of local){
    const {road:s,path}=approachPath(w,d),b=path.at(-1)
    const t=Math.max(0,Math.min(s.len,(b.x-s.a.x)*s.dx+(b.z-s.a.z)*s.dz))
    const route=[d,...path,along(s,t)]
    for(let j=0;j<2;j++){
      g.player.ground=w.floor(route[0].x,route[0].z)
      for(let i=1;i<route.length;i++){
        const a=route[i-1],b=route[i],n=Math.max(1,Math.ceil(dist(a,b)/.14))
        f.refresh(a)
        trackWood(w,a)
        for(let k=0;k<=n;k++){
          const x=a.x+(b.x-a.x)*k/n,z=a.z+(b.z-a.z)*k/n
          assert.ok(Run.prototype.open.call(g,x,z),d.b.addr+' · '+d.id)
          const h=w.floor(x,z,g.player.ground)
          assert.ok(w.clearance(x,z,.28,h)-h>1.85,d.b.addr+' · '+d.id)
          g.player.ground=h
        }
      }
      route.reverse()
    }
  }
})

test('Старое посещение следует за своей дверью, сохранение на улице остаётся на месте',async()=>{
  await warmRooms()
  const g=run(true)
  for(const d of local){
    const {id,previousPorch:old}=d
    if(!old)continue
    if(w.layers.doors.at(old.x,old.z)!==w.layers.doors.at(d.x,d.z))
      assert.ok(!w.layers.doors.at(old.x,old.z).includes(d))
    const saved={cash:3381,location:{...old},interior:{id,...old,type:'residential',name:'Подъезд',floor:2}}
    const result=updatedEntrance(w,saved)
    assert.equal(result.cash,saved.cash)
    assert.ok(dist(result.interior,d)<2)
    if(dist(d,old)>=2){
      assert.ok(dist(result.location,d)<1.17)
      assert.ok(!w.blocked(result.location.x,result.location.z,.369))
    }
    for(const patch of [{driving:{}},{transit:{}},{rail:{}},{interior:null},{location:{x:183,z:-17}}]){
      const snapshot={...saved,...patch}
      assert.ok(updatedEntrance(w,snapshot)===snapshot)
    }
    if(![5021,7606,3347,4707,4628,5441].includes(id))continue
    Object.assign(g.player,result.location)
    assert.ok(resumeRoom(g,result.interior))
    assert.equal(g.door.id,id)
    assert.equal(g.room.home.level,2)
    assert.equal(roomSnapshot(g).id,id)
    g.leave()
  }
})

test('Каждый подъезд можно открыть, пройти в жилую часть и выйти со двора',async()=>{
  await warmRooms()
  const games=[run(false),run(true)]
  for(const d of local){
    const g=games[d.id%2]
    trackWood(w,d)
    assert.ok(g.travel({x:d.x,z:d.z}),d.b.addr)
    assert.equal(g.interaction?.[2]?.id,d.id,d.b.addr)
    g.action()
    assert.equal(g.door?.id,d.id)
    const split=d.b.id===13155||d.b.id===13156
    const levels=split?(d.porch.stairNo===3?8:5):d.b.levels
    assert.equal(g.room.home.levels,levels,d.b.addr)
    if(split)assert.equal(g.room.home.hasLift,levels===8)
    g.leave()
    assert.ok(dist(g.player,d)<2.13)
  }
})

test('Фасады и нумерация в Медведеве остаются читаемыми в ближнем плане',()=>{
  for(const b of new Set(local.map(d=>d.b))){
    for(const detail of [false,true]){
      const g=new District(w)
      building(g,b,detail)
      assert.ok(g.batches.get('district')?.pos.length,b.addr)
      for(const batch of g.batches.values())assert.ok(batch.pos.every(Number.isFinite),b.addr)
      if(detail)assert.equal(g.signs.filter(a=>a[0].startsWith('ПОДЪЕЗД ')).length,b.porches.length,b.addr)
    }
  }
  for(const [id,sections] of [[1349,4],[338,4],[1140,6],[1141,6],[1143,6]]){
    const style=styleFor(w.buildings[id])
    assert.equal(style.med?.sections,sections)
    assert.equal(style.peak,0)
  }
})
