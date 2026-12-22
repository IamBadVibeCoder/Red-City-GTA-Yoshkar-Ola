import test from 'node:test'
import assert from 'node:assert/strict'
import {World} from '../src/geo/index.js'
import {Life,signalAt} from '../src/life/index.js'
import {Fixtures} from '../src/destruction.js'
import {Run} from '../src/run.js'
import {Campaign} from '../src/story/driver.js'
import {besideRoad,platformExchange,updatePerson} from '../src/life/people.js'
import {pushBack} from '../src/life/two-wheel.js'
import {localTrips} from '../src/life/foot-trips.js'
import {opportunisticCrossing,routeCrossing,zebraGap} from '../src/life/crossings.js'
import {stopReference} from '../src/life/signals.js'
import {gap,insideCar} from '../src/life/math.js'
import map from '../public/data/world.json' with {type:'json'}

const world=new World(map),dt=1/30
const remote={x:17100,z:6500,hidden:true}
function idle(x,z){
  const fx=new Fixtures(world)
  fx.refresh({x,z})
  const life=new Life(world,{quality:0,fixture:(x,z,r)=>fx.at(x,z,r)})
  life.refreshAt=life.lotNext=Infinity
  life.trains.length=0
  life.time=3
  return life
}
const first={x:90.750356,z:-1319.148164}
function travel(life,n,toStop){
  const trip=n.errand
  assert.ok(trip)
  assert.equal(trip.toStop,toStop)
  assert.ok(trip.zebra?.zebra.signal)
  const {signal,yaw}=trip.zebra.zebra
  let started=false
  for(let i=0;i<30*110&&n.errand;i++){
    life.time+=dt
    const old={x:n.x,z:n.z}
    updatePerson(life,n,remote,dt)
    assert.ok(gap(old,n)<.082)
    assert.ok(!world.blocked(n.x,n.z,.18))
    assert.ok(!life.hooks.fixture(n.x,n.z,.15))
    if(n.crossing?.phase===2&&!started){
      assert.equal(signalAt(life.time,signal,yaw),'red')
      started=true
    }
  }
  assert.ok(started)
  assert.ok(!n.errand&&!n.crossing)
  assert.ok(gap(n,trip.target)<.72)
  assert.ok(n.rest>life.time)
  return trip
}

test('At Pervomayskaya an alighting passenger walks to the actual shop and a shopper reaches the queue',()=>{
  const life=idle(first.x,first.z)
  const n=Object.assign(besideRoad(life,first,9),first,{leftBus:9})
  life.people.push(n)
  localTrips(life,first)
  const outward=travel(life,n,false)
  assert.ok(outward.place.tenants.length)
  assert.ok(gap(n,outward.place)<2.24)
  const shopper=Object.assign(besideRoad(life,outward.target,6),outward.target)
  life.people=[shopper]
  localTrips(life,first)
  const back=travel(life,shopper,true)
  assert.equal(shopper.waiting,back.place)
  assert.equal(back.place.name,'Первомайская улица')
  assert.ok(gap(shopper,back.place)<9)
})

test('Street assignments respect mission activity, q0 limit and a nearby threat',()=>{
  const life=idle(first.x,first.z)
  const source=Object.assign(besideRoad(life,first,9),first,{leftBus:16})
  life.people=[source]
  life.hooks.busy=()=>true
  localTrips(life,first)
  assert.ok(!source.errand)
  life.hooks.busy=()=>false
  life.time+=1.4
  localTrips(life,first)
  const origin=source.errand.target
  const another=Object.assign(besideRoad(life,origin,6),origin)
  life.people.push(another)
  life.time+=1.4
  localTrips(life,first)
  assert.ok(!another.errand)
  life.gunfire({x:source.x-1.6,z:source.z})
  updatePerson(life,source,remote,dt)
  assert.ok(!source.errand&&!source.crossing)
  assert.equal(source.gesture,'flee')
  assert.equal(life.wanted,0)
})

