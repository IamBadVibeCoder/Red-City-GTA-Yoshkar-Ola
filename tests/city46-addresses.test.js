import test from 'node:test'
import assert from 'node:assert/strict'
import {w,fixtures,stream,walkers,open,headroom,dist,along} from '../tools/city41/access-core.mjs'
import {approachPath} from '../src/geo/walk.js'
import {insideCar,vehicleWidth} from '../src/life/math.js'
import {updatedEntrance} from '../src/room-snapshot.js'
import {directory,search} from '../src/geo/places.js'
import {District,building} from '../src/render/buildings.js'
import {lotClear,parkingPath,samplePath,aisleAt} from '../src/life/parking-path.js'
import {slotKey} from '../src/life/bays.js'
import {testDrive} from '../tools/vehicles-drive.mjs'
import {gamePoint} from '../src/geo/recreation.js'
import survey from '../src/geo/addresses46.json' with {type:'json'}

const entries=[]
const {first,count}=w.sites.addresses46
let next=first
for(const [id,address,,,rows,number] of survey.profiles){
  for(const [j,[side,u,key]]of rows.entries()){
    entries.push({id,side,u,key,d:w.doors[key??next++],number:number+j,address})
  }
}

test('В 51 доме все 310 номеров находятся на своей стене и в поиске, старые ключи переносят сохранения',()=>{
  const list=directory(w)
  assert.equal(new Set(entries.map(q=>q.address)).size,51)
  assert.equal(new Set(entries.map(q=>q.d.id)).size,310)
  assert.equal(new Set(entries.map(q=>q.id)).size,54)
  assert.equal(next,first+count)
  assert.equal(count,150)
  let old=0
  for(const {id,side,u,d,key,address,number}of entries){
    const tag=address+' · '+number
    assert.ok(d.b===w.buildings[id]&&d.b.addr===address,tag)
    assert.equal(d.label,'Подъезд № '+number,tag)
    assert.ok(d.porch.i===side&&d.porch.u===u,tag)
    assert.equal(search(list,address+' подъезд '+number,d.b)[0]?.door?.id,d.id,tag)
    if(key==null)continue
    old++
    assert.equal(d.id,key,tag)
    const p=d.previousPorch
    assert.ok(Number.isFinite(p.x)&&Number.isFinite(p.z),tag)
    const save={location:{...p},interior:{type:'residential',name:d.label,id:key,...p}}
    const q=updatedEntrance(w,save)
    assert.equal(q.interior.id,key,tag)
    assert.ok(dist(d,q.interior)<=2,tag)
  }
  assert.equal(old,160)
})

test('Оба крыла Степана Разина 22 и жилой корпус Гончарова 27 пятиэтажные, сохранён сквозной проём',()=>{
  for(const id of [3057,3058,21440]){
    const b=w.buildings[id]
    assert.equal(b.levels,5,b.addr)
    assert.equal(b.h,16.1,b.addr)
  }
  const span=w.buildings[3057].spans[0]
  assert.equal(span.base,3.8)
  assert.equal(span.h,16.1)
  const x=(span.left+span.right)/2,z=(span.top+span.bottom)/2
  assert.ok(!w.blocked(x,z,.35))
  const corner=entries.find(q=>q.id===7825&&q.number===7)
  assert.equal(corner.side,1)
  assert.ok(corner.d.nx<-.76&&corner.d.nz>.5)
})

test('Анциферова 12Б. Два самостоятельных входа в одной нише, оба доступны из двора',()=>{
  const group=entries.filter(q=>q.id===954)
  assert.equal(group.length,11)
  const [a,b]=group.slice(9)
  assert.equal(a.side,40)
  assert.equal(b.side,40)
  assert.ok(dist(a.d,b.d)>2.25&&dist(a.d,b.d)<2.46)
  for(const {d}of group.slice(6,9)){
    assert.equal(w.steps(d.x,d.z).count,6)
    assert.ok(d.nx>.98)
  }
  const p=w.sites.recreation.find(q=>q.kind==='arcLadder'&&dist(q,{x:-1583.7,z:-1016.86})<.1)
  assert.ok(p)
  for(const x of [-1.4,0,1.4]){
    const q=gamePoint(p,x,0)
    assert.ok(w.blocked(q.x,q.z,.23))
  }
  const q=gamePoint(p,0,-1.23)
  assert.ok(!w.blocked(q.x,q.z,.23))
})

