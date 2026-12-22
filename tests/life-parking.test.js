import test from 'node:test'
import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import {Life,localModel} from '../src/life/index.js'
import {World} from '../src/geo/index.js'
import {Parking} from '../src/life/bays.js'
import {driverVariant} from '../src/life/fleet.js'
import {Fixtures} from '../src/destruction.js'
import {Run} from '../src/run.js'
import {collision,canFit} from '../src/life/traffic.js'
import {gap,insideCar} from '../src/life/math.js'

const world=new World(JSON.parse(readFileSync(new URL('../public/data/world.json',import.meta.url))))
function lot(quality=1,busy=false){
  const facilities=new Fixtures(world)
  const p={x:-4494,z:-509,yaw:0,speed:0}
  facilities.refresh(p)
  const life=new Life(world,{quality,busy:()=>busy,fixture:(x,z,r)=>facilities.at(x,z,r)})
  const parking=new Parking()
  const tick=()=>{parking.update(life,p,localModel);life.update(1/30,p)}
  tick()
  return {life,parking,p,tick}
}

test('Водители проходят с парковки до тротуара и обратно с сохранением внешности и передачей места',()=>{
  const {life,parking,tick}=lot()
  assert.equal(life.lotJobs.length,2)
  const departing=life.lotJobs.find(j=>!j.arrival)
  const arriving=life.lotJobs.find(j=>j.arrival)
  assert.ok(departing&&arriving)
  const driver=departing.n.variant
  const rider=driverVariant(arriving.car)
  const steps=new Set(),positions=new Map()
  life.lotNext=Infinity
  for(let i=0;i<30*35&&life.lotJobs.length;i++){
    for(const job of life.lotJobs){
      const car=job.car
      steps.add(job.phase)
      assert.ok(!parking.items.has(job.key))
      assert.ok(parking.vacant.has(job.key))
      assert.equal(life.cars.filter(c=>c===car).length,1)
      assert.ok(canFit(world,car,car,car.yaw))
      assert.ok(!life.cars.some(c=>c!==car&&collision(car,car,car.yaw,c)))
      assert.ok(!life.people.some(n=>insideCar(n,car,.25)))
      const prev=positions.get(car)
      if(prev)assert.ok(gap(prev,car)<.22)
      positions.set(car,{x:car.x,z:car.z})
      if(job.phase==='reverse')assert.ok(car.speed<=0)
      if(job.ride?.progress>.25&&job.ride?.progress<.7)assert.ok(car.pickupDoors[job.ride.key])
    }
    tick()
  }
  for(const phase of ['walk','start','out','approach','shift','reverse','stop','leave'])assert.ok(steps.has(phase),phase)
  assert.equal(life.lotJobs.length,0)
  assert.ok(departing.car.route&&!departing.car.uncrewed)
  assert.equal(driverVariant(departing.car),driver)
  assert.ok(!life.people.includes(departing.n))
  assert.equal(arriving.n.variant,rider)
  assert.ok(arriving.ride.left>arriving.ride.near)
  assert.ok(gap(arriving.n,arriving.ride.door)>1.65)
  assert.ok(life.people.includes(arriving.n)&&!arriving.n.ride)
  assert.equal(parking.items.get(arriving.key),arriving.car)
  assert.ok(arriving.car.parked&&arriving.car.uncrewed)
  assert.ok(gap(arriving.space,arriving.car)<.005)
  assert.equal(parking.absent.size,0)
  assert.ok(!parking.items.has(departing.key))
})

test('Один манёвр на телефоне. Во время задания на стоянке сохраняются свободные проезды',()=>{
  assert.equal(lot(0).life.lotJobs.length,1)
  assert.equal(lot(2).life.lotJobs.length,2)
  assert.equal(lot(1,true).life.lotJobs.length,0)
})

test('Вызов полиции после угона прерывает посадку, место пустует без копии машины',()=>{
  const {life,parking,tick,p}=lot()
  const j=life.lotJobs.find(j=>!j.arrival)
  life.lotNext=Infinity
  for(let i=0;i<30*16&&j.ride.progress<.21;i++)tick()
  assert.ok(j.ride.progress>.2)
  const pose=j.ride.progress
  assert.ok(life.takeDriver(j.car))
  assert.ok(j.n.ride.displaced&&!j.n.ride.entering&&life.people.includes(j.n))
  assert.equal(j.n.ride.progress,pose)
  assert.ok(life.report('theft',j.car))
  parking.release(j.car)
  Object.assign(j.car,{driven:true,borrowed:true,uncrewed:false,parked:false,speed:0})
  Object.assign(p,{car:j.car,x:j.car.x,z:j.car.z})
  for(let i=0;i<66;i++)tick()
  assert.ok(life.wanted>0&&!j.n.ride)
  assert.ok(parking.absent.has(j.key)&&!parking.items.has(j.key))
  assert.equal(life.cars.filter(c=>gap(c,j.car)<1).length,1)
  assert.ok(!life.lotJobs.includes(j))
  const restored=new Parking([...parking.absent])
  restored.update(life,p,localModel)
  assert.ok(!restored.items.has(j.key))
})

