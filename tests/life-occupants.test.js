import {test} from 'node:test'
import assert from 'node:assert/strict'
import {World} from '../src/geo/index.js'
import {Life} from '../src/life/index.js'
import {Run} from '../src/run.js'
import {catalogue} from '../src/garage.js'
import {doorPoint} from '../src/life/taxi.js'
import {fillSeats} from '../src/life/cabin-safety.js'
import {gap,insideCar,vehicleLength} from '../src/life/math.js'
import {makeCar} from '../src/life/traffic.js'
import {active,inService} from '../src/life/perception.js'
import {fall} from '../src/ragdoll.js'
import {hurtCar} from '../src/vehicles/damage.js'
import {touchesCar} from '../src/vehicles/handling.js'
import map from '../public/data/world.json' with {type:'json'}

const world=new World(map)
const start={x:2450.92,z:-480.78,yaw:1.894}
const dt=1/30
function beside(c,x,z=0){
  return {x:c.x+x*Math.cos(c.yaw)-z*Math.sin(c.yaw),z:c.z+x*Math.sin(c.yaw)+z*Math.cos(c.yaw)}
}
function fixed(game){
  const life=game.life
  life.people.length=0
  life.scooters.length=0
  life.cars.length=0
  life.cars.push(game.car)
  if(game.player.car&&game.car!==game.player.car)life.cars.push(game.player.car)
  life.time=0
  life.refreshAt=life.lotNext=Infinity
  life.player=game.player
  life.hooks.say=(n,line)=>game.lines.push({n,...line})
  game.stage=()=>{}
}
function scene(roster=['Соня',4],driving=true,story){
  const game=new Run({world,mobile:true,settings:{quality:0,aim:true,auto:false},hint(){},
    sound:{fx(){},speak(){},stopVoice(){}}})
  game.lines=[]
  const explore={car:{...start,cab:true,variant:0,hp:100},driving,fares:roster,passengers:roster.length}
  game.load(!story,story?{story}:{explore})
  fixed(game)
  return game
}
function tick(game,count,keys={}){
  for(let i=0;i<count;i++)game.step(dt,keys)
}
function replacement(game,properties={}){
  const c={...start,...beside(game.car,-5.8),variant:0,hp:82,owned:false,borrowed:true,
    uncrewed:true,parked:true,speed:0,...properties}
  game.life.cars.push(c)
  Object.assign(game.player,doorPoint(c,0,.68))
  assert.equal(game.nearCar,c)
  return c
}

test('Both front doors, front and rear bumpers, all 20 bodies. A foot approach never crosses the chassis',()=>{
  const life=new Life(world)
  const p={...start,hp:100,speed:0}
  let total=0
  for(const entry of catalogue){
    for(const dir of [-1,1])for(const end of [0,dir]){
      const c={...entry.shape,...start,owned:true,parked:true,hp:100,speed:0}
      life.cars=[c]
      life.reset()
      life.player=p
      life.refreshAt=life.lotNext=Infinity
      const from=end?beside(c,0,end*(vehicleLength(c)/2+.53)):doorPoint(c,+(dir>0),.66)
      Object.assign(p,from,{car:null})
      const label=entry.key+' / '+dir+' / '+end
      assert.equal(life.carDoor(p,c,true),true,label)
      const r=p.ride
      if(!end){
        assert.equal(r.key,+(dir>0),label)
        assert.ok(r.duration>.9&&r.duration<1.25)
      }
      p.car=c
      Object.assign(p,start)
      Object.assign(c,{driven:true,parked:false})
      let previous=from,fraction=0
      for(let i=0;i<145&&p.ride;i++){
        life.update(dt,p)
        const v=r.pose
        assert.ok(Number.isFinite(v.x+v.z+v.yaw))
        assert.ok(r.fraction>=fraction&&r.fraction<=1)
        assert.ok(gap(v,previous)<.22,label+' step '+gap(v,previous))
        assert.ok(!touchesCar(c,v.x,v.z,.18),label+' chassis')
        previous={x:v.x,z:v.z}
        fraction=r.fraction
      }
      assert.equal(r.fraction,1,label)
      assert.ok(!c.heroAtDoor&&!p.ride&&!c.pickupDoors.some(Boolean))
      total++
    }
  }
  assert.equal(total,80)
})

