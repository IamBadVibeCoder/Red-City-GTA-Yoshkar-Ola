import test from 'node:test'
import assert from 'node:assert/strict'
import {World,along,contains} from '../src/geo/index.js'
import {trackStart,practiceStops} from '../src/geo/training.js'
import {tyreSurface} from '../src/geo/tyre-surface.js'
import {driveCar} from '../src/vehicles/handling.js'
import {vehicleEntry} from '../src/garage.js'
import {blankScooter,link,rideScooter} from '../src/life/scooter-motion.js'
import {Life} from '../src/life/index.js'
import {points,setBluesObstacles,weigh} from '../src/blues/places.js'
import data from '../public/data/world.json' with {type:'json'}

const world=new World(data)
const field={x:-1562,z:-8096,yaw:0}
function start(id){
  if(!id)return field
  const road=world.segments[id]
  return {...along(road,8),yaw:Math.atan2(road.dx,-road.dz)}
}
const tar=65543,dirt=63802,gravel=79519
function run(key,road,{rain=0,water=0,tyres='city',initial=0,seconds=21,hz=30,gas=1,steer=0,brake=false}={}){
  const pos=start(road)
  const c={...(key==='bus'?{variant:4,bus:true,transit:true,routeNumber:'7'}:vehicleEntry(key).shape),
    ...pos,speed:initial/3.6,tyres,hp:100}
  const life={cars:[c],rain,roadWater:water}
  const controls={gas,steer,pedalStop:brake}
  const hits=new Set()
  let slip=0
  for(let i=0;i<seconds*hz;i++){
    assert.equal(driveCar(c,controls,1/hz,world,life),0)
    slip=Math.max(slip,Math.abs(c.slide))
    hits.add(c.surface)
    if(brake&&c.speed===0)break
  }
  assert.deepEqual([...hits],[road===tar?'paved':road===dirt?'earth':road===gravel?'gravel':'field'])
  return {kmh:c.speed*3.6,slip,distance:Math.hypot(c.x-pos.x,c.z-pos.z)}
}

test('Full throttle on Vyatka, a gravel road, an earth track and a mapped field north of town',()=>{
  assert.equal(world.segments[tar].r.name,'«Вятка»')
  assert.equal(world.areas[3601].type,'farmland')
  assert.ok(contains(field.x,field.z,world.areas[3601]))
  const old=run('retro'),base=run('sedan'),trail=run('retro',null,{tyres:'trail'})
  const cross=run('cross'),touring=run('touring')
  const paved=run('retro',tar),grit=run('retro',gravel,{seconds:10}),earth=run('retro',dirt)
  assert.ok(old.kmh>29&&old.kmh<41&&base.kmh<46)
  assert.ok(paved.kmh>110&&paved.kmh>grit.kmh&&grit.kmh>earth.kmh&&earth.kmh>base.kmh)
  assert.ok(cross.kmh>base.kmh*1.45&&touring.kmh>cross.kmh&&touring.kmh<80)
  assert.ok(trail.kmh>old.kmh&&trail.slip<old.slip&&old.slip>cross.slip*3)
  assert.ok(run('sport').kmh<cross.kmh)
  assert.ok(run('pickup').kmh>run('van').kmh&&run('tipper').kmh>run('lorry').kmh)
  const rain=run('retro',null,{rain:1})
  assert.ok(rain.kmh<run('retro',null,{water:1}).kmh&&rain.kmh<old.kmh*.77)
  for(const gas of [1,-1]){
    const crawl=run('bus',null,{rain:1,gas}).kmh*gas
    assert.ok(crawl>2&&crawl<20,'Bus must still be able to leave wet soil')
  }
})

