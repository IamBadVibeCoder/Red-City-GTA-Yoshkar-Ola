import {test} from 'node:test'
import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import {World} from '../src/geo/index.js'
import {makeRoom} from '../src/indoors/index.js'
import {retailProfile,retailStyle} from '../src/indoors/retail-profiles.js'
import {Campaign,driverBeats} from '../src/story/driver.js'

const city=new World(JSON.parse(readFileSync(new URL('../public/data/world.json',import.meta.url))))
const shops=city.doors.flatMap(d=>d.tenants.map(t=>{
  const profile=retailProfile(d,t)
  const style=retailStyle({profile,tenant:t})
  if(style)return {d,t,style,profile}
}).filter(Boolean))

test('Retail evidence stays attached to the identified business and address',()=>{
  const profiles=new Map(shops.filter(q=>q.profile).map(q=>[q.profile.code,q]))
  const expected=[
    ['plus62','Комсомольская улица, 110','hall'],
    ['dom62','Комсомольская улица, 110','hall'],
    ['petrova23','улица Петрова, 23','hall'],
    ['stroiteley13','улица Строителей, 13','hall'],
    ['chavaina14','бульвар Чавайна, 14','hall'],
    ['mashin77','улица Машиностроителей, 77','hall'],
    ['wedding49','Ленинский проспект, 49','analogue'],
    ['tereshkova20','улица Терешковой, 20','analogue'],
    ['books45','Красноармейская улица, 45','analogue'],
    ['green5','Ленинский проспект, 5','chain'],
    ['planeta16','улица Баумана, 16','chain'],
  ]
  for(const [code,address,level] of expected){
    const {d,t,profile}=profiles.get(code)
    assert.equal(t.addr||d.b.addr,address)
    assert.equal(profile.evidence,level)
    assert.equal(retailProfile(d,{...t,addr:'улица Ленина, 1'}),undefined)
    assert.equal(retailProfile(d,{...t,name:'Другой магазин'}),undefined)
  }
  for(const type of ['library','garden_centre','agrarian','clothes','newsagent'])
    assert.equal(retailStyle({tenant:{type}}),undefined)
})

test('A checkpoint saved at the old bookstore mission resolves to the same door and the corrected name',()=>{
  const saved={version:2,id:'d47-g2',choices:{witness:0,bargain:0,pass:0,family:0,letter:0,studio:0}}
  const c=new Campaign(saved)
  assert.deepEqual(c.snapshot(),saved)
  assert.equal(c.goal.venue,'Хорошие книги')
  const office=shops.find(q=>q.style.code==='books45')
  assert.equal(office.t.name,c.goal.venue)
  assert.ok(city.pois.includes(office.t))
  assert.ok(Math.hypot(c.goal.x-office.d.x,c.goal.z-office.d.z)<c.goal.radius)
  for(const code of ['wedding49','tereshkova20','books45']){
    const {d,t}=shops.find(q=>q.style.code===code)
    assert.ok(driverBeats.some(q=>q.kind==='enter'&&q.venue===t.name&&
      Math.hypot(q.x-d.x,q.z-d.z)<q.radius),code)
  }
})

test('Shop entrances, counter, mannequins, bouquets and book stacks have finite geometry and clear paths',t=>{
  let total=0,max=0,worst=''
  const counts={}
  for(const {d,t:tenant,style} of shops){
    const name=tenant.name+' #'+d.id
    counts[style.department]=(counts[style.department]||0)+1
    const r=makeRoom(d,tenant)
    try{
      assert.equal(r.blocked(r.clerk.x,r.clerk.z,.42),false,name)
      assert.equal(r.blocked(0,r.counter.z-1),true,name)
      for(let z=r.counter.z;z<r.exit.z;z+=.089)assert.equal(r.blocked(0,z,.48),false,name)
      for(const s of [-1,1])assert.equal(r.blocked(s*.817,r.counter.z+.075,.36),false,name)
      for(const a of r.visitors)assert.ok(Math.abs(a.x)>1&&!r.blocked(a.x,a.z,.35),name)
      let n=0,calls=0
      for(const mesh of r.scene.children)if(mesh.isMesh){
        const g=mesh.geometry
        n+=(g.index?.count??g.attributes.position.count)/3*(mesh.count??1)
        calls++
        if(mesh.isInstancedMesh)assert.ok(mesh.instanceMatrix.array.every(Number.isFinite),name)
        for(const a of Object.values(g.attributes))assert.ok(a.array.every(Number.isFinite),name)
        if(g.index)assert.ok(g.index.array.every(i=>i<g.attributes.position.count),name)
        if(g.hasAttribute('color')){
          g.computeBoundingBox()
          const {min,max}=g.boundingBox
          assert.ok(Math.max(Math.abs(min.x),Math.abs(max.x))<r.width/2,name)
          assert.ok(Math.max(Math.abs(min.z),Math.abs(max.z))<r.depth/2,name)
          assert.ok(min.y>0&&max.y<r.height,name)
        }
      }
      if(style.department==='florist'){
        assert.ok(r.scene.getObjectByName('Букеты').geometry.index.count>18000,name)
        assert.ok(r.scene.getObjectByName('Стекло витрин'),name)
      }
      if(style.department==='wedding')
        assert.ok(r.scene.getObjectByName('Складки ткани и букет').geometry.index.count>26000,name)
      assert.ok(calls<=7,name)
      assert.ok(n>4500&&n<64000,name+' '+n)
      total+=n
      if(n>max){max=n;worst=name}
    }finally{
      r.dispose()
      assert.equal(r.scene.children.length,0,name)
    }
  }
  assert.ok(counts.books>=19&&counts.florist>=33&&counts.wedding>=1)
  t.diagnostic(shops.length+' залов, среднее '+Math.round(total/shops.length)+' треугольников, до '+max+' в '+worst)
  t.diagnostic(JSON.stringify(counts))
})
