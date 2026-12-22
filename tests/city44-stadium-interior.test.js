import {test} from 'node:test'
import assert from 'node:assert/strict'
import {World,contains,dist} from '../src/geo/index.js'
import {directory,search,targetFor} from '../src/geo/places.js'
import {approachPath} from '../src/geo/walk.js'
import {trackWood} from '../src/geo/wood.js'
import {businessHours,venueHours} from '../src/geo/opening-hours.js'
import {Fixtures} from '../src/destruction.js'
import {weekday} from '../src/calendar.js'
import {Run} from '../src/run.js'
import {warmRooms} from '../src/venue-loader.js'
import {makeRoom} from '../src/indoors/index.js'
import {roomSnapshot,resumeRoom} from '../src/room-snapshot.js'
import {District,building} from '../src/render/buildings.js'
import archive from '../public/data/world.json' with {type:'json'}
import frontier from '../public/data/frontier42.json' with {type:'json'}
import {access} from './floor-access.js'

const world=new World(archive,{frontier})
const tuesday=[0,1,2,3,4,5,6].find(d=>weekday(d)===2)
function game(mobile=true){
  const g=new Run({world,mobile,hint(){},settings:{quality:0,auto:false},sound:{fx(){},speak(){},stopVoice(){}}})
  g.load(true)
  g.day=tuesday
  g.minutes=646
  return g
}
await warmRooms()
test('Большая Ноля. Три свода, ступенчатый фасад, свободная дорожка и действующий корт с расписанием',()=>{
  const d=world.doors[8260],b=d.b,t=d.tenants[0]
  assert.equal(t.source,'tennis44')
  assert.ok(b.tennisCentre&&b.p.length===16)
  assert.ok(contains(t.x,t.z,b)&&businessHours(t).listed)
  assert.ok(dist(d,{x:-3389.946,z:3269.753})<.03)
  const open=minutes=>venueHours(t,{day:tuesday,minutes}).open
  assert.ok(!open(359)&&open(360)&&open(1439)&&!open(0))
  const row=search(directory(world),'Теннисный центр',d).find(r=>r.door===d)
  assert.ok(row)
  const p=targetFor(world,row,d)
  assert.ok(dist(p,d)<3&&!world.blocked(p.x,p.z,.47))
  const fixtures=new Fixtures(world)
  trackWood(world,d)
  fixtures.refresh(d)
  const a=approachPath(world,d)
  assert.ok(a?.path.length>=2)
  for(let i=1;i<a.path.length;i++){
    const p=a.path[i-1],q=a.path[i],n=Math.max(1,Math.ceil(dist(p,q)/.1))
    for(let j=0;j<=n;j++){
      const x=p.x+(q.x-p.x)*j/n,z=p.z+(q.z-p.z)*j/n,y=world.floor(x,z)
      assert.ok(!world.blocked(x,z,.37,y)&&!fixtures.at(x,z,.37),d.id+' '+[x,z])
    }
  }
  for(const u of [-20,20]){
    const x=d.x+u*d.nz-2*d.nx,z=d.z-u*d.nx-2*d.nz
    assert.ok(!world.blocked(x,z,.43))
    assert.ok(world.blocked(x-2*d.nx,z-2*d.nz,.43))
  }
  for(const detail of [false,true]){
    const g=new District(world)
    building(g,b,detail)
    for(const batch of g.batches.values())assert.ok(batch.pos.every(Number.isFinite))
  }
})

test('У «Дружбы» есть шесть отдельных раздевалок, пресс-центр, гостевая и свободный тоннель',()=>{
  const r=makeRoom(world.doors[1405])
  try{
    assert.equal(r.profile.code,'druzhba')
    assert.ok(r.fieldGate?.door===world.doors[8259])
    const can=access(r)
    for(const s of [-1,1])for(let i=0;i<3;i++){
      const x=s*(7.6+i*8.28)
      assert.ok(can({x,z:5.11}))
      assert.ok(r.blocked(x+2,1.94,.39))
      assert.ok(!r.blocked(x,1.94,.51))
    }
    for(const x of [-15.54,17.85])assert.ok(can({x,z:-4.24}))
    assert.ok(can(r.counter)&&can(r.exit)&&can(r.objects[0]))
    assert.ok(can(r.fieldGate)&&can(r.fieldGate.entry))
    for(let z=0;z>-7.81;z-=.12){
      for(const x of [4.51,5.61,6.71])assert.ok(!r.blocked(x,z,.431))
      if(z<-2)assert.ok(r.headroom(5.61,z)>2.57&&r.headroom(5.61,z)<2.78)
    }
  }finally{r.dispose()}
})

