import test from 'node:test'
import assert from 'node:assert/strict'
import {World} from '../src/geo/index.js'
import {edge} from '../src/geo/blocks.js'
import {businessHours} from '../src/geo/opening-hours.js'
import data from '../public/data/world.json' with {type:'json'}
import {Fixtures} from '../src/destruction.js'
import {warehouseAt as at} from '../src/geo/grocery.js'
import {trackWood} from '../src/geo/wood.js'

const w=new World(data)
test('Гастрономы · дубли старого импорта и два арендатора Рябинина, 33',()=>{
  const tenant=id=>w.doors[id].tenants[0]
  assert.equal(tenant(553).name,'Пятёрочка')
  assert.equal(w.doors[553].floorExtension.area,384)
  assert.equal(tenant(1211).source,'unverified-site')
  assert.equal(tenant(744).source,'unverified-site')
  const d=w.doors[1206]
  assert.ok(d.tenants.some(t=>t.name==='Чижик'&&t.type==='supermarket'))
  assert.ok(d.tenants.some(t=>t.name.includes('Йола')))
  const f=new Fixtures(w)
  f.refresh(d);trackWood(w,d)
  for(let t=.58;t<15.2;t+=.25){
    const x=d.x+t*d.nx,z=d.z+t*d.nz
    assert.ok(!w.blocked(x,z,.44)&&!f.at(x,z,.44))
  }
})

test('Продсклады · шесть точных графиков из перечня сети и новый вход',()=>{
  for(const [id,close] of [[733,21],[1482,21],[1739,20],[1920,21],[2087,20],[7608,21]]){
    const t=w.doors[id].tenants.find(t=>t.name==='Победа')
    assert.equal(t.type,'convenience')
    assert.equal(businessHours(t).listed,true)
    assert.equal(businessHours(t).rule,'08:00-'+close+':00')
  }
  const d=w.doors[7608],q=at(12.24,0)
  assert.equal(d.b.addr,'улица Карла Либкнехта, 13')
  assert.equal(d.b.estimated,true)
  assert.ok(Math.hypot(q.x-d.x,q.z-d.z)<.01)
})

test('Карла Либкнехта, 13 · с 15 мест мимо остальных машин до асфальта улицы',()=>{
  const f=new Fixtures(w)
  const c=at(0,0),e=edge(w.doors[7608].b.p,0)
  const slots=w.parking.filter(q=>Math.hypot(q.x-c.x,q.z-c.z)<29)
  f.refresh(c);trackWood(w,c)
  assert.equal(slots.length,15)
  for(const slot of slots){
    const u=(slot.x-c.x)*e.nz-(slot.z-c.z)*e.nx,
      v=(slot.x-c.x)*e.nx+(slot.z-c.z)*e.nz,dir=v<14?1:-1
    const side=u>4.5?-1:1,mid=14.714,r=4.86,end=15.2*side
    const check=(a,b,du,dv)=>{
      for(const delta of [-1.23,0,1.23]){
        const {x,z}=at(a+delta*du,b+delta*dv)
        assert.ok(!w.blocked(x,z,.94,0,true)&&!f.at(x,z,.94))
        for(const q of slots)if(q!==slot)for(const d of [-1.23,0,1.23]){
          const ds=Math.hypot(x-q.x+d*e.nx,z-q.z+d*e.nz)
          assert.ok(ds>1.88)
        }
      }
    }
    for(let b=v;(mid-b)*dir>=r;b+=.15*dir)check(u,b,0,dir)
    for(let j=0;j<=60;j++){
      const a=j*Math.PI/120
      check(u+side*r*(1-Math.cos(a)),mid-dir*r*(1-Math.sin(a)),side*Math.sin(a),dir*Math.cos(a))
    }
    for(let a=u+side*r;(end-a)*side>=r;a+=.15*side)check(a,mid,side,0)
    for(let j=0;j<=60;j++){
      const a=j*Math.PI/120
      check(end-side*r*(1-Math.sin(a)),mid+r*(1-Math.cos(a)),side*Math.cos(a),Math.sin(a))
    }
    for(let b=mid+r;b<33.7;b+=.15)check(end,b,0,1)
  }
})


test('Магазины смешанных товаров · старые индексы и последние позиции в списке арендаторов',()=>{
  for(const [id,index,name,type] of [
    [248,0,'Fix Price','variety_store'],[979,0,'Fix Price','variety_store'],
    [28,4,'Fix Price','variety_store'],[28,6,'Рубль Бум','chemist'],[1245,0,'Рубль Бум','chemist']
  ]){
    const t=w.doors[id].tenants[index]
    assert.equal(t.name,name)
    assert.equal(t.type,type)
  }
  assert.equal(w.doors[1073].tenants[0].name,'Ozon')
  for(const id of [345,647,784,847,1029,1073,1137,1260,1340,1748,1810,1818,1909,2029,2200,7528]){
    const d=w.doors[id],shops=d.tenants.filter(t=>t.name==='Fix Price')
    if(id===1340){
      assert.equal(shops.length,0)
      assert.deepEqual(d.tenants.map(t=>[t.name,t.type]),[['Народная столовая','cafe'],['Миндальница','confectionery']])
      assert.ok(d.tenants[1].estimated)
      assert.ok(!w.blocked(d.x+d.nx*1.74,d.z+d.nz*1.74,.44))
      assert.ok(w.sites.mashin63.earlier.some(({old,t})=>old.id===id&&old.name==='Fix Price'&&old.type==='variety_store'&&t===d.tenants[1]))
      continue
    }
    assert.equal(shops.length,1,id+'')
    assert.equal(shops[0].type,'variety_store')
    assert.ok(shops[0].estimated)
    if(id===7528)assert.deepEqual(d.tenants.map(t=>t.name),['Fix Price','Максавит'])
    else assert.ok(d.tenants.indexOf(shops[0])>0)
    assert.ok(!w.blocked(d.x+d.nx*1.74,d.z+d.nz*1.74,.44))
  }
})
