import test from 'node:test'
import assert from 'node:assert/strict'
import {w,fixtures,stream,walkers,open,headroom,dist,along} from '../tools/city41/access-core.mjs'
import {testDrive} from '../tools/vehicles-drive.mjs'
import {edge} from '../src/geo/blocks.js'
import {uraevaEntries} from '../src/geo/uraeva48.js'
import {earlierUraeva} from '../src/geo/mirny-shops48.js'
import {approachPath} from '../src/geo/walk.js'
import {businessHours} from '../src/geo/opening-hours.js'
import {updatedEntrance} from '../src/room-snapshot.js'
import {directory,search} from '../src/geo/places.js'
import {aisleAt,lotClear,parkingPath,samplePath} from '../src/life/parking-path.js'
import {insideCar} from '../src/life/math.js'
import {warmRooms,makeRoom} from '../src/venue-loader.js'
import yard from '../src/geo/mirny-courts48.json' with {type:'json'}
import garden from '../src/geo/mirny-gardens48.json' with {type:'json'}
import {forestTile} from '../src/geo/wood.js'

function migrate(id,x,z,name,type,expected=id){
  const outside={location:{x,z}}
  assert.equal(updatedEntrance(w,outside),outside)
  const old={...outside,interior:{type,name,id,x,z}}
  const saved=updatedEntrance(w,old)
  assert.equal(saved.interior.id,expected)
  assert.ok(dist(saved.interior,w.doors[expected])<.002)
  assert.equal(updatedEntrance(w,saved),saved)
}

test('Ураева, 4Б, 6 и 6Б. Четырнадцать подъездов с прежними ключами и адресами сохранений',()=>{
  assert.equal(w.sites.uraeva48,true)
  const moved=w.doors[7309],prior=w.buildings[30166],target=w.buildings[29872]
  assert.equal(moved.previousLobby,7308)
  assert.equal(w.doors[7308].b.id,30166)
  assert.ok(!prior.doors.includes(moved)&&!prior.porches.includes(moved.porch))
  assert.ok(target.doors.includes(moved)&&target.porches.includes(moved.porch))
  assert.equal(prior.porches.length,2)
  assert.equal(target.porches.length,4)
  let count=0
  for(const [id,address,,,rows]of uraevaEntries)for(const [n,[i,u,key]]of rows.entries()){
    const d=w.doors[key],b=w.buildings[id],point=edge(b.p,i).point(u,.956)
    assert.ok(d.b===b&&b.addr===address)
    assert.equal(d.porch.stairNo,n+1)
    assert.ok(dist(d,point)<.001)
    const p=d.previousPorch
    if(p&&dist(p,d)>2)migrate(d.id,p.x,p.z,d.label,'residential',d.previousLobby)
    count++
  }
  assert.equal(count,14)
})

test('Ураева, 4 и 6/1. Пять точек открывают нужный зал, входы ПВЗ и ключи касс сохраняются',async()=>{
  await warmRooms()
  const b=w.buildings[23211],list=directory(w)
  assert.equal(b.plot,undefined)
  assert.deepEqual(w.mirnyShops.map(t=>t.name),['Красное&Белое','Цветы','Wildberries'])
  for(const [id,[x,z,name,type]]of earlierUraeva){
    const d=w.doors[id]
    assert.ok(d.mirnyCounter&&d.tenants[0].savedTill.endsWith('|'+name))
    migrate(id,x,z,name,type)
  }
  for(const d of [...b.doors,w.doors[2105],w.doors[2106]]){
    const t=d.tenants[0]
    assert.ok(w.layers.pois.at(t.x,t.z).includes(t))
    assert.ok(w.layers.doors.at(d.x,d.z).includes(d))
    assert.equal(search(list,t.name,d)[0]?.door?.id,d.id,t.name)
    assert.equal(businessHours(t).listed,true)
    const room=makeRoom(d,t)
    try{
      assert.ok(Number.isFinite(room.start.x+room.start.z+room.exit.z))
    }finally{room.dispose()}
  }
})

