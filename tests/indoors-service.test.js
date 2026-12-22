import {test} from 'node:test'
import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import {checkBounds} from './interior-bounds.js'
import {World} from '../src/geo/index.js'
import {makeRoom} from '../src/indoors/index.js'
import {identify} from '../src/indoors/profiles.js'
import {serviceProfile} from '../src/indoors/service-profile.js'
import {driverBeats} from '../src/story/driver.js'

const city=new World(JSON.parse(readFileSync(new URL('../public/data/world.json',import.meta.url))))
const services=city.doors.flatMap(d=>d.tenants.map(t=>({d,t,p:identify(d,t)}))).filter(q=>q.p?.family==='service')

test('Workshop references are bound to the named branch or explicitly classified as analogues',()=>{
  const expected=[
    ['kolobox93','улица Строителей, 93Д','hall'],
    ['auto70','Красноармейская улица, 70','analogue'],
    ['sernur20','Сернурский тракт, 20','analogue'],
    ['pro37','улица Прохорова, 37','analogue'],
  ]
  for(const [code,address,level] of expected){
    const matches=services.filter(q=>q.p.code===code)
    assert.equal(matches.length,1,code)
    const [{d,t,p}]=matches
    assert.equal(t.addr||d.b.addr,address,code)
    assert.equal(p.evidence,level,code)
    assert.equal(serviceProfile(d,{...t,addr:'улица Ленина, 1'}).evidence,'typical')
    assert.equal(serviceProfile(d,{...t,name:'Другой магазин'}).evidence,'typical')
  }
  const network=services.filter(q=>q.p.code==='lada')
  assert.ok(network.length>=7)
  for(const {t,p} of network){
    assert.equal(t.type,'car_parts')
    assert.equal(t.name,'Лада Деталь')
    assert.equal(p.evidence,'chain')
  }
  const wheels=city.doors.find(d=>d.tenants.some(t=>t.name==='63 Колеса'))
  assert.equal(identify(wheels,wheels.tenants.find(t=>t.name==='63 Колеса')).family,'tyres')
  assert.ok(!services.some(({t})=>t.name==='Слобода'||t.name==='63 Колеса'))
})

test('Two story entrances keep their exact tenant, position and a continuous path to the counter',()=>{
  for(const code of ['sernur20','pro37']){
    const {d,t}=services.find(q=>q.p.code===code)
    assert.ok(driverBeats.some(q=>q.kind==='enter'&&q.venue===t.name&&
      Math.hypot(q.x-d.x,q.z-d.z)<q.radius),code)
    const room=makeRoom(d,t)
    try{
      assert.equal(room.shop.category,'garage')
      assert.ok(room.scene.getObjectByName('Шины и диски'))
      assert.ok(room.scene.getObjectByName(code==='pro37'?'Автомобиль на подъёмнике':'Стекло витрин'))
      for(let z=room.start.z;z>room.counter.z;z-=.065)assert.ok(!room.blocked(0,z,.48))
    }finally{room.dispose()}
  }
})

test('All workshops clear the central aisle, have finite in-room geometry and release their meshes',t=>{
  let total=0,max=0,worst=''
  const counts={}
  for(const {d,t:tenant,p} of services){
    const name=tenant.name+' #'+d.id
    counts[p.kind]=(counts[p.kind]||0)+1
    const r=makeRoom(d,tenant)
    try{
      assert.equal(r.blocked(r.clerk.x,r.clerk.z,.42),false,name)
      assert.equal(r.blocked(0,r.counter.z-1),true,name)
      for(let z=r.counter.z;z<=r.exit.z;z+=.089)assert.equal(r.blocked(0,z,.48),false,name)
      for(const s of [-1,1])assert.equal(r.blocked(s*.817,r.counter.z+.075,.36),false,name)
      for(const a of r.visitors)assert.ok(Math.abs(a.x)>1&&!r.blocked(a.x,a.z,.35),name)
      if(p.kind==='wheels'||p.kind==='workshop')assert.ok(r.scene.getObjectByName('Шины и диски'),name)
      if(p.code==='kolobox93'||p.lada)assert.ok(r.scene.getObjectByName('Стекло витрин'),name)
      if(p.truck)assert.ok(r.scene.getObjectByName('Грузовик на эстакаде'),name)
      let n=0,calls=0
      for(const mesh of r.scene.children)if(mesh.isMesh){
        const g=mesh.geometry
        n+=(g.index?.count??g.attributes.position.count)/3*(mesh.count??1)
        calls++
        if(mesh.isInstancedMesh)assert.ok(mesh.instanceMatrix.array.every(Number.isFinite),name)
        for(const a of Object.values(g.attributes))assert.ok(a.array.every(Number.isFinite),name)
        if(g.index)assert.ok(g.index.array.every(i=>i<g.attributes.position.count),name)
        checkBounds(mesh,r,name)
      }
      assert.ok(calls<=7,name)
      assert.ok(n>2500&&n<64000,name+' '+n)
      total+=n
      if(n>max){max=n;worst=name}
    }finally{
      r.dispose()
      assert.equal(r.scene.children.length,0,name)
    }
  }
  assert.ok(counts.parts>=45&&counts.wheels>=5&&counts.workshop>=50)
  t.diagnostic(services.length+' залов, среднее '+Math.round(total/services.length)+' треугольников, до '+max+' в '+worst)
  t.diagnostic(JSON.stringify(counts))
})
