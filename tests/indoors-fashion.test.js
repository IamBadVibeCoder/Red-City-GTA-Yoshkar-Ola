import {test} from 'node:test'
import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import {World} from '../src/geo/index.js'
import {makeRoom} from '../src/indoors/index.js'
import {identify} from '../src/indoors/profiles.js'
import {fashionProfile} from '../src/indoors/fashion-profile.js'
import {slotsFor} from '../src/wardrobe.js'
import {checkBounds} from './interior-bounds.js'

const city=new World(JSON.parse(readFileSync(new URL('../public/data/world.json',import.meta.url))))
const shops=city.doors.flatMap(d=>d.tenants.map(t=>({d,t,p:identify(d,t)})))
const fashion=shops.filter(q=>q.p?.family==='fashion')

test('Photographic references distinguish individual branches from chain templates',()=>{
  const addresses=[
    ['bags6','улица Кирова, 6','hall'],
    ['bags43','Красноармейская улица, 43','hall'],
    ['bags16','улица Баумана, 16','hall'],
    ['belwest6','улица Кирова, 6','part'],
    ['garderob105','Советская улица, 105','part'],
    ['mega42','улица Суворова, 42А','part'],
  ]
  for(const [code,address,level] of addresses){
    const hits=fashion.filter(q=>q.p.code===code)
    assert.equal(hits.length,1,code)
    const [{d,t,p}]=hits
    assert.equal(t.addr||d.b.addr,address,code)
    assert.equal(p.evidence,level,code)
    for(const override of [{addr:'Другая улица, 7'},{name:'Анонимный магазин'}])
      assert.ok(['typical','chain'].includes(fashionProfile(d,{...t,...override}).evidence),code)
  }
  assert.equal(fashion.filter(q=>q.t.name==='Slavia'&&q.p.evidence==='chain').length,2)
  const bridal=shops.find(q=>q.t.name==='Мир свадьбы')
  assert.notEqual(bridal.p.family,'fashion')
  assert.equal(fashionProfile(bridal.d,bridal.t),undefined)
  assert.deepEqual(slotsFor(bridal.t),[])
  for(const {t,p} of shops)if(slotsFor(t).length)assert.equal(p?.family,'fashion',t.name)
})

test('All clothing shops keep a clear aisle and a safe fitting camera with no crossing bystanders',t=>{
  let stages=0,total=0,max=0,worst=''
  const counts={}
  for(const {d,t:tenant,p} of fashion){
    const name=tenant.name+' #'+d.id
    counts[p.evidence]=(counts[p.evidence]||0)+1
    const r=makeRoom(d,tenant)
    try{
      assert.ok(r.scene.getObjectByName('Одежда и аксессуары'),name)
      assert.equal(r.blocked(r.clerk.x,r.clerk.z,.42),false,name)
      assert.equal(r.blocked(0,r.counter.z-1),true,name)
      for(let z=r.counter.z;z<=r.exit.z;z+=.089)assert.equal(r.blocked(0,z,.48),false,name)
      for(const s of [-1,1])assert.equal(r.blocked(s*.817,r.counter.z+.075,.36),false,name)
      for(const a of r.visitors)assert.ok(Math.abs(a.x)>1&&!r.blocked(a.x,a.z,.35),name)
      assert.equal(!!r.mirror,slotsFor(tenant).length>0,name)
      if(r.mirror){
        stages++
        const {x,z,pose,camera}=r.mirror
        assert.ok(!r.blocked(pose.x,pose.z,.48)&&!r.blocked(camera.x,camera.z,.213),name)
        assert.ok(r.blocked(x,z,.1),name)
        for(const n of r.visitors)assert.ok(n.z>camera.z+.35,name)
      }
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
      assert.ok(n>2000&&n<64000,name+' '+n)
      total+=n
      if(n>max){max=n;worst=name}
    }finally{
      r.dispose()
      assert.equal(r.scene.children.length,0,name)
    }
  }
  assert.ok(fashion.length>=85&&stages>=65)
  t.diagnostic(fashion.length+' залов, '+stages+' примерочных, среднее '+Math.round(total/fashion.length)+' треугольников, до '+max+' в '+worst)
  t.diagnostic(JSON.stringify(counts))
})
