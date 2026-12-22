import {test} from 'node:test'
import assert from 'node:assert/strict'
import {Group} from 'three'
import {World} from '../src/geo/index.js'
import {Run} from '../src/run.js'
import {catalogue,vehicleEntry} from '../src/garage.js'
import {motorTitle,motorStock,motorRange,buyMotor,useMotor,motorKey} from '../src/motor-stock.js'
import {motorGoods} from '../src/motor-goods.js'
import {motorArt} from '../src/motor-art.js'
import {Broadcast} from '../src/broadcast.js'
import {helmetFor} from '../src/vehicles/ride-mesh.js'
import {indicatorOn,bothIndicators} from '../src/vehicles/flasher.js'
import {hurtCar} from '../src/vehicles/damage.js'
import {vehicleLength,vehicleWidth} from '../src/life/math.js'
import {tank} from '../src/vehicles/fuel.js'
import data from '../public/data/world.json' with {type:'json'}

globalThis.innerWidth=844
globalThis.innerHeight=390
const world=new World(data)
const entries=world.doors.flatMap(d=>d.tenants.filter(motorTitle).map(t=>[d,t]))
const layout=(g,d,t)=>{
  if(g.room)g.leave()
  g.life.reset()
  Object.assign(g.player,{x:d.x+d.nx,z:d.z+d.nz,car:null,ground:0})
  g.fixtures.refresh(g.player)
  g.enter(d,t)
  Object.assign(g.player,g.room.counter,{ground:0})
  return g.room
}
function base(runs){
  const g=new Run({world,mobile:true,settings:{quality:0,aim:true,auto:false,fuel:true},hint(){},
    sound:{fx(){},speak(){},stopVoice(){}}})
  g.load(true,runs||{explore:{money:25000}})
  return g
}
function shop(g,id){
  const [d,t]=entries.find(([d])=>d.id===id)
  return layout(g,d,t)
}
function beside(g){
  g.leave()
  const p=g.player,c=g.car
  Object.assign(p,{x:1086,z:-340,yaw:0,ground:0})
  Object.assign(c,{x:1087.8,z:p.z,yaw:0,speed:0})
  assert.equal(world.blocked(p.x,p.z,.31),false)
}
function spend(g,id,model=g.currentCar){
  const a=motorStock(g,model).find(a=>a.id===id)
  assert.ok(a,id)
  const cash=g.money
  const bill=buyMotor(g,g.tenant,id,model)
  assert.ok(bill.ok,id+' '+bill.message)
  assert.equal(g.money,cash-a.price)
  if(!a.service)assert.ok(g.inventory[a.key]>0)
  return a.key
}
function use(g,key){
  const previous=g.inventory[key]
  const preview=useMotor(g,key)
  assert.ok(preview?.enabled,key+' '+preview?.message)
  assert.equal(g.inventory[key],previous)
  const result=useMotor(g,key,true)
  assert.ok(result.enabled,key+' '+result.message)
  return result
}

test('Motor counters across the actual city all have coherent goods, fittings and accessible tills',t=>{
  const g=base()
  const rows=new Set(),styles=new Set(),fitted=new Set(),ids=new Set()
  let cards=0
  for(const [d,tenant] of entries){
    const r=layout(g,d,tenant)
    assert.equal(g.interaction?.[1],'counter',d.id+' '+tenant.name)
    const keys=motorRange(g).map(v=>v.key)
    assert.ok(keys.length)
    if(r.profile?.mode==='dealer'){
      const point=r.objects.find(q=>q.station==='dealer')
      assert.deepEqual(keys,point.models)
      assert.equal(keys[0],point.feature)
    }
    const a=motorStock(g,keys[0])
    rows.add(tenant)
    styles.add(a.map(x=>x.id).join('/'))
    assert.ok(a.length,d.id+' '+tenant.name)
    assert.equal(new Set(a.map(x=>x.id)).size,a.length)
    for(const card of a){
      cards++
      ids.add(card.id)
      assert.ok(card.title&&card.unit&&card.section&&card.note&&card.art)
      assert.ok(!card.key?.includes('undefined'))
      assert.ok(Number.isInteger(card.price)&&card.price>=0)
      assert.match(motorArt(card.art),/^<svg.*<\/svg>$/)
      assert.ok(!/undefined|NaN/.test(motorArt(card.art)))
    }
    if(a.some(item=>item.fit))keys.forEach(k=>fitted.add(k))
  }
  g.leave()
  assert.ok(entries.length>=185&&rows.size>=185&&styles.size>=24)
  assert.deepEqual([...ids].sort(),Object.keys(motorGoods).sort())
  assert.equal(fitted.size,catalogue.length)
  for(const type of ['clothes','repair','supermarket','restaurant','electronics']){
    assert.equal(motorTitle({type,name:'Шиномонтаж'}),null)
  }
  t.diagnostic(entries.length+' counters, '+rows.size+' tenants, '+styles.size+' lists, '+cards+' cards, '+ids.size+' SKUs')
})

