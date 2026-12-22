import test from 'node:test'
import assert from 'node:assert/strict'
import {World,dist} from '../src/geo/index.js'
import {Run} from '../src/run.js'
import {updatedEntrance} from '../src/room-snapshot.js'
import {closedAt} from '../src/geo/opening-hours.js'
import {makeRoom} from '../src/indoors/index.js'
import {order,stationMenu,localMenu} from '../src/indoors/refreshment.js'
import {access} from './floor-access.js'
import {checkBounds} from './interior-bounds.js'
import data from '../public/data/world.json' with {type:'json'}

const w=new World(data),q=w.sites.saturn64
const byKey=key=>q.doors.find(d=>d.saturn64.key===key)

test('Сатурн, Западная, Медведево и магазины с отдельными входами на Эшкинина и Чернякова',()=>{
  assert.equal(q.doors.length,30)
  assert.equal(w.saturn64.length,16)
  assert.equal(q.doors.reduce((n,d)=>n+d.tenants.length,0),34)
  assert.equal(w.buildings[29874].name,'ТЦ «Сатурн»')
  assert.equal(w.buildings[14141].doors.filter(d=>d.porch).length,3)
  for(const [key,id,edge] of [['light',2188,1],['tools',2189,0],['wave',2192,2],['barber',7481,2],
    ['mag',1690,5],['pickup',1691,5],['magnit',2149,5],['ozon',2150,0],['esh',1998,0],['chern',1973,3]]){
    assert.equal(byKey(key).id,id)
    assert.equal(byKey(key).saturn64.i,edge)
  }
  for(const d of q.doors){
    assert.ok(!w.blocked(d.x+d.nx,d.z+d.nz,.38))
    if(d.b.id===29874)assert.match(d.tenants[0].searchAlias,/Сатурн/)
    else assert.ok(d.stairs?.depth>d.stairs?.start)
    for(const o of q.doors)if(o!==d)assert.ok(dist(d,o)>2.13,d.id+' '+o.id)
  }
  assert.deepEqual(byKey('nuts').tenants.map(t=>t.name),['Орешечкин','Tasty Cloud'])
  const closed=(key,day,minutes,index=0)=>closedAt({day,minutes},byKey(key),byKey(key).tenants[index])
  assert.ok(!closed('wave',1,22)&&closed('wave',1,73))
  assert.ok(!closed('light',1,73)&&closed('light',4,73))
  assert.ok(!closed('yola',2,776)&&closed('yola',2,797)&&!closed('yola',2,815))
  assert.ok(!closed('berries',1,555)&&closed('wild',1,555))
  assert.ok(closed('nuts',2,1273)&&!closed('nuts',2,1273,1))
})

test('У бывших общих входов остаются старые ключи касс и переход из сохранения в нужный отдел',()=>{
  assert.equal(q.earlier.length,13)
  for(const {old,d,t} of q.earlier){
    const location={x:old.x,z:old.z,yaw:0}
    const move=interior=>updatedEntrance(w,{location,interior}),out=move(old)
    assert.equal(out.interior.name,t.name)
    assert.equal(out.interior.id,d.id)
    assert.ok(dist(out.location,d)<2)
    assert.equal(move({...old,x:old.x+1}).location,location)
    assert.equal(move({...old,name:'Иное заведение'}).location,location)
    assert.equal(Reflect.get(Run.prototype,'till',{tenant:t}),[t.x,t.z,old.name].join('|'))
  }
})

test('Все 34 помещения. Свободный проход к стойкам и объектам на первом этаже',()=>{
  for(const door of q.doors)for(const tenant of door.tenants){
    const r=makeRoom(door,tenant)
    try{
      const reachable=access(r)
      for(const p of [r.start,r.counter,r.exit,...(r.objects??[]).filter(o=>!o.ground)]){
        assert.ok(reachable(p),door.id+' '+tenant.name+' '+p.x+', '+p.z)
      }
      for(const mesh of r.scene.children)if(mesh.geometry)checkBounds(mesh,r,door.id+' '+tenant.name)
      if(tenant.saturn64==='more'){
        assert.equal(r.profile.code,'more64')
        assert.ok(r.mirror&&reachable(r.mirror.pose))
        assert.equal(r.objects.length,1)
      }
      if(tenant.saturn64==='candy'){
        assert.equal(r.profile.code,'mir')
        assert.equal(r.objects.length,2)
      }
      if(tenant.name==='Орешечкин'||tenant.name==='Шаурма Хаус'){
        const ids=localMenu({door,tenant,room:r}).map(o=>o.id)
        const required=tenant.name==='Орешечкин'?['almond','cashew','walnut','dried-date','prunes']:['sh-classic','sh-rich-cheese','sh-fries','sh-coffee']
        for(const id of required)assert.ok(ids.includes(id),id)
      }
    }finally{r.dispose()}
  }
})

