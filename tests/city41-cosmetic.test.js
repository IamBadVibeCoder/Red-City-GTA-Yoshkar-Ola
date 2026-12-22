import {test} from 'node:test'
import assert from 'node:assert/strict'
import {World,contains,dist} from '../src/geo/index.js'
import {directory,search,targetFor} from '../src/geo/places.js'
import {approachPath,clearPath} from '../src/geo/walk.js'
import {businessHours,venueHours} from '../src/geo/opening-hours.js'
import {localGoods} from '../src/indoors/goods.js'
import {payForGoods} from '../src/indoors/retail-desk.js'
import {Run} from '../src/run.js'
import {makeRoom,warmRooms} from '../src/venue-loader.js'
import {roomSnapshot,resumeRoom} from '../src/room-snapshot.js'
import {District,building} from '../src/render/buildings.js'
import archive from '../public/data/world.json' with {type:'json'}

const world=new World(archive),entries=directory(world),doors=world.sites.shopEntries41
const names=['М.Косметик','Магнит Косметик']
const addresses=['бульвар Ураева, 2','Красноармейская улица, 97А','Ленинский проспект, 47',
  'Первомайская улица, 77','улица Йывана Кырли, 17','улица Лебедева, 55','улица Прохорова, 14Б',
  'улица Эшкинина, 6','Советская улица, 10','Советская улица, 177А','Западная улица, 30','улица Лебедева, 47']
await warmRooms()

test('Адреса и старый поиск сети. Вторая дверь на Эшкинина не дублирует заведение',()=>{
  assert.equal(world.cosmeticShops.length,9)
  assert.equal(doors.length,13)
  assert.equal(new Set(doors.map(d=>d.shop41)).size,12)
  for(const name of names){
    const matches=search(entries,name,{x:0,z:0}).filter(r=>r.label===names[0])
    assert.equal(matches.length,12)
    assert.equal(matches.filter(r=>r.door?.b?.id===23165).length,1)
    assert.equal(new Set(matches.map(r=>r.door.b.id)).size,matches.length)
  }
  for(const d of doors){
    const t=d.shop41,index=t.beautyBranch??12
    assert.equal(t.addr,addresses[index-1],d.id)
    assert.equal(t.name,index===12?'Мебельград в Нагорном':names[0])
    assert.equal(t.building,d.b.id)
    assert.ok(contains(t.x,t.z,d.b),d.id)
    assert.equal(world.pois.filter(v=>v.name===t.name&&v.building===d.b.id).length,1)
    assert.ok(d.tenants.includes(t))
    const [row]=search(entries,t.name+' '+t.addr,d)
    assert.equal(row?.door?.id,d.id,t.addr)
    const p=targetFor(world,row,d)
    assert.ok(dist(p,d)<3&&!world.blocked(p.x,p.z,.47),t.addr)
    if(d.alternate!=null){
      assert.equal(d.alternate,1957)
      assert.equal(world.doors[d.alternate].shop41,t)
    }
  }
  for(const id of [779,1345,2416,2047])assert.notEqual(world.doors[id].shop41,world.doors[id].tenants[0])
})

test('У каждого филиала известен режим работы. В выходные мебельный салон закрывается раньше',()=>{
  for(const d of doors){
    const t=d.shop41,k=t.beautyBranch
    assert.ok(businessHours(t).listed,d.id)
    for(let day=0;day<7;day++){
      const check=minutes=>venueHours(t,{day,minutes}).open
      const [start,end]=!k?[540,day===1||day===2?1020:1080]:
        k===11?[600,1260]:[7,8,9].includes(k)?[510,1200]:[540,1230]
      assert.ok(!check(start-1)&&check(start)&&check(end-1)&&!check(end),d.id+' '+day)
    }
  }
})