test('A real platform exchange keeps the same clothes and marks a person for a short journey',()=>{
  const life=idle(first.x,first.z)
  const road=world.nearest(first.x,first.z,17)
  const s=road.s
  const side=Math.sign((first.z-road.z)*s.dx-(first.x-road.x)*s.dz)
  const yaw=Math.atan2(s.dx*side,-s.dz*side)
  const bus={x:first.x+4.59*Math.sin(yaw)-1.91*Math.cos(yaw),
    z:first.z-4.59*Math.cos(yaw)-1.91*Math.sin(yaw),yaw,
    variant:4,transit:true,riders:[{hp:85,stops:1,variant:9}]}
  life.cars=[bus]
  platformExchange(life,bus,remote)
  assert.equal(life.people.length,1)
  assert.equal(bus.riders.length,0)
  const n=life.people[0]
  assert.equal(n.hp,85)
  assert.equal(n.variant,9)
  assert.ok(n.leftBus>life.time)
  localTrips(life,first)
  assert.ok(n.errand&&!n.errand.toStop)
})

function street(){
  const town=new World({bounds:[-180,-180,180,-180,180,180,-180,180],buildings:[],areas:[],
    roads:[{type:'primary',width:10,p:[0,125,0,-125]}],crossings:[{x:0,z:0}],lights:[]})
  const life=new Life(town)
  life.refreshAt=Infinity
  life.random=()=>.27
  const n=besideRoad(life,{x:6,z:0},8)
  life.people.push(n)
  return {n,life}
}

test('An uncontrolled zebra gives opposing lanes a braking distance and waits for a close driver',()=>{
  const {life,n}=street()
  opportunisticCrossing(life,n)
  assert.ok(n.crossing?.ambient)
  const c={x:2,z:18,yaw:0,variant:0,hp:100,speed:14,driven:true}
  life.cars.push(c)
  let started=false
  for(let i=0;i<300;i++){
    life.time+=dt
    updatePerson(life,n,remote,dt)
    if(i===28){
      assert.equal(n.crossing.phase,1)
      assert.equal(n.speed,0)
      assert.ok(zebraGap(c,n,0,-1)>10&&zebraGap(c,n,0,-1)<16)
      assert.equal(zebraGap({...c,z:-12},n,0,-1),Infinity)
      assert.equal(zebraGap({...c,x:16,yaw:Math.PI*.5},n,1,0),Infinity)
      c.speed=0
    }
    if(n.crossing?.phase===2)started=true
    if(!n.crossing)break
  }
  assert.ok(started)
  assert.ok(!n.crossing)
  assert.ok(Math.abs(n.x)>5.27)
  assert.equal(zebraGap(c,n,0,-1),Infinity)
  assert.equal(routeCrossing(life,n,{x:n.x,z:n.z+16}),null)
})

test('Stop lines account for both sides of paired signals and for a head beyond the crossing',()=>{
  idle(first.x,first.z)
  const at=(x,z)=>world.lights.find(q=>q.x===x&&q.z===z)
  const light=at(-722.6,54.6)
  assert.ok(light)
  const forward=stopReference(light,light.controlX,light.controlZ,10)
  assert.equal(forward,10)
  assert.equal(stopReference(light,-light.controlX,-light.controlZ,10),Infinity)
  const single=at(-1176.7,-1301.8)
  const reference=stopReference(single,.937,.349,12)
  assert.ok(reference>6&&reference<7.6)
})

test('At the wedding salon the departing passenger crosses on stripes only while traffic has a red light',()=>{
  const state=new Campaign()
  while(!state.done&&state.goal?.id!=='d41-g3'){
    if(state.goal)state.complete()
    else state.next(state.dialogue.choice?0:undefined)
  }
  for(const time of [0,10,24]){
    const g=new Run({world,mobile:true,settings:{quality:0,aim:true,auto:false},hint(){},
      sound:{fx(){},speak(){},stopVoice(){}}})
    const car={x:-710.29481759,z:61.6504974,yaw:-.65009545}
    g.load(false,{story:{campaign:state.snapshot(),car,driving:true,passengers:1,fares:['Соня']}})
    g.life.time=time
    g.step(dt,{})
    const m=g.life.meeting,n=m.person
    assert.equal(g.goal.id,'d41-g4')
    assert.equal(g.partner,null)
    g.ride()
    let started=false
    for(let i=0;i<30*52&&gap(n,m.target)>.348;i++){
      g.step(dt,{})
      const j=n.crossing
      if(j?.phase!==2)continue
      const x=j.zebra
      if(!started){
        assert.equal(signalAt(g.life.time,x.signal,x.yaw),'red')
        started=true
      }
      const offset=(n.x-x.x)*x.s.dx+(n.z-x.z)*x.s.dz
      assert.ok(Math.abs(offset)<1.785,offset)
      assert.ok(!g.life.cars.some(c=>insideCar(n,c,.18)))
    }
    assert.ok(started)
    assert.ok(gap(n,m.target)<.42,time+' '+gap(n,m.target))
    assert.equal(g.guidance,g.goal)
  }
})

