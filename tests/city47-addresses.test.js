import test from 'node:test'
import assert from 'node:assert/strict'
import {w,fixtures,stream,walkers,open,headroom,dist,along} from '../tools/city41/access-core.mjs'
import {testDrive} from '../tools/vehicles-drive.mjs'
import {approachPath} from '../src/geo/walk.js'
import {edge} from '../src/geo/blocks.js'
import {contains} from '../src/geo/index.js'
import {insideCar,vehicleWidth} from '../src/life/math.js'
import {updatedEntrance} from '../src/room-snapshot.js'
import {directory,search,targetFor} from '../src/geo/places.js'
import {ch32,earlierChavayna} from '../src/geo/chavayna32.js'
import {earlierLobbies47} from '../src/geo/addresses47.js'
import {warmRooms,makeRoom} from '../src/venue-loader.js'
import {District,building} from '../src/render/buildings.js'
import survey from '../src/geo/addresses47.json' with {type:'json'}

const {first,count}=w.sites.addresses47
const entries=[],list=directory(w)
let next=first
for(const [id,address,,height,rows,number]of survey.profiles)
  for(const [j,[side,u,key,steps=height,origin]]of rows.entries())
    entries.push({id,address,side,u,key,number:number+j,steps,origin,d:w.doors[key??next++]})

function migrate(id,x,z,name,type,expected=id){
  const outside={location:{x,z}}
  assert.equal(updatedEntrance(w,outside),outside)
  const a={...outside,interior:{type,name,id,x,z}}
  const b=updatedEntrance(w,a),d=w.doors[expected]
  assert.equal(b.interior.id,expected)
  assert.ok(dist(d,b.interior)<.002,id+' '+name)
  assert.equal(updatedEntrance(w,b),b)
}

test('В 19 домах 80 номеров находятся на нужных фасадах. Сохранения остаются в том же доме',()=>{
  assert.equal(new Set(entries.map(q=>q.address)).size,19)
  assert.equal(new Set(entries.map(q=>q.id)).size,23)
  assert.equal(new Set(entries.map(q=>q.d.id)).size,80)
  assert.equal(next,first+count)
  assert.equal(count,32)
  let moved=0
  for(const {id,address,side,u,d,number,key,origin}of entries){
    const tag=address+' · '+number
    assert.ok(d.b===w.buildings[id]&&d.b.addr===address,tag)
    assert.equal(d.label,'Подъезд № '+number,tag)
    assert.ok(d.porch.i===side&&d.porch.u===u,tag)
    assert.equal(search(list,address+' подъезд '+number,d.b)[0]?.door?.id,d.id,tag)
    assert.equal(w.layers.doors.at(d.x,d.z).filter(v=>v===d).length,1,tag)
    if(key==null)continue
    assert.equal(d.id,key)
    if(origin==='osm'){
      assert.equal(key,2644)
      continue
    }
    const p=d.previousPorch
    assert.ok(p&&dist(p,d)>2,tag)
    const previous=earlierLobbies47.find(q=>q[0]===key)
    if(previous){
      const [,lobby,old,now]=previous
      assert.equal(d.previousLobby,lobby)
      assert.equal(d.b.id,now)
      assert.equal(w.doors[lobby].b.id,old)
      assert.ok(!w.buildings[old].doors.includes(d)&&d.b.doors.includes(d),tag)
      assert.ok(!w.buildings[old].porches.includes(d.porch)&&d.b.porches.includes(d.porch),tag)
    }
    migrate(key,p.x,p.z,d.label,'residential',previous?.[1])
    moved++
  }
  assert.equal(moved,47)
})

test('У каждого крыльца свободны ступени и подход при заполненной парковке',async()=>{
  await walkers()
  for(const {d,address,steps}of entries){
    const tag=address+' '+d.label
    const s=w.steps(d.x,d.z),q=approachPath(w,d)
    assert.ok(s&&q?.road&&s.porch===d.porch,tag)
    assert.equal(s.count,steps,tag)
    const check=(p,y=w.floor(p.x,p.z))=>{
      stream(p)
      assert.ok(open(p,y)&&headroom(p,y,.31)>1.82,tag)
      assert.ok(!w.near(p.x,p.z,4.7,'parking').some(c=>insideCar(p,{...c,variant:2},.385)),tag)
    }
    for(const u of [-.61,0,.61]){
      let h=0
      for(let j=0;j<=32;j++){
        const v=s.depth+.43-(s.depth-.073)*j/32
        const p=s.at(u,v),floor=w.floor(p.x,p.z)
        check(p,h)
        assert.ok(floor-h<=.128&&floor>=h-.002,tag)
        h=floor
        const lane=w.nearest(p.x,p.z,5,r=>r.r.drive)
        if(v<=s.depth&&lane)assert.ok(lane.d>=lane.s.r.width*.5+.38,tag)
      }
    }
    for(let i=1;i<q.path.length;i++){
      const a=q.path[i-1],b=q.path[i],n=Math.max(1,Math.ceil(dist(a,b)/.139))
      for(let j=0;j<=n;j++)check({x:a.x+(b.x-a.x)*j/n,z:a.z+(b.z-a.z)*j/n})
    }
  }
})