test('A replacement can be requested while the driver is still approaching or seated halfway',()=>{
  const g=scene([],false)
  const p=g.player,c=g.car
  Object.assign(p,doorPoint(c,0,.69))
  g.ride()
  assert.equal(p.car,c)
  g.ride()
  assert.ok(!p.car&&!p.ride&&!c.heroAtDoor)
  g.ride()
  tick(g,16,{gas:1})
  assert.equal(c.speed,0)
  const progress=p.ride.progress
  assert.ok(progress>.38&&progress<.7)
  g.ride()
  assert.ok(!p.car&&!p.ride.entering)
  assert.equal(p.ride.progress,progress)
  g.save()
  assert.equal(g.runs.explore.driving,false)
  assert.ok(!('heroAtDoor' in g.runs.explore.car))
  g.life.reset()
  assert.ok(!c.heroAtDoor&&!p.ride&&!c.pickupDoors.some(Boolean))
})

test('Traffic has varied passengers. A takeover displaces all three plus the driver without duplicate calls',()=>{
  const g=scene([],false),{life,player:p,car:c}=g
  let count=0,total=0
  for(let i=0;i<1500;i++){
    const a={x:2370+i*.53,z:-502+i*.125,variant:i%2}
    fillSeats(a,{type:'secondary'})
    if(!a.passengers)continue
    count++
    total+=a.passengers
    assert.equal(a.fares.length,new Set(a.fares).size)
  }
  assert.ok(count>260&&count<488&&total>count+40)
  Object.assign(c,{parked:false,owned:false,uncrewed:false,driverVariant:11,fares:[5,9,12],
    passengers:3,civilianSeats:true})
  Object.assign(p,doorPoint(c,0,.69))
  g.ride()
  assert.equal(p.car,c)
  assert.equal(life.people.length,4)
  assert.deepEqual(life.people.map(n=>n.variant),[11,5,9,12])
  assert.ok(life.pending?.event==='theft')
  assert.equal(c.passengers,0)
  assert.equal(g.lines.filter(l=>l.event==='rideThreat').length,1)
  tick(g,42)
  assert.ok(!life.people.some(o=>o.ride))
  assert.ok(life.people.every(o=>!insideCar(o,c,.18)))
  tick(g,20)
  assert.equal(life.wanted,1)
  assert.ok(!c.heroAtDoor&&!life.pending&&!c.driverTrip)
})

test('Fares walk around both cars after a fire, reusing the original actors, with at most two seconds to wait',()=>{
  const g=scene(),{life,player:p,car:c}=g
  c.fire=true;c.hp=8
  tick(g,5)
  assert.equal(c.passengers,0)
  assert.equal(g.fareCar,null)
  assert.equal(g.passengers,2)
  assert.deepEqual(g.fares,['Соня',4])
  assert.equal(life.people.length,2)
  assert.equal(g.lines[0].event,'getOut')
  const [sonya,extra]=life.people
  assert.equal(sonya.appearance,'Соня')
  assert.ok(sonya.ride.progress>.8)
  g.ride()
  assert.ok(!p.car&&p.ride.duration<.59)
  tick(g,53)
  assert.equal(sonya.ride.part,'safe')
  assert.ok(gap(sonya,c)>2)
  const next=replacement(g)
  g.ride()
  assert.equal(p.car,next)
  assert.deepEqual(next.fares,['Соня',4])
  assert.equal(next.pendingSeats,3)
  assert.equal(life.people.length,2)
  let wait=0,held=false
  for(let i=0;i<144;i++){
    const before=next.waitForFares
    tick(g,1,{gas:1})
    if(before>0){
      held=true
      wait+=dt
      assert.equal(next.speed,0)
    }
    for(const n of [sonya,extra]){
      if(!life.people.includes(n))continue
      const bit=1<<n.ride.seat
      assert.ok(next.pendingSeats&bit)
      assert.ok(!insideCar(n,c,.18))
      assert.ok(!insideCar(n,next,.18))
    }
  }
  assert.ok(held&&wait<=2.01)
  assert.ok(!life.fareWalk&&!next.waitForFares&&next.speed>0)
  assert.equal(next.pendingSeats,0)
  assert.equal(next.waitingPassengers,0)
  assert.ok(!life.people.includes(sonya)&&!life.people.includes(extra))
  assert.ok(!life.wanted&&!life.pending)
})

