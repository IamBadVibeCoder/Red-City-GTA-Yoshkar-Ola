import {test} from 'node:test'
import assert from 'node:assert/strict'
import {World,contains,dist} from '../src/geo/index.js'
import {directory,search,targetFor} from '../src/geo/places.js'
import {approachPath,clearPath} from '../src/geo/walk.js'
import {businessHours,venueHours} from '../src/geo/opening-hours.js'
import {weekday} from '../src/calendar.js'
import {localMenu,order} from '../src/indoors/refreshment.js'
import {localGoods} from '../src/indoors/goods.js'
import {payForGoods} from '../src/indoors/retail-desk.js'
import {Run} from '../src/run.js'
import {makeRoom,warmRooms} from '../src/venue-loader.js'
import {roomSnapshot,resumeRoom,updatedEntrance} from '../src/room-snapshot.js'
import {District,building} from '../src/render/buildings.js'
import archive from '../public/data/world.json' with {type:'json'}

const world=new World(archive),entries=directory(world),doors=world.sites.suburbEntries
await warmRooms()

test('Торговые галереи и дома культуры доступны через поиск по названию и адресу',()=>{
  assert.equal(world.suburbVenues.length,10)
  assert.equal(doors.length,16)
  assert.deepEqual(doors.filter(d=>world.suburbVenues.includes(d.suburb41)).map(d=>d.id),
    Array.from({length:10},(_,i)=>7797+i))
  for(const d of doors){
    const t=d.suburb41
    assert.ok(d.tenants.includes(t))
    assert.ok(contains(t.x,t.z,d.b),d.id)
    assert.equal(world.pois.filter(v=>v.name===t.name&&v.building===d.b.id).length,1)
    const address=t.addr||d.b.addr
    const [row]=search(entries,t.name+' '+address,d)
    assert.equal(row?.door?.id,d.id,address)
    const p=targetFor(world,row,d)
    assert.ok(dist(p,d)<3&&!world.blocked(p.x,p.z,.47),address)
  }
  assert.deepEqual(world.doors[7528].tenants.map(t=>t.name),['Fix Price','Максавит'])
  assert.deepEqual(world.doors[7853].tenants.map(t=>t.name),['Плёс'])
  assert.ok(dist(world.doors[7528],world.doors[7853])>30)
  assert.deepEqual(world.doors[1935].tenants.map(t=>t.name),['Ozon','Семол'])
  assert.equal(world.doors[1596].b.id,20425)
})

test('Уточнённые часы работы учитывают перерыв ПВЗ и выходные дома культуры',()=>{
  const hours={bulko:[8,20],ozon11:[9,20],plies:[8,20],wb:[9,21],ozon:[9,21],magnet:[7.5,22],
    birdZ:[9,21],lunch:[7.5,21],club:[10,18],kuyar:[10,21],avocado:[7,19],five:[8,22],buns:[8,20],birdS:[9,21],
    ples:[8,20],fix:[9,21]}
  for(const d of doors){
    const t=d.suburb41,k=t.villageUnit
    assert.ok(businessHours(t).listed,d.id)
    const [start,end]=hours[k].map(h=>h*60)
    for(let day=0;day<7;day++){
      const n=weekday(day)
      const active=k==='club'?n>=2:k==='wb'?n>=2&&n<=5:true
      const check=minutes=>venueHours(t,{day,minutes}).open
      assert.equal(check(start-1),false,d.id)
      assert.equal(check(start),active,d.id)
      assert.equal(check(end-1),active,d.id)
      assert.equal(check(end),false,d.id)
      if(k==='wb'){
        assert.equal(check(13*60),false)
        assert.equal(check(14*60),active)
      }
    }
  }
})

test('Подходы к дверям, реальные ступени и фасады обеих детализаций',()=>{
  for(const d of doors){
    const a=approachPath(world,d)
    assert.ok(a?.path.length>=2,d.id)
    for(let i=1;i<a.path.length;i++)assert.ok(clearPath(world,a.path[i-1],a.path[i],.369),d.id)
    if(d.stairs){
      const s=d.stairs
      let last=0
      for(let j=40;j>=0;j--){
        const v=s.at(0,.72+(s.depth-.51)*j/40),h=world.floor(v.x,v.z)
        assert.ok(!world.blocked(v.x,v.z,.46),d.id)
        assert.ok(h>=last&&h<=s.height,d.id)
        last=h
      }
      assert.equal(last,s.height)
    }
    for(const detail of [false,true]){
      const g=new District(world)
      building(g,d.b,detail)
      if(detail)for(const t of d.tenants)assert.ok(g.signs.some(s=>s[0]===t.name),d.id)
      for(const {pos,idx} of g.batches.values()){
        assert.ok(pos.every(Number.isFinite),d.id)
        assert.ok(idx.every(i=>i>=0&&i*3<pos.length),d.id)
      }
    }
  }
})