test('Model-specific stock follows salon terminals and the equipment sold on the premises',()=>{
  const g=base()
  const ids=id=>{shop(g,id);return motorStock(g,motorRange(g)[0].key).map(v=>v.id)}
  assert.deepEqual(ids(1070),['locator','tag','fuse'])
  assert.ok(g.room.profile.security&&!g.room.profile.sound)
  assert.ok(ids(85).includes('bass')&&g.room.profile.sound)
  assert.ok(!ids(85).includes('oil'))
  assert.ok(ids(1875).includes('trail')&&ids(1876).includes('vulc'))
  assert.ok(ids(2030).includes('shampoo')&&!ids(2030).includes('filter'))
  assert.ok(ids(493).includes('windshield'))
  assert.ok(ids(652).includes('premium'))
  g.settings.fuel=false
  assert.ok(!ids(652).includes('gas'))
  assert.ok(ids(663).includes('tractor'))
  assert.ok(!motorRange(g).includes(vehicleEntry('city')))
  for(const id of [1648,2025,1268]){
    shop(g,id)
    for(const v of motorRange(g))assert.ok(['cross','touring','importSuv','pickup'].includes(v.key))
  }
  shop(g,7575)
  for(const v of motorRange(g))assert.equal(v.shape.variant,2)
  g.leave()
})

test('Stale rooms, distant checkout, invented selection, unavailable work and insufficient funds cost nothing',()=>{
  const g=base()
  shop(g,523)
  const t=g.tenant
  assert.ok(!buyMotor(g,t,'tank').ok)
  assert.ok(!buyMotor(g,t,'filter','tipper').ok)
  assert.ok(!buyMotor(g,t,'filter','__proto__').ok)
  assert.ok(!buyMotor(g,t,'__proto__').ok)
  const room=shop(g,1070)
  assert.ok(!buyMotor(g,t,'locator').ok)
  room.alarm=true
  assert.ok(!buyMotor(g,g.tenant,'locator').ok)
  room.alarm=false
  Object.assign(g.player,room.start)
  assert.ok(!buyMotor(g,g.tenant,'locator').ok)
  Object.assign(g.player,room.counter)
  assert.equal(g.money,25000)
  g.money=719
  assert.ok(!buyMotor(g,g.tenant,'locator').ok)
  assert.equal(g.money,719)
  const check=shop(g,2434)
  g.money=2000
  g.car.hp=45
  g.car.x=g.door.x+200
  assert.ok(!buyMotor(g,g.tenant,'full').ok)
  Object.assign(g.car,{x:g.door.x,z:g.door.z})
  const cash=g.money
  g.raid={amount:200}
  assert.ok(!buyMotor(g,g.tenant,'full').ok)
  g.raid=null
  assert.equal(g.money,cash)
  assert.equal(g.car.hp,45)
  assert.ok(g.room===check)
  assert.equal(useMotor(g,'Кофе'),null)
  g.leave()
})

test('Stock is stored until fitted, survives switching cars and cannot be installed on a different model',()=>{
  const g=base()
  shop(g,493)
  g.car.hp=40
  const glass=spend(g,'windshield','importSuv'),tool=spend(g,'kit')
  assert.equal(g.car.hp,40)
  assert.ok(!useMotor(g,tool,true).enabled)
  beside(g)
  g.car.glassOut=16
  assert.ok(!useMotor(g,glass,true).enabled)
  assert.equal(g.car.glassOut,16)
  g.life.wanted=2
  assert.ok(!useMotor(g,tool,true).enabled)
  g.life.wanted=0
  use(g,tool)
  assert.equal(g.car.hp,75)
  assert.ok(!useMotor(g,tool,true).enabled)
  assert.equal(g.inventory[tool],undefined)
  assert.ok(g.callCar('importSuv'))
  g.car.glassOut=48
  g.player.car=g.car
  g.car.speed=2
  assert.ok(!useMotor(g,glass,true).enabled)
  g.car.speed=0
  use(g,glass)
  assert.equal(g.car.glassOut,32)
  assert.equal(g.garage.cab.glassOut,16)
  const loaded=base(structuredClone(g.runs))
  assert.equal(loaded.car.glassOut,32)
  assert.equal(loaded.inventory[glass],undefined)
  assert.equal(loaded.garage.cab.hp,75)
})

