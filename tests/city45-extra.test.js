import test from 'node:test'
import assert from 'node:assert/strict'
import {w,fixtures,stream,walkers,open,headroom,dist} from '../tools/city41/access-core.mjs'
import {approachPath} from '../src/geo/walk.js'
import {insideCar} from '../src/life/math.js'
import {updatedEntrance} from '../src/room-snapshot.js'
import {directory,search} from '../src/geo/places.js'
import {District,building} from '../src/render/buildings.js'
import survey from '../src/geo/extra45.json' with {type:'json'}

const entries=[]
let next=survey.first
for(const [id,address,,,rows,first] of survey.profiles){
  for(const [j,[side,u,key]]of rows.entries()){
    entries.push({id,side,u,key,d:w.doors[key??next++],number:first+j,address})
  }
}

test('Восемь домов у поворотов и арок. Сохранились старые номера, распределены все метки',()=>{
  const list=directory(w)
  assert.equal(new Set(entries.map(q=>q.address)).size,8)
  assert.equal(new Set(entries.map(q=>q.d.id)).size,57)
  assert.equal(next,8462)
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
  assert.equal(old,27)
})

test('У выходов есть маршрут до улицы при полностью занятых стоянках',async()=>{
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
        for(const c of w.near(p.x,p.z,5,'parking'))assert.ok(!insideCar(p,{...c,variant:2},.385),tag)
      }
    }
  }
})

test('Полевая 5. Проём между подъездами 2 и 3, первые четыре обращены на восток, следующие семь на юг',()=>{
  const house=entries.filter(q=>q.id===1322||q.id===1323)
  assert.equal(house.length,11)
  assert.deepEqual(house.map(q=>q.d.id),[8432,8433,8434,8435,8436,8437,4990,8438,4991,8439,4992])
  for(const {number,d}of house)assert.ok(number<=4?d.nx>.99:d.nz>.99)
  for(const slot of [634,635,8050])assert.ok(w.doors[slot].tenants.length)
  const span=w.buildings[1322].spans[0]
  assert.ok(span.base>=3.65)
  const [x,z,u,v,a,b,c,e]=span.p
  for(let i=0;i<80;i++){
    const t=i/79
    const p={x:((x+c)*(1-t)+(u+a)*t)*.5,z:((z+e)*(1-t)+(v+b)*t)*.5}
    stream(p)
    assert.ok(!w.blocked(p.x,p.z,.34)&&!fixtures.at(p.x,p.z,.34),p.x+' '+p.z)
  }
  for(const [id]of survey.profiles)for(const detail of [true,false]){
    const g=new District(w)
    building(g,w.buildings[id],detail)
    for(const batch of g.batches.values())assert.ok(batch.pos.every(Number.isFinite))
  }
})
