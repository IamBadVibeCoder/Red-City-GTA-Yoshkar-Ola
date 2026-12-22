import {localMenu} from '../src/indoors/refreshment.js'
import {test} from 'node:test'
import assert from 'node:assert/strict'
import {World,contains,dist} from '../src/geo/index.js'
import {approachPath} from '../src/geo/walk.js'
import {trackWood} from '../src/geo/wood.js'
import {businessHours} from '../src/geo/opening-hours.js'
import {Fixtures} from '../src/destruction.js'
import {weekday} from '../src/calendar.js'
import {Run} from '../src/run.js'
import {warmRooms} from '../src/venue-loader.js'
import {makeRoom} from '../src/indoors/index.js'
import {updatedEntrance} from '../src/room-snapshot.js'
import {District,building} from '../src/render/buildings.js'
import archive from '../public/data/world.json' with {type:'json'}
import frontier from '../public/data/frontier42.json' with {type:'json'}

const old=new World(archive,{frontier:null}),w=new World(archive,{frontier})
const when=[0,1,2,3,4,5,6].find(d=>weekday(d)===2)
const game=(world,mobile,saved)=>{
  const g=new Run({world,mobile,settings:{quality:0,auto:false},hint(){},sound:{fx(){},speak(){},stopVoice(){}}})
  g.load(true,saved||{})
  g.day=when
  g.minutes=856
  return g
}
const snapshot=g=>{g.save();return JSON.parse(JSON.stringify(g.runs))}
await warmRooms()
const u=w.sites.kitchen52,d=w.doors[799]
test('Машиностроителей, 20А · подтверждённая дверь на южном торце и соседний безымянный павильон',()=>{
  assert.equal(old.sites.kitchen52,undefined)
  assert.equal(u.doors.length,1)
  assert.equal(u.earlier.length,1)
  assert.equal(d,u.doors[0])
  assert.equal(d.b.id,3928)
  assert.ok(d.nz>.93&&d.nx<-.29)
  assert.ok(dist(d,{x:-1143.631,z:-750.081})<.86)
  assert.equal(d.stairs.count,2)
  assert.ok(w.buildings[3956].cornerBooth)
  assert.equal(w.buildings[3956].doors.length,0)
  assert.equal(d.tenants.length,1)
  const t=d.tenants[0]
  assert.equal(t.kitchen52,'simple')
  assert.ok(contains(t.x,t.z,d.b)&&businessHours(t).listed)
  assert.equal(t.branchHours,'08:00-21:00')
  const r=makeRoom(d)
  try{
    assert.equal(r.shop.label,'Кулинармаркет')
    assert.equal(r.profile.line,'market20a')
    assert.equal(r.profile.evidence,'hall')
    assert.ok(r.width>8.3&&r.depth>11.26)
    const menu=localMenu({room:r,tenant:t})
    for(const id of ['olivier','shchi','eclair','kurnik','kompot'])assert.ok(menu.find(it=>it.id===id),id)
    assert.equal(r.waiting.filter(a=>a.table?.snack===false).length,2)
    for(const x of [-2.64,0,2.11])
      for(let z=-2.632;z<4.693;z+=.07)assert.ok(!r.blocked(x,z,.39),[x,z])
    assert.equal(r.blocked(-1.582,.662,.1),true)
  }finally{r.dispose()}
})
test('Совместимость фасадов двух уровней детализации и вывесок торговых залов',()=>{
  for(const [id,title] of [[3928,'КУЛИНАРМАРКЕТ'],[3956,''],[226,'СУШИ-МУШИ']]){
    for(const detail of [false,true]){
      const g=new District(w)
      building(g,w.buildings[id],detail)
      let tris=0
      for(const batch of g.batches.values()){
        assert.ok(batch.pos.every(Number.isFinite),id)
        tris+=batch.idx.length/3
      }
      assert.ok(tris>62&&tris<22000,id+' '+tris)
      if(detail&&title)assert.ok(g.signs.some(s=>s[0].includes(title)),title+' '+g.signs.map(s=>s[0]).join('/'))
    }
  }
})
test('Марш и улица · вход со смещением в обе стороны, нет препятствий от дороги до порога',t=>{
  const g=game(w,true),fixtures=new Fixtures(w)
  let checks=0
  for(const d of [...u.doors,w.doors[149]]){
    trackWood(w,d)
    fixtures.refresh(d)
    const path=approachPath(w,d)?.path
    assert.ok(path?.length>=2,d.id+' маршрут')
    for(let i=1;i<path.length;i++){
      const p=path[i-1],q=path[i],n=Math.max(1,Math.ceil(dist(p,q)/.1))
      for(let j=0;j<=n;j++){
        const x=p.x+(q.x-p.x)*j/n,z=p.z+(q.z-p.z)*j/n,y=w.floor(x,z)
        assert.ok(!w.blocked(x,z,.37,y)&&!fixtures.at(x,z,.37),d.id+' путь '+[x,z])
        checks++
      }
    }
    for(const delta of [-.35,0,.35]){
      const {x,z}=d.stairs?.at(delta,d.stairs.side?.01:.72)??{x:d.x+d.nx*1.12-delta*d.nz,z:d.z+d.nz*1.12+delta*d.nx}
      const ground=w.floor(x,z)
      assert.ok(!w.blocked(x,z,.37,ground),d.id+' на крыльце')
      if(d.stairs)assert.ok(Math.abs(ground-d.stairs.height)<.03,d.id+' высота')
      Object.assign(g.player,{x,z,ground,car:null})
      assert.equal(g.interaction?.[2]?.id,d.id,'Неверный вход у '+d.id+' при смещении '+delta)
    }
  }
  t.diagnostic(checks+' замеров')
})
test('Заход с прежнего места, сохранение позиции, наличности и кассы',()=>{
  for(const mobile of [false,true])for(const {old:a,d,t} of u.earlier){
    const g=game(old,mobile),door=old.doors[a.id],shop=door.tenants.find(u=>u.name===a.name&&u.type===a.type)
    Object.assign(g.player,{x:door.x+door.nx,z:door.z+door.nz,car:null})
    g.money=973301
    g.enter(door,shop)
    const till=g.till,saved=snapshot(g)
    g.leave()
    const h=game(w,mobile,structuredClone(saved))
    assert.equal(h.tenant?.name,t.name,a.name)
    assert.equal(h.door?.id,d.id,a.name)
    assert.equal(h.money,973301)
    assert.equal(h.till,till,a.name)
    const current=snapshot(h).explore
    assert.equal(updatedEntrance(w,current),current)
    h.leave()
    assert.ok(dist(h.player,d)<4&&!w.blocked(h.player.x,h.player.z,.38,w.floor(h.player.x,h.player.z)),t.name)
    const corrupt=structuredClone(saved.explore)
    corrupt.interior.x+=5
    assert.equal(updatedEntrance(w,corrupt),corrupt)
  }
})
test('По тротуару к прилавку и обратно с клавиатуры и со стика',t=>{
  let frames=0
  for(const mobile of [false,true]){
    const g=game(w,mobile),p=g.player
    for(const d of [...u.doors,w.doors[149]])for(const tenant of d.tenants){
      const key=d.id+' '+tenant.name
      const outer=approachPath(w,d)?.path
      assert.ok(outer?.length>=2,key)
      const start=outer.at(-1),dt=mobile?1/30:1/60
      Object.assign(p,{...start,ground:w.floor(start.x,start.z),car:null,speed:0,y:0,vy:0})
      g.minutes=856
      trackWood(w,p)
      g.fixtures.refresh(p)
      g.ui={directory(v){g.visit(v,tenant)},counter(){}}
      function walk(q){
        const n=Math.ceil((dist(p,q)+2.17)/(dt*1.912))
        for(let i=0;i<n&&dist(p,q)>.107;i++){
          g.cameraYaw=Math.atan2(q.x-p.x,p.z-q.z)
          const from=p.ground,keys=mobile?{forward:.784,runBlend:.34}:{forward:1}
          if(g.room)g.step(dt,keys)
          else g.go(dt,keys)
          frames++
          assert.ok(Math.abs(from-p.ground)<.28&&!p.climb&&!p.y,key+' высота '+from+'→'+p.ground)
        }
        assert.ok(dist(p,q)<.11,key+' цель '+[q.x,q.z]+' игрок '+[p.x,p.z])
      }
      for(const q of [...outer].reverse())walk(q)
      assert.equal(g.interaction?.[2]?.id,d.id,key+' дверь')
      g.action()
      assert.equal(g.tenant?.name,tenant.name,key)
      const r=g.room
      walk(r.counter)
      assert.equal(g.interaction?.[1],'counter',key+' стойка')
      walk(r.exit)
      assert.equal(g.interaction?.[1],'exit',key+' выход')
      g.action()
      assert.ok(!g.room&&dist(p,d)<3.7,key+' возврат')
      for(const q of outer.slice(1))walk(q)
    }
  }
  t.diagnostic(frames+' кадров')
})

test('Козырёк у суши-бара на доме 18 не меняет жилые подъезды на точки выдачи',()=>{
  const entry=w.doors[149],t=entry.tenants[0]
  assert.equal(entry.b.sushi52,entry)
  assert.equal(entry.stairs.count,2)
  assert.equal(t.name,'Суши-муши')
  assert.equal(t.branchHours,'11:00-23:00')
  const r=makeRoom(entry)
  try{
    assert.ok(localMenu({room:r,tenant:t}).some(i=>i.id==='sushi'))
  }finally{r.dispose()}
  for(const id of [8377,8378,8379,5922,8380]){
    const d=w.doors[id]
    assert.equal(d.tenants.length,0)
    assert.ok(d.porch)
  }
})