test('An ordinary impact startles. A severe crash causes an exit only once the vehicle stops',()=>{
  const g=scene(['Тоня']),{life,car:c}=g
  hurtCar(c,c.x,c.z,9,'crash')
  tick(g,1)
  assert.ok(c.flinch>0)
  assert.equal(g.lines[0].event,'crash')
  assert.equal(c.passengers,1)
  c.speed=5
  hurtCar(c,c.x,c.z,69,'crash')
  for(let i=0;i<5;i++)life.update(dt,g.player)
  assert.equal(c.passengers,1)
  assert.ok(!life.fareWalk)
  c.speed=0
  tick(g,19)
  assert.equal(c.hp,22)
  assert.equal(life.people.length,1)
  assert.equal(life.people[0].appearance,'Тоня')
  assert.equal(c.passengers,0)
  assert.equal(g.passengers,1)
  g.ride();tick(g,32)
  g.ride();tick(g,112)
  assert.equal(c.passengers,1)
  assert.equal(c.pendingSeats,0)
  assert.ok(!life.fareWalk&&!life.wanted)
})

test('Confirming a drop-off during evacuation or boarding cannot produce a second passenger',()=>{
  for(const pause of [3,20,58,79]){
    const g=scene(['Соня']),{life,car:c}=g
    c.fire=true;c.hp=6
    tick(g,pause)
    const actor=life.people[0]
    assert.equal(actor.appearance,'Соня')
    if(pause>=58){
      g.ride();tick(g,21)
      replacement(g)
      g.ride();tick(g,pause===58?3:80)
    }
    life.taxiStop(g.player.car,0,[])
    tick(g,41)
    const copies=life.people.filter(n=>n.appearance==='Соня')
    assert.equal(copies.length,1)
    assert.equal(copies[0],actor)
    assert.ok(!actor.ride)
    assert.ok(!life.fareWalk)
    assert.equal(g.player.car.passengers,0)
  }
})

test('A damaged civilian car can be taken after all occupants have left without a replacement driver',()=>{
  const g=scene([],false),{life,player:p}=g
  const road=world.nearest(start.x,start.z,35)
  const c=makeCar(life,road.s,road.t,1,0)
  Object.assign(c,start,{speed:2,hp:52,passengers:1,civilianSeats:true,fares:[7]})
  life.cars=[c]
  Object.assign(g.car,beside(c,18.3))
  Object.assign(p,beside(c,-3.2))
  hurtCar(c,c.x,c.z,33,'shot')
  tick(g,49)
  assert.ok(c.parked&&c.uncrewed&&!c.fire)
  assert.equal(c.passengers,0)
  assert.equal(life.people.length,2)
  const before=life.people.slice()
  Object.assign(p,doorPoint(c,0,.628))
  g.ride()
  assert.equal(p.car,c)
  assert.deepEqual(life.people,before)
  g.save()
  const restored=scene([],false)
  restored.load(true,structuredClone(g.runs))
  assert.equal(restored.player.car.hp,19)
  assert.equal(restored.life.cars.filter(v=>gap(v,restored.player.car)<.6).length,1)
})

test('A borrowed patrol is not a witness, a reinforcement slot or a free source of officers after exit',()=>{
  for(const [unit,variant,model] of [['dps',3],['patrol',2,'patrolVan'],['special',2]]){
    const g=scene([],false),{life,player:p}=g
    const c=replacement(g,{unit,variant,model,police:true,owned:false,borrowed:false,
      uncrewed:false,parked:false,chasing:true,siren:true})
    assert.ok(active(c))
    g.ride()
    assert.equal(p.car,c)
    assert.equal(life.wanted,2)
    assert.ok(c.borrowed&&!c.chasing&&!c.siren)
    tick(g,53)
    // Isolate the parked car from its former crew and from dispatch.
    life.people.length=0
    life.cars=[c]
    life.dispatchAt=Infinity
    life.seen=false
    g.ride()
    assert.ok(!p.car&&c.parked&&c.uncrewed)
    const stop={x:c.x,z:c.z}
    assert.ok(!active(c)&&!inService(c))
    tick(g,34)
    assert.equal(life.people.length,0)
    assert.equal(gap(stop,c),0)
    assert.ok(!life.seen&&!c.siren&&!c.chasing&&!c.blockade)
    life.dismiss()
    assert.ok(life.cars.includes(c))
    assert.ok(c.parked&&!c.route&&!c.siren)
    g.save()
    assert.ok(g.runs.explore.borrowed?.police)
    const next=scene([],false)
    next.load(true,structuredClone(g.runs))
    const restored=next.borrowed
    assert.ok(restored?.police&&!active(restored))
    assert.equal(restored.unit,unit)
    next.ride()
    assert.equal(next.player.car,restored)
    assert.equal(next.life.wanted,0)
    assert.ok(!next.life.pending)
  }
})