test('Workshop jobs affect only the quoted parts. A full rebuild also restores a burnt-out vehicle',()=>{
  const g=base()
  shop(g,2434)
  const c=g.car
  Object.assign(c,{x:g.door.x+4,z:g.door.z,hp:54,punctures:13,tankDamage:.8,litres:14,
    lightsOut:11,glassOut:19,dents:[{x:1,z:0,amount:.5}]})
  const before=g.money
  spend(g,'check')
  assert.equal(g.money,before)
  spend(g,'vulc')
  assert.equal(g.money,before-390)
  assert.equal(c.punctures,0)
  assert.equal(c.hp,54)
  assert.equal(c.tankDamage,.8)
  assert.ok(!buyMotor(g,g.tenant,'vulc').ok)
  spend(g,'tank')
  assert.equal(c.tankDamage,0)
  assert.equal(c.litres,14)
  spend(g,'light')
  assert.equal(c.lightsOut,0)
  assert.equal(c.glassOut,19)
  spend(g,'glazing')
  assert.equal(c.glassOut,0)
  assert.equal(c.dents.length,1)
  spend(g,'panels')
  assert.equal(c.dents.length,0)
  Object.assign(c,{hp:0,fire:true,burnedFor:20})
  assert.ok(!buyMotor(g,g.tenant,'service').ok)
  spend(g,'full')
  assert.equal(c.hp,100)
  assert.equal(c.fire,false)
  assert.equal(c.litres,14)
  assert.ok(!buyMotor(g,g.tenant,'full').ok)
  g.leave()
})

test('Damage and fitted parts use matching masks on all twenty garage models',()=>{
  const g=base()
  for(const v of catalogue){
    const c=g.car=g.player.car={...v.shape,x:0,z:0,yaw:0,speed:0,hp:100}
    const useOne=id=>{
      const key=motorKey(motorGoods[id],v.key)
      const revision=c.damageRevision
      g.inventory[key]=1
      use(g,key)
      assert.equal(g.inventory[key],undefined)
      assert.ok(c.damageRevision>revision,id+' '+v.name)
    }
    hurtCar(c,vehicleWidth(c)*.46,vehicleLength(c)*.499,21,'crash',.67)
    assert.ok(c.lightsOut&8)
    useOne('tail')
    assert.ok(!(c.lightsOut&8))
    useOne('bumper')
    assert.equal(c.dents.length,0)
    Object.assign(c,{lightsOut:15,punctures:15,glassOut:63})
    useOne('lamp');assert.equal(c.lightsOut,14)
    useOne('head');assert.equal(c.lightsOut,12)
    useOne('side');assert.equal(c.glassOut,62)
    useOne('windshield');assert.equal(c.glassOut,46)
    useOne('rear');assert.equal(c.glassOut,14)
    useOne('door');assert.equal(c.glassOut,12)
    useOne('spare');assert.equal(c.punctures,14)
    useOne('plug');assert.equal(c.punctures,12)
    useOne('rain');assert.equal(c.punctures,0);assert.equal(c.tyres,'rain')
    assert.equal(c.hp,79)
  }
})

test('Fuel cans respect the configured system, fuel, tank damage and free capacity',()=>{
  const g=base()
  shop(g,652)
  const can=spend(g,'gas'),other=spend(g,'premium')
  beside(g)
  const c=g.car
  c.litres=10
  assert.ok(!useMotor(g,other,true).enabled)
  g.settings.fuel=false
  assert.ok(!useMotor(g,can,true).enabled)
  g.settings.fuel=true
  c.tankDamage=.75
  assert.ok(!useMotor(g,can,true).enabled)
  c.tankDamage=0
  c.litres=tank(c)-4
  assert.ok(!useMotor(g,can,true).enabled)
  assert.equal(g.inventory[can],1)
  c.litres=11
  use(g,can)
  assert.equal(c.litres,16)
  assert.equal(g.inventory[other],1)
  assert.equal(g.inventory[can],undefined)
})