test('Run.inside keeps only an unfinished street meeting active at the exterior coordinates',()=>{
  const state=new Campaign()
  while(!state.done&&state.goal?.id!=='d41-g3'){
    if(state.goal)state.complete()
    else state.next(state.dialogue.choice?0:undefined)
  }
  const g=new Run({world,mobile:true,settings:{quality:0,aim:true,auto:false},hint(){},
    sound:{fx(){},speak(){},stopVoice(){}}})
  const car={x:-710.29481759,z:61.6504974,yaw:-.65009545}
  g.load(false,{story:{campaign:state.snapshot(),car,driving:true,passengers:1,fares:['Соня']}})
  g.step(dt,{})
  g.ride()
  for(let i=0;i<236;i++)g.step(dt,{})
  const {life,player}=g
  const bride=life.meeting.person
  assert.equal(bride.crossing.phase,1)
  g.outside=world.safe(-745.26,87.45)
  g.room={visitors:[]}
  const hp=player.hp
  Object.assign(player,{x:1.482,z:2.012,yaw:0})
  for(let i=0;i<30*41;i++)g.inside(dt,{})
  assert.ok(life.player.hidden)
  assert.ok(gap(life.player,g.outside)<.01)
  assert.ok(gap(life.player,player)>700)
  assert.equal(player.hp,hp)
  assert.equal(player.x,1.482)
  assert.equal(player.z,2.012)
  assert.equal(life.wanted,0)
  assert.equal(life.meeting.person,bride)
  assert.ok(gap(bride,life.meeting.target)<.321)
  const time=life.time
  for(let i=0;i<18;i++)g.inside(dt,{})
  assert.equal(life.time,time)
})

test('An ordinary walker following a mapped footway uses the signal even without a stop or shop',()=>{
  const town=new World({bounds:[-180,-180,180,-180,180,180,-180,180],buildings:[],areas:[],
    roads:[{type:'primary',width:10,p:[0,125,0,-125]},{type:'footway',width:2,p:[15,0,-15,0]}],
    crossings:[{x:0,z:0}],lights:[{x:0,z:0}]})
  const life=new Life(town)
  life.refreshAt=Infinity
  life.random=()=>.96
  const n=besideRoad(life,{x:6.237,z:.33},7)
  assert.equal(n.walk.segment.r.type,'footway')
  life.people.push(n)
  let started=false
  for(let i=0;i<30*28;i++){
    life.time+=dt
    updatePerson(life,n,remote,dt)
    if(i===340){
      assert.equal(n.crossing.phase,1)
      assert.ok(n.x>5.2)
      assert.equal(n.speed,0)
    }
    if(n.crossing?.phase===2){
      started=true
      assert.equal(signalAt(life.time,town.lights[0],0),'red')
    }
    if(started&&!n.crossing)break
  }
  assert.ok(started&&n.x< -5.23)
  assert.equal(n.crossing,null)
  assert.ok(n.crossed>life.time)
})

test('River walkers spawn on the deck, rejoin their route and descend to either bank',async()=>{
  const {makePerson,returnToPath}=await import('../src/life/people.js')
  const life=new Life(world)
  const bridges=world.sites.riverBridges.filter(b=>b.walk)
  assert.equal(bridges.length,3)
  for(const bridge of bridges)for(const dir of [-1,1]){
    const {x,z}=bridge.at(bridge.length*.5)
    const road=world.nearest(x,z,2,s=>s.r.river===bridge.id)
    const n=makePerson(life,road.s,road.t,dir,6)
    assert.ok(Math.abs(n.ground-bridge.crown-bridge.rise)<.002)
    life.people=[n]
    n.walk=null
    returnToPath(life,n)
    assert.equal(n.walk.segment.r.river,bridge.id)
    for(let i=0;i<30*145&&n.ground>.02;i++){
      const before=n.ground
      life.time+=dt
      updatePerson(life,n,remote,dt)
      assert.ok(Math.abs(n.ground-before)<.15)
      assert.ok(!world.blocked(n.x,n.z,.29,n.ground))
    }
    assert.ok(n.ground<=.02,bridge.name)
    const along=(n.x-bridge.x0)*bridge.c+(n.z-bridge.z0)*bridge.s
    assert.ok(dir>0?along>bridge.length-2:along<2)
  }
})