test('Чавайна, 32. Все пять организаций доступны по карте, старые двери и кассы сохраняются',async()=>{
  await warmRooms()
  const shops=w.sites.chavaynaShops
  assert.deepEqual(shops.map(d=>d.id),[7482,7658,next,next+1,next+2])
  assert.deepEqual(shops.map(d=>d.tenants[0].name),['Оптика для всей семьи','Шкаф','Марпромхолод','Матур','Шаурма Хаус'])
  for(const [id,[x,z,name,type]]of earlierChavayna){
    migrate(id,x,z,name,type)
    assert.ok(w.doors[id].tenants[0].savedTill.endsWith('|'+name))
  }
  for(const d of shops){
    const t=d.tenants[0],tag=t.name
    assert.equal(d.b.id,857)
    assert.ok(w.layers.pois.at(t.x,t.z).includes(t),tag)
    const hit=search(list,tag,d)[0]
    assert.equal(hit?.door?.id,d.id,tag)
    const p=targetFor(w,hit,d)
    assert.ok(!w.blocked(p.x,p.z,.41)&&approachPath(w,d)?.road,tag)
    for(let gap=.58;gap<3.51;gap+=.1)
      assert.ok(!w.blocked(d.x+d.nx*gap,d.z+d.nz*gap,.406),tag+' '+gap)
    const room=makeRoom(d,t)
    try{
      assert.ok(Number.isFinite(room.start.x+room.start.z+room.exit.z),tag)
    }finally{room.dispose()}
  }
})

test('Чавайна, 32. Арка пропускает трафик в обоих направлениях, колонны и свод ограничивают проезд',async()=>{
  await walkers()
  const {point}=edge(w.buildings[857].p,2)
  const p=point(ch32.axis,ch32.centre)
  assert.ok(Math.abs(w.clearance(p.x,p.z,0)-ch32.sill-ch32.rise)<.005)
  for(const v of ch32.poles){
    const q=point(ch32.axis,v)
    assert.ok(w.blocked(q.x,q.z,.23))
  }
  const turns=[[20987,20988],[20988,24527],[20988,24526],[24526,24527],[24525,24526],[24524,24525],[24523,24524]]
  for(const id of new Set(turns.flat())){
    const s=w.segments[id],n=Math.ceil(s.len/.246)
    for(const offset of [-.61,0,.61])for(let i=0;i<=n;i++){
      const a=along(s,s.len*i/n,offset),r=vehicleWidth({variant:2})*.505
      stream(a)
      assert.ok(!w.blocked(a.x,a.z,r,w.floor(a.x,a.z),true)&&!fixtures.at(a.x,a.z,r),String(id))
    }
  }
  for(const [A,B]of turns)for(const [i,j]of [[A,B],[B,A]])for(const variant of [0,2])for(const rain of [0,1]){
    const x=w.segments[i],y=w.segments[j],a=along(x,x.len*.36),b={...along(y,y.len*.73),radius:4.15}
    const result=testDrive(w,{a,b,path:w.path(a,b)},{variant,rain,fixtures:true,parking:true})
    assert.ok(result.ok&&!result.peak&&!result.shifts,i+' → '+j)
  }
})

test('Свердлова, 49. Надстройки опираются на крышу, геометрия всех 23 корпусов конечна на обоих расстояниях',()=>{
  let lifts=0
  for(const [id]of survey.profiles){
    const b=w.buildings[id]
    if(id===29657||id===29658)for(const p of b.parts){
      assert.notEqual(p.base,34.1)
      if(p.base===29.9&&p.h===33){
        // A streamed wing must carry every corner of its own lift housings.
        for(let i=0;i<p.p.length;i+=2)
          assert.ok(b.parts.some(q=>q.h===p.base&&contains(p.p[i],p.p[i+1],q)),id+' '+i)
        lifts++
      }
    }
    for(const detail of [false,true]){
      const g=new District(w)
      building(g,b,detail)
      assert.ok(g.batches.size)
      for(const batch of g.batches.values()){
        assert.ok(batch.pos.every(Number.isFinite)&&batch.rgb.every(Number.isFinite),b.addr)
        assert.ok(batch.idx.every(k=>k>=0&&k*3<batch.pos.length),b.addr)
      }
    }
  }
  assert.equal(lifts,4)
})

test('Чавайна, 32. Плитка и ограждения остаются по сторонам подхода, лавочка и посадки вне пути пешеходов',async()=>{
  await walkers()
  const b=w.buildings[857],{point}=edge(b.p,3)
  for(const u of [6.18,23.62,33.8]){
    const centre=point(u,4.24)
    assert.equal(w.courtSurface(centre.x,centre.z),'stone')
    for(const delta of [-.54,0,.54])for(let n=0;n<=22;n++){
      const p=point(u+delta,3.2+n*.104)
      stream(p)
      assert.ok(open(p,0)&&!fixtures.at(p.x,p.z,.351),u+' '+delta+' '+n)
    }
  }
  for(const side of [-1,1]){
    const bed=point(33.8+side*1.35,4.14)
    assert.equal(w.floor(bed.x,bed.z),.134)
    const panel=point(33.8+side*1.701,4.14)
    stream(panel)
    assert.equal(fixtures.at(panel.x,panel.z,.08)?.kind,'edging')
  }
  const seat=point(9.277,3.72)
  stream(seat)
  assert.equal(fixtures.at(seat.x,seat.z,.11)?.kind,'bench')
})