test('Locator only updates the map, blinks both sides of the actual parked car and then expires',()=>{
  const g=base()
  shop(g,1070)
  const key=spend(g,'locator')
  assert.ok(!buyMotor(g,g.tenant,'locator').ok)
  beside(g)
  const {x,z}=g.car
  g.t=352
  use(g,key)
  assert.equal(g.inventory[key],1)
  assert.ok(g.pin.vehicle)
  assert.deepEqual([g.pin.x,g.pin.z],[x,z])
  assert.equal(indicatorOn(g.car,g.t),true)
  assert.ok(bothIndicators(g.car))
  assert.ok(!indicatorOn(g.car,g.t+.5))
  assert.ok(!indicatorOn(g.car,g.t+5.25))
  assert.ok(!bothIndicators(g.car))
  assert.deepEqual([g.car.x,g.car.z],[x,z])
  assert.doesNotThrow(()=>JSON.stringify(g.runs))
})

test('AM equipment persists per vehicle, helmets persist on the rider and the stock mesh stays unpainted for strangers',()=>{
  const g=base()
  shop(g,85)
  const radio=spend(g,'stereo'),bass=spend(g,'bass')
  shop(g,113)
  const helmet=spend(g,'helmet2')
  use(g,helmet)
  assert.equal(g.player.helmetPaint,2)
  beside(g)
  use(g,radio)
  assert.equal(g.car.audioKit,1)
  use(g,bass)
  assert.equal(g.car.audioKit,3)
  const copy=base(structuredClone(g.runs))
  assert.equal(copy.car.audioKit,3)
  assert.equal(copy.player.helmetPaint,2)
  assert.equal(copy.inventory[helmet],1)
  const a={bones:{head:new Group()}},b={bones:{head:new Group()}}
  helmetFor(a,true)
  helmetFor(b,true,2)
  assert.equal(a.helmet.material,b.helmet.material)
  assert.notEqual(a.helmet.geometry,b.helmet.geometry)
  assert.deepEqual(a.helmet.geometry.attributes.position.array,b.helmet.geometry.attributes.position.array)
  assert.notDeepEqual(a.helmet.geometry.attributes.color.array,b.helmet.geometry.attributes.color.array)
  use(copy,helmet)
  helmetFor(b,true,copy.player.helmetPaint)
  assert.equal(a.helmet.geometry,b.helmet.geometry)
  assert.equal(b.bones.head.children.length,1)
  assert.equal(copy.player.helmetPaint,0)
})

test('The equalizer processes only installed personal radio music, preserves voice ducking and bypasses the chase score',()=>{
  const old=globalThis.Audio,doc=globalThis.document
  globalThis.document={hidden:false}
  globalThis.Audio=class {pause(){this.paused=true}play(){this.paused=false;return Promise.resolve()}}
  const node=()=>({gain:{setTargetAtTime(v){this.value=v}},frequency:{},connect(next){this.next=next}})
  try{
    const car={audioKit:3},player={car}
    const g={life:{wanted:0},car,player}
    const sound={settings:{music:true,audio:true,voice:false},master:node(),radio:1,
      ctx:{createGain:node,createBiquadFilter:node,createMediaElementSource:node}}
    const b=new Broadcast(sound)
    b.update(g,1)
    assert.equal(b.tone.bits,3)
    assert.ok(b.tone.bass.gain.value>0&&b.tone.air.gain.value>0)
    assert.equal(b.deck(1).source.next.next,b.tone.bass)
    assert.equal(b.tone.air.next,sound.master)
    sound.speaking=true
    b.update(g,2)
    assert.equal(b.deck(1).gain.value,.064)
    g.life.wanted=2
    b.update(g,3)
    assert.equal(b.deck(3).source.next.next,sound.master)
    assert.equal(b.tone.bits,0)
    g.life.wanted=0
    player.car={audioKit:3}
    b.update(g,4)
    assert.equal(b.tone.bits,0)
    player.car=null
    g.room={}
    b.update(g,5)
    assert.equal(b.track,0)
  }finally{globalThis.Audio=old;globalThis.document=doc}
})
