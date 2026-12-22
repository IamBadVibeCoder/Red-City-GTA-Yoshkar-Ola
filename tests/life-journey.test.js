import {test} from 'node:test'
import assert from 'node:assert/strict'
import {Fixtures} from '../src/destruction.js'
import {touchesCar} from '../src/vehicles/handling.js'
import {World} from '../src/geo/index.js'
import {Life} from '../src/life/index.js'
import {connections,journeys,assemble} from '../src/life/connections.js'
import {beginTrip,cancelTrip,resumeJourney,tickJourney,boardJourney,leaveJourney,
  journeyPrompt,alighting,interchange} from '../src/life/journey.js'
import {walkClear,walkSection,distantFences} from '../src/geo/ride-path.js'
import {platformExchange,updatePerson} from '../src/life/people.js'
import {service,changeRider} from '../tools/vehicles-transfer.mjs'
import {scenario} from '../tools/vehicles-journey.mjs'
import sites from '../src/life/boarding-sites.json' with {type:'json'}
import map from '../public/data/world.json' with {type:'json'}

const w=new World(map),graph=connections(new Life(w))
// Route numbers can repeat in opposite directions. Select a physical
// platform, then pass the current visit key to the save and Run APIs.
function visit(ref,x,z){
  const found=graph.entries.filter(e=>e.line.ref===ref&&e.stop.x===x&&e.stop.z===z)
  assert.equal(found.length,1,ref+' at '+x+', '+z)
  return found[0]
}
const terminal=visit('3-П',2554.5,1019.6),kirova=visit('24-П',2216.5,913.6)
const coach=visit('24-П',2416.9,1042.5)
const jubilee=visit('24-П',2247,710.9),pines=visit('М8',1815.7,848.2)
const post=visit('М8',-5253.4,383.9)
const medvedevo8=visit('М8',-5288.9,240.7),medvedevo6=visit('6-П',-5288.9,240.7)

// scenario() starts free play at 16:18 on a weekday and requests
// suggestions for the selected platform. Find this exact connection
// among them even when another line now gets there a little faster.
function transferOption(life,from,to){
  life.minutes=978
  const plans=journeys(life,from.wait,to.wait,from.platform)
  const option=plans.findIndex(p=>p.transfer&&p.legs[1].from===from&&p.legs[3].to===to)
  assert.notEqual(option,-1,from.line.ref+' → '+to.line.ref)
  return {route:plans[option],option}
}

function start(){
  const hints=[]
  const life=new Life(w,{notify:msg=>hints.push(msg)})
  const from=terminal,end=kirova
  const player=life.player={...from.wait,yaw:0,speed:0}
  const pin={...end.wait,label:end.stop.name}
  const {route:plan}=transferOption(life,from,end)
  assert.equal(plan.fare,80)
  assert.equal(beginTrip(life,plan,pin),true)
  return {life,player,pin,hints}
}

test('every line visit has a reachable kerb and points to a single timetable entry',()=>{
  const life=new Life(w)
  const calls=graph.lines.reduce((n,line)=>n+line.stops.length,0)
  assert.equal(graph.entries.length,calls)
  assert.equal(calls,Object.keys(sites.sites).length)
  assert.equal(graph.entries.length,graph.byKey.size)
  // Keep the pre-expansion coverage as a floor. Every current platform
  // must still have its own surveyed waiting point, even on a new line.
  assert.ok(new Set(graph.entries.map(q=>q.platform)).size>=330)
  assert.equal(graph.places.length,sites.places.length)
  let transfers=0
  for(const entry of graph.entries){
    const {wait,platform,key,stop,line,i,changes}=entry
    assert.equal(graph.byLine.get(line)[i].stop,stop)
    assert.deepEqual(sites.sites[key],[stop.x,stop.z,entry.id],key)
    assert.deepEqual(sites.places[entry.id],[wait.x,wait.z],key)
    assert.equal(w.blocked(wait.x,wait.z,.36),false,key)
    assert.ok(life.nearPlatform(wait)===platform,key)
    life.player=wait
    assert.equal(life.requestService(platform,key),true,key)
    assert.equal(life.requested.stop,stop)
    life.requestService(null,null)
    for(const {to,walk} of changes){
      assert.ok(to.line!==line)
      assert.ok(to.changes.some(v=>v.to===entry&&v.walk.distance===walk.distance))
      assert.deepEqual(walk.path[0],entry.wait)
      assert.deepEqual(walk.path.at(-1),to.wait)
      assert.ok(walk.distance<204)
      transfers++
    }
  }
  assert.ok(transfers>1300)
})

