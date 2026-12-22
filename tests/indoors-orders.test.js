import {test} from 'node:test'
import assert from 'node:assert/strict'
import {World} from '../src/geo/index.js'
import {venue,makeRoom} from '../src/indoors/index.js'
import {careGame} from '../src/indoors/procedures.js'
import {packed,pocket,careMode,localMenu,cuisineTitle,order,unpack,shortfall} from '../src/indoors/refreshment.js'
import {illustration} from '../src/indoors/meal-art.js'
import archive from '../public/data/world.json' with {type:'json'}

const world=new World(archive)
function game(id,hp=34){
  const d=world.doors[id],tenant=d.tenants[0]
  const room=makeRoom(d,tenant)
  return {room,tenant,player:{hp,...room.counter},inventory:{},money:2500,sound:{fx(){}},saves:0,save(){this.saves++}}
}

test('В залах доступны тематические меню, дорожные наборы и процедуры только для людей',t=>{
  const modes={},titles=new Set(),ids=new Set()
  for(const d of world.doors)for(const tenant of d.tenants){
    const room={shop:venue(tenant),scene:{name:tenant.name}}
    const g={tenant,room}
    const title=cuisineTitle(g),menu=localMenu(g)
    if(!title)continue
    if(title==='Услуги'){
      assert.equal(room.shop.label,'Регистратура')
      assert.equal(menu.length,0)
      const mode=careMode(tenant)
      modes[mode]=(modes[mode]||0)+1
      continue
    }
    assert.ok(menu.length>=3,tenant.name)
    assert.equal(new Set(menu.map(o=>o.id)).size,menu.length)
    for(const o of menu){
      assert.ok(o.price>0&&(o.alcohol?o.heal===0:o.heal>0))
      assert.match(illustration(o.art),/<svg /)
      assert.ok(!!o.medical===(room.shop.category==='pharmacy'))
      assert.notEqual(o.title,room.shop.item)
      titles.add(o.title)
      ids.add(o.id)
    }
  }
  assert.equal(ids.size,titles.size)
  assert.ok(ids.size>33)
  assert.deepEqual(Object.keys(modes).sort(),['focus','pulse','sight','smile'])
  for(const type of ['veterinary','veterinary_pharmacy','medical_supply','optician','pet_grooming','hearing_aids'])assert.equal(careMode({type}),undefined)
  t.diagnostic(JSON.stringify({items:ids.size,modes}))
})

test('Одна оплата, одно восстановление, рюкзак до четырёх порций с сохранением',()=>{
  const g=game(978,87),r=g.room
  try{
    g.inventory['Продукты']=2
    assert.deepEqual(localMenu(g).slice(0,4).map(c=>c.id),['beet','beef','roman','salad'])
    assert.ok(localMenu(g).some(c=>c.id==='buckwheat'))
    assert.equal(order(g,r,'salad').gained,13)
    assert.equal(order(g,r,'salad'),undefined)
    assert.equal(order(g,r,'kit',true),undefined)
    assert.equal(g.money,2345)
    assert.equal(order(g,r,'beef',true).gained,0)
    for(let i=0;i<3;i++)order(g,r,'beet',true)
    assert.equal(g.money,2345-285-3*205)
    assert.equal(g.saves,5)
    assert.equal(packed(g),4)
    assert.equal(order(g,r,'salad',true),undefined)
    assert.equal(unpack(g,'beef'),undefined)
    assert.equal(packed(g),4)
    g.inventory=JSON.parse(JSON.stringify(g.inventory))
    g.room=null;g.tenant=null
    assert.equal(pocket(g).length,2)
    g.player.hp=2
    assert.equal(unpack(g,'beef').gained,44)
    assert.equal(unpack(g,'beef'),undefined)
    assert.equal(unpack(g,'beet').gained,31)
    assert.equal(unpack(g,'beet').gained,23)
    assert.equal(g.player.hp,100)
    assert.deepEqual(g.inventory,{'Продукты':2,'Борщ со сметаной':1})
    assert.equal(g.saves,8)
  }finally{r.dispose()}
})

test('Отказ при тревоге, смене помещения, уходе от кассы, недостатке денег или падении',()=>{
  const g=game(978),r=g.room
  try{
    g.room={...r}
    assert.equal(order(g,r,'beef',true),undefined)
    g.room=r
    for(const [obj,key] of [[g,'raid'],[g,'cinema'],[g,'dialogue'],[g,'photo'],[r,'alarm'],[g.player,'ragdoll'],[g.player,'ground']]){
      const old=obj[key]
      obj[key]=1
      assert.equal(order(g,r,'beef',true),undefined)
      obj[key]=old
    }
    g.player.x+=2
    assert.equal(order(g,r,'beef',true),undefined)
    g.player.x-=2
    g.money=102
    assert.equal(order(g,r,'beef',true),undefined)
    assert.match(shortfall(g,localMenu(g)[1]),/денег/)
    assert.equal(g.saves,0)
    assert.deepEqual(g.inventory,{})
  }finally{r.dispose()}
})

test('Четыре тренажёра. Правильный ввод три раза, однократное списание, нет штрафа за ошибку',()=>{
  for(const [id,mode] of [[692,'pulse'],[407,'focus'],[312,'smile'],[1979,'sight']]){
    const g=game(id),r=g.room
    try{
      const c=careGame(g)
      assert.equal(c.mode,mode)
      for(let i=0;i<3;i++){
        const {target,center}=c.round
        assert.equal(c.input(mode==='pulse'?0:(target+1)%4).miss,true)
        assert.equal(c.score,i)
        assert.equal(g.money,2500)
        assert.equal(g.player.hp,34)
        const ok=c.input(mode==='pulse'?center:target)
        assert.equal(ok.score,i+1)
      }
      assert.equal(c.input(c.round.target),undefined)
      assert.equal(g.money,2500-c.price)
      assert.equal(g.saves,1)
      assert.equal(g.player.hp,34+c.heal)
    }finally{r.dispose()}
  }
})

test('Бесплатный повтор при полном здоровье. Уход и смена кассы отменяют сеанс',()=>{
  const g=game(692,100),r=g.room
  try{
    const c=careGame(g)
    for(let i=0;i<3;i++)c.input(c.round.center)
    assert.equal(c.price,0)
    assert.equal(g.money,2500)
    assert.equal(g.saves,0)
    g.player.hp=63
    const late=careGame(g)
    late.cancel()
    assert.equal(late.input(late.round.center),undefined)
    const active=careGame(g)
    g.room={...r}
    assert.equal(active.input(active.round.center),undefined)
    assert.equal(careGame(g,{x:0,z:g.player.z,station:'pulse'}),undefined)
    g.room=r
    g.money=20
    const poor=careGame(g)
    assert.equal(poor.input(poor.round.center),undefined)
    assert.equal(g.money,20)
    assert.equal(g.player.hp,63)
  }finally{r.dispose()}
})
