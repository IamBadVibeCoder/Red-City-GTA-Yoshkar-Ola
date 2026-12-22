import assert from 'node:assert/strict'
import {test} from 'node:test'
import {readFileSync} from 'node:fs'
import {Scene} from 'three'
import {World} from '../src/geo/index.js'
import {Run} from '../src/run.js'
import {makeRoom} from '../src/venue-loader.js'
import {resumeRoom} from '../src/room-snapshot.js'
import {getGoods,localGoods,receiveGoods,hasLocalGoods} from '../src/indoors/goods.js'
import {venue} from '../src/indoors/venues.js'
import {payForGoods} from '../src/indoors/retail-desk.js'
import {pocket} from '../src/indoors/refreshment.js'
import {toggleEquipment,restoreEquipment,equipStep} from '../src/equipment.js'
import {LowBeams} from '../src/render/low-beams.js'
import {cargo,errandSale} from '../src/story/errands.js'
import {driverBeats} from '../src/story/driver.js'

const world=new World(JSON.parse(readFileSync(new URL('../public/data/world.json',import.meta.url))))
const create=()=>new Run({world,settings:{quality:0,audio:true,music:true},hint(){},sound:{fx(){},speak(){},stopVoice(){}}})

test('All local assortments have valid distinct products and do not replace pickup or food',()=>{
  let sellers=0
  const titles=new Map()
  for(const d of world.doors)for(const t of d.tenants){
    const list=localGoods(t),spec=venue(t)
    assert.equal(!!list.length,hasLocalGoods(t,spec))
    if(!list.length)continue
    sellers++
    assert.ok(!['parcel','grocery','cafe','bar','residential'].includes(spec.category),t.name)
    assert.equal(new Set(list).size,list.length,t.name)
    for(const item of list){
      assert.ok(item.price>0&&item.title&&item.unit&&item.section&&item.art)
      assert.equal(getGoods(item.id),item)
      if(titles.has(item.title))assert.equal(titles.get(item.title),item.id)
      titles.set(item.title,item.id)
    }
  }
  assert.ok(sellers>=400&&titles.size>=85)
  assert.equal(pocket({inventory:Object.fromEntries([...titles.keys()].map(k=>[k,1]))}).length,0)
})
test('Cash transaction validates location and catalogue and cannot be replayed after check-out',()=>{
  const tenant={type:'mobile_phone',name:'МТС'},r={counter:{x:1,z:2}},events=[]
  const g={player:{x:1,z:2,hp:100},tenant,room:r,money:1489,inventory:{},
    roomLine(){},sound:{fx:a=>events.push(a)},save(){events.push(this.money)}}
  const checkout=(key='phones',room=r,t=tenant)=>payForGoods(g,room,t,key)
  assert.equal(checkout(),undefined)
  g.money=3200
  assert.equal(checkout('rose'),undefined)
  assert.equal(checkout('phones',{...r}),undefined)
  assert.equal(checkout('phones',r,{...tenant}),undefined)
  g.player.z=5
  assert.equal(checkout(),undefined)
  g.player.z=2
  r.alarm=true
  assert.equal(checkout(),undefined)
  r.alarm=false
  assert.equal(checkout().price,1490)
  assert.equal(checkout(),undefined)
  assert.deepEqual(events,['cash',1710])
  assert.deepEqual(g.inventory,{'Беспроводные наушники':1})
})
test('Street kit restores only paid items, frees both hands and avoids projecting through a wall',()=>{
  const g=create()
  g.load(true)
  g.player.car=null
  assert.deepEqual(restoreEquipment(g.inventory,{light:true}),{})
  for(const key of ['phones','lamp','umbrella']){
    const item=getGoods(key)
    assert.ok(receiveGoods(g,key))
    toggleEquipment(g,item.title)
  }
  const h=create()
  h.load(true,JSON.parse(JSON.stringify(g.runs)))
  assert.deepEqual(h.equipment,{stereo:true,umbrella:true,light:true})
  const p=h.player
  h.cameraYaw=Math.PI*.5;h.pitch=.05
  Object.assign(p,{car:null,x:0,z:0})
  equipStep(h,.8,{})
  assert.equal(p.umbrella,1)
  assert.equal(p.headlamp,true)
  const beam=new LowBeams(new Scene())
  beam.update({player:p,cameraYaw:h.cameraYaw,pitch:h.pitch,world:{solid:x=>x>5},
    weather:{rain:.8},life:{cars:[]}},.18,{night:1,lamps:1})
  assert.ok(beam.light.distance<8&&beam.light.intensity>10&&beam.light.target.position.x>10)
  equipStep(h,.04,{fire:true})
  assert.equal(p.umbrella,0)
  p.passenger={bus:true}
  equipStep(h,.8,{})
  assert.ok(!p.umbrella&&!p.headlamp)
  p.passenger=null;h.weapon=1;equipStep(h,.8,{})
  assert.ok(!p.umbrella&&p.headlamp)
  h.weapon=0;equipStep(h,.8,{})
  assert.equal(p.umbrella,1)
})
test('Five story purchases use local products and keep personal inventory accessible',()=>{
  const ids=[1382,1764,2149,1465,969],prices=[125,210,139,590,235]
  const purchases=driverBeats.filter(q=>q.interaction==='buy')
  assert.equal(purchases.length,ids.length)
  for(const [i,q] of purchases.entries()){
    const d=world.doors[ids[i]],t=d.tenants.find(a=>a.name===q.venue)
    assert.ok(t,q.venue)
    const g={room:makeRoom(d,t),door:d,tenant:t,money:315,inventory:{'Набор пластырей':2}}
    const a=errandSale(g,q)
    assert.equal(a.item.price,prices[i])
    assert.equal(a.item.title,cargo(driverBeats[driverBeats.indexOf(q)+1].id))
    assert.equal(a.paid+a.covered,a.item.price)
    assert.equal(g.money,315-Math.min(250,a.item.price))
    g.money=0
    assert.equal(errandSale(g,q).paid,0)
    assert.deepEqual(g.inventory,{'Набор пластырей':2})
    g.room.dispose()
  }
})
test('Same-door version 20 saves resume in renamed and reclassified shops only',()=>{
  for(const [id,name,type,updated] of [[1211,'Пятёрочка','supermarket','Продукты'],[744,'Караван','cafe','Кафе'],
    [248,'Fix Price','supermarket'],[979,'Fix Price','supermarket'],
    [28,'Рубль Бум','variety_store'],[1245,'Рубль Бум','supermarket']]){
    const d=world.doors[id],g=create()
    g.load(true)
    Object.assign(g.player,{car:null,x:d.x+d.nx,z:d.z+d.nz})
    const save={id,name,type,x:d.x,z:d.z}
    assert.equal(resumeRoom(g,{...save,name:'Соседнее место'}),false)
    assert.ok(resumeRoom(g,save))
    assert.equal(g.tenant.name,updated||name)
    if(!updated){
      assert.notEqual(g.tenant.type,type)
      assert.ok(localGoods(g.tenant).some(o=>o.id==='mop'))
    }
    assert.equal(g.door,d)
    assert.equal(g.money,2200)
    g.room.dispose()
  }
})

test('A saved visitor exits through the relocated front door, a passer-by remains outside',()=>{
  for(const [id,x,z] of [[1087,236.864,-723.441],[1521,-2211.325,-2563.396]]){
    const d=world.doors[id],{name,type}=d.tenants[0]
    assert.ok(Math.hypot(d.x-x,d.z-z)>8)
    const data={location:{x,z,yaw:1.55},money:7857,bank:31000,minutes:701}
    const g=create()
    g.load(true,{explore:{...data,interior:{id,x,z,name,type}}})
    assert.equal(g.door,d)
    assert.equal(g.tenant.name,name)
    assert.equal(g.money,data.money)
    g.leave()
    assert.equal(g.room,null)
    assert.ok(Math.hypot(d.x-g.player.x,d.z-g.player.z)<2.9)
    assert.equal(g.bank,data.bank)
    for(const interior of [undefined,{id,x,z,name:'Незнакомый павильон',type},{id,x:x+2,z,name,type}]){
      const h=create()
      h.load(true,{explore:{...data,interior}})
      assert.equal(h.room,null)
      assert.ok(Math.hypot(x-h.player.x,z-h.player.z)<3.5)
    }
  }
})