test('Хмель и солод, Волна, Пивной №1. Оба отдела доступны на всех адресах, банки на Западной',ctx=>{
  const counts={malt:0,wave:0,first:0}
  for(const d of w.doors)for(const t of d.tenants){
    const key=/^хмель и солод$/iu.test(t.name)?'malt':t.name==='Пивной №1'?'first':t.saturn64==='wave'?'wave':null
    if(!key)continue
    counts[key]++
    const r=makeRoom(d,t)
    try{
      const reach=access(r),g={room:r,tenant:t}
      assert.equal(r.profile.fit64,key)
      assert.equal(r.objects.length,2)
      for(const mesh of r.scene.children)if(mesh.geometry)checkBounds(mesh,r,d.id+' '+t.name)
      for(const pt of [r.exit,r.counter,r.clerk,...r.objects])assert.ok(reach(pt),d.id+' '+pt.x+', '+pt.z)
      const sections=r.objects.flatMap(o=>o.sections),goods=localMenu(g)
      for(const item of goods)assert.ok(sections.includes(item.section),d.id+' '+item.title)
      assert.equal(goods.some(i=>i.id==='can-ipa'&&i.alcohol&&i.heal===0),t.saturn64==='hop')
      assert.equal(goods.some(i=>i.id==='spirit-gin'),false)
      assert.ok(goods.some(i=>i.id==='beer-zero'&&!i.alcohol))
    }finally{r.dispose()}
  }
  ctx.diagnostic(JSON.stringify(counts))
  assert.ok(counts.malt>=5&&counts.wave===1&&counts.first>=4)
})

function follow(r,p,to){
  for(let n=Math.ceil(dist(p,to)/.04);n>0;n--){
    p.x+=(to.x-p.x)/n
    p.z+=(to.z-p.z)/n
    assert.ok(!r.blocked(p.x,p.z,.398,p.ground),JSON.stringify(p))
    p.ground=r.floor(p.x,p.z,p.ground)
    assert.ok(r.headroom(p.x,p.z,p.ground)>p.ground+1.91)
  }
}

test('Light Lounge 2.0. Лестница туда и обратно, доступ к меню только со своего этажа',()=>{
  const door=byKey('light'),t=door.tenants[0],r=makeRoom(door,t),b=r.balcony
  const p={...r.start,ground:0,hp:72}
  const g={door,tenant:t,room:r,player:p,inventory:{},money:2400,sound:{fx(){}},save(){}}
  try{
    assert.ok(r.height<=door.b.h&&r.width*r.depth<r.footprint)
    const station=b.upstairs
    const path=[r.counter,r.start,{x:b.x,z:b.start+1.012},{x:b.x,z:b.end-1.339},
      {x:2.189,z:b.end-1.339},{x:2.189,z:station.z},station]
    const menu=localMenu(g)
    assert.ok(menu.length>10)
    assert.deepEqual(stationMenu(g,station),menu)
    const item=menu.find(i=>i.heal>0)
    follow(r,p,r.counter)
    assert.equal(order(g,r,item.id,true,station),undefined)
    for(const to of path)follow(r,p,to)
    assert.equal(p.ground,b.rise)
    const upper=access(r,b.rise,station)
    assert.ok(upper({x:-1.719,z:3.58}))
    assert.ok(upper({x:1.732,z:.889}))
    assert.ok(upper(r.visitors.find(v=>v.seller===t)))
    assert.equal(order(g,r,item.id,true),undefined)
    assert.equal(order(g,r,item.id,true,{...station}),undefined)
    assert.equal(order(g,r,item.id,true,station).item.title,item.title)
    for(const to of path.reverse())follow(r,p,to)
    follow(r,p,r.exit)
    assert.equal(p.ground,0)
  }finally{r.dispose()}
})

test('На бульваре 75-летия Победы метка покупки из сюжета лежит на верхней площадке магазина',async()=>{
  const {places}=await import('../src/story/shifts/places.js')
  const [x,z,name]=places.post.shop,d=byKey('magnit')
  assert.equal(d.tenants[0].name,name)
  assert.ok(dist(d,{x,z})<d.stairs.start)
  assert.equal(w.floor(x,z),d.stairs.height)
  assert.equal(w.blocked(x,z,.38,d.stairs.height),false)
})
