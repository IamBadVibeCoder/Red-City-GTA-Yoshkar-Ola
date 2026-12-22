import {test} from 'node:test'
import assert from 'node:assert/strict'
import {World} from '../src/geo/index.js'
import {venue} from '../src/indoors/index.js'
import {atStreetCounter,localMenu,packed,pocket,streetMenu,streetOrder,unpack} from '../src/indoors/refreshment.js'
import {illustration} from '../src/indoors/meal-art.js'
import archive from '../public/data/world.json' with {type:'json'}

const world=new World(archive)
const hatches=[
  [9303,'Шаурмичная',['wrapChicken','wrapBig','fries','berry']],
  [7560,'Простая еда',['roman','pie','salad','berry']],
  [2473,'Мороженое',['cream','cone','sundae','lemon']],
  [2476,'Хлеб',['loaf','poppy','bagel','bun']],
  [2480,'Овощи, фрукты, сухофрукты',['apple','nuts','fruit','jam']],
  [2488,'хочукофе',['coffee','pumpkin','cocoa','bun']],
  [1422,'Coffee Like',['coffee','pumpkin','cocoa','bun']],
  [2082,'Coffee Like',['coffee','pumpkin','cocoa','bun']],
  [2490,'Чебуречек',['cheburek','pocket','tea','berry']],
]
function visit(id){
  const d=world.doors[id],t=d.tenants[0]
  const window=d.foodTruck?d:d.streetCounter
  const p={hp:39,x:window.x+window.nx,z:window.z+window.nz,ground:0}
  const g={world,player:p,inventory:{},money:2500,sound:{fx(){}},saves:0,save(){this.saves++},
    roomLine(){throw Error('Лишняя касса')},room:null,tenant:null,door:null}
  return {d,t,window,p,g}
}

test('Витрина на улице. В каждом окне собственный ассортимент. Сюжетная «Славица» открывается как раньше',()=>{
  const keys=new Map()
  assert.equal(world.doors[2482].tenants[0].name,'Славица')
  assert.deepEqual(streetMenu(world.doors[2482]),[])
  for(const [id,title,items] of hatches){
    const {d,t,p,g}=visit(id)
    assert.equal(t.name,title)
    assert.equal(world.blocked(p.x,p.z,.31),false,title)
    assert.equal(atStreetCounter(g,d),true,title)
    const menu=streetMenu(d)
    assert.deepEqual(menu.slice(0,4).map(o=>o.id),items,title)
    assert.ok(menu.length>=8,title)
    if(!d.foodTruck){
      const hall={door:d,tenant:t,room:{shop:venue(t),scene:{name:t.name}}}
      assert.deepEqual(localMenu(hall),menu,title)
    }
    for(const o of menu){
      assert.ok(o.heal>0&&o.price>0)
      assert.match(illustration(o.art),/<svg /)
      if(keys.has(o.title))assert.equal(keys.get(o.title),o.id)
      keys.set(o.title,o.id)
      if(items.includes(o.id))assert.equal(streetOrder(g,d,t,o.id,true).item,o)
      else{
        const bottle={...g,inventory:{},saves:0}
        assert.equal(streetOrder(bottle,d,t,o.id,true).item,o)
        assert.equal(bottle.saves,1)
      }
    }
    assert.equal(g.saves,4)
    assert.equal(g.money,2500-menu.slice(0,4).reduce((acc,o)=>acc+o.price,0))
    assert.equal(g.room,null)
    assert.equal(g.door,null)
    assert.equal(g.tenant,null)
    assert.equal(packed(g),4)
    assert.equal(streetOrder(g,d,t,items[0],true),undefined)
    assert.equal(g.saves,4)
    assert.equal(streetOrder(g,d,t,items[0]).gained,menu[0].heal)
    assert.equal(packed(g),4)
    g.inventory=JSON.parse(JSON.stringify(g.inventory))
    assert.equal(pocket(g).length,4)
    assert.ok(unpack(g,items[0]).gained>0)
    assert.equal(packed(g),3)
  }
  assert.ok(keys.size>=20)
})

test('Уличная продажа отменяется с обратной стороны, далеко от витрины, в салоне, при тревоге и повторном вызове',()=>{
  for(const [id,,[item]] of hatches){
    const {d,t,window:w,p,g}=visit(id)
    for(const dist of [-.35,1.874]){
      p.x=w.x+w.nx*dist
      p.z=w.z+w.nz*dist
      assert.equal(streetOrder(g,d,t,item),undefined)
    }
    p.x=w.x+w.nx
    p.z=w.z+w.nz
    g.life={}
    for(const [obj,key] of [[g,'room'],[g,'raid'],[g,'photo'],[g,'dialogue'],[g.life,'inspection'],
      [p,'car'],[p,'scooter'],[p,'ragdoll'],[p,'boat'],[p,'swimming'],[p,'passenger'],[p,'ground']]){
      obj[key]=true
      assert.equal(streetOrder(g,d,t,item),undefined,key)
      delete obj[key]
    }
    assert.equal(streetOrder(g,d,{...t},item),undefined)
    assert.equal(streetOrder(g,{...d},t,item),undefined)
    assert.equal(streetOrder(g,d,t,'pack'),undefined)
    g.money=0
    assert.equal(streetOrder(g,d,t,item),undefined)
    assert.equal(g.saves,0)
    assert.equal(p.hp,39)
    assert.equal(packed(g),0)
    g.money=streetMenu(d)[0].price
    assert.ok(streetOrder(g,d,t,item))
    assert.equal(streetOrder(g,d,t,item),undefined)
    assert.equal(g.money,0)
    assert.equal(g.saves,1)
  }
})
