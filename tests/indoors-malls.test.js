import {test} from 'node:test'
import assert from 'node:assert/strict'
import {World,dist} from '../src/geo/index.js'
import {makeRoom,venue} from '../src/indoors/index.js'
import {Run} from '../src/run.js'
import {localGoods} from '../src/indoors/goods.js'
import {stationMenu,order} from '../src/indoors/refreshment.js'
import {access} from './floor-access.js'
import data from '../public/data/world.json' with {type:'json'}

const world=new World(data)
const branchNames=new Map([[2414,'begemot77'],[1946,'festival71'],[1373,'furniture71'],[367,'coliseum62'],[434,'century61'],[1106,'first60'],[400,'second60'],[345,'torg58'],[1156,'med57'],[world.sites.medCentres57.doors.find(d=>d.medCentres57.key==='novo').id,'novo57'],[2216,'dom55'],[world.sites.service55.doors[0].id,'smena55'],[2026,'fresh53'],[2047,'west46'],[1107,'aurora'],[1451,'planet'],[1748,'plaza'],[2060,'zelen'],[2452,'ananas']])
const game=()=>{
  const g=new Run({world,mobile:true,settings:{quality:0,aim:true,auto:false},hint(){},sound:{fx(){},speak(){},stopVoice(){}}})
  g.load(true,{explore:{location:{x:903,z:33,yaw:0},minutes:906,hp:79}})
  return g
}
test('Двери торговых галерей ведут к существующим арендаторам, витрины не преграждают проход к соседям',t=>{
  const g=game()
  let units=0,locations=0,largest=0
  const checked=new Set()
  for(const d of world.doors)for(const shop of d.tenants){
    if(venue(shop).category!=='mall')continue
    const r=makeRoom(d,shop)
    try{
      if(r.profile?.family!=='mall')continue
      locations++
      if(branchNames.has(d.id)){
        assert.equal(r.profile.code,branchNames.get(d.id))
        assert.equal(r.profile.evidence,'part')
        checked.add(d.id)
      }else assert.equal(r.profile.evidence,'analogue')
      assert.ok(r.width*r.depth<r.footprint)
      const name='d'+d.id+' '+shop.name
      const floor=access(r)
      const b=r.balcony
      const gallery=b&&access(r,b.rise,{x:b.x,z:b.end-.82})
      const floors=new Map([[0,floor]])
      for(const f of b?.flights||[]){
        if(f.to)floors.set(f.to,access(r,f.to,{x:f.x,z:f.end-.82}))
        if(f.from<0)floors.set(f.from,access(r,f.from,{x:f.x,z:f.start+.82}))
      }
      if(gallery)floors.set(b.rise,gallery)
      assert.ok(floor(r.counter)&&floor(r.exit),name)
      if(b)assert.ok(floor({x:b.x,z:b.start+.92})&&gallery(b.upstairs),name)
      const batch=r.scene.children.filter(c=>c.isInstancedMesh)
      const count=batch.reduce((sum,c)=>sum+c.count*(c.geometry.index?.count||c.geometry.attributes.position.count)/3,0)
      largest=Math.max(largest,count)
      assert.ok(count<64000&&batch.length<=6)
      const displayed=r.portals.filter(p=>p.tenant)
      assert.equal(displayed.length,r.directory.length,name)
      for(const unit of r.directory){
        assert.ok(unit.door.tenants.includes(unit.tenant))
        assert.ok(displayed.some(p=>p.tenant===unit.tenant&&p.door===unit.door),name+' '+unit.tenant.name)
      }
      Object.assign(g,{room:r,tenant:shop,door:d})
      for(const p of r.portals){
        const label=name+' / '+(p.tenant?.name||p.title)
        const pose={x:p.x,z:p.tenant||p.ground?p.z:p.z-.963,ground:p.ground||0}
        assert.ok(!r.blocked(pose.x,pose.z,.386,pose.ground),label+' занято')
        assert.ok(floors.get(pose.ground)?.(pose),label+' нет подхода')
        Object.assign(g.player,pose)
        assert.equal(g.interaction?.[1],p.tenant?'unit':'directory',label)
        assert.equal(g.interaction[2],p,label)
        if(p.tenant)units++
      }
    }finally{g.room=null;r.dispose()}
  }
  assert.equal(checked.size,branchNames.size)
  assert.ok(units>=150&&locations>=30)
  t.diagnostic(locations+' торговых центров, '+units+' арендаторов у витрин, до '+largest+' треугольников')
})

test('Кофейный автомат в галерее продаёт только у стойки и не открывает другую кассу',()=>{
  const g=game()
  for(const id of [2452,1107]){
    const d=world.doors[id]
    g.enter(d,d.tenants.find(t=>t.type==='mall'))
    const room=g.room,station=room.objects.find(o=>o.menu==='machine'),money=g.money
    assert.deepEqual(stationMenu(g,station).map(o=>o.id),['coffee','cocoa','tea'])
    assert.ok(!room.blocked(station.x,station.z,.388))
    Object.assign(g.player,{x:station.x,z:station.z})
    assert.equal(g.interaction[2],station)
    assert.deepEqual(stationMenu(g,{...station}),[])
    order(g,room,'coffee',true,station)
    assert.equal(g.money,money-115)
    Object.assign(g.player,room.start)
    order(g,room,'coffee',true,station)
    assert.equal(g.money,money-115)
    g.leave()
  }
})