function scene({police=false,parked=false,closed=false}={}){
  const sound={fx(){},speak(){},stopVoice(){}}
  const run=new Run({world,mobile:true,settings:{quality:0,aim:true,auto:false},hint(){},sound})
  run.load(true)
  const life=run.life
  life.reset()
  life.cars.length=0
  life.refreshAt=life.lotNext=Infinity
  const c={x:2450.92,z:-480.78,yaw:1.894,speed:0,hp:100,parked,police,variant:police?3:0,
    driverVariant:police?2:11,uncrewed:parked,color:0x565746}
  life.cars.push(c)
  const p=run.player
  Object.assign(p,{x:c.x-1.42*Math.cos(c.yaw),z:c.z-1.42*Math.sin(c.yaw),yaw:c.yaw,car:null,ground:0})
  life.player=p
  life.hooks.fixture=()=>closed
  assert.equal(run.nearCar,c)
  return {run,life,c,p}
}

test('Угон через Run.ride — водительница выходит через дверь и сообщает полиции один раз',()=>{
  const {run,life,c,p}=scene()
  const said=[]
  life.hooks.say=(n,line)=>said.push({n,event:line.event})
  run.ride()
  assert.equal(p.car,c)
  assert.equal(life.people.length,1)
  const n=life.people[0]
  assert.equal(n.gender,'f')
  assert.equal(n.variant,11)
  assert.ok(n.ride?.driver&&n.ride.displaced&&n.ride.progress===1)
  assert.equal(c.pickupDoors[0],1)
  assert.equal(life.wanted,0)
  assert.ok(life.pending?.event==='theft')
  for(let i=0;i<9;i++)life.update(1/30,p)
  assert.ok(n.ride.progress>0&&n.ride.progress<1)
  for(let i=0;i<18;i++)life.update(1/30,p)
  assert.ok(!n.ride&&!c.driverTrip&&!insideCar(n,c,.34))
  assert.equal(n.gesture,'call')
  // The hero now uses the same open leaf after the driver steps away.
  assert.ok(p.ride?.hero&&p.ride.entering&&p.ride.progress>0)
  assert.equal(c.pickupDoors[0],1)
  assert.ok(said.some(s=>s.n===n&&s.event==='witness'))
  for(let i=0;i<40;i++)life.update(1/30,p)
  assert.equal(c.pickupDoors[0],0)
  assert.ok(!p.ride&&!c.heroAtDoor)
  assert.equal(life.wanted,1)
  assert.ok(!life.pending)
  assert.equal(said.filter(s=>s.event==='witness').length,1)
})

test('Служебное авто оставляет живого сотрудника, пустая машина не создаёт водителя',()=>{
  {
    const {run,life,p}=scene({police:true})
    run.ride()
    assert.equal(life.wanted,2)
    const officer=life.people[0]
    assert.ok(officer.police&&officer.ride)
    for(let i=0;i<21;i++)life.update(1/30,p)
    assert.ok(!officer.ride&&!officer.uncrewed&&officer.hp>0)
  }
  {
    const {run,life,p}=scene({parked:true})
    run.ride()
    assert.ok(p.car)
    assert.equal(life.people.length,0)
    assert.ok(!life.pending&&!life.wanted)
  }
})

test('Заблокированы обе двери — владелец остаётся за рулём, сообщения об угоне нет',()=>{
  const {run,life,p,c}=scene({closed:true})
  run.ride()
  assert.ok(!p.car&&!c.borrowed&&!c.uncrewed)
  assert.ok(!life.pending&&!life.wanted)
  assert.equal(life.people.length,0)
})

test('Пешеход закрыл проезд — водитель ждёт и аккуратно возвращается в тот же карман',async()=>{
  const {samplePath}=await import('../src/life/parking-path.js')
  const {life,parking,tick,p}=lot()
  life.lotNext=Infinity
  const job=life.lotJobs.find(j=>!j.arrival)
  for(let i=0;i<30*18&&job.phase==='walk';i++)tick()
  assert.equal(job.phase,'start')
  const home={x:p.x,z:p.z},c=job.car
  const lane=samplePath(job.road.path,4.4)
  Object.assign(p,{x:lane.x,z:lane.z})
  let paused=false,backed=false
  for(let i=0;i<30*25&&life.lotJobs.includes(job);i++){
    const prev={x:c.x,z:c.z}
    tick()
    assert.ok(!insideCar(p,c,.45))
    assert.ok(gap(prev,c)<.18)
    if(job.wait>2){
      paused=true
      assert.equal(c.speed,0)
      assert.ok(c.brake)
    }
    if(job.phase==='reverse'){
      backed=true
      Object.assign(p,home)
    }
  }
  assert.ok(paused&&backed)
  assert.equal(parking.items.get(job.key),c)
  assert.ok(c.parked&&c.uncrewed&&!c.parkingMove)
  assert.equal(parking.absent.size,0)
})

test('Угон при свободной правой двери и сброс мира во время выхода не оставляют скрытого водительского места',()=>{
  const {life,run,p,c}=scene()
  life.hooks.fixture=(x,z)=>(x-c.x)*Math.cos(c.yaw)+(z-c.z)*Math.sin(c.yaw)<0
  run.ride()
  assert.equal(p.car,c)
  assert.equal(c.driverTrip.key,1)
  life.reset()
  assert.equal(life.people.length,0)
  assert.ok(!c.driverTrip&&c.pickupDoors.every(v=>v===0))
})
