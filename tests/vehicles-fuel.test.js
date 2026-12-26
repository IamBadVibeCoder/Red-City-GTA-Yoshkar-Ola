import {test} from 'node:test'
import assert from 'node:assert/strict'
import {World} from '../src/geo/index.js'
import {Run} from '../src/run.js'
import {catalogue} from '../src/garage.js'
import {driveCar} from '../src/vehicles/handling.js'
import {level,quoteService,pumpAt,pumpPrompt,buyService,travel,reservePower,tank} from '../src/vehicles/fuel.js'
import data from '../public/data/world.json' with {type:'json'}
const world=new World(data)
const create=(entry,point,yaw=point.yaw)=>({driven:true,...entry.shape,hp:79,x:point.x,z:point.z,speed:0,yaw})
const fixture=c=>({world,settings:{fuel:true},player:{car:c},life:{},free:true,money:3000,sound:{fx(){}},hint(){},save(){}})

test('Both approaches on each pump lane serve the right till and reject cars that have left it',()=>{
  let total=0
  for(const d of world.sites.fuelStops)for(const p of d.fuelPumps)for(const dir of [0,Math.PI]){
    for(const entry of catalogue){
      const c=create(entry,p,p.yaw+dir),g=fixture(c)
      assert.equal(pumpPrompt(g)?.[1],'pump',d.id+' '+p.number)
      const station=pumpAt(g)
      assert.equal(station.door,d)
      assert.equal(station.point,p)
      c.speed=1
      assert.equal(pumpPrompt(g)[1],'pump-slow')
      assert.equal(buyService(g,station,'five'),false)
      c.speed=0;c.x+=18
      assert.equal(buyService(g,station,'rain'),false)
      assert.equal(g.money,3000)
      total++
    }
  }
  assert.ok(total>=3000)
  console.log('Проверено заказов в точках обслуживания',total)
})
test('Repairing tyres does not repair other parts. Fuel can be switched off and cannot be purchased twice beyond capacity',()=>{
  for(const entry of catalogue){
    const c=create(entry,world.sites.fuelStops[0].fuelPump),g=fixture(c)
    const station=pumpAt(g)
    Object.assign(c,{lightsOut:3,punctures:5,tyres:'trail',litres:tank(c)-3.4})
    assert.equal(quoteService(g,'patch').price,260)
    assert.equal(quoteService(g,'five'),undefined)
    assert.ok(buyService(g,station,'patch'))
    assert.ok(!buyService(g,station,'patch'))
    assert.equal(c.punctures,0)
    assert.equal(c.hp,79)
    assert.equal(c.tyres,'trail')
    assert.equal(c.lightsOut,3)
    g.settings.fuel=false
    assert.ok(!buyService(g,station,'fill'))
    const saved=c.litres
    travel(g,c,7)
    assert.equal(c.litres,saved)
    g.settings.fuel=true
    const cash=g.money,fee=quoteService(g,'fill').price
    assert.ok(buyService(g,station,'fill'))
    assert.ok(!buyService(g,station,'fill'))
    assert.equal(g.money,cash-fee)
    assert.equal(level(c),tank(c))
    g.money=539
    assert.ok(!buyService(g,station,'rain'))
    g.money++
    assert.ok(buyService(g,station,'rain'))
    assert.equal(g.money,0)
    assert.equal(c.tyres,'rain')
    assert.equal(quoteService(g,'rain'),undefined)
  }
})
test('Mileage and fuel are stable between 20 and 60 Hz. The reserve never caps speed in missions or chases',()=>{
  for(const entry of catalogue){
    const readings=[]
    for(const hz of [20,30,60]){
      const c=create(entry,{x:0,z:0,yaw:0}),g=fixture(c)
      const full=level(c)
      c.speed=10;c.engineLoad=.47
      for(let i=0;i<100*hz;i++)travel(g,c,1/hz)
      assert.ok(Math.abs(c.metres-1000)<.00001)
      assert.ok(c.litres<full&&c.litres>full-.7)
      readings.push(c.litres)
      c.litres=.00001
      travel(g,c,.03)
      assert.equal(c.litres,0)
      assert.ok(reservePower(g,c))
      g.side={};assert.ok(!reservePower(g,c))
      g.side=null;g.free=false;assert.ok(!reservePower(g,c))
      g.free=true;g.life.wanted=2;assert.ok(!reservePower(g,c))
      g.life.wanted=0;g.chase={active:true};assert.ok(!reservePower(g,c))
    }
    assert.ok(Math.max(...readings)-Math.min(...readings)<1e-7)
  }
})
test('Tyre choice changes braking distance from 72 km/h, reverses ranking between gravel and wet pavement',()=>{
  let n=0
  for(const entry of catalogue){
    const rows=[]
    for(const [rough,rain] of [[false,0],[false,1],[true,0]]){
      const road={blocked:()=>false,nearest:()=>rough?null:{d:0,s:{r:{width:8}}}}
      const distances={}
      for(const tyres of ['city','trail','rain']){
        const c=create(entry,{x:0,z:0,yaw:0})
        c.tyres=tyres;c.speed=20
        const life={rain,cars:[c]}
        for(let i=0;i<900&&c.speed>.15;i++)driveCar(c,{gas:-1},1/60,road,life)
        assert.ok(c.speed<.16)
        distances[tyres]=-c.z
        n++
      }
      const {city,trail,rain:rainTread}=distances
      if(rough)assert.ok(trail<city&&city<rainTread)
      else if(rain)assert.ok(rainTread<city&&city<trail)
      else assert.ok(city<rainTread&&city<trail)
      rows.push(Object.values(distances).map(n=>n.toFixed(2)))
    }
    if(entry.key==='cab')console.log('Такси, город / грунт / дождь',rows)
  }
  console.log('Торможения',n)
})
test('A saved car retains treads, odometer and fuel when the driving session is restored',()=>{
  const at=world.sites.fuelStops[0].fuelPump
  const load=saved=>{
    const g=new Run({world,settings:{quality:0,fuel:true},sound:{fx(){},speak(){},stopVoice(){}},hint(){}})
    g.load(true,saved)
    return g
  }
  const car=create(catalogue[1],at)
  car.metres=6543
  const g=load({explore:{driving:true,car,money:2500}})
  assert.equal(g.interaction[1],'pump')
  assert.ok(buyService(g,pumpAt(g),'trail'))
  assert.ok(buyService(g,pumpAt(g),'five'))
  const saved=JSON.parse(JSON.stringify(g.runs))
  const h=load(saved)
  assert.equal(h.car.tyres,'trail')
  assert.equal(h.car.litres,g.car.litres)
  assert.equal(h.car.metres,6543)
  assert.equal(h.money,g.money)
})

