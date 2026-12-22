import {deliveryGoods,localGoods} from '../src/indoors/goods.js'
import {access} from './floor-access.js'
import test from 'node:test'
import assert from 'node:assert/strict'
import {World} from '../src/geo/index.js'
import {makeRoom} from '../src/indoors/index.js'
import {identify} from '../src/indoors/profiles.js'
import {localMenu,stationMenu,order} from '../src/indoors/refreshment.js'
import data from '../public/data/world.json' with {type:'json'}

const world=new World(data)
const examples=[
  [1466,'Лента','lenta'],[2038,'Перекрёсток','cross'],[25,'Перекрёсток','cross'],
  [2410,'Перекрёсток','cross'],[1451,'Магнит','magnit'],[876,'Магнит','magnit'],
  [2451,'Магнит','magnit'],[2088,'Eurospar','eurospar'],[1332,'Eurospar','eurospar'],
  [2047,'Smart','smart'],[2026,'Smart','smart'],[836,'Светофор','warehouse'],
]
function game(id,name){
  const door=world.doors[id],tenant=door.tenants.find(t=>t.name===name)
  assert.ok(tenant,'d'+id)
  const room=makeRoom(door,tenant)
  return {room,door,tenant,player:{hp:12,...room.start},money:2500,sound:{fx(){}},inventory:{},save(){}}
}
test('Гипермаркеты. Подход от входа к каждому отделу, внешнему павильону и действующей кассе',t=>{
  let count=0,max=0
  for(const [id,name,code] of examples){
    const g=game(id,name),r=g.room
    try{
      assert.equal(r.profile.code,code)
      assert.ok(r.profile.hyper)
      assert.ok(r.width*r.depth<=r.footprint+.001)
      if(id===1466){
        assert.equal(r.width*r.depth,4680)
        assert.equal(r.profile.pairs*2,16)
        assert.ok(r.height>7&&r.objects.length>70)
        assert.equal(r.shop.label,'Гипермаркет')
        assert.ok(r.portals.some(o=>o.tenant?.type==='cafe'&&o.door.id===1468))
        assert.ok(!r.directory.some(o=>o.tenant===g.tenant))
      }
      if(id===2038)assert.equal(r.width*r.depth,1700)
      const connected=access(r)
      for(const focus of [r.counter,...r.objects,...(r.portals||[]).filter(o=>o.tenant)]){
        const address=[id,focus.prompt||focus.tenant?.name||'касса',focus.x,focus.z].join(' ')
        assert.equal(r.blocked(focus.x,focus.z,.387),false,address)
        assert.ok(connected(focus),address)
      }
      const all=localMenu(g)
      const shown=new Set()
      for(const where of r.objects){
        const stock=stationMenu(g,where)
        assert.ok(stock.length,where.prompt)
        if(!where.sections)assert.deepEqual(stock,all)
        else for(const item of stock){assert.ok(where.sections.includes(item.section));shown.add(item.id)}
        count++
      }
      if(code==='lenta')assert.deepEqual(shown,new Set(all.map(o=>o.id)))
      let tris=0
      for(const o of r.scene.children)if(o.isInstancedMesh)tris+=o.count*(o.geometry.index?.count||o.geometry.attributes.position.count)/3
      assert.ok(tris<61500,id+' '+tris)
      max=Math.max(max,tris)
      assert.ok(r.waiting.some(n=>n.till))
      for(let f=0;f<80;f++)r.update(.05,g.player,600)
      for(const n of r.waiting)assert.ok(n.task.kind)
    }finally{r.dispose();assert.equal(r.scene.children.length,0)}
  }
  t.diagnostic(examples.length+' залов, '+count+' точек продажи, максимум '+max+' треугольников без печати и НПС')
})
test('Лента. Прилавок сверяет место, отдел, продавца и тревогу, соседняя касса показывает общий ассортимент',()=>{
  const g=game(1466,'Лента'),r=g.room
  try{
    const stand=r.objects.find(o=>o.sections?.includes('Овощи и фрукты'))
    const till=r.objects.find(o=>!o.sections)
    const buy=(item,loc=stand)=>order(g,r,item,true,loc)
    assert.equal(buy('apple'),undefined)
    Object.assign(g.player,{x:stand.x,z:stand.z})
    assert.equal(buy('ln25'),undefined)
    assert.equal(buy('apple',{...stand}),undefined)
    assert.equal(buy('apple').item.price,105)
    assert.equal(g.money,2395)
    assert.equal(buy('ln25',till),undefined)
    Object.assign(g.player,{x:till.x,z:till.z})
    assert.equal(buy('ln25',till).item.price,76)
    r.react('rob')
    assert.equal(buy('ln25',till),undefined)
    assert.equal(g.money,2319)
    const cafe=world.doors[1468]
    assert.ok(!identify(cafe,cafe.tenants[0])?.hyper)
  }finally{r.dispose()}
})