test('Unattended special unit vehicle releases the returning officers and the blockade',()=>{
  const g=scene([],false),{life,player:p}=g
  const c=replacement(g,{police:true,variant:2,unit:'special',uncrewed:true,
    parked:true,blockade:true,intercept:true,borrowed:false,pickupDoors:[0,1,0,0]})
  const officer={...doorPoint(c,1,1.43),police:true,unit:'special',hp:100,patrol:c,
    key:1,returning:true,enterAt:1,exitUntil:2,gesture:'idle',ground:0,yaw:0}
  life.people.push(officer)
  g.ride()
  assert.equal(p.car,c)
  assert.ok(!active(c)&&!c.blockade&&!c.intercept)
  assert.ok(!officer.patrol&&!officer.returning&&!officer.enterAt&&!officer.exitUntil)
  assert.ok(active(officer))
  assert.equal(c.pickupDoors[1],0)
})

test('Blocked passenger doors hold the rider inside until the entrance clears',()=>{
  const g=scene(['Витя Плюс']),{life,car:c}=g
  life.hooks.fixture=()=>true
  c.fire=true;c.hp=3
  tick(g,28)
  const n=life.people[0]
  assert.equal(n.appearance,'Витя Плюс')
  assert.ok(n.ride.trapped)
  assert.equal(n.ride.progress,1)
  assert.equal(life.people.length,1)
  life.hooks.fixture=()=>false
  tick(g,40)
  assert.equal(n.ride.part,'safe')
  assert.ok(!insideCar(n,c,.37))
  assert.ok(!c.pickupDoors.some(Boolean))
})

test('Story progress and the original face survive a replacement after a d03 stop and checkpoint',()=>{
  const g=scene([],true,{campaign:{version:2,id:'d03-g1',choices:{}},driving:true})
  const {life,player:p,car:c}=g
  const here={x:g.goal.x,z:g.goal.z,yaw:1.894}
  Object.assign(p,here);Object.assign(c,here)
  g.fixtures.refresh(p)
  tick(g,154)
  assert.equal(g.dialogue.id,'d03-l1')
  assert.equal(c.passengers,1)
  assert.equal(c.pendingSeats,0)
  g.advance(0);g.advance();g.advance()
  const id=g.goal.id
  assert.equal(g.goal.kind,'enter')
  hurtCar(c,c.x,c.z,94,'crash')
  tick(g,6)
  g.ride()
  tick(g,55)
  const actor=life.people.find(n=>n.appearance==='Соня')
  assert.ok(actor&&!p.car)
  const next=replacement(g,{yaw:c.yaw,borrowed:false,driverVariant:17})
  g.ride()
  assert.equal(next,p.car)
  assert.equal(next.passengers,1)
  assert.equal(next.pendingSeats,1)
  assert.ok(life.people.includes(actor))
  g.save()
  const saved=structuredClone(g.runs)
  const resumed=scene([],true,saved.story)
  assert.equal(resumed.goal.id,id)
  assert.deepEqual(resumed.fares,['Соня'])
  assert.deepEqual(resumed.player.car.fares,['Соня'])
  assert.equal(resumed.player.car.passengers,1)
  assert.equal(resumed.player.car.model,next.model)
  assert.ok(resumed.life.cars.includes(resumed.player.car))
  tick(g,161)
  assert.equal(g.goal.id,id)
  assert.ok(!life.people.includes(actor)&&!next.pendingSeats)
  assert.equal(next.passengers,1)
  assert.deepEqual(next.fares,['Соня'])
})

test('A stunned passenger gets up without losing the reserved seat or the return trip',()=>{
  const g=scene(['Соня']),{life,car:c}=g
  c.fire=true;c.hp=6
  tick(g,51)
  const n=life.people[0]
  assert.equal(n.appearance,'Соня')
  n.hp=38
  fall(n,0,1,1,'fist')
  n.down=life.time+2.55
  tick(g,6)
  assert.ok(n.ride.injured&&n.ragdoll)
  assert.equal(life.fareWalk.people[0],n)
  tick(g,126)
  assert.ok(!n.ragdoll&&!n.ride.injured)
  assert.equal(n.ride.part,'safe')
  assert.equal(life.people.length,1)
  g.ride();tick(g,17)
  const next=replacement(g)
  g.ride()
  tick(g,260)
  assert.ok(!next.pendingSeats&&!life.fareWalk)
  assert.equal(next.passengers,1)
  assert.deepEqual(next.fares,['Соня'])
  assert.ok(!life.people.includes(n))
})