test('Refuelling holds the car for the selected time and never bills a cancelled or interrupted order',async()=>{
  const {attachPump,fillingStep}=await import('../src/vehicles/fuel.js')
  const p=world.sites.fuelStops[0].fuelPump
  for(const order of ['move','gas','toggle','police','cash','full','five']){
    const c=create(catalogue[0],p),g=fixture(c)
    const station=pumpAt(g),key=order==='full'?'fill':'five'
    const initial=level(c),quote=quoteService(g,key)
    assert.ok(attachPump(g,station,key))
    assert.ok(!attachPump(g,station,key))
    fillingStep(g,.8,{})
    assert.equal(pumpPrompt(g)[1],'pump-stop')
    if(order==='move')c.z-=1.4
    if(order==='police')g.life.wanted=2
    if(order==='toggle')g.settings.fuel=false
    if(order==='cash')g.money=5
    const cash=g.money
    for(let i=0;i<200;i++)fillingStep(g,1/30,{gas:order==='gas'?1:0})
    const complete=order==='full'||order==='five'
    assert.equal(g.money,complete?cash-quote.price:cash)
    assert.equal(level(c),complete?initial+quote.amount:initial)
    assert.equal(g.filling,null)
  }
})

test('All 20 cars reach the dispenser from either direction. The hose stays above ground and the fuel port is framed',async()=>{
  const {hoses}=await import('../tools/dispenser-fit.mjs')
  const result=hoses(world)
  assert.equal(result.failures,0,JSON.stringify(result))
  assert.ok(result.count>=3500)
  for(const v of Object.values(result.worst))assert.ok(v.level>.03,JSON.stringify(v))
})

test('A uniformed attendant walks up on either side, confirms once, breaks away from danger and retires offscreen',async()=>{
  const {attachPump}=await import('../src/vehicles/fuel.js')
  const {insideCar}=await import('../src/life/math.js')
  for(const [id,reverse] of [[652,false],[1109,true]]){
    const at=world.doors[id].fuelPump
    const car=create(catalogue[0],at,at.yaw+(reverse?Math.PI:0))
    const voices=[]
    const g=new Run({world,settings:{quality:0,fuel:true},sound:{fx(){},speak(l){voices.push(l)},stopVoice(){}},hint(){}})
    g.load(true,{explore:{driving:true,car,money:2500}})
    const life=g.life
    g.step(.03,{})
    const n=life.people.find(p=>p.attendant?.point===at)
    assert.ok(n)
    assert.ok(attachPump(g,pumpAt(g),'five'))
    let travel=0
    const block=()=>{
      const {x,z}=n
      g.step(1/30,{})
      const d=Math.hypot(n.x-x,n.z-z)
      // A sprint after gunfire is faster than a 4.35 m/s dodge. A step
      // must still fit both the speed reported by the NPC and its mode.
      const speedLimit=n.boltUntil>life.time?5.35:4.35
      assert.ok(d<=Math.min(n.speed,speedLimit)/30+1e-8,'no warp')
      travel+=d
      assert.equal(insideCar(n,car,.32),false)
      assert.ok(!world.blocked(n.x,n.z,.32,0))
    }
    for(let i=0;i<53;i++)block()
    assert.ok(travel>.6)
    assert.equal(n.pumpReach,1)
    assert.ok(voices.some(l=>l.id==='street-refuel-'+n.gender+'0'))
    assert.equal(voices.filter(l=>l.id.startsWith('street-refuel')).length,1)
    life.gunfire(car)
    for(let i=0;i<14;i++)block()
    assert.ok(n.alarm>life.time)
    assert.equal(n.pumpReach,0)
    assert.equal(n.gesture,'flee')
    assert.equal(g.money,2500)
    assert.equal(g.filling,null)
    assert.equal(pumpAt(g),undefined)
    const {staffDuty}=await import('../src/vehicles/attendants.js')
    const {person}=await import('../src/life/people.js')
    life.time+=1
    staffDuty({...g,player:{x:car.x+600,z:car.z}},person)
    assert.ok(!life.people.includes(n))
  }
})

test('All six workwear fits reach the handle on each of twenty vehicles on both sides',async()=>{
  const {inspectVests}=await import('../tools/attendant-fit.mjs')
  const {poses,worst}=inspectVests()
  assert.equal(poses,240)
  assert.ok(worst.hand.dist>-.005)
})
