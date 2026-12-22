import test from 'node:test'
import assert from 'node:assert/strict'
import data from '../public/data/world.json' with {type:'json'}
import {World,along} from '../src/geo/index.js'
import {trackWood} from '../src/geo/wood.js'
import {District,building} from '../src/render/buildings.js'
import {edge} from '../src/geo/blocks.js'
import {styleFor,porchFits} from '../src/render/district.js'
import {Fixtures} from '../src/destruction.js'
import {Life} from '../src/life/index.js'
import {makeCar,drive,trafficOffset} from '../src/life/traffic.js'

const w=new World(data),player={x:3376,z:320,speed:0,yaw:-2.3}
trackWood(w,player)

test('Павленко, 5 имеет пять подъездов и сквозной проезд из переулка Авиации во двор',()=>{
  const b=w.buildings[448]
  assert.equal(b.addr,'улица Павленко, 5')
  assert.ok(b.levels===5&&styleFor(b).panel)
  assert.deepEqual(b.doors.map(d=>d.id),[3564,3565,3566,7624,7625])
  for(const d of b.doors)assert.ok(d.b===b&&d.theme==='residential'&&!w.blocked(d.x,d.z,.34))
  const alley=w.segments[2354],junction=alley.a
  assert.equal(alley.r.name,'переулок Авиации')
  for(const id of [1954,1955,23928])assert.ok(junction.links.includes(w.segments[id]))
  const route=w.path(along(alley,25),along(w.segments[23929],22))
  assert.ok(route.some(p=>p.x===junction.x&&p.z===junction.z)&&route.length<=5)
})

test('На углу Павленко нежилая постройка оставляет место для прохода вдоль дороги',()=>{
  const b=w.buildings[22155]
  assert.deepEqual(b.p,data.buildings[b.id].p)
  assert.ok(b.cornerUtility&&b.roofShape==='flat'&&!styleFor(b).timber)
  for(const detail of [false,true]){
    const g=new District(w)
    building(g,b,detail)
    assert.ok(g.batches.get('district').pos.length)
    // Include the eaves and fittings, not just the footprint.
    for(const {pos} of g.batches.values())for(let i=0;i<pos.length;i+=3){
      const {d,s}=w.nearest(pos[i],pos[i+2],16)
      assert.ok(d-s.r.width/2>=1.8&&pos[i+1]<b.h+.1)
    }
  }
})

test('Павленко проезжают колонны с легковой машиной, фургоном и автобусом во главе',()=>{
  const objects=new Fixtures(w)
  objects.refresh(player)
  for(const variant of [0,2,4]){
    const life=new Life(w,{fixture:(...args)=>objects.at(...args)})
    life.player=player
    life.random=()=>.68 // Stay on Pavlenko past the junction.
    life.cars=[14,24,34].map((t,i)=>makeCar(life,w.segments[1956],t,-1,i?0:variant))
    if(variant===2)life.cars[0].model='bread'
    for(let i=0;i<360;i++){
      life.time+=1/30
      for(const car of life.cars)drive(life,car,player,1/30)
    }
    for(const car of life.cars)assert.ok(car.x>3370,`Вариант ${variant} застрял у ${car.x}, ${car.z}`)
  }
})

test('Проезд не перекрывают ступени типового дома, узкая улица сохраняет запас по бокам',()=>{
  const road=w.segments[1955]
  const u=along(road,3,road.r.width/2+.5)
  const v=along(road,5,road.r.width/2+.5)
  assert.equal(porchFits(w,edge([u.x,u.z,v.x,v.z],0),1),false)
  const narrow=w.segments.filter(s=>s.r.fitted)
  assert.ok(narrow.length>0)
  for(const s of narrow){
    const shift=trafficOffset(s)
    assert.ok(shift>=0&&s.r.width/2-shift>=1.24)
    assert.ok(s.a.links.includes(s)&&s.b.links.includes(s))
  }
})
