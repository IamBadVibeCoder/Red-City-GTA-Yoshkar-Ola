import test from 'node:test'
import assert from 'node:assert/strict'
import {World} from '../src/geo/index.js'
import {venue} from '../src/indoors/venues.js'
import {identify} from '../src/indoors/profiles.js'
import {shelf,cooked} from '../src/indoors/food-shelf.js'
import {foodCapacity,localMenu,order,unpack,pocket,packed,streetMenu} from '../src/indoors/refreshment.js'
import {illustration} from '../src/indoors/meal-art.js'
import {filterGoods} from '../src/indoors/food-finder.js'
import archive from '../public/data/world.json' with {type:'json'}

const w=new World(archive)
function game(door,tenant=door.tenants[0]){
  const room={door,shop:venue(tenant),scene:{name:tenant.name},profile:identify(door,tenant),counter:{x:1,z:0}}
  return {room,door,tenant,player:{hp:30,...room.counter},inventory:{},money:2500,sound:{fx(){}},saves:0,save(){this.saves++}}
}

test('Корректные отделы, единицы и ключи в каждом заведении, профильные продукты региональных прилавков',t=>{
  const seen=new Set(),byName=new Map()
  let shops=0,stalls=0
  for(const d of w.doors)for(const tenant of d.tenants){
    const g=game(d,tenant),kind=g.room.shop.category
    const mixed=kind==='retail'&&tenant.name==='Fix Price'
    if(!mixed&&!['grocery','fuel','drinks','cafe','bar','bakery','produce','dairy','deli','pharmacy'].includes(kind))continue
    if(tenant.type==='events_venue')continue
    const list=localMenu(g)
    shops++
    const street=streetMenu(d,tenant)
    if(street.length)stalls++
    const key=d.id+' '+tenant.name
    assert.ok(list.length>=8,key)
    assert.equal(new Set(list.map(o=>o.id)).size,list.length,key)
    for(const o of list.concat(street)){
      assert.equal(Boolean(o.medical),kind==='pharmacy',key)
      if(seen.has(o.id))continue
      seen.add(o.id)
      assert.ok(o.id&&o.section&&o.title&&o.unit&&o.art,key)
      assert.ok(Number.isInteger(o.price)&&o.price>0&&(o.alcohol?o.heal===0:o.heal>0),key)
      assert.match(illustration(o.art,o.id),/<svg /,o.id)
      if(o.prep)assert.equal(cooked.get(o.id).id,o.prep,o.title)
    }
    byName.set(tenant.name,list.map(o=>o.id))
  }
  for(const o of shelf)assert.ok(seen.has(o.id),'Нет продавца для '+o.title)
  const hyper=localMenu(game(w.doors[1466]))
  assert.ok(hyper.length>=170&&new Set(hyper.map(o=>o.section)).size>=20)
  assert.ok(hyper.some(o=>o.id==='ln-fresh'&&o.unit==='200 г'))
  assert.ok(!localMenu(game(w.doors[1468])).some(o=>o.id==='ln25'))
  for(const [name,id] of Object.entries({'Магнит':'mg-price','Пятёрочка':'py-red','Перекрёсток':'pc-green',
    'ВкусВилл':'vv-kefir','Fix Price':'fp-peas','Медведевское':'med-mari','Алёнка':'al-bar','Акконд':'ak-lady',
    'Ситора':'mastoba','Максавит':'travel20','Вита Экспресс':'pure2','Сернурский сырзавод':'halu','Чижик':'ch-trifle'})){
    assert.ok(byName.get(name).includes(id),name)
  }
  assert.ok(!byName.get('Акашево').includes('sushi'))
  assert.ok(!byName.get('Шокта').includes('burger'))
  t.diagnostic(shops+' прилавков, '+stalls+' окон, '+seen.size+' товаров и '+cooked.size+' готовых блюд')
})

test('У разных магазинов общий поиск, отдел и нечувствительность к регистру и ё',()=>{
  const items=localMenu(game(w.doors[1466]))
  const field={value:''},select={value:''},list={scrollTop:126}
  const buttons=items.map(()=>({parentElement:list}))
  let chosen=[]
  filterGoods({querySelector:k=>k==='[data-find]'?field:select},items,buttons,x=>{chosen=x})
  field.value='FRESH   франЦузский'
  field.oninput()
  assert.deepEqual(chosen.map(o=>o.id),['ln-fresh'])
  select.value='Молоко'
  select.onchange()
  assert.equal(chosen.length,0)
  assert.ok(buttons.every(o=>o.hidden))
  field.value='365'
  field.oninput()
  assert.deepEqual(chosen.map(o=>o.id),['ln25','ln32'])
  assert.equal(list.scrollTop,0)
  select.value=''
  field.value='грЕЧКА ядрица'
  field.oninput()
  assert.deepEqual(chosen.map(o=>o.id),['cereal'])
})

test('Сырьё не лечит. Сохранение и приготовление на плитке, на кухне и в гостинице',()=>{
  const g=game(w.doors[1466])
  const buy=()=>order(g,g.room,'cereal',true)
  assert.equal(order(g,g.room,'cereal',false),undefined)
  assert.equal(order(g,g.room,'pure2',true),undefined)
  assert.equal(g.money,2500)
  const product=buy().item
  assert.equal(g.money,2500-product.price)
  assert.equal(g.saves,1)
  g.inventory=JSON.parse(JSON.stringify(g.inventory))
  assert.equal(pocket(g)[0].id,'cereal')
  assert.equal(unpack(g,'cereal'),undefined)
  g.room=null
  assert.equal(unpack(g,'cereal'),undefined)
  g.inventory['Походная плитка']=1
  g.player.car={}
  assert.equal(unpack(g,'cereal'),undefined)
  g.player.car=null
  g.life={wanted:1}
  assert.equal(unpack(g,'cereal'),undefined)
  g.life.wanted=0
  const rice=unpack(g,'cereal')
  assert.ok(rice.prepared)
  assert.equal(rice.gained,0)
  assert.equal(g.player.hp,30)
  assert.equal(g.inventory[product.title],undefined)
  assert.equal(g.inventory['Гречневая каша'],1)
  g.inventory=JSON.parse(JSON.stringify(g.inventory))
  assert.equal(unpack(g,rice.item.id).gained,product.heal)
  assert.equal(g.player.hp,30+product.heal)
  assert.equal(packed(g),0)
  assert.equal(g.saves,3)
  for(const room of [{suite:{label:'Люкс'}},{kitchen:true}]){
    const sample={...g,room,inventory:{[product.title]:1},player:{...g.player,hp:100}}
    assert.equal(unpack(sample,product.id).prepared,true)
    assert.equal(unpack(sample,rice.item.id),undefined)
    assert.equal(packed(sample),1)
  }
})

test('Вместимость рюкзака. Заполненный запас не списывает плату за следующий заказ',()=>{
  const g=game(w.doors[1466])
  const buy=()=>order(g,g.room,'ln25',true)
  for(const n of [4,8]){
    assert.equal(foodCapacity(g),n)
    for(let i=0;i<4;i++)assert.ok(buy())
    const before=g.money
    assert.equal(packed(g),n)
    assert.equal(buy(),undefined)
    assert.equal(g.money,before)
    g.inventory['Городской рюкзак']=1
  }
  assert.equal(g.saves,8)
})