test('rides preserve exact direction through the ring seam and repeated stop names',()=>{
  for(const list of graph.byLine.values()){
    const from=list.at(-2),to=list[1]
    const before=walkSection(w,from.wait,from.wait),after=walkSection(w,to.wait,to.wait)
    const plan=assemble(from.wait,to.wait,{from,to},before,after)
    const ride=plan.legs[1]
    assert.equal(plan.fare,40)
    assert.equal(plan.stops,3)
    assert.deepEqual(ride.stops,[from.stop,list.at(-1).stop,list[0].stop,to.stop])
    const expected=from.line.length-from.stop.at+to.stop.at
    assert.ok(Math.abs(ride.distance-expected)<1e-8,from.line.ref)
    const stops=ride.path.slice(1,-1)
    assert.ok(stops.length)
    assert.ok(stops.every((s,i)=>s.along>0&&s.along<ride.distance&&(!i||s.along>stops[i-1].along)))
  }
})

test('short, inaccessible or invalid destinations leave the normal GPS path untouched',()=>{
  const {life,player,pin}=start()
  assert.equal(journeys(life,player,player).length,0)
  assert.equal(journeys(life,player,null).length,0)
  assert.equal(journeys(life,player,{x:1e6,z:0}).length,0)
  assert.ok(pin.transit)
  assert.equal(life.requested.key,terminal.key)
  tickJourney(life,player,{...pin})
  assert.equal(life.journey,null)
  assert.equal(life.requested,null)
  assert.equal(pin.transit,undefined)
  assert.equal(pin.label,'улица Кирова')
})

test('correct coach on the same road, extended transfer stop, and manual second boarding',()=>{
  const g=start(),{life:l,player:p,pin}=g
  const trip=l.journey
  const [approach,a,walk,b]=trip.plan.legs
  const bus=p.passenger={line:a.line,lastPlatform:a.from.stop,at:a.from.stop.at,next:a.to.stop,doorsOpen:true}
  l.requested=null
  boardJourney(l,p)
  assert.equal(trip.index,1)
  assert.ok(interchange(trip))
  bus.doorsOpen=false
  bus.at=a.to.stop.at-101
  tickJourney(l,p,pin)
  assert.equal(trip.alerted,true)
  assert.match(journeyPrompt(g)[0],/Автовокзал/)
  bus.lastPlatform=a.to.stop
  bus.doorsOpen=true
  tickJourney(l,p,pin)
  assert.ok(alighting(trip,bus))
  assert.ok(bus.hold>l.time+12)
  const t=bus.hold
  l.time+=3
  tickJourney(l,p,pin)
  assert.equal(t,bus.hold,'a single extension cannot trap the bus')
  Object.assign(p,walk.path[0],{passenger:null})
  leaveJourney(l,p,bus)
  tickJourney(l,p,pin)
  assert.equal(trip.index,2)
  assert.equal(l.requested.key,b.from.key)
  assert.equal(p.passenger,null)
  assert.equal(pin.transit.step,2)
  cancelTrip(l)
  assert.equal(l.requested,null)
})

