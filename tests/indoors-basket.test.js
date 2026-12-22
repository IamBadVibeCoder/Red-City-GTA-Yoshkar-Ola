import test from 'node:test'
import assert from 'node:assert/strict'
import data from '../public/data/world.json' with {type:'json'}
import {World} from '../src/geo/index.js'
import {makeRoom} from '../src/indoors/index.js'
import {groceriesTotal,inBasket,payForBasket} from '../src/indoors/food-basket.js'
import {foodCapacity,order,packed} from '../src/indoors/refreshment.js'

const world=new World(data)
function example(run){
  const door=world.doors[1466],tenant=door.tenants.find(t=>t.name==='Лента')
  const room=makeRoom(door,tenant)
  try{
    const g={door,tenant,room,money:1300,player:{hp:72,...room.start},inventory:{},saves:0,
      save(){this.saves++},sound:{fx(){}}}
    const at=where=>{Object.assign(g.player,{x:where.x,z:where.z});return where}
    const shelf=name=>room.objects.find(o=>o.sections?.includes(name))
    const fruit=shelf('Овощи и фрукты'),dairy=shelf('Молоко')
    const till=room.objects.find(o=>o.prompt==='Касса № 8')
    const change=(spot,id,diff=1)=>inBasket(g,room,spot,id,diff)
    const pay=station=>payForBasket(g,room,station)
    run({g,room,fruit,dairy,till,at,change,pay})
  }finally{room.dispose()}
}

test('В отделе товар откладывается до оплаты, на кассе одна транзакция с пересчётом цены',()=>example(({g,room,fruit,dairy,till,at,change,pay})=>{
  assert.equal(change(fruit,'apple'),false)
  assert.equal(change(at(fruit),'apple'),true)
  assert.equal(change(fruit,'ln25'),false)
  assert.equal(change(fruit,'apple'),true)
  assert.equal(change({...fruit},'apple'),false)
  assert.equal(change(at(dairy),'ln25'),true)
  assert.equal(change(dairy,'apple'),false)
  assert.equal(change(dairy,'apple',-1),true,'вернуть можно в любом отделе')
  assert.equal(pay(dairy),undefined)
  assert.equal(pay(till),undefined)
  assert.equal(g.money,1300)
  assert.equal(packed(g),0)
  assert.equal(g.saves,0)
  assert.equal(groceriesTotal(g,room).total,181)
  assert.equal(change(at(till),'apple'),true)
  assert.equal(pay({...till}),undefined)
  assert.equal(pay(till).count,3)
  assert.equal(g.money,1300-286)
  assert.equal(g.saves,1)
  assert.equal(packed(g),3)
  assert.equal(g.inventory['Яблоки из сада'],2)
  assert.equal(g.player.hp,72)
  assert.equal(pay(till),undefined)
  assert.equal(g.saves,1)
  assert.equal(groceriesTotal(g,room).count,0)
}))

test('Прямая покупка и корзина независимы, нехватка денег или места не приводит к частичной оплате',()=>example(({g,room,fruit,till,at,change,pay})=>{
  for(let i=0;i<4;i++)assert.equal(change(at(fruit),'apple'),true)
  assert.equal(change(fruit,'apple'),false)
  assert.ok(order(g,room,'apple',true,fruit))
  assert.equal(pay(at(till)),undefined)
  assert.equal(packed(g),1)
  assert.equal(g.money,1195)
  assert.equal(groceriesTotal(g,room).count,4)
  g.inventory['Городской рюкзак']=1
  assert.equal(foodCapacity(g),8)
  for(let i=0;i<3;i++)assert.equal(change(till,'apple'),true)
  assert.equal(change(till,'apple'),false)
  g.money=730
  assert.equal(pay(till),undefined)
  assert.equal(g.money,730)
  assert.equal(g.saves,1)
  assert.equal(packed(g),1)
  assert.equal(change(till,'apple',-1),true)
  assert.equal(pay(till).count,6)
  assert.equal(packed(g),7)
  assert.equal(g.money,100)
}))

test('Закрытая касса, тревога, подмена точки и смена зала исключают оплату',()=>example(({g,room,fruit,till,at,change,pay})=>{
  assert.equal(change(at(fruit),'apple'),true)
  at(till)
  for(const key of ['raid','cinema','photo','dialogue']){
    g[key]=true
    assert.equal(pay(till),undefined)
    assert.equal(change(till,'apple'),false)
    g[key]=null
  }
  g.room={...room}
  assert.equal(pay(till),undefined)
  g.room=room
  const other=world.doors[1468].tenants[0]
  g.tenant=other
  assert.equal(pay(till),undefined)
  g.tenant=till.seller
  room.basket.push('unknown')
  assert.equal(pay(till),undefined)
  room.basket.pop()
  till.busy=true
  assert.equal(pay(till),undefined)
  till.busy=false
  room.react('rob')
  assert.equal(pay(till),undefined)
  assert.equal(g.saves,0)
  assert.equal(packed(g),0)
  assert.equal(g.money,1300)
}))
