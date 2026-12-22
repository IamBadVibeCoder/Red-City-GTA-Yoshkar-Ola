import {test} from 'node:test'
import assert from 'node:assert/strict'
import {engineProfile,revs} from '../src/vehicles/revs.js'
import {driveCar} from '../src/vehicles/handling.js'
import {driveSound} from '../src/road-audio.js'
import {catalogue} from '../src/garage.js'
import {twoWheel} from '../src/life/two-wheel.js'

test('Twenty garage models and both police vehicles share tachometer readings with distinct sound profiles',()=>{
  const models=[...catalogue.map(q=>q.shape),{variant:2,police:true},{variant:3,police:true}]
  assert.equal(new Set(models.map(engineProfile)).size,22)
  for(const car of models){
    const engine=engineProfile(car)
    let previous=0,rpm=0
    const shifts=[]
    for(let i=0;i<2480;i++){
      const state=revs(car,previous,i/36)
      assert.ok(state.rpm>=engine.idle&&state.rpm<=engine.shift*1.14)
      assert.equal(state.hz,state.rpm*engine.cylinders/120)
      if(state.gear!==previous&&previous){
        assert.ok(state.rpm<rpm*.94)
        shifts.push(state.gear)
      }else if(previous)assert.ok(state.rpm>=rpm)
      previous=state.gear
      rpm=state.rpm
    }
    assert.equal(shifts.length,engine.bands.length-1)
    assert.equal(revs(car,0,-5).gear,-1)
    assert.equal(revs({...car,hp:0},0,12).rpm,0)
    assert.equal(revs(car,previous,0).gear,0)
  }
})
test('Hysteresis removes gear hunting, and the engine load releases on braking, coasting and damage',()=>{
  const car={...catalogue[0].shape,hp:100,x:0,z:0,yaw:0,speed:5}
  const engine=engineProfile(car)
  const speed=engine.bands[0]/3.6
  assert.equal(revs(car,2,speed-.2).gear,2)
  assert.equal(revs(car,1,speed-.2).gear,1)
  assert.equal(revs(car,2,speed*.65).gear,1)
  const step=controls=>driveCar(car,controls,1/30,{blocked:()=>false},{cars:[car]})
  step({gas:.43});assert.equal(car.engineLoad,.43)
  step({});assert.equal(car.engineLoad,0)
  step({gas:1,handbrake:true});assert.equal(car.engineLoad,0)
  step({gas:-1});assert.equal(car.engineLoad,0)
  car.hp=0;step({gas:1});assert.equal(car.engineLoad,0)
})
test('Trolleybus, bus, electric scooter, bicycles and motorcycles use the appropriate powertrain',()=>{
  const trolley={transit:true,bus:false}
  assert.equal(revs(trolley).rpm,0)
  assert.ok(revs(trolley,0,11).rpm>0)
  assert.equal(revs(trolley,0,22).gear,1)
  assert.equal(revs({...trolley,bus:true}).engine.cylinders,6)
  assert.equal(revs({...trolley,bus:true,shortBus:true,routeNumber:'2А'}).engine.cylinders,4)
  for(const [model,options] of Object.entries(twoWheel)){
    const c={model,...options}
    const idle=revs(c)
    const full=revs(c,0,c.limit)
    if(c.kind==='bicycle')assert.equal(full.rpm,0)
    if(c.kind==='scooter')assert.ok(!idle.rpm&&full.hz>80)
    if(c.kind==='motorcycle')assert.ok(idle.rpm>1000&&full.rpm>4200)
  }
})

import {doppler,PassingCars} from '../src/broadcast.js'

test('Engine pitch follows radial velocity, with no change side by side or in convoy',()=>{
  const front={speed:24,yaw:Math.PI*.5}
  const stopped={speed:0,yaw:0}
  const facing={speed:23,yaw:-Math.PI*.5}
  assert.equal(doppler(front,front,1,0),1)
  assert.equal(doppler(front,stopped,0,1),1)
  assert.ok(doppler(front,stopped,1,0)<1)
  assert.ok(doppler(facing,front,1,0)>doppler(facing,stopped,1,0))
})

