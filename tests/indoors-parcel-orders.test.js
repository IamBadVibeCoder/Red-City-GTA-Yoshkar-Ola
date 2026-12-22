import {test} from 'node:test'
import assert from 'node:assert/strict'
import {Run} from '../src/run.js'
import {World} from '../src/geo/index.js'
import {venue} from '../src/indoors/venues.js'
import {deliveryGoods,getGoods} from '../src/indoors/goods.js'
import {restoreOrders,requestParcel,cancelParcel,collectParcel,notifyParcels} from '../src/indoors/parcel-orders.js'
import {advanceTime} from '../src/stay.js'
import data from '../public/data/world.json' with {type:'json'}

globalThis.innerWidth=844
globalThis.innerHeight=390
const world=new World(data)
const make=(saved=null)=>{
  const hints=[]
  const g=new Run({world,mobile:true,settings:{quality:0,aim:true},hint:t=>hints.push(t),
    sound:{fx(){},speak(){},stopVoice(){}}})
  g.load(true,saved)
  g.hints=hints
  return g
}
const at=(n,name='Ozon')=>{
  const d=world.doors[n],t=d.tenants.find(t=>t.name===name)
  assert.ok(t,'d'+n)
  return [d,t]
}

test('Восстановление. Только заказы с существующим товаром и корректными полями',()=>{
  const order={door:12,tenant:0,name:'Ozon',id:'usb-c',price:119,at:580,due:639,notified:false}
  assert.deepEqual(restoreOrders(),[])
  for(const entry of [null,false,[],{},-1,NaN])assert.deepEqual(restoreOrders(entry),[])
  const wrong=['door','tenant','name','id','price','at','due'].map(key=>({...order,[key]:null}))
  wrong.push({...order,id:'missing'},{...order,due:100},{...order,due:4001},{...order,price:-104},{...order,at:.56})
  assert.deepEqual(restoreOrders(wrong),[])
  const restored=restoreOrders([null,order,...wrong,...Array(6).fill(order)])
  assert.equal(restored.length,4)
  assert.notEqual(restored[0],order)
  assert.deepEqual(restored[0],order)
})

test('У каждого ПВЗ доступны товары, в отделении почты остаётся почтовая касса',context=>{
  const g=make()
  let count=0
  for(const d of world.doors)for(const t of d.tenants){
    const v=venue(t)
    if(v.category!=='parcel')continue
    if(v.label!=='Выдача заказов'){
      assert.equal(requestParcel(g,d,t,'pack-day'),undefined)
      continue
    }
    const items=deliveryGoods(t)
    assert.ok(items.length>=6,t.name)
    assert.ok(items.every(o=>o.section&&o.unit&&o.title&&o.price>0&&getGoods(o.id)===o))
    assert.equal(new Set(items.map(o=>o.id)).size,items.length)
    count++
  }
  assert.ok(count>200)
  context.diagnostic(count+' пунктов')
  const [d,t]=at(109,'Lamoda')
  assert.equal(requestParcel(g,d,t,'power'),undefined)
  const o=requestParcel(g,d,t,'socks')
  assert.equal(o.name,'Lamoda')
  assert.equal(cancelParcel(g,{...o}),false)
  assert.equal(cancelParcel(g,o),true)
  assert.equal(cancelParcel(g,o),false)
})

test('Выдача. Два Ozon, смена дня, маршрут, перенос через сохранение, расчёт строго после получения',()=>{
  let g=make()
  const [d,t]=at(12),[other,branch]=at(18)
  g.inventory={'Посылка':1}
  g.minutes=1438
  const p=g.money
  const order=requestParcel(g,d,t,'usb-c')
  assert.equal(g.money,p)
  assert.ok(order.due>1440)
  assert.equal(requestParcel(g,d,branch,'usb-c'),undefined)
  assert.equal(requestParcel(g,{...d},t,'usb-c'),undefined)
  const data=JSON.parse(JSON.stringify(g.runs))
  g=make(data)
  assert.equal(g.parcelOrders.length,1)
  const o=g.parcelOrders[0]
  assert.deepEqual(o,order)
  g.enter(d,t)
  const place=()=>Object.assign(g.player,g.room.counter)
  place()
  assert.equal(collectParcel(g,o),undefined)
  advanceTime(g,110)
  g.hints.length=0
  g.menu='pause'
  notifyParcels(g)
  assert.equal(g.hints.length,0)
  g.menu=null
  notifyParcels(g)
  notifyParcels(g)
  assert.equal(g.hints.length,1)
  const previousRoom=g.room
  g.leave()
  assert.equal(collectParcel(g,o),undefined)
  g.enter(other,branch)
  place()
  assert.equal(collectParcel(g,o),undefined)
  g.leave()
  g.enter(d,t)
  assert.equal(collectParcel(g,o),undefined)
  place()
  assert.equal(collectParcel(g,o,previousRoom),undefined)
  assert.equal(collectParcel(g,{...o}),undefined)
  g.room.alarm=true
  assert.equal(collectParcel(g,o),undefined)
  g.room.alarm=false
  g.money=o.price-1
  assert.equal(collectParcel(g,o),undefined)
  g.money=p
  assert.deepEqual(g.inventory,{'Посылка':1})
  assert.equal(g.parcelOrders.length,1)
  const item=collectParcel(g,o)
  assert.ok(item)
  assert.equal(g.money,p-o.price)
  assert.equal(g.inventory[item.title],1)
  assert.equal(collectParcel(g,o),undefined)
  assert.equal(g.money,p-o.price)
  assert.equal(g.parcelOrders.length,0)
  g.leave()
  const resumed=make(JSON.parse(JSON.stringify(g.runs)))
  assert.deepEqual(resumed.parcelOrders,[])
  assert.equal(resumed.inventory[item.title],1)
  assert.equal(resumed.inventory['Посылка'],1)
})

test('Нет места в инвентаре или вещь уже есть. Деньги и заказ не теряются',()=>{
  const g=make(),p=g.money
  const [d,t]=at(12)
  g.enter(d,t)
  Object.assign(g.player,g.room.counter)
  for(const id of ['pack-day','usb-c','hat','socks']){
    const item=deliveryGoods(t).find(o=>o.id===id)||deliveryGoods(t)[0]
    assert.ok(requestParcel(g,d,t,item.id))
  }
  assert.equal(requestParcel(g,d,t,'pack-day'),undefined)
  advanceTime(g,120)
  const [a,b]=g.parcelOrders
  g.inventory[getGoods(a.id).title]=1
  g.inventory[getGoods(b.id).title]=24
  assert.equal(collectParcel(g,a),undefined)
  assert.equal(collectParcel(g,b),undefined)
  assert.equal(g.money,p)
  assert.equal(g.parcelOrders.length,4)
  g.leave()
})