test('wrong service and missed stops do not consume a second ticket or trap the rider',()=>{
  const {life:l,player:p,pin}=start()
  const bus=p.passenger={line:kirova.line,lastPlatform:coach.stop}
  boardJourney(l,p)
  assert.equal(l.journey,null)
  assert.equal(pin.transit,undefined)
  assert.equal(p.passenger,bus)
  const g=start(),leg=g.life.journey.plan.legs[1]
  g.player.passenger={line:leg.line,lastPlatform:leg.from.stop,doorsOpen:true}
  boardJourney(g.life,g.player)
  g.player.passenger.lastPlatform=leg.to.stop
  tickJourney(g.life,g.player,g.pin)
  g.player.passenger.doorsOpen=false
  tickJourney(g.life,g.player,g.pin)
  assert.equal(g.pin.transit.missed,true)
  assert.match(journeyPrompt(g)[0],/следующей/)
  const save=structuredClone(g.pin)
  const l2=new Life(w)
  l2.player=g.player
  assert.ok(resumeJourney(l2,l2.player,save))
  assert.ok(l2.journey.missed)
})

test('saved pin rebinds by visit and by name, and a stale network is recalculated',()=>{
  const {life,player,pin}=start()
  const copy=JSON.parse(JSON.stringify(pin))
  assert.ok(JSON.stringify(copy).length<280)
  const original=life.journey
  assert.ok(resumeJourney(life,player,copy))
  assert.notEqual(life.journey,original)
  assert.equal(life.journey.plan.legs[1].from,terminal)
  const broken=structuredClone(copy)
  broken.transit.legs[0][0]='12/999999'
  assert.ok(resumeJourney(life,player,broken))
  assert.notEqual(life.journey.plan.legs[1].from.key,'12/999999')
  player.scooter={}
  tickJourney(life,player,broken)
  assert.equal(life.journey,null)
})

test('a late tree or street repair bends the next walk and leaves the saved plan intact',()=>{
  let tree=false,reads=0
  const road={blocked(x,z,r){reads++;return tree&&Math.hypot(x-22,z)<1.9+r}}
  const life={world:road,time:0,hooks:{}}
  const pin={x:76,z:0},p={x:0,z:0}
  const leg=walkSection(road,p,pin,null,{zebra:false})
  const plan={legs:[leg]}
  assert.equal(leg.path.length,2)
  assert.ok(beginTrip(life,plan,pin,p))
  const saved=JSON.stringify(pin)
  tree=true
  life.time+=.21
  p.x=5
  tickJourney(life,p,pin)
  const {path}=life.journey
  assert.ok(path.length>2)
  assert.deepEqual(path.at(-1),{x:76,z:0})
  assert.ok(path.every((q,i)=>!i||walkClear(road,path[i-1],q,null,.08)))
  assert.equal(leg.path.length,2)
  assert.equal(JSON.stringify(pin),saved)
  const checked=reads
  for(let i=0;i<30;i++){
    life.time+=.25
    tickJourney(life,p,pin)
  }
  assert.equal(reads,checked,'no repeated probes while waiting')
})

test('a signal beside the narrow connector is kept out of the wider road at Kirova',()=>{
  const fixtures=new Fixtures(w)
  const signal=w.lights.find(q=>q.x===2311.1&&q.z===581.8)
  const road=w.segments.find(s=>s.id===61072)
  assert.ok(signal&&road)
  fixtures.refresh(signal)
  const post=Array.from(fixtures.objects.values()).find(o=>o.signal===signal&&o.kind==='light')
  assert.ok(post)
  const edge=w.nearest(post.x,post.z,24,s=>s===road)
  assert.ok(edge.d>road.r.width*.5+.11)
  assert.equal(fixtures.at(2305.83,584.14,.3),null)
  assert.ok(Math.hypot(signal.x-post.x,signal.z-post.z)<16)
})