test('Fix Price и Рубль Бум · профиль магазина, путь к ценнику и ассортимент на кассе',t=>{
  const g=game()
  let total=0,tickets=0,max=0,rubl=0
  for(const d of world.doors)for(const shop of d.tenants){
    if(shop.name==='Рубль Бум'){
      const r=makeRoom(d,shop)
      assert.equal(r.profile.family,'beauty')
      assert.ok(localGoods(shop).some(item=>item.id==='soap'))
      r.dispose()
      rubl++
      continue
    }
    if(shop.name!=='Fix Price')continue
    g.enter(d,shop)
    const r=g.room,label='d'+d.id+' '+shop.name
    assert.equal(r.profile?.code,'fix',label)
    assert.equal(r.profile.evidence,'chain')
    assert.equal(r.shop.category,'retail',label)
    const visit=access(r)
    assert.ok(visit(r.counter)&&visit(r.exit))
    const all=localGoods(shop)
    assert.ok(all.find(o=>o.id==='mop'&&o.price===149))
    const batch=r.scene.children.filter(c=>c.isInstancedMesh)
    const count=batch.reduce((sum,c)=>sum+c.count*(c.geometry.index?.count||c.geometry.attributes.position.count)/3,0)
    max=Math.max(max,count)
    assert.ok(count<59000&&batch.length<=6)
    assert.ok(r.objects?.length>=3,label)
    assert.equal(r.objects.filter(o=>o.menu==='fixed').length,1,label)
    for(const o of r.objects){
      assert.ok(visit(o),label)
      assert.ok(!r.blocked(o.x,o.z,.38),label)
      Object.assign(g.player,{x:o.x,z:o.z})
      assert.equal(g.interaction?.[2],o,label)
      if(o.menu==='fixed'){
        const stock=stationMenu(g,o)
        assert.ok(stock.length>=24)
        assert.ok(stock.some(item=>item.id==='fp-oats'&&item.unit==='230 г'))
        assert.ok(stock.some(item=>item.id==='fp-peas'&&item.unit==='450 г'))
        assert.deepEqual(stationMenu(g,{...o}),[])
        const old=g.money
        order(g,r,'fp-corn',true,o)
        assert.equal(g.money,old-79)
        assert.equal(g.inventory['Кукуруза «Соленья-Варенья»'],1)
        delete g.inventory['Кукуруза «Соленья-Варенья»']
        continue
      }
      const message=o.read(g)
      assert.ok(all.some(item=>message.includes(item.title)&&message.includes(item.price+' ₽')),label)
      tickets++
    }
    Object.assign(g.player,r.counter)
    assert.equal(g.interaction?.[1],'counter',label)
    total++
    g.leave()
  }
  assert.ok(total>=9&&rubl>=6)
  t.diagnostic(total+' Fix Price, '+rubl+' Рубль Бум, '+tickets+' ценников, до '+max+' треугольников')
})

test('Баумана, 16 · от входа по ступеням к магазинам у лифтов, выход обратно на галерею и спуск',()=>{
  const g=game(),d=world.doors[1451],t=d.tenants.find(t=>t.name==='Планета'),p=g.player
  Object.assign(p,{x:d.x+d.nx,z:d.z+d.nz,car:null,ground:0})
  g.enter(d,t)
  const b=g.room.balcony
  assert.ok(b&&b.rise>3.9)
  const walk=(x,z)=>{
    for(let i=0;i<354&&dist(p,{x,z})>.084;i++){
      g.cameraYaw=Math.atan2(x-p.x,p.z-z)
      g.step(1/36,{forward:1})
    }
    assert.ok(dist(p,{x,z})<.12,'Остановка '+[p.x,p.z,p.ground]+' на пути к '+[x,z])
  }
  const up=g.room.portals.find(q=>q.ground&&q.tenant?.level===3)
  assert.ok(up)
  assert.ok(!g.room.blocked(0,0,.37,0)&&g.room.blocked(0,0,.37,b.rise))
  walk(0,b.start+1.66)
  walk(b.x,p.z)
  walk(b.x,b.end-.83)
  assert.equal(p.ground,b.rise)
  walk(b.x,-11.94)
  walk(up.x,p.z)
  walk(up.x,up.z)
  assert.equal(g.interaction[1],'unit')
  assert.equal(g.interaction[2].tenant,up.tenant)
  g.action()
  assert.equal(g.tenant,up.tenant)
  assert.equal(g.lobby.tenant,t)
  walk(g.room.exit.x,g.room.exit.z)
  assert.equal(g.interaction[1],'exit')
  g.action()
  assert.equal(p.ground,b.rise)
  assert.equal(g.tenant,t)
  assert.equal(g.interaction?.[2].tenant,up.tenant)
  walk(up.x,-11.94)
  walk(b.x,p.z)
  walk(b.x,b.start+1.472)
  assert.equal(p.ground,0)
  walk(0,p.z)
  walk(0,g.room.exit.z)
  assert.equal(g.interaction[1],'exit')
  g.action()
  assert.equal(g.room,null)
})
