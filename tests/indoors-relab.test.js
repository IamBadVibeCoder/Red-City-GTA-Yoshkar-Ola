import {test} from 'node:test'
import assert from 'node:assert/strict'
import {World,dist} from '../src/geo/index.js'
import {makeRoom} from '../src/indoors/index.js'
import {nightPlan} from '../src/indoors/night-plan.js'
import {order,stationMenu,localMenu,pocket} from '../src/indoors/refreshment.js'
import data from '../public/data/world.json' with {type:'json'}

const world=new World(data)
const door=world.doors[1723],t=door.tenants[0]
function follow(r,p,to){
  const n=Math.ceil(dist(p,to)/.04)
  for(let i=n;i>0;i--){
    p.x+=(to.x-p.x)/i
    p.z+=(to.z-p.z)/i
    assert.ok(!r.blocked(p.x,p.z,.365,p.ground),JSON.stringify(p))
    p.ground=r.floor(p.x,p.z,p.ground)
    assert.ok(r.headroom(p.x,p.z,p.ground)>p.ground+1.87)
  }
}
test('ReLab на Воскресенской, 38. Свободный путь к двум стойкам и бармен на каждом этаже',context=>{
  assert.equal(t.name,'ReLab')
  assert.equal(t.addr,'Воскресенская набережная, 38')
  assert.equal(t.type,'bar')
  assert.notEqual(nightPlan(door,{...t,addr:'Другой адрес'}).code,'relab')
  const r=makeRoom(door,t)
  try{
    assert.equal(r.profile.code,'relab')
    assert.ok(r.width*r.depth<r.footprint)
    assert.ok(r.height<=door.b.h)
    const b=r.balcony,p={...r.start,ground:0,hp:58}
    const path=[r.counter,r.start,{x:0,z:b.start+.94},{x:b.x,z:b.start+.94},{x:b.x,z:b.end-.82},
      {x:2.964,z:b.end-.82},{x:2.964,z:0},b.upstairs]
    for(const to of path)follow(r,p,to)
    assert.equal(p.ground,b.rise)
    const host=r.visitors.find(a=>a.seller===t)
    assert.equal(host.ground,b.rise)
    assert.ok(!r.blocked(host.x,host.z,.36,b.rise))
    assert.ok(r.blocked(4.5,0,.33,b.rise))
    for(const to of path.reverse())follow(r,p,to)
    follow(r,p,r.exit)
    assert.equal(p.ground,0)
    let tris=0
    r.scene.traverse(n=>{
      if(n.isMesh)tris+=(n.count||1)*(n.geometry.index?.count||n.geometry.attributes.position.count)/3
    })
    context.diagnostic(Math.round(r.footprint)+' м², '+tris+' треугольников')
    assert.ok(tris<70000)
  }finally{r.dispose()}
})
test('ReLab. Одинаковая карта на двух этажах, запрет заказа через перекрытие и по чужому меню',()=>{
  const r=makeRoom(door,t),station=r.balcony.upstairs
  const p={...r.counter,ground:0,hp:58}
  const g={door,tenant:t,room:r,player:p,inventory:{},money:980,sound:{fx(){}},save(){}}
  try{
    const menu=localMenu(g)
    assert.equal(menu.length,17)
    assert.deepEqual(menu,stationMenu(g,station))
    assert.deepEqual(menu.slice(0,2).map(o=>[o.title,o.price]),[['Манго слинг',325],['Кей-поп',325]])
    assert.ok(menu.every(o=>o.section&&o.unit))
    assert.equal(order(g,r,'rl-pop',true,station),undefined)
    assert.equal(order(g,r,'rl-mango',false).gained,23)
    Object.assign(p,{x:station.x,z:station.z})
    assert.equal(order(g,r,'rl-pop',true,station),undefined)
    p.ground=station.ground
    assert.equal(order(g,r,'rl-pop',true,{...station}),undefined)
    assert.equal(order(g,r,'rl-pop',true,station).item.title,'Кей-поп')
    assert.equal(g.money,330)
    assert.equal(order(g,r,'rl-burger',true,station),undefined)
    assert.equal(order(g,r,'rl-mochi',true),undefined)
    assert.equal(pocket(g)[0].title,'Кей-поп')
  }finally{r.dispose()}
})
