import {test} from 'node:test'
import assert from 'node:assert/strict'
import {World,dist} from '../src/geo/index.js'
import {directory,search,targetFor} from '../src/geo/places.js'
import {stepLevel,staircaseAt,nearSteps} from '../src/geo/shop-steps.js'
import {venueHours} from '../src/geo/opening-hours.js'
import {makeRoom} from '../src/indoors/index.js'
import {nightPlan} from '../src/indoors/night-plan.js'
import {localMenu,order,pocket} from '../src/indoors/refreshment.js'
import {outsideLens} from '../src/render/window.js'
import data from '../public/data/world.json' with {type:'json'}

const w=new World(data),d=w.doors[7623],t=d.tenants[0]

test('Воскресенский, 17. Рестобар на втором этаже находится по названию и адресу. У Spar своя дверь',()=>{
  const spar=w.doors[1570],rows=directory(w)
  assert.equal(spar.b,d.b)
  assert.deepEqual(spar.tenants.map(t=>t.name),['Spar'])
  assert.deepEqual(w.restobars,[t])
  assert.equal(t.level,2)
  assert.equal(t.addr,'Воскресенский проспект, 17')
  assert.ok(dist(d,{x:(47.91061107-47.89)*61370,z:(56.634-56.63283252)*111350})<.4)
  for(const term of ['Мост','рестобар Мост','МОСТ Воскресенский 17']){
    const [row]=search(rows,term,spar)
    assert.equal(row.door,d)
    assert.match(row.detail,/2 этаж/)
    const point=targetFor(w,row,spar)
    assert.ok(!w.blocked(point.x,point.z,.46))
    assert.equal(staircaseAt(w,point.x,point.z),d.stairs)
  }
  let level=0
  for(let i=0;i<60;i++){
    const {x,z}=d.stairs.at(0,3.54-i*.05)
    assert.ok(!w.blocked(x,z,.451))
    const stairs=staircaseAt(w,x,z)
    if(!stairs)continue
    assert.ok(nearSteps(w,x,z))
    const next=stepLevel(stairs,x,z)
    assert.ok(next>=level&&next-level<.145)
    level=next
  }
  assert.equal(level,d.stairs.height)
})

test('Открывается в полдень, в пятницу и субботу работает за полночь',()=>{
  const open=(day,minutes)=>venueHours(t,{day,minutes}).open
  for(const day of [0,1,2,3,4,5,6]){
    assert.equal(open(day,719),false)
    assert.equal(open(day,720),true)
    assert.equal(open(day,1379),true)
    assert.equal(open(day,1380),day<2)
    assert.equal(open(day+1,59),day<2)
    assert.equal(open(day+1,60),false)
  }
})

test('Мост. Проход к стойке, окна второго этажа, адресное меню и покупка навынос',ctx=>{
  const room=makeRoom(d,t)
  try{
    assert.equal(room.profile.code,'most')
    assert.notEqual(nightPlan(d,{...t,addr:'Другой адрес'}).code,'most')
    assert.ok(room.width*room.depth<room.footprint)
    const lens=outsideLens(room,0)
    assert.ok(lens.y>4.8&&lens.y<d.b.h)
    assert.ok(!w.blocked(lens.x,lens.z,.46))
    for(let i=0;i<=100;i++)assert.ok(!room.blocked(0,room.exit.z+(room.counter.z-room.exit.z)*i/100,.46))
    const g={door:d,tenant:t,room,player:{...room.counter,hp:79},inventory:{},money:1800,sound:{fx(){}},save(){}}
    const menu=localMenu(g)
    assert.equal(menu.length,17)
    assert.equal(menu[0].id,'most-bbq')
    assert.ok(menu.every(o=>o.art&&o.section&&o.unit))
    assert.equal(order(g,room,'rl-pop',true),undefined)
    assert.equal(order(g,room,'most-bbq',true).item.title,menu[0].title)
    assert.equal(g.money,1010)
    assert.equal(pocket(g)[0].title,menu[0].title)
    let tris=0
    room.scene.traverse(n=>{
      if(n.isMesh)tris+=(n.count||1)*(n.geometry.index?.count||n.geometry.attributes.position.count)/3
    })
    ctx.diagnostic(tris+' треугольников')
    assert.ok(tris<50000)
  }finally{room.dispose()}
})

test('Бульдог. Витрина ограждена, часы в зале идут по времени игры, у стойки отдельное меню',()=>{
  const door=w.doors[481],tenant=door.tenants[0],room=makeRoom(door,tenant)
  try{
    assert.equal(room.profile.code,'bulldog')
    assert.ok(room.blocked(-room.width*.5+1.184,-room.depth*.5+.71,.33))
    const hands=room.scene.getObjectByName('Часы в пабе').geometry.attributes.position
    room.stepLight(1439.73)
    const before=hands.version
    room.stepLight(1439.93)
    assert.equal(hands.version,before)
    room.stepLight(0)
    assert.equal(hands.version,before+1)
    assert.ok(hands.getY(2)>0&&hands.getY(6)>0)
    const menu=localMenu({room,door,tenant})
    assert.equal(menu.find(i=>i.id==='bd-marg').price,610)
    assert.ok(menu.every(i=>i.title&&!i.id.startsWith('most-')))
  }finally{room.dispose()}
})