test('walkers keep their bearings through standing traffic and do not chase moving cars',()=>{
  const life={world:{blocked:()=>false},time:0,cars:[]}
  const pin={x:34,z:0},p={x:0,z:0}
  const bus={x:8,z:0,yaw:0,transit:true,variant:4,speed:5}
  const car={x:24,z:0,yaw:0,variant:1,speed:4}
  life.cars=[bus,car]
  const leg=walkSection(life.world,p,pin,null,{zebra:false})
  beginTrip(life,{legs:[leg]},pin,p)
  assert.equal(life.journey.path.length,2)
  bus.speed=0
  life.time+=.21
  p.x=4.7
  tickJourney(life,p,pin)
  const crossing=life.journey.path
  assert.ok(crossing.length>2)
  assert.ok(crossing.every((q,i)=>!i||walkClear(life.world,crossing[i-1],q,
    (x,z)=>touchesCar(bus,x,z,.275),.11)))
  car.speed=0
  for(const q of crossing.slice(1,-1)){
    Object.assign(p,q)
    life.time+=3
    tickJourney(life,p,pin)
  }
  assert.ok(life.journey.path.every((q,i,path)=>!i||walkClear(life.world,path[i-1],q,
    (x,z)=>touchesCar(car,x,z,.275),.11)))
  assert.deepEqual(life.journey.path.at(-1),{x:34,z:0})
  assert.equal(bus.x,8)
})

test('the approach continues past a visible sign until the rider clears the lane',()=>{
  const p={x:0,z:0},wait={x:0,z:4.7}
  const entry={axis:{x:0,z:0,u:1,v:0},platform:wait,stop:{name:'Тест'},key:'1/3',wait}
  const life={time:1,world:{blocked:()=>false},nearPlatform:()=>wait,
    requestService(){this.requested=entry;return true}}
  const plan={legs:[{kind:'walk',path:[{...p},wait]},
    {kind:'ride',from:entry,to:entry,line:{ref:'М2'}}]}
  const pin={x:120,z:0}
  beginTrip(life,plan,pin,p)
  assert.equal(life.requested,null)
  p.z=3.9
  life.time+=1
  tickJourney(life,p,pin)
  assert.equal(life.requested,entry)
})

test('the kerb guide respects fences that stream in on the far side of the map',()=>{
  const walls=[{x:234,z:5,angle:Math.PI*.5,width:2.45}]
  const fake={
    layers:{plotFence:{}},sites:{},
    near:()=>walls,
  }
  const far=distantFences(fake,{x:0,z:0})
  assert.equal(far(234,4),true)
  assert.equal(far(235,3),false)
  assert.equal(far(234,13),false)
  assert.equal(distantFences(fake,{x:234,z:5})(234,4),false)
})

test('feeder walk bends around a continuous wall but never tunnels through it',()=>{
  const w={blocked:(x,z,r)=>Math.abs(x)<.5+r&&z>-40&&z<5+r}
  const a={x:-12,z:0},b={x:11,z:1}
  assert.equal(walkClear(w,a,b),false)
  const leg=walkSection(w,a,b,null,{zebra:false})
  assert.ok(leg.path.length>2)
  assert.ok(leg.path.some(q=>q.z>5))
  assert.ok(leg.path.every((q,i)=>!i||walkClear(w,leg.path[i-1],q)))
  assert.equal(walkSection(w,a,{x:0,z:0},null,{zebra:false}),null)
})

test('Run on city streets charges exactly twice with saving and loading during motion',()=>{
  const {option}=transferOption(new Life(w),terminal,kirova)
  const report=scenario(w,terminal.key,kirova.key,{reload:true,option})
  assert.equal(report.result,'ok',JSON.stringify(report))
  assert.equal(report.loaded,true)
  assert.deepEqual(report.fares,[40,40])
  assert.equal(report.spent,80)
  assert.deepEqual(report.stops,['Автовокзал','улица Кирова'])
})

test('direct option and one ticket per change are distinct when walking competes with the bus',()=>{
  const life=new Life(w)
  life.minutes=978
  const from=visit('1',195.5,-1831.6),to=visit('1К',769.6,-1059.2)
  const plans=journeys(life,from.wait,to.wait)
  const transfer=plans.find(p=>p.transfer&&p.legs[1].from===from&&p.legs[3].to===to)
  assert.ok(transfer)
  assert.equal(transfer.fare,80)
  assert.ok(plans.some(p=>!p.transfer&&p.fare===40&&p.walking>transfer.walking+100))
  assert.ok(plans.length<=3)
  for(const plan of plans){
    assert.equal(plan.fare,40*(plan.transfer?2:1))
    for(const [i,leg]of plan.legs.entries()){
      assert.equal(leg.kind,i%2===0?'walk':'ride')
      if(i)assert.deepEqual(leg.path[0],plan.legs[i-1].path.at(-1))
    }
  }
})