test('At 110 km/h a sedan loses speed progressively, slides more in a turn, and can brake on wet soil',()=>{
  const entry={initial:110}
  let previous=110
  for(const seconds of [1/30,1,3,6]){
    const {kmh}=run('retro',null,{...entry,seconds})
    assert.ok(kmh<previous)
    if(seconds<1)assert.ok(kmh>108)
    previous=kmh
  }
  assert.ok(previous<42)
  const turn={...entry,steer:.75,seconds:1}
  assert.ok(run('retro',null,turn).slip>run('retro',tar,turn).slip*1.35)
  const stop={...entry,brake:true}
  assert.ok(run('retro',null,{...stop,rain:1}).distance>run('retro',tar,stop).distance)
  const stopped=run('retro',null,{gas:0,seconds:1})
  assert.deepEqual(stopped,{kmh:0,slip:0,distance:0})
  const distances=[20,30,60,120].map(hz=>run('retro',null,{...entry,hz,seconds:8}).distance)
  assert.ok(Math.max(...distances)-Math.min(...distances)<.4)
})

test('Parking, forecourts, training, bridges and both traffic lanes keep hard-surface handling',()=>{
  const surface=p=>tyreSurface(world,p.x,p.z)
  for(const p of [trackStart,...practiceStops,...world.parking.slice(0,90)])assert.equal(surface(p),'paved')
  for(const d of world.sites.fuelStops)for(const p of d.fuelPumps)assert.equal(surface(p),'paved')
  for(const b of world.sites.riverBridges)for(let t=0;t<=b.length;t+=1.3){
    for(const v of [-2,0,2])assert.equal(surface(b.at(t,v)),'paved',b.name)
  }
  for(const s of world.segments){
    const r=s.r
    if(!r.drive||r.surface==='earth'||r.surface==='gravel')continue
    for(const v of [-.32,0,.32])assert.equal(surface(along(s,s.len/2,r.width*v)),'paved','segment '+s.id)
  }
  assert.equal(surface(world.areas[120]),'grass')
  assert.equal(surface(world.areas[1656]),'sand')
})

test('Бетон у ворот терминала и платформа весовой не тормозят транспорт как грунт',()=>{
  const depot=points.poi_kaz_depot
  const samples=[[depot.x,depot.z],[4905,3009],[weigh.x,weigh.z-6],[weigh.x+5,weigh.z-6]]
  setBluesObstacles(world,true)
  try{
    for(const [x,z] of samples)assert.equal(tyreSurface(world,x,z),'paved')
    for(const [x,z] of [[4929,3004],[4485.2,2729]])assert.equal(tyreSurface(world,x,z),'field')
  }finally{
    setBluesObstacles(world,false)
  }
  for(const [x,z] of samples)assert.equal(tyreSurface(world,x,z),'field')
})

test('An enduro and mountain bike preserve more traction than their road counterparts',()=>{
  function ride(model,id){
    const life=new Life(world,{})
    const p=life.player={...start(id),ground:0,hp:100}
    const s=blankScooter(p,1,model)
    link(s,p)
    for(let i=0;i<360;i++)assert.equal(rideScooter(life,p,{gas:1},1/30),0)
    assert.equal(s.rider,p)
    return s.speed*3.6
  }
  assert.ok(ride('road',tar)>ride('enduro',tar))
  assert.ok(ride('road')<ride('enduro')*.77)
  assert.ok(ride('city')<ride('trail')*.74)
  assert.ok(ride('go')<ride('go',tar))
})

test('Crossing a field between asphalt strips sheds speed and restores grip without snapping',()=>{
  let reads=0
  const scene={
    blocked:()=>false,
    nearest(x,z){
      ++reads
      return z>0||z< -90?{s:{r:{width:8,surface:'asphalt'}},d:0}:null
    }
  }
  const car={...vehicleEntry('retro').shape,speed:110/3.6,x:0,z:30,yaw:0}
  const life={cars:[car]}
  const changes=[]
  for(let i=0;i<600;i++){
    const before=car.speed
    driveCar(car,{gas:1},1/30,scene,life)
    assert.ok(Math.abs(car.speed-before)<.3)
    if(car.surface!==changes.at(-1)?.name)changes.push({name:car.surface,kmh:car.speed*3.6})
  }
  assert.deepEqual(changes.map(r=>r.name),['paved','field','paved'])
  assert.ok(changes[1].kmh>105&&changes[2].kmh<45&&car.speed*3.6>105)
  assert.ok(!car.rough&&Math.abs(car.slide)<.001)
  car.speed=0
  const count=reads
  for(let i=0;i<120;i++)driveCar(car,{handbrake:true},1/30,scene,life)
  assert.ok(reads<=count+1)
})
