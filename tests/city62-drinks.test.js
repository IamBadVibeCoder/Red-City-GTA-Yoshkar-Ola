import test from 'node:test'
import assert from 'node:assert/strict'
import {World,dist} from '../src/geo/index.js'
import {Run} from '../src/run.js'
import {warmRooms} from '../src/venue-loader.js'
import {venue} from '../src/indoors/venues.js'
import {localMenu,stationMenu,order,unpack,pocket,shortfall} from '../src/indoors/refreshment.js'
import {inBasket,payForBasket} from '../src/indoors/food-basket.js'
import {retailDrinks} from '../src/indoors/bottles62.js'
import {access} from './floor-access.js'
import {checkBounds} from './interior-bounds.js'
import data from '../public/data/world.json' with {type:'json'}

const world=new World(data),{pub,door,other}=world.sites.libknekhtaShops62
await warmRooms()
function session(mobile,saved={}){
  const g=new Run({world,mobile,settings:{quality:0,auto:false},hint(){},sound:{fx(){},speak(){},stopVoice(){}}})
  g.load(true,saved)
  g.day=4
  g.minutes=982
  return g
}
function visit(d,mobile=true){
  const g=session(mobile)
  Object.assign(g.player,{x:d.x+d.nx,z:d.z+d.nz,car:null,ground:0})
  g.enter(d,d.tenants[0]??d.retailEntry.tenant)
  return g
}

test('Две двери Русалки выходят на разные крыльца одного магазина и восстанавливаются после сохранения',()=>{
  assert.equal(door.id,9232)
  assert.equal(other.id,9233)
  assert.ok(Math.abs(dist(door,other)-7.6)<.12)
  for(const entry of [door,other]){
    const g=visit(entry,entry===door)
    const r=g.room
    assert.equal(r.door,door)
    assert.equal(r.shopExit.door,other)
    assert.ok(Math.abs(r.exit.x-r.shopExit.x+7.6)<.01)
    assert.equal(g.player.x,entry===door?r.exit.x:r.shopExit.x)
    const floor=access(r)
    for(const p of [r.start,r.exit,r.counter,r.clerk,r.shopExit,r.shopExit.entry,...r.objects]){
      assert.ok(floor(p)&&!r.blocked(p.x,p.z,.379))
    }
    for(const mesh of r.scene.children)if(mesh.geometry)checkBounds(mesh,r,'Русалка')
    g.save()
    const resumed=session(false,JSON.parse(JSON.stringify(g.runs)))
    assert.equal(resumed.door.id,entry.id)
    assert.equal(resumed.player.x,g.player.x)
    assert.equal(resumed.till,g.till)
    for(const [run,end] of [[g,entry],[resumed,entry===door?other:door]]){
      const p=end===door?run.room.exit:run.room.shopExit
      Object.assign(run.player,{x:p.x,z:p.z})
      assert.equal(run.interaction[1],'exit')
      assert.equal(run.interaction[2],end)
      run.action()
      assert.equal(run.room,null)
      assert.ok(dist(run.player,end)<3.6)
    }
  }
})

test('18+ не восстанавливает здоровье. Покупка сразу, корзина, загрузка, расход одной бутылки при полном здоровье',()=>{
  const g=visit(pub),r=g.room,stock=localMenu(g)
  for(const mesh of r.scene.children)if(mesh.geometry)checkBounds(mesh,r,'Пивтека')
  assert.equal(pub.id,9231)
  assert.equal(r.start.x,-.94)
  assert.equal(r.exit.x,-.94)
  assert.ok(access(r)(r.clerk))
  const item=stock.find(o=>o.id==='beer-bud')
  assert.equal(item.price,83)
  assert.equal(item.alcohol,true)
  const [snack,cold]=r.objects
  assert.ok(stationMenu(g,snack).some(o=>o.id==='fish-dried'))
  assert.ok(!stationMenu(g,snack).includes(item))
  assert.ok(stationMenu(g,cold).includes(item))
  Object.assign(g.player,{x:cold.x,z:cold.z,hp:100})
  g.money=2000
  assert.equal(shortfall(g,item,false),undefined)
  assert.equal(inBasket(g,r,snack,item.id,1),false)
  for(let i=0;i<2;i++)assert.equal(inBasket(g,r,cold,item.id,1),true)
  assert.equal(payForBasket(g,r,cold),undefined)
  assert.equal(g.money,2000)
  Object.assign(g.player,r.counter)
  assert.equal(payForBasket(g,r).total,166)
  assert.equal(g.money,1834)
  assert.equal(order(g,r,item.id,false).gained,0)
  assert.equal(g.player.hp,100)
  assert.equal(g.money,1751)
  assert.equal(order(g,r,'spirit-clear',true),undefined)
  assert.equal(order(g,r,'beer-zero',false),undefined)
  const restored=session(false,JSON.parse(JSON.stringify(g.runs)))
  assert.equal(pocket(restored).find(o=>o.id===item.id).n,2)
  assert.equal(unpack(restored,item.id).gained,0)
  assert.equal(restored.inventory[item.title],1)
  restored.player.hp=73
  assert.equal(unpack(restored,item.id).gained,0)
  assert.equal(restored.player.hp,73)
  assert.equal(unpack(restored,item.id),undefined)
  assert.ok(order(restored,restored.room,'beer-zero').gained>0)
  restored.leave()
  g.leave()
})

test('Настоящие отделы зависят от формата магазина. Чайная, медучреждение и торговый центр не становятся алкомаркетом',t=>{
  const counts={}
  for(const d of world.doors)for(const tenant of d.tenants){
    const type=retailDrinks(tenant)
    const shop=venue(tenant)
    if(!type){
      if(tenant.type==='tea')assert.ok(!localMenu({room:{shop},tenant}).some(o=>o.alcohol))
      continue
    }
    counts[type]=(counts[type]||0)+1
    assert.equal(shop.category,'drinks')
    const stock=localMenu({room:{shop},tenant})
    const has=id=>stock.some(o=>o.id===id)
    assert.ok(stock.some(o=>o.alcohol)&&stock.some(o=>!o.alcohol))
    assert.ok(stock.every(o=>o.alcohol?o.heal===0:o.heal>0))
    if(type==='tap'){
      assert.ok(has('tap-light')&&has('cider-apple')&&has('fish-jerky')&&has('beer-zero'))
      assert.ok(!has('spirit-clear')&&!has('wine-white'))
    }
    if(type==='corner')assert.ok(has('white')&&has('m32')&&has('candy')&&!has('tap-light'))
    if(type==='local')assert.ok(has('med-velvet')&&has('med-zero')&&has('med-mari')&&!has('spirit-gin'))
    if(['red','bristol','bottles'].includes(type))assert.ok(has('wine-fizz')&&has('spirit-gin')&&has('beer-light')&&!has('tap-light'))
  }
  for(const type of ['tap','local','red','bristol','corner','wine','bottles'])assert.ok(counts[type])
  for(const [name,type] of [['Русалка','mall'],['Медведевское стоматологическое отделение','dentist'],['Пивная Культура','bar']]){
    assert.equal(retailDrinks({name,type}),undefined)
  }
  t.diagnostic(JSON.stringify(counts))
})