test('walking approaches avoid solid facades and reuse the crosswalk in both directions',()=>{
  const seen=new Set()
  let striped=0
  for(const e of graph.entries){
    for(const {to,walk}of e.changes){
      if(e.id>=to.id||seen.has(walk))continue
      seen.add(walk)
      const reverse=to.changes.find(change=>change.to===e)
      assert.deepEqual(reverse.walk.path,walk.path.slice().reverse())
      if(walk.marked)striped++
      for(let i=1;i<walk.path.length;i++){
        assert.ok(walkClear(w,walk.path[i-1],walk.path[i]),e.key+' to '+to.key+' part '+i)
      }
    }
  }
  assert.ok(striped>54)
  assert.equal(seen.size,sites.changes.length)
})

test('a deviation accumulated in many small steps triggers a new path only beyond the corridor',()=>{
  const {life,player,pin}=start()
  const t=life.journey
  for(let i=0;i<24;i++){
    player.x+=.55
    life.time+=.22
    tickJourney(life,player,pin)
    assert.equal(t.replanAt,0)
  }
  for(let i=0;i<9;i++){
    player.x+=.55
    life.time+=.22
    tickJourney(life,player,pin)
  }
  assert.ok(t.replanAt>life.time)
})
test('save in the middle of a marked change keeps the footpath and out-of-pocket cost on the next ride',()=>{
  const life=new Life(w)
  const from=jubilee,to=pines
  // This is a v20 connection. New lines can displace it in the first three suggestions.
  const off=visit('24-П',2231.8,1011.6),board=visit('М8',2116.2,941.7)
  const change=off.changes.find(q=>q.to===board)
  assert.ok(change?.walk?.marked)
  const plan=assemble(from.wait,to.wait,{from,to,transfer:{off,board,path:change.walk}},
    walkSection(w,from.wait,from.wait),walkSection(w,to.wait,to.wait))
  assert.equal(plan.legs[2].marked,true)
  const pin={...to.wait,label:to.stop.name}
  const mid=plan.legs[2].path[2]
  const p=life.player={...mid,yaw:0,speed:0}
  assert.ok(beginTrip(life,plan,pin,p,2))
  const snapshot=structuredClone(pin)
  const copy=new Life(w)
  copy.player=p
  assert.ok(resumeJourney(copy,p,snapshot))
  assert.equal(copy.journey.index,2)
  assert.ok(copy.journey.plan.legs[2].marked)
  assert.ok(copy.journey.plan.legs[3].from===board)
  assert.ok(copy.journey.remaining<plan.legs[2].distance)
  assert.equal(copy.journey.pin.transit.step,2)
})

test('after disembarkation the last walk survives reload without filling another carriage',()=>{
  const life=new Life(w)
  const start=coach,end=kirova
  const pin={...end.wait,label:'До площади'}
  const plan=journeys(life,start.wait,pin,start.platform)[0]
  assert.equal(plan.legs.length,3)
  const player=life.player={...end.wait,yaw:0,speed:0}
  assert.ok(beginTrip(life,plan,pin,player,2))
  const copy=new Life(w)
  copy.player=player
  const saved=JSON.parse(JSON.stringify(pin))
  assert.ok(resumeJourney(copy,player,saved))
  assert.equal(copy.journey.index,2)
  assert.equal(copy.requested,null)
  assert.equal(copy.cars.length,0)
  assert.match(journeyPrompt({life:copy,player,pin:saved})[0],/Пешком/)
})

