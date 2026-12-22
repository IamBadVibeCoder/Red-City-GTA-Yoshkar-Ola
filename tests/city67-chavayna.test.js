import test from 'node:test'
import assert from 'node:assert/strict'
import {World} from '../src/geo/index.js'
import {directory,search} from '../src/geo/places.js'
import {closedAt} from '../src/geo/opening-hours.js'
import {edge} from '../src/geo/blocks.js'
import {approachPath} from '../src/geo/walk.js'
import {Fixtures} from '../src/destruction.js'
import {Run} from '../src/run.js'
import {warmRooms} from '../src/venue-loader.js'
import {localMenu,order,unpack,pocket} from '../src/indoors/refreshment.js'
import {access} from './floor-access.js'
import {checkBounds} from './interior-bounds.js'
import data from '../public/data/world.json' with {type:'json'}

const world=new World(data)
await warmRooms()
function load(mobile=false,saved={}){
  const g=new Run({world,mobile,settings:{quality:0,auto:false},hint(){},sound:{fx(){},speak(){},stopVoice(){}}})
  g.load(true,saved)
  g.day=4
  g.minutes=17*60+32
  return g
}
function visit(d,mobile=false){
  const g=load(mobile)
  Object.assign(g.player,{x:d.x+d.nx,z:d.z+d.nz,car:null,ground:0})
  g.visit(d,d.tenants[0])
  return g
}

const doors=world.sites.boulevard67.doors

test('Бульвар Чавайна. Отдельные подходы с бульвара и из бокового проезда',()=>{
  const listing=directory(world),fixtures=new Fixtures(world)
  assert.deepEqual(doors.map(d=>d.id),[9342,9343,9344])
  for(const [j,d]of doors.entries()){
    const t=d.tenants[0]
    assert.equal(d.tenants.length,1)
    assert.equal(t.streetAccessOnly,true)
    assert.equal(search(listing,['Атмосфера','Кетчуп','Хука Плейс'][j],d)[0].door.id,d.id)
    assert.ok(approachPath(world,d)?.road,d.id)
    const open=(day,h,m=0)=>!closedAt({day,minutes:60*h+m},d,t)
    assert.ok(!open(1,j===1?10:11,59)&&open(1,j===1?11:12))
    assert.ok(open(1,j===1?23:1,59))
    assert.ok(!open(1,j===1?0:2))
    fixtures.refresh(d)
    for(let i=0;i<27;i++)for(const u of [-.35,0,.35]){
      const v=.65+.11*i,x=d.x+d.nx*v+d.nz*u,z=d.z+d.nz*v-d.nx*u
      assert.ok(!world.blocked(x,z,.38,world.floor(x,z)),[d.id,u,v])
      assert.ok(!fixtures.at(x,z,.38),[d.id,u,v])
    }
  }
})

test('У «Атмосферы» чайная карта и лимонады, посетители сидят за столиками, к стойке есть подход',()=>{
  const d=doors[0],g=visit(d,true),r=g.room
  try{
    assert.equal(r.profile.code,'atmosfera67')
    const can=access(r)
    for(const p of [r.start,r.exit,r.counter,r.clerk])
      assert.ok(can(p)&&!r.blocked(p.x,p.z,.379,p.ground||0),[p.x,p.z])
    for(const person of [r.clerk,...r.visitors,...r.waiting])
      assert.equal(r.blocked(person.x,person.z,.339),!!person.seated)
    r.scene.traverse(mesh=>{if(mesh.geometry)checkBounds(mesh,r,r.scene.name)})
    const list=localMenu(g)
    assert.equal(list.length,10)
    assert.ok(list.every(i=>i.id.startsWith('atmosfera-')&&!i.alcohol))
    Object.assign(g.player,r.counter,{ground:0,hp:79})
    const amount=g.money
    assert.equal(order(g,r,'atmosfera-rose').gained,18)
    assert.equal(g.money,amount-500)
  }finally{r.dispose()}
})

test('У «Кетчупа» бочки не занимают боковой проезд вдоль стены и доступны оба вида хот-догов',()=>{
  const d=doors[1],g=visit(d,true),r=g.room
  try{
    const wall=edge(d.b.p,10)
    for(const u of [-2.701,-4.071]){
      const p=wall.point(d.boulevard67.u+u,.415)
      assert.ok(world.blocked(p.x,p.z,.148))
    }
    for(const id of [80083,80084]){
      const segment=world.segments[id]
      for(let i=0;i<segment.len;i+=.41){
        const x=segment.a.x+i*segment.dx,z=segment.a.z+i*segment.dz
        assert.ok(!world.blocked(x,z,1.286,world.floor(x,z)),[id,x,z])
      }
    }
    assert.equal(r.profile.code,'ketchup67')
    r.scene.traverse(mesh=>{if(mesh.geometry)checkBounds(mesh,r,r.scene.name)})
    const list=localMenu(g)
    assert.equal(list.length,12)
    assert.ok(list.every(i=>i.id.startsWith('ketchup-')&&!i.alcohol))
    assert.equal(list.filter(i=>i.art==='dog').length,2)
    Object.assign(g.player,r.counter,{ground:0,hp:20})
    const amount=g.money
    assert.ok(order(g,r,'ketchup-cow',true))
    assert.equal(g.money,amount-249)
    assert.ok(pocket(g).some(i=>i.id==='ketchup-cow'))
    assert.equal(unpack(g,'ketchup-cow').gained,36)
  }finally{r.dispose()}
})

test('Тамбур HookahPlace развёрнут вдоль стены. После загрузки доступны касса и выход',()=>{
  const d=doors[2],g=visit(d,true),r=g.room,wall=edge(d.b.p,10)
  assert.ok(Math.abs(wall.nz-d.nx)<1e-6&&Math.abs(wall.nx+d.nz)<1e-6)
  assert.ok(!world.blocked(d.x,d.z,.45))
  const p=wall.point(d.boulevard67.u-1.25,1.12)
  assert.ok(world.blocked(p.x,p.z,.281))
  try{
    assert.equal(r.profile.code,'hookah67')
    const can=access(r)
    for(const q of [r.start,r.exit,r.counter,r.clerk]){
      assert.ok(can(q),[q.x,q.z])
      assert.ok(!r.blocked(q.x,q.z,.379))
    }
    r.scene.traverse(mesh=>{if(mesh.geometry)checkBounds(mesh,r,r.scene.name)})
    const list=localMenu(g)
    assert.equal(list.length,8)
    assert.ok(list.every(i=>i.id.startsWith('hookah-')&&!i.alcohol))
    Object.assign(g.player,r.counter,{ground:0,hp:79})
    assert.ok(order(g,r,'hookah-author',true))
    g.save()
    const old=load(false,structuredClone(g.runs))
    try{
      assert.equal(old.door.id,d.id)
      assert.equal(old.room.profile.code,'hookah67')
      assert.equal(old.tenant.name,'HookahPlace')
      assert.ok(access(old.room,0,old.player)(old.room.exit))
      old.player.hp=15
      assert.equal(unpack(old,'hookah-author').gained,18)
    }finally{old.room?.dispose()}
  }finally{r.dispose()}
})