test('A player rides over footbridges without automatic dismounts, with both tyres supported',async()=>{
  const {blankScooter,link}=await import('../src/life/scooter-motion.js')
  const life=new Life(world)
  for(const b of world.sites.riverBridges.filter(b=>b.walk))for(const dir of [-1,1]){
    for(const model of ['go','city','road']){
      const p=life.player={...b.at(dir>0?-b.first-.12:b.length+b.last+.12),
        yaw:Math.atan2(dir*b.c,-dir*b.s),ground:0,hp:100}
      const unit=blankScooter(p,'probe',model)
      link(unit,p)
      let peak=0,impact=0,reached=false
      for(let i=0;i<30*170;i++){
        life.time+=dt
        impact=life.rideScooter(p,{gas:1},dt)
        if(impact)break
        assert.equal(p.ground,unit.ground)
        assert.ok(Math.abs(p.ground-world.walkSpan(p.x,p.z))<.001)
        peak=Math.max(peak,p.ground)
        if(p.ground>.22){
          const go=model==='go',motor=model==='road'
          const y=p.ground+unit.deckLift
          for(const d of [go?.451:motor?.738:.536,go?-.432:motor?-.707:-.52]){
            const off=(1-unit.mount)*unit.side*.51
            const u=d-pushBack(unit)
            const x=p.x+dir*b.c*u-dir*b.s*off,z=p.z+dir*b.s*u+dir*b.c*off
            const tyre=y+Math.sin(unit.grade)*d
            assert.ok(Math.abs(tyre-world.walkSpan(x,z))<.003)
          }
        }
        assert.ok(!unit.walking&&unit.mount===1)
        const t=(p.x-b.x0)*b.c+(p.z-b.z0)*b.s
        if(dir>0?t>=b.length+b.last:t< -b.first){reached=true;break}
      }
      assert.ok(reached&&!impact,b.name)
      assert.ok(Math.abs(peak-b.crown-b.rise)<.002)
      assert.equal(p.ground,0)
    }
  }
})

test('Saving in the middle of a crossing retains the chosen lane without storing the road graph',()=>{
  const state=new Campaign()
  while(!state.done&&state.goal?.id!=='d41-g3'){
    if(state.goal)state.complete()
    else state.next(state.dialogue.choice?0:undefined)
  }
  const load=story=>{
    const g=new Run({world,mobile:true,settings:{quality:0,aim:true,auto:false},hint(){},
      sound:{fx(){},speak(){},stopVoice(){}}})
    g.load(false,{story})
    return g
  }
  const car={x:-710.29481759,z:61.6504974,yaw:-.65009545}
  const g=load({campaign:state.snapshot(),car,driving:true,passengers:1,fares:['Соня']})
  g.step(dt,{})
  g.ride()
  const n=g.life.meeting.person
  for(let i=0;i<30*40;i++){
    g.step(dt,{})
    if(n.crossing?.phase===2&&gap(n,n.crossing.zebra)<1.02)break
  }
  assert.equal(n.crossing.phase,2)
  g.save()
  const saved=JSON.parse(JSON.stringify(g.runs.story))
  assert.ok(JSON.stringify(saved.meeting).length<280)
  assert.equal(saved.meeting.stripe.length,4)
  const next=load(saved)
  const person=next.life.meeting.person
  assert.equal(person.crossing.phase,2)
  assert.ok(gap(person,n)<.05)
  assert.ok(gap(person.crossing.end,n.crossing.end)<.01)
  assert.ok(!next.life.people.includes(person))
  next.advance()
  while(next.dialogue)next.advance()
  assert.equal(next.goal.id,'d42-g1')
  const old={x:next.player.x,z:next.player.z}
  Object.assign(next.player,{x:person.x+.85,z:person.z})
  assert.notEqual(next.interaction?.[1],'mission')
  Object.assign(next.player,old)
  for(let i=0;i<30*35&&gap(person,next.life.meeting.target)>.35;i++){
    next.step(dt,{})
    assert.ok(!next.life.cars.some(c=>insideCar(person,c,.17)))
  }
  assert.ok(gap(person,next.life.meeting.target)<.38)
  assert.ok(!person.crossing)
  Object.assign(next.player,{x:person.x+.85,z:person.z})
  assert.equal(next.interaction?.[1],'mission')
})