function trafficMixer(){
  const knob=()=>({setTargetAtTime(v){this.value=v}})
  const node=()=>({type:'',gain:knob(),pan:knob(),frequency:knob(),Q:knob(),start(){},stop(){},connect(to){return to},setPeriodicWave(){this.type='custom'}})
  const ctx={createOscillator:node,createGain:node,createBiquadFilter:node,createStereoPanner:node,createBufferSource:node,createPeriodicWave:()=>({})}
  return new PassingCars({ctx,master:node(),settings:{audio:true}})
}
test('Троллейбус без контакта · гул тяги стихает в обе стороны, накат и тормоза слышны',()=>{
  const {sound}=trafficMixer()
  const car={transit:true,bus:false,seized:true,hp:100,speed:9,engineLoad:1,wireContact:{}}
  const game={player:{car}}
  driveSound(sound,game,0)
  const v=sound.motor,loaded=v.gain.value,rolling=v.hiss.value
  assert.ok(loaded>0&&v.whine.value>0&&rolling>0)
  car.wireContact=null
  driveSound(sound,game,.1)
  assert.equal(v.gain.value,0)
  assert.equal(v.whine.value,0)
  assert.equal(v.hiss.value,rolling)
  car.speed=-9
  car.brake=true
  driveSound(sound,game,.2)
  assert.equal(v.gain.value,0)
  assert.equal(v.whine.value,0)
  assert.ok(v.hiss.value>rolling)
  car.speed=0
  driveSound(sound,game,.3)
  assert.equal(v.hiss.value,0)
  assert.equal(v.pulse.value,0)
  Object.assign(car,{wireContact:{},wireRaise:.18,speed:9,brake:false,engineLoad:0})
  driveSound(sound,game,.4)
  assert.equal(v.gain.value,0)
  assert.equal(v.whine.value,0)
  assert.equal(v.hiss.value,rolling)
  car.wireRaise=0
  driveSound(sound,game,.58)
  assert.ok(v.gain.value>0&&v.gain.value<loaded)
  assert.equal(v.motor.value,revs(car).hz)
  car.engineLoad=1
  driveSound(sound,game,.68)
  assert.equal(v.gain.value,loaded)
  assert.ok(v.whine.value>0)
  assert.equal(sound.motor,v)
  game.paused=true
  driveSound(sound,game,.78)
  assert.equal(sound.motor,null)
  assert.equal(v.hiss.value,0)
  assert.equal(v.gain.value,0)
})
test('Отсутствие проводов не заглушает автобус или рейсовый троллейбус',()=>{
  for(const bus of [false,true]){
    const {sound}=trafficMixer()
    const car={transit:true,bus,seized:bus,hp:100,speed:9,engineLoad:1,wireContact:null}
    driveSound(sound,{player:{car}},0)
    assert.ok(sound.motor.gain.value>0&&sound.motor.whine.value>0)
  }
})
test('An overtake retains pan, motorcycles have an engine and bicycles only the sound of tyres',()=>{
  const mix=trafficMixer()
  const a={x:-6,z:0,speed:14,variant:0,hp:100,yaw:0}
  const b={x:5,z:0,speed:20,variant:1,hp:100,yaw:0}
  const bike={...a,x:2,kind:'bicycle',model:'city',speed:3}
  const motor={...b,x:-11,kind:'motorcycle',model:'road'}
  const p={x:0,z:0,speed:2,yaw:0}
  const game={player:p,life:{cars:[a,b],scooters:[bike,motor]},cameraYaw:0,weather:{wet:0}}
  mix.mix(game,0)
  const by=car=>mix.slots.find(s=>s.car===car)
  assert.equal(by(bike).gain.value,0)
  assert.ok(by(bike).hiss.value>0)
  assert.ok(by(motor).gain.value>0)
  const left=by(a),right=by(b)
  a.x=-4;b.x=7
  mix.mix(game,.1)
  assert.equal(by(a),left)
  assert.equal(by(b),right)
  assert.ok(left.pan.value<0&&right.pan.value>0)
  p.car=b
  game.life.cars.push({...a,x:2,transit:true,bus:false})
  mix.mix(game,.2)
  assert.equal(by(b),undefined)
  assert.equal(mix.slots.find(q=>q.car?.transit).osc.type,'sine')
  game.paused=true
  mix.mix(game,.201)
  assert.ok(mix.slots.every(s=>!s.car&&!s.gain.value&&!s.hiss.value))
})