test('a changing passenger uses the traffic light and keeps their appearance, health and belongings',()=>{
  const life=new Life(w)
  const report=changeRider(life,visit('2А',-2666.6,544.8),visit('10-П',-2640.6,663.3),15)
  assert.equal(report.status,'ok',JSON.stringify(report))
  assert.equal(report.crossed,true)
  assert.ok(report.delay>3)
  assert.ok(report.worst<.08)
  assert.equal(life.requested,null)
})

test('a second line connecting at the same stop gets the same passenger once',()=>{
  const life=new Life(w)
  const report=changeRider(life,medvedevo8,medvedevo6,4)
  assert.equal(report.status,'ok',JSON.stringify(report))
  assert.equal(report.crossed,false)
  assert.equal(life.cars[0].riders.length,1)
  assert.equal(life.cars[0].riders[0].variant,4)
  assert.equal(life.cars[0].riders[0].hp,81)
})

test('passengers changing vehicles on the street do not reserve a service or cancel the player’s request',()=>{
  const life=new Life(w)
  const start=medvedevo8,end=medvedevo6
  const a=service(w,start,[{variant:4,hp:94,stops:1}]),b=service(w,end)
  const p=life.player={...start.wait,yaw:0,passenger:a}
  b.next=end.stop
  b.lastPlatform=null
  b.x+=47
  b.doorsOpen=false
  life.cars=[a,b]
  const request=life.requested={key:post.key}
  platformExchange(life,a,p)
  const n=life.people[0]
  assert.ok(n.connection)
  assert.equal(n.connection.to,end)
  assert.equal(life.requested,request)
  n.threat=p
  n.alarm=life.time+3
  updatePerson(life,n,p,1/30)
  assert.equal(n.connection,null)
  assert.equal(n.gesture,'flee')
  assert.equal(life.requested,request)
})

test('Кольца 17К и 22К связаны отмеченным переходом у Восточного. Деньги списываются отдельно на каждой посадке',()=>{
  const life=new Life(w)
  const from=visit('17К',2649.9,-356.3),to=visit('22К',2919.4,-271.8)
  const {route,option}=transferOption(life,from,to)
  assert.ok(route.transfer)
  assert.equal(route.legs[1].line.ref,'17К')
  assert.equal(route.legs[3].line.ref,'22К')
  assert.ok(route.legs[2].marked)
  assert.ok(route.legs[2].distance>110&&route.legs[2].distance<116)
  const report=scenario(w,from.key,to.key,{reload:'all',option})
  assert.equal(report.result,'ok',JSON.stringify(report))
  assert.deepEqual(report.restarts.slice(0,4),[0,1,2,3])
  assert.deepEqual(report.fares,[40,40])
  assert.deepEqual(report.stops,['Микрорайон Восточный','Еврокомфорт'])
})

test('a walking transfer cannot accidentally charge the same bus twice, including after saving on the footpath',()=>{
  const from=visit('1К',417.1,-1210.9),to=visit('1',245.1,-1828.5)
  const {route,option}=transferOption(new Life(w),from,to)
  assert.ok(route.legs[2].marked&&route.legs[2].distance>130)
  const report=scenario(w,from.key,to.key,{reload:'all',option})
  assert.equal(report.result,'ok',JSON.stringify(report))
  assert.ok(report.walk>130)
  assert.deepEqual(report.restarts.slice(0,4),[0,1,2,3])
  assert.deepEqual(report.fares,[40,40])
  assert.deepEqual(report.stops,['Первомайская улица','улица Данилина'])
})

test('the direct 19 from Юбилейный to Сосновая роща costs one fare even when transfer options exist',()=>{
  const life=new Life(w)
  life.minutes=978
  const plans=journeys(life,jubilee.wait,pines.wait,jubilee.platform)
  const direct=plans.find(p=>!p.transfer&&p.legs[1].line.ref==='19')
  assert.ok(direct)
  assert.equal(direct.fare,40)
  assert.equal(direct.legs[1].from.stop.name,'Микрорайон Юбилейный')
  assert.equal(direct.legs[1].to.stop.name,'Сосновая роща')
  assert.equal(direct.stops,2)
  assert.ok(plans.some(p=>p.transfer&&p.fare===80))
})