test('Двери улицы и поля работают в обоих направлениях, в том числе с восстановлением точки',()=>{
  const street=world.doors[1405],field=world.doors[8259]
  for(const mobile of [false,true]){
    const g=game(mobile),p=g.player
    let choice=0
    g.ui={exits(){choice++}}
    Object.assign(p,{x:street.x,z:street.z})
    g.enter(street,street.tenants[0])
    assert.equal(g.otherExit?.id,field.id)
    Object.assign(p,g.room.fieldGate.entry)
    assert.notEqual(g.interaction?.[1],'exit')
    Object.assign(p,{x:g.room.fieldGate.x,z:g.room.fieldGate.z})
    assert.equal(g.interaction[0],field.exitLabel)
    g.action()
    assert.ok(!g.room&&choice===0&&dist(p,field)<3.05)
    assert.equal(g.interaction?.[2]?.id,field.id)
    g.action()
    assert.equal(g.otherExit?.id,street.id)
    assert.ok(dist(p,g.room.fieldGate.entry)<.01)
    const snapshot=roomSnapshot(g)
    assert.equal(snapshot.id,field.id)
    g.leave()
    assert.ok(resumeRoom(g,snapshot))
    assert.ok(dist(p,g.room.fieldGate.entry)<.01)
    Object.assign(p,g.room.exit)
    g.action()
    assert.equal(choice,1)
    g.leave(true,false,street)
    assert.ok(!g.room&&dist(p,street)<3.05)
  }
})

test('Лёд и гимнастические снаряды доступны без пересечения бортов и матов',()=>{
  for(const [id,code] of [[899,'ice'],[7469,'ice'],[900,'gymnastics'],[8260,'nola']]){
    const r=makeRoom(world.doors[id])
    try{
      assert.equal(r.profile.code,code)
      const can=access(r)
      for(const p of [r.exit,r.counter,r.objects[0]])assert.ok(can(p))
      if(code==='ice'){
        assert.ok(r.width>68&&r.depth>36)
        for(const z of [-15,15]){
          assert.ok(!r.blocked(0,z,.51)&&r.blocked(8,z,.41))
          assert.ok(can({x:4,z:z*.6}))
        }
      }
      if(code==='gymnastics'){
        assert.ok(r.blocked(-7.77,5.3,.28)&&r.blocked(8,-21.673,.27))
        for(const x of [-7.65,7.65])assert.ok(can({x,z:22}))
      }
    }finally{r.dispose()}
  }
})

test('Гимнастика. Мяч ловится на спуске, серия учитывается в 15 и 60 кадрах в секунду',()=>{
  for(const dt of [1/15,1/60]){
    const r=makeRoom(world.doors[900]),o=r.objects[0]
    const g={room:r,player:{x:o.x,z:o.z,ground:0,hp:100},settings:{audio:false}}
    const ball=r.scene.getObjectByName('Гимнастический мяч')
    try{
      o.read(g)
      for(let j=0;j<7;j++){
        for(let i=0;i<100&&!ball.userData.ready;i++)r.update(dt,g.player)
        assert.equal(o.prompt,'Поймать!')
        o.read(g)
        assert.equal(ball.userData.best,j+1)
      }
      assert.match(o.read(g),/Мимо/)
      g.player.z+=3
      r.update(dt,g.player)
      assert.equal(ball.userData.phase,'idle')
      assert.equal(ball.userData.best,7)
    }finally{r.dispose()}
  }
})