test('After a fatal injury Run handles recovery once and keeps the current job and passenger identity',()=>{
  const g=scene([],true,{campaign:{version:2,id:'d03-g1',choices:{}},driving:true})
  const {life,player:p,car:c}=g
  const here={x:g.goal.x,z:g.goal.z,yaw:1.894}
  Object.assign(p,here);Object.assign(c,here)
  g.fixtures.refresh(p)
  tick(g,154)
  g.advance(0);g.advance();g.advance()
  const id=g.goal.id
  hurtCar(c,c.x,c.z,94,'crash')
  tick(g,40)
  const n=life.people.find(n=>n.appearance==='Соня')
  const original=life.hooks.lostFare
  let calls=0
  life.hooks.lostFare=(i,why)=>{calls++;assert.equal(i,0);original(i,why)}
  n.hp=0
  g.step(.09,{})
  assert.equal(calls,1)
  assert.equal(g.goal.id,id)
  assert.ok(!life.fareLost&&!life.fareWalk)
  assert.ok(!life.people.includes(n))
  assert.equal(g.passengers,1)
  assert.deepEqual(g.fares,['Соня'])
  assert.equal(g.car.hp,100)
  tick(g,6)
  assert.equal(calls,1)
})

test('A second fire in a replacement does not duplicate passengers already in transit',()=>{
  const g=scene(),{life,car:c}=g
  c.hp=8;c.fire=true
  tick(g,5)
  g.ride();tick(g,52)
  const before=life.people.slice()
  const next=replacement(g)
  g.ride()
  tick(g,68)
  assert.equal(life.people.length,2)
  next.fire=true;next.hp=5
  tick(g,56)
  assert.deepEqual(life.people,before)
  assert.ok(before.every(n=>n.ride.part==='safe'))
  assert.equal(g.passengers,2)
  assert.equal(next.passengers,0)
  assert.equal(g.fareCar,null)
})

test('A breakdown away from the mapped roads still leaves visible, recoverable passengers',()=>{
  const g=scene(['Соня',4]),{life,car:c,player:p}=g
  const field={x:150,z:-2596,yaw:1.75}
  assert.equal(world.nearest(field.x,field.z,90,()=>true),null)
  Object.assign(c,field,{fire:true,hp:8})
  Object.assign(p,field)
  g.fixtures.refresh(p)
  tick(g,42)
  assert.equal(life.people.length,2)
  const [sonya,extra]=life.people
  assert.ok(!sonya.walk&&!extra.walk)
  assert.equal(sonya.appearance,'Соня')
  assert.ok(!insideCar(sonya,c,.33)&&!insideCar(extra,c,.33))
  g.ride()
  tick(g,40)
  const fresh=replacement(g,{yaw:field.yaw})
  g.ride()
  assert.equal(p.car,fresh)
  assert.equal(fresh.pendingSeats,3)
  tick(g,225)
  assert.equal(fresh.pendingSeats,0)
  assert.equal(fresh.passengers,2)
  assert.deepEqual(fresh.fares,['Соня',4])
  assert.equal(life.people.length,0)
})

test('A blocked rider stays aboard a rolling damaged car and exits only after stopping again',()=>{
  const g=scene(['Соня']),{life,car:c,player:p}=g
  life.hooks.fixture=()=>true
  hurtCar(c,c.x,c.z,81,'crash')
  tick(g,32)
  const person=life.people[0]
  assert.ok(person.ride.trapped)
  life.hooks.fixture=()=>false
  for(let i=0;i<32;i++){
    c.speed=3.37
    c.x+=dt*c.speed*Math.sin(c.yaw)
    c.z-=dt*c.speed*Math.cos(c.yaw)
    p.x=c.x;p.z=c.z
    life.update(dt,p)
    assert.equal(person.ride.progress,1)
    assert.equal(gap(person,c),0)
  }
  c.speed=0
  tick(g,48)
  assert.equal(person.ride.part,'safe')
  assert.ok(!insideCar(person,c,.317))
})