test('Переезд ПВЗ и разделение общей двери сохраняют арендаторов, положение в зале и прежнюю кассу',()=>{
  for(const [id,x,z,who,key,next=id] of [
    [1596,-7996.272,522.159,0,'-7988.7|522.8|Ozon'],
    [1935,-8123.404,290.165,0,'-8119.4|290.5|Ozon'],
    [1935,-8123.404,290.165,1,'-8120.22|290.43|Семол'],
    [7528,4670.906,-1754.068,0,'4668.155|-1754.734|Плёс',7853],
    [7528,4670.906,-1754.068,0,'4668.155|-1754.734|Fix Price']
  ]){
    const d=world.doors[next],t=d.tenants[who]
    const player={x,z,hp:100,ground:0}
    const g=Object.assign(Object.create(Run.prototype),{world,player,life:{},enemies:[],robbed:{[key]:true},enter(door,tenant){
      this.door=door
      this.tenant=tenant
      this.room=makeRoom(door,tenant)
      Object.assign(player,this.room.start)
    }})
    const position={x:.075,z:.74,ground:0,yaw:.91}
    const old={id,x,z,name:t.name,type:t.type,position,view:.79,pitch:.16}
    const data={location:{x,z},interior:old}
    for(const fail of [{driving:true},{interior:{...old,name:'Аптека'}},{interior:{...old,x:x+12}},{location:{x:x+23,z}}]){
      const prior={...data,...fail}
      assert.equal(updatedEntrance(world,prior),prior)
    }
    const now=updatedEntrance(world,data)
    assert.equal(now.interior.id,next)
    Object.assign(player,now.location)
    assert.equal(updatedEntrance(world,now),now)
    assert.ok(dist(d,now.location)<1.17&&!world.blocked(now.location.x,now.location.z,.31))
    try{
      assert.ok(resumeRoom(g,now.interior))
      assert.equal(g.tenant,t)
      assert.deepEqual(roomSnapshot(g).position,position)
      assert.equal(g.till,key)
      assert.ok(g.emptyTill)
    }finally{g.room?.dispose()}
  }
})

test('Полный игровой вход, проход к кассе, покупка и выход для каждой двери',()=>{
  const g=new Run({world,hint(){},settings:{quality:0},sound:{fx(){},speak(){},stopVoice(){}}})
  g.load(true)
  const expected={plies:'velvetR',kuyar:'soup',bulko:'pieMeat',lunch:'olivier',buns:'layerS'}
  for(const d of doors){
    const t=d.suburb41
    g.day=0
    g.minutes=12*60
    const p=d.stairs?.at(0,.994)??{x:d.x+d.nx,z:d.z+d.nz}
    assert.ok(g.travel(p),d.id)
    assert.equal(g.interaction?.[2]?.id,d.id)
    g.enter(d,t)
    const r=g.room
    try{
      assert.equal(g.tenant,t)
      assert.ok(r.width>=5.2&&r.depth>=6.4&&r.height>=3.2)
      assert.ok(r.width*r.depth<=r.footprint)
      for(let i=0;i<=100;i++){
        const z=r.exit.z+(r.counter.z-r.exit.z)*i/100
        assert.ok(!r.blocked(0,z,.38),d.id)
      }
      if(t.type==='outpost')assert.equal(r.profile.family,'pickup')
      else if(t.type==='community_centre')assert.equal(r.profile.code,'znamen')
      else if(t.villageUnit==='ples'){
        assert.ok(r.profile.semyonovka)
        const items=localGoods(t),item=items.find(i=>i.id==='hair-ties')
        assert.ok(item&&items.some(i=>i.id==='perfume'))
        assert.equal(localMenu(g).length,0)
        const before=g.money
        Object.assign(g.player,r.counter)
        assert.equal(payForGoods(g,r,t,item.id)?.id,item.id)
        assert.equal(g.money,before-item.price)
        assert.equal(g.inventory[item.title],1)
      }
      else{
        const items=localMenu(g)
        assert.equal(new Set(items.map(item=>item.id)).size,items.length)
        assert.ok(items.length>=10)
        const item=items.find(i=>i.id===expected[t.villageUnit])??items[0]
        if(expected[t.villageUnit])assert.equal(item.id,expected[t.villageUnit])
        Object.assign(g.player,r.counter)
        g.inventory={}
        const before=g.money
        assert.equal(order(g,r,item.id,true)?.item,item)
        assert.equal(g.money,before-item.price)
        assert.equal(g.inventory[item.title],1)
      }
    }finally{g.leave()}
    assert.ok(!g.room&&!world.blocked(g.player.x,g.player.z,.362),d.id)
  }
})