test('Все подходы, ступени, вывески и дальние фасады обладают корректной геометрией',()=>{
  for(const d of doors){
    const t=d.shop41,a=approachPath(world,d)
    assert.ok(a?.path.length>=2,d.id)
    for(let i=1;i<a.path.length;i++)assert.ok(clearPath(world,a.path[i-1],a.path[i],.369),d.id)
    if(d.stairs){
      const s=d.stairs
      let last=0
      for(let j=40;j>=0;j--){
        const v=s.at(s.approach??0,.72+(s.depth-.51)*j/40),h=world.floor(v.x,v.z)
        assert.ok(!world.blocked(v.x,v.z,.46),d.id)
        assert.ok(h>=last&&h<=s.height,d.id)
        last=h
      }
      assert.equal(last,s.height)
    }
    for(const detail of [false,true]){
      const g=new District(world)
      building(g,d.b,detail)
      if(detail){
        const titles=g.signs.map(s=>s[0])
        assert.ok(t.beautyBranch?titles.includes(t.name):titles.includes('МЕБЕЛЬ')&&titles.includes('ГРАД'),d.id)
        if(d.id===2047&&d.b.danada46){
          // The two-colour rooftop name is mounted as two adjacent signs.
          const roof=g.signs.filter(s=>s[2]>d.b.h)
          assert.deepEqual(roof.map(s=>s[0]),['Да','Нада'])
          assert.equal(roof.map(s=>s[0]).join(''),d.tenants[0].name)
          assert.equal(roof[0][2],roof[1][2])
          assert.notEqual(roof[0][9],roof[1][9])
        }else if(t!==d.tenants[0])assert.ok(titles.includes(d.tenants[0].name),d.id)
      }
      for(const batch of g.batches.values()){
        const {pos,idx}=batch
        assert.ok(pos.every(Number.isFinite),d.id)
        assert.ok(idx.every(i=>i>=0&&i*3<pos.length),d.id)
      }
    }
  }
})

test('Переименование сохраняет интерьер и ключ прежней кассы',()=>{
  for(const id of [919,1223,1957]){
    const d=world.doors[id],t=d.shop41
    const player={x:d.x,z:d.z,hp:100,ground:0}
    const g=Object.assign(Object.create(Run.prototype),{world,player,life:{},enemies:[],robbed:{},enter(door,tenant){
      this.door=door
      this.tenant=tenant
      this.room=makeRoom(door,tenant)
      Object.assign(player,this.room.start)
    }})
    const position={x:.075,z:.74,ground:0,yaw:.91}
    const snap={id,x:d.x,z:d.z,name:names[1],type:t.type,position,view:.79,pitch:.16}
    try{
      assert.ok(!resumeRoom(g,{...snap,name:'Магнит'}))
      assert.ok(resumeRoom(g,snap),d.id)
      assert.equal(g.tenant,t)
      assert.deepEqual(roomSnapshot(g).position,position)
      assert.equal(roomSnapshot(g).name,names[0])
      assert.equal(g.till,[t.x,t.z,names[1]].join('|'))
      g.robbed[g.till]=true
      assert.ok(g.emptyTill)
    }finally{g.room?.dispose()}
  }
})

test('Из каждой двери можно дойти до кассы, выбрать и оплатить товары своего отдела',()=>{
  const g=new Run({world,hint(){},settings:{quality:0},sound:{fx(){},speak(){},stopVoice(){}}})
  g.load(true)
  for(const d of doors){
    const t=d.shop41
    g.minutes=12*60
    const p=d.stairs?.at(d.stairs.approach??0,.994)??{x:d.x+d.nx,z:d.z+d.nz}
    assert.ok(g.travel(p),d.id)
    assert.equal(g.interaction?.[2]?.id,d.id)
    g.enter(d,t)
    const room=g.room
    try{
      assert.equal(g.tenant,t)
      assert.equal(room.profile.family,t.beautyBranch?'beauty':'decor')
      if(t.beautyBranch)assert.equal(room.profile.branch,t.beautyBranch)
      else assert.equal(room.profile.code,'nagorny')
      if(d.alternate!=null)assert.equal(g.otherExit.id,d.alternate)
      const list=localGoods(t)
      assert.equal(new Set(list.map(item=>item.id)).size,list.length)
      assert.ok(list.some(item=>item.id===(t.beautyBranch?'wash-gel':'cabinet-knob')))
      const item=list[0]
      const before=g.money=3000
      assert.ok(!payForGoods(g,room,t,item.id))
      for(let i=0;i<=100;i++){
        const x=room.start.x+(room.counter.x-room.start.x)*i/100
        const z=room.start.z+(room.counter.z-room.start.z)*i/100
        assert.ok(!room.blocked(x,z,.474),d.id)
      }
      Object.assign(g.player,room.counter)
      const count=g.inventory[item.title]||0
      assert.ok(!payForGoods(g,room,t,t.beautyBranch?'cabinet-knob':'wash-gel'))
      assert.equal(payForGoods(g,room,t,item.id)?.id,item.id)
      assert.equal(g.money,before-item.price)
      assert.equal(g.inventory[item.title],count+1)
    }finally{g.leave()}
    assert.ok(!g.room&&!world.blocked(g.player.x,g.player.z,.362),d.id)
  }
})
