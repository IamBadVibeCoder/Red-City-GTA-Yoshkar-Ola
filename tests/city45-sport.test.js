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
import {previousSports} from '../src/geo/sport45.js'
import {updatedEntrance} from '../src/room-snapshot.js'
const ice=world.buildings[1212].doors[0]
const halls=[35,623,957,1110,1116,1287,ice.id]
function roomAt(id,probe){
  const d=world.doors[id]
  const r=makeRoom(d,d.tenants[0])
  try{
    const can=access(r)
    for(const a of [r.counter,r.exit,r.objects[0]])assert.ok(can(a),id+' '+[a.x,a.z])
    probe(r,(x,z)=>{
      assert.ok(!r.blocked(x,z,.38)&&can({x,z}),id+' '+[x,z])
    })
  }finally{r.dispose()}
}

test('Адреса спортзалов. Подход от дорожки, лестница, точка на карте, ближняя и дальняя геометрия',()=>{
  const fixtures=new Fixtures(world),list=directory(world)
  assert.equal(ice.id,8374)
  assert.equal(ice.tenants[0].source,'ussIce45')
  assert.equal(world.sportHalls.length,1)
  for(const id of halls){
    const d=world.doors[id],t=d.tenants[0],b=d.b
    assert.ok(contains(t.x,t.z,b),id+' POI')
    assert.ok(businessHours(t).listed,id+' режим')
    const row=search(list,t.name,d).find(a=>a.door===d)
    assert.ok(row,id+' поиск')
    const p=targetFor(world,row,d)
    assert.ok(dist(p,d)<3&&!world.blocked(p.x,p.z,.37),id+' точка')
    trackWood(world,d)
    fixtures.refresh(d)
    const a=approachPath(world,d)
    assert.ok(a?.path.length>=2,id+' маршрут')
    for(let i=1;i<a.path.length;i++){
      const p=a.path[i-1],q=a.path[i],n=Math.max(1,Math.ceil(dist(p,q)/.1))
      for(let j=0;j<=n;j++){
        const x=p.x+(q.x-p.x)*j/n,z=p.z+(q.z-p.z)*j/n,y=world.floor(x,z)
        assert.ok(!world.blocked(x,z,.37,y)&&!fixtures.at(x,z,.37),id+' '+[x,z])
      }
    }
    for(const detail of [false,true]){
      const g=new District(world)
      building(g,b,detail)
      assert.ok(g.signs.length>0||b.sportsClubs,id+' вывеска')
      let tris=0
      for(const batch of g.batches.values()){
        assert.ok(batch.pos.every(Number.isFinite),id)
        tris+=batch.idx.length/3
      }
      if(b.sportHall)assert.ok(tris>260&&tris<12000,id+' '+tris)
    }
  }
})

test('У спортивных сооружений собственные расписания, сохранения и кассы прежних входов',()=>{
  const open=(id,minutes,day=tuesday)=>venueHours(world.doors[id].tenants[0],{day,minutes}).open
  const sunday=[0,1,2,3,4,5,6].find(d=>weekday(d)===0)
  assert.ok(!open(1287,419)&&open(1287,420)&&open(1287,1439)&&!open(1287,0))
  assert.ok(open(623,480)&&!open(623,1320))
  assert.ok(open(ice.id,480)&&!open(ice.id,1320))
  assert.ok(!open(957,719,sunday)&&open(957,720,sunday)&&!open(957,1260,sunday))
  assert.ok(open(35,481)&&!open(35,481,sunday))
  assert.ok(!open(1110,396)&&open(1116,396))
  const g=game()
  for(const [id,[x,z,name,type]] of previousSports){
    const d=world.doors[id],t=d.tenants[0]
    const before={interior:{id,x,z,name,type},location:{x,z}}
    const data=updatedEntrance(world,before)
    assert.equal(data.interior.id,id)
    assert.ok(dist(data.interior,d)<.01)
    assert.equal(updatedEntrance(world,{...before,driving:true}).interior,before.interior)
    assert.equal(updatedEntrance(world,data),data)
    Object.assign(g.player,data.location)
    assert.ok(resumeRoom(g,data.interior),String(id))
    assert.equal(g.tenant,t)
    assert.equal(g.till,t.savedTill)
    assert.notEqual(g.till,[t.x,t.z,name].join('|'))
    const saved=roomSnapshot(g)
    g.leave()
    assert.ok(resumeRoom(g,saved))
    assert.equal(g.tenant,t)
    g.leave()
    assert.ok(!world.blocked(g.player.x,g.player.z,.38),id+' выход')
  }
})

test('Десять полос по 2,5 м, две отдельные учебные чаши и 25-метровый «Дельфин»',()=>{
  for(const id of [1110,1116,957])roomAt(id,(r,enter)=>{
    const main=r.scene.getObjectByName('Чаша бассейна')
    const {width,height}=main.geometry.parameters
    assert.equal(width,id===957?8:25)
    assert.equal(height,id===957?25:50)
    assert.ok(r.blocked(main.position.x,0,.37))
    const small=r.scene.getObjectByName('Малая чаша')
    if(id===957){
      assert.ok(!small)
      assert.ok(r.blocked(6.963,-14.207,.32))
      return
    }
    const p=small.geometry.parameters
    assert.equal(p.width,id===1110?7:6)
    assert.equal(p.height,id===1110?12:12.5)
    assert.ok(r.blocked(-19,0,.38))
    enter(-13.63,0)
    enter(-19,7.597)
    enter(-19,-20)
    assert.ok(r.headroom(-19,-20)<3.05&&r.headroom(-19,-20)>2.57)
    assert.ok(r.headroom(-13.63,0)<3.87&&r.headroom(-13.63,0)>3.4)
  })
})

test('Зрительские трибуны, музей за коротким бортом, два малых зала, студия и две раздевалки доступны',()=>{
  roomAt(ice.id,(r,enter)=>{
    assert.equal(r.scene.getObjectByName('Трибуны · 2500').count,2500)
    enter(0,0)
    enter(34,0)
    enter(38.2,0)
    enter(40.771,-7.2)
    assert.ok(r.headroom(40,0)<4.03&&r.headroom(0,0)>14)
  })
  roomAt(1287,(r,enter)=>{
    assert.ok(r.width>180&&r.depth>100&&r.height>30)
    assert.ok(r.scene.getObjectByName('Трибуны · 1440'))
    enter(-46.1,-28.3)
    enter(52,30)
    enter(-36,-41)
  })
  roomAt(623,(r,enter)=>{
    for(const s of [-1,1]){
      enter(21.026*s,10.97)
      enter(28.673*s,1.66)
    }
    enter(0,0)
  })
  roomAt(35,(r,enter)=>{
    for(const a of [13.377,19.076])enter(a,-4.143)
    enter(16.201,5.575)
    enter(9.43,-1.082)
    assert.ok(r.headroom(16,3)<3.11&&r.headroom(0,0)>6.3)
  })
})