test('От подъездов и витрин до улицы можно пройти при полной стоянке',async()=>{
  await walkers()
  let samples=0
  for(const id of [29756,29757,29758,30166,30138,13304,29870,29872,23211]){
    for(const d of w.buildings[id].doors){
      const path=approachPath(w,d)?.path
      assert.ok(path?.length>=2,d.id+' путь')
      for(let i=1;i<path.length;i++){
        const a=path[i-1],b=path[i],n=Math.max(1,Math.ceil(dist(a,b)/.135))
        for(let j=0;j<=n;j++){
          const p={x:a.x+(b.x-a.x)*j/n,z:a.z+(b.z-a.z)*j/n}
          stream(p)
          const y=w.floor(p.x,p.z),tag=d.id+' '+p.x+', '+p.z
          assert.ok(open(p,y)&&headroom(p,y,.31)>1.82,tag)
          assert.ok(!w.near(p.x,p.z,4.7,'parking').some(q=>insideCar(p,{...q,variant:2},.364)),tag)
          samples++
        }
      }
    }
  }
  assert.ok(samples>2000)
})

test('Ураева, 6А и 6Б. Четыре прохода в ограде связывают площадку с проездами',async()=>{
  await walkers()
  const [[x,z,a]]=yard.surfaces
  stream({x,z})
  assert.equal(w.near(x,z,27,'courtRails').filter(q=>q.tall).length,50)
  assert.equal(w.near(x,z,25,'recreation').filter(q=>q.court).length,12)
  assert.equal(w.near(x,z,25,'benches').filter(q=>q.court&&yard.benches.some(([X,Z])=>q.x===X&&q.z===Z)).length,10)
  const c=Math.cos(a),s=Math.sin(a)
  for(const [u,v]of [[9.8,-22.05],[9.8,22.05],[-11.025,-3.675],[11.025,3.675]]){
    for(let j=-1;j<=6;j+=.09){
      const X=Math.abs(v)>20?u:u+Math.sign(u)*j,Z=Math.abs(v)>20?v+Math.sign(v)*j:v
      const p={x:x+c*X-s*Z,z:z+s*X+c*Z}
      assert.ok(!fixtures.at(p.x,p.z,.41)&&!w.blocked(p.x,p.z,.41),[u,v,j].join())
      assert.ok(!w.near(p.x,p.z,4.8,'parking').some(q=>insideCar(p,{...q,variant:2},.41)))
    }
  }
  for(const [id,x,z,h]of garden.tall){
    const t=forestTile(w,Math.floor(x/128),Math.floor(z/128))
    assert.ok((h>0?t.plants:t.gardens).some(p=>p.site==='planted'&&p.x===x&&p.z===z),[id,x,z].join())
  }
})

test('Ураева, 4. Занятые стоянки не блокируют арки и выезд из новых карманов',async()=>{
  await walkers()
  const {first,count}=w.sites.mirnyParking
  assert.equal(first,9363)
  assert.equal(count,140)
  const life={world:w,cars:[],people:[],player:{hidden:true},hooks:{fixture:(...p)=>fixtures.at(...p)}}
  for(const q of w.parking.slice(first,first+count)){
    stream(q)
    const hit=aisleAt(w,q)
    assert.equal(w.courtSurface(q.x,q.z),'tar')
    assert.ok(hit)
    const near=w.near(q.x,q.z,21,'parking').filter(c=>c!==q).map(c=>({...c,variant:2,parked:true,uncrewed:true,speed:0}))
    const ways=[1,-1].map(dir=>parkingPath(q,hit,dir)).filter(Boolean)
    assert.ok(ways.length)
    const car={...q,parked:true,variant:2,speed:0,uncrewed:true}
    for(const {path,length}of ways)for(let k=0;k<=40;k++){
      assert.ok(lotClear(life,car,samplePath(path,length*k/40),near),[q.x,q.z,k].join())
    }
  }
  for(const [before,gate,after] of [[54273,51869,51866],[61534,61535,61536],[66025,66026,66027]]){
    const s=w.segments[gate]
    assert.ok(s.r.passage)
    const point=(id,node)=>{
      const q=w.segments[id],u=Math.min(13,q.len*.95)
      return along(q,q.a===node?u:q.len-u)
    }
    const p=[point(before,s.a),s.a,s.b,point(after,s.b)].map(({x,z})=>({x,z}))
    for(const path of [p,[...p].reverse()]){
      const r=testDrive(w,{a:path[0],b:{...path.at(-1),radius:3.72},path},{variant:2,rain:1,fixtures:true,hz:30})
      assert.ok(r.ok&&!r.peak&&!r.shifts&&r.hp===100,gate+' проезд')
    }
  }
})