test('К каждому подъезду остаётся пеший подход при заполнении всех стоянок',async()=>{
  await walkers()
  for(const {d}of entries){
    const tag=d.b.addr+' · '+d.label
    const s=w.steps(d.x,d.z),q=approachPath(w,d)
    assert.ok(s&&q&&q.road,tag)
    const foot=s.at(0,s.depth)
    const road=w.nearest(foot.x,foot.z,5,r=>r.r.drive)
    if(road)assert.ok(road.d-road.s.r.width*.5>.38,tag)
    for(let i=1;i<q.path.length;i++){
      const a=q.path[i-1],b=q.path[i],n=Math.max(1,Math.ceil(dist(a,b)/.16))
      for(let j=0;j<=n;j++){
        const p={x:a.x+(b.x-a.x)*j/n,z:a.z+(b.z-a.z)*j/n}
        stream(p)
        const y=w.floor(p.x,p.z)
        assert.ok(open(p,y)&&headroom(p,y)>1.85,tag)
        for(const c of w.near(p.x,p.z,6,'parking'))assert.ok(!insideCar(p,{...c,variant:2},.385),tag)
      }
    }
  }
})

test('Выезд с шести новых мест при занятых соседних позициях',()=>{
  const {firstParking,count}=w.sites.oldYards46
  assert.equal(count,6)
  const old=new Set(w.parking.slice(0,firstParking).map(slotKey))
  const life={world:w,cars:[],people:[],player:{hidden:true},hooks:{fixture:(...p)=>fixtures.at(...p)}}
  const group=w.parking.slice(firstParking,firstParking+count)
  assert.equal(group.filter(p=>p.parallel).length,4)
  for(const p of group){
    stream(p)
    assert.ok(!old.has(slotKey(p)))
    old.add(slotKey(p))
    assert.equal(w.courtSurface(p.x,p.z),'tar')
    const hit=aisleAt(w,p),tag='место '+w.parking.indexOf(p)
    assert.ok(hit,tag)
    const ways=[1,-1].map(dir=>parkingPath(p,hit,dir)).filter(Boolean)
    assert.ok(ways.length>0,tag)
    const near=w.near(p.x,p.z,21,'parking').filter(c=>c!==p).map(c=>({...c,variant:2,parked:true,uncrewed:true,speed:0}))
    for(const {path,length}of ways)for(const variant of [0,1,2]){
      const car={...p,variant,parked:true,uncrewed:true,speed:0}
      for(let j=0;j<=120;j++)assert.ok(lotClear(life,car,samplePath(path,length*j/120),near),tag)
    }
  }
})

test('Пролетарская 44. Внутренний проезд огибает пятый подъезд и угол гаражей',()=>{
  for(const id of [6385,6386,6387,6388]){
    const s=w.segments[id],r=vehicleWidth({variant:2})*.505
    for(const d of [-.61,0,.61])for(let t=0;t<=s.len;t+=.25){
      const p=along(s,t,d)
      stream(p)
      assert.ok(!w.blocked(p.x,p.z,r,w.floor(p.x,p.z),true)&&!fixtures.at(p.x,p.z,r),String(id))
    }
  }
  for(const [i,j] of [[6385,6388],[6388,6385],[24470,24471],[24471,24470]]){
    const x=w.segments[i],y=w.segments[j],a=along(x,x.len*.36),b={...along(y,y.len*.73),radius:4.15}
    const result=testDrive(w,{a,b,path:w.path(a,b)},{variant:2,rain:1,fixtures:true,parking:true})
    assert.ok(result.ok&&result.peak===0&&!result.shifts,i+' → '+j)
  }
})

test('Ближние и дальние фасады строятся без пропусков и некорректных координат',()=>{
  for(const [id]of survey.profiles)for(const detail of [true,false]){
    const g=new District(w)
    building(g,w.buildings[id],detail)
    let n=0
    for(const batch of g.batches.values()){
      assert.ok(batch.pos.every(Number.isFinite))
      n+=batch.idx.length
    }
    assert.ok(n>0)
  }
})
