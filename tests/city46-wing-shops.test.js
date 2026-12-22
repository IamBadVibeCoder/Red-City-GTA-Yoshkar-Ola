import test from 'node:test'
import assert from 'node:assert/strict'
import {World,dist} from '../src/geo/index.js'
import {directory} from '../src/geo/places.js'
import {approachPath} from '../src/geo/walk.js'
import {businessHours,venueHours} from '../src/geo/opening-hours.js'
import {weekday} from '../src/calendar.js'
import {Run} from '../src/run.js'
import {headless} from '../tools/journey/controls.js'
import {localMenu,stationMenu} from '../src/indoors/refreshment.js'
import {warmRooms} from '../src/venue-loader.js'
import {District,building} from '../src/render/buildings.js'
import data from '../public/data/world.json' with {type:'json'}

const world=new World(data),shops=world.sites.wingShops
const day=[0,1,2,3,4,5,6].find(d=>weekday(d)===2)

function game(mobile){
  const g=new Run({world,mobile,settings:{quality:0,auto:false},hint(){},edition:true,
    sound:{fx(){},speak(){},stopVoice(){}}})
  g.load(true,{})
  headless(g)
  g.day=day
  g.minutes=913
  g.life.people.length=g.life.cars.length=g.life.scooters.length=0
  g.nextSave=g.life.refreshAt=Infinity
  return g
}

test('Витрины соответствуют назначению помещений. У каждого арендатора работают расписание и поиск',()=>{
  const {first,count}=world.sites.wingShopRange
  assert.equal(first,world.sites.wingEntries.first+world.sites.wingEntries.count)
  assert.equal(count,12)
  assert.equal(shops.length,14)
  const places=directory(world),entries=[]
  for(const [j,d] of shops.entries()){
    if(j<count)assert.equal(d.id,first+j)
    const paths=approachPath(world,d)
    assert.ok(paths?.road&&paths.path.length>=2,d.id)
    assert.ok(d.b.volumes.find(v=>v.levels===1&&v.doors.includes(d)))
    for(const t of d.tenants){
      if(t.source!=='wing46')continue
      entries.push(t)
      assert.ok(places.some(p=>p.door===d&&p.label===t.name&&p.type===t.type),d.id+' '+t.name)
      assert.equal(businessHours(t).listed,true,t.name)
      assert.equal(venueHours(t,{day,minutes:913}).open,true,t.name)
      assert.equal(venueHours(t,{day,minutes:321}).open,false,t.name)
    }
  }
  assert.equal(entries.length,22)
  assert.equal(entries.find(t=>t.name==='Ботаник бар').type,'florist')
  assert.equal(entries.find(t=>t.name==='Wildberries').type,'outpost')
  for(const [id,names] of [[29829,['АЯКС','OZON','ТИЛЭНД']],[30313,['ОФИСМАГ','МариМедиа']],[29800,['АПРЕЛЬ','Бор','WILDBERRIES']]]){
    const g=new District(world)
    building(g,world.buildings[id],true)
    for(const name of names)assert.ok(g.signs.some(s=>s[0]===name),name)
  }
})

test('Оба марша каждой лестницы на Советской проходимы. Доступны наземные и общие входы трёх домов',async()=>{
  await warmRooms()
  let flights=0
  const tested=new Set()
  for(const mobile of [false,true]){
    const g=game(mobile),p=g.player
    for(const d of shops){
      for(const s of d.wingFlights||[d.stairs]){
        const a=s.at(0,s.depth+.46),heading=Math.atan2(-s.nx,s.nz),target=d.wingFlights?.length ? .13:s.start*.803
        const title=d.wingShop+' '+d.id+' '+(mobile?'mobile':'pc')
        Object.assign(p,{...a,yaw:heading,speed:0,y:0,vy:0,ground:world.floor(a.x,a.z)})
        g.cameraYaw=heading
        g.fixtures.refresh(p)
        const hz=mobile?30:60
        let last=p.ground
        for(let i=0;i<2*hz;i++){
          const v=(p.x-s.x)*s.nx+(p.z-s.z)*s.nz
          if(v<target)break
          g.step(1/hz,{forward:1})
          assert.ok(Math.abs(last-p.ground)<.28,title)
          last=p.ground
        }
        assert.ok(Math.abs(p.ground-s.height)<.06,title+' '+p.ground+' / '+s.height)
        assert.equal(g.interaction?.[2]?.id,d.id,title)
        if(d.wingFlights)flights++
        let chooser
        g.ui={directory(o){chooser=o}}
        g.action()
        if(d.tenants.length>1){
          assert.equal(chooser?.id,d.id,title)
          g.visit(d,d.tenants[0])
        }
        assert.equal(g.door?.id,d.id,title)
        assert.ok(g.room&&!g.room.home,title)
        g.leave()
        assert.ok(dist(p,d)<4&&g.open(p.x,p.z),title+' exit')
      }
      if(!mobile)for(const t of d.tenants){
        if(t.source!=='wing46')continue
        g.visit(d,t)
        assert.equal(g.tenant,t,t.name)
        if(t.name==='Тилэнд'){
          assert.equal(g.room.profile.code,'tealand')
          assert.equal(g.room.profile.brand,t.name)
          const items=localMenu(g)
          assert.deepEqual(stationMenu(g,g.room.objects[0]),items)
          assert.equal(items.filter(o=>o.section==='Чай в пачках').length,7)
          assert.equal(items.filter(o=>o.section==='К чаю').length,3)
          assert.ok(!items.some(o=>o.unit.includes('чайник')))
        }
        assert.ok(g.room&&!g.room.home,t.name)
        g.leave()
        tested.add(t)
      }
    }
  }
  assert.equal(flights,20)
  assert.equal(tested.size,22)
})

test('Советская, 116. На обоих маршах сохраняется по 35 см бокового хода до подступа к двери',()=>{
  let flights=0
  for(const d of shops)if(d.wingFlights){
    const landing=d.stairs.entryDepth
    for(const s of d.wingFlights){
      flights++
      for(const u of [-.35,0,.35])for(let i=0;i<=37;i++){
        const {x,z}=s.at(u,landing+(s.depth+.48-landing)*i/37)
        assert.ok(!world.blocked(x,z,.38,world.floor(x,z)),d.id+' '+u+' '+i)
      }
    }
    assert.ok(!world.blocked(d.x+2*d.nx,d.z+2*d.nz,.5),d.id+' sidewalk')
  }
  assert.equal(flights,10)
})