test('У дома. В каждом магазине есть проходы к обоим холодильникам и доступ ко всему ассортименту по отделам',t=>{
  const brands=new Map()
  let positions=0,max=0
  for(const d of world.doors)for(const tenant of d.tenants){
    if(!['convenience','supermarket'].includes(tenant.type))continue
    if(tenant.medical65!=='market'&&!['Пятёрочка','Чижик','Победа','Фасоль','Spar','Спар','Светофор','Smart','ВкусВилл'].includes(tenant.name))continue
    const g=game(d.id,tenant.name),r=g.room
    try{
      assert.ok(r.profile?.hyper)
      if(!r.profile.neighbourhood)continue
      const connected=access(r),shown=new Set()
      brands.set(r.profile.code,(brands.get(r.profile.code)||0)+1)
      if(r.profile.code==='vkus'){
        assert.equal(d.id,75)
        assert.equal(r.profile.evidence,'historic')
        assert.ok(localMenu(g).length>60)
        const goat=stationMenu(g,r.objects.find(o=>o.sections.includes('Из козьего молока')))
        assert.deepEqual(goat.map(o=>o.id),['vv-milk','vv-kefir','vv-curd'])
        assert.equal(goat[2].unit,'4% · 100 г')
      }
      if(d.id===1475){
        assert.equal(r.profile.anno,true)
        assert.equal(r.profile.checker,'chevron')
        assert.equal(new Set(r.objects.filter(o=>!o.sections).map(o=>o.prompt)).size,4)
        assert.ok(r.objects.find(o=>o.prompt==='Выбрать кофе'))
      }
      if(d.id===7608)assert.equal(r.profile.lib,true)
      if(d.id===553)assert.equal(r.width*r.depth,384)
      assert.ok(r.width*r.depth<r.footprint+.01,d.id+' превышение площади')
      assert.equal(r.blocked(r.counter.x,r.counter.z,.41),false)
      assert.ok(connected(r.counter))
      for(const o of r.objects){
        const note=d.id+' '+o.prompt+' '+o.x+' '+o.z
        assert.equal(r.blocked(o.x,o.z,.388),false,note)
        assert.ok(connected(o),note)
        assert.ok(Math.hypot(o.x-r.counter.x,o.z-r.counter.z)>1.82,note)
        const stock=stationMenu(g,o)
        if(o.seller?.hallStand){
          // A parcel locker and a toy machine in the vestibule have
          // their own stock. Neither may sell the supermarket's food.
          assert.equal(o.seller.building,d.id===514?970:6324,note)
          assert.deepEqual(stock,[],note)
          assert.equal(o.station,o.seller.name==='5Post'?'locker':'goods',note)
          assert.ok((o.station==='locker'?deliveryGoods(o.seller):localGoods(o.seller)).length,note)
        }else assert.ok(stock.length,note)
        if(o.sections)for(const item of stock)shown.add(item.id)
        positions++
      }
      assert.deepEqual(shown,new Set(localMenu(g).map(o=>o.id)),'d'+d.id)
      let tris=0
      for(const o of r.scene.children)if(o.isInstancedMesh)tris+=o.count*(o.geometry.index?.count||o.geometry.attributes.position.count)/3
      assert.ok(tris<39000)
      max=Math.max(max,tris)
    }finally{r.dispose()}
  }
  for(const brand of ['five','bird','victory','fasol','spar','small-smart','small-light','vkus'])assert.ok(brands.has(brand))
  t.diagnostic([...brands].map(([key,n])=>key+' '+n).join(', ')+', точек '+positions+', до '+max+' треугольников')
})