test('Taxi fares, a displaced motorist and a restored partner keep the local deck level',async()=>{
  const {matchDeck}=await import('../src/vehicles/deck.js')
  const {exitDriver}=await import('../src/life/motorists.js')
  for(const b of world.sites.riverBridges.filter(b=>b.walk)){
    for(const dir of [-1,1]){
      const at=b.at(b.first?-5.75:b.length*.54)
      const life=idle(at.x,at.z)
      const c={...at,yaw:Math.atan2(b.c*dir,-b.s*dir),variant:0,hp:100,speed:0,
        driven:true,owned:true,passengers:1,fares:['Соня']}
      matchDeck(world,c)
      life.cars.push(c)
      const p=life.player={...at,ground:c.ground,car:c,yaw:c.yaw,armed:false,hp:100,speed:0}
      life.taxiStop(c,0,[])
      const passenger=life.people.find(n=>n.appearance==='Соня')
      assert.ok(passenger?.ride?.progress===1)
      const contact=n=>{
        assert.ok(n.ground>.34)
        assert.ok(Math.abs(n.ground-world.walkSpan(n.x,n.z))<.001)
      }
      contact(passenger)
      for(let i=0;i<32;i++){
        life.update(dt,p)
        contact(passenger)
      }
      assert.equal(passenger.ride,null)
      const target={...passenger,actor:'Соня'}
      assert.equal(life.meetPartner(target),passenger)
      const saved=life.saveMeeting()
      const copy=idle(at.x,at.z)
      contact(copy.meetPartner(target,saved))
      copy.cars=[c]
      const driver=exitDriver(copy,c,true)
      assert.ok(driver)
      contact(driver)
    }
  }
})

test('У занятой зебры пешеход пропускает застрявший автобус и затем переходит',()=>{
  const {life,n}=street()
  opportunisticCrossing(life,n)
  assert.ok(n.crossing?.ambient)
  const blocked={x:-1.6,z:0,yaw:0,variant:1,hp:100,speed:0}
  const waiting={x:1.8,z:8.3,yaw:0,variant:4,transit:true,stuck:9,hp:100,speed:0}
  life.cars.push(blocked,waiting)
  for(let i=0;i<195;i++){
    life.time+=dt
    updatePerson(life,n,remote,dt)
    assert.notEqual(n.crossing?.phase,2)
    if(i===28)assert.ok(Number.isFinite(zebraGap(waiting,n,0,-1)))
  }
  assert.ok(n.crossing.allowThrough>life.time)
  assert.equal(zebraGap(waiting,n,0,-1),Infinity)
  blocked.z=-14
  let walked=false
  for(let i=0;i<530&&n.crossing;i++){
    life.time+=dt
    updatePerson(life,n,remote,dt)
    if(!walked&&n.crossing?.phase===2){
      assert.ok(zebraGap(waiting,n,0,-1)<16)
      walked=true
    }
  }
  assert.ok(walked)
  assert.ok(!n.crossing)
})

test('A passenger changing routes and a walker with another activity are not diverted to an unrelated storefront',()=>{
  for(const role of ['connection','bench','jog','byWater','unseated']){
    const life=idle(first.x,first.z)
    const source=Object.assign(besideRoad(life,first,9),first,{leftBus:16,[role]:{}})
    life.people=[source]
    localTrips(life,first)
    assert.ok(!source.errand&&source.leftBus===16,role)
    source[role]=null
    life.time+=1.4
    localTrips(life,first)
    assert.ok(source.errand,role)
  }
})
