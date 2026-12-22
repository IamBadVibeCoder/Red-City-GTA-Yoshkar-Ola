import {test} from 'node:test'
import assert from 'node:assert/strict'
import * as T from 'three'
import {Run} from '../src/run.js'
import {World} from '../src/geo/index.js'
import {vehicleEntry} from '../src/garage.js'
import {angle,gap,vehicleLength,vehicleWidth} from '../src/life/math.js'
import {doorPoint} from '../src/life/taxi.js'
import {Cast} from '../src/render/people.js'
import {makeCar,poseCar,disposeCar} from '../src/vehicles/index.js'
import {boardSeat,streetOccupants} from '../src/vehicles/passengers.js'
import {touchesCar} from '../src/vehicles/handling.js'
import map from '../public/data/world.json' with {type:'json'}
import library from '../public/actors-v6.json' with {type:'json'}

const world=new World(map),dt=1/30
function between(name,left=.826,right=.826){
  const g=new Run({world,mobile:true,settings:{quality:0,aim:true,auto:false},hint(){},
    sound:{fx(){},speak(){},stopVoice(){}}})
  g.load(true,{explore:{car:{cab:false,...vehicleEntry(name).shape,x:2450.92,z:-480.78,yaw:1.894},driving:true}})
  const c=g.car,life=g.life
  life.cars.length=life.people.length=life.scooters.length=0
  life.cars.push(c)
  life.refreshAt=life.lotNext=Infinity
  life.player=g.player
  g.stage=()=>{}
  const ahead=vehicleLength(c)+.171
  for(const [across,along] of [[-vehicleWidth(c)-left,0],[vehicleWidth(c)+right,0],[0,ahead],[0,-ahead]]){
    const x=c.x+across*Math.cos(c.yaw)+along*Math.sin(c.yaw)
    const z=c.z+across*Math.sin(c.yaw)-along*Math.cos(c.yaw)
    life.cars.push({...c,x,z,owned:false,driven:false,parked:true,uncrewed:true})
  }
  return g
}

test('Run.ride can use a narrow gap in a fully occupied row and returns to the same seat',()=>{
  for(const name of ['cab','liftback','importLux','van','tipper'])for(const key of [0,1]){
    const g=between(name,key?.426:.826,key?.826:.426)
    const {player:p,car:c,life}=g
    g.ride()
    assert.ok(!p.car&&p.ride?.hero,name+' '+key)
    assert.equal(p.ride.key,key)
    assert.ok(c.pickupDoors[key])
    assert.ok(g.open(p.x,p.z))
    assert.ok(gap(doorPoint(c,key,.474),p)<.001)
    assert.ok(Math.abs(angle(p.yaw-c.yaw-(key?1:-1)*Math.PI*.5))<.001)
    for(let i=0;i<32;i++)g.step(dt,{})
    assert.ok(!p.ride&&!c.heroAtDoor&&!c.pickupDoors.some(Boolean))
    assert.ok(!life.cars.some(a=>touchesCar(a,p.x,p.z,.289)))
    assert.equal(g.nearCar,c)
    g.ride()
    assert.equal(p.car,c)
    assert.equal(p.ride.key,key)
    for(let i=0;i<41;i++)g.step(dt,{})
    assert.equal(life.people.length,0)
    assert.ok(!p.ride&&!c.heroAtDoor&&!c.pickupDoors.some(Boolean))
  }
})

test('All four margins too narrow for a person keeps the player safely inside',()=>{
  const g=between('importLux',.43,.43)
  g.ride()
  assert.equal(g.player.car,g.car)
  assert.ok(!g.player.ride&&!g.car.heroAtDoor&&!g.car.pickupDoors?.some(Boolean))
})

test('Exactly one hero is visible through a narrow exit and return. Pose, outfit and pedestrian LOD follow the player',()=>{
  const g=between('importLux')
  const {player:p,car:c}=g
  const camera=new T.PerspectiveCamera(88,2,.04,26)
  camera.position.set(c.x+3,1.97,c.z-2.95)
  camera.lookAt(c.x,.9,c.z)
  camera.updateMatrixWorld()
  const cast=new Cast(library),group=makeCar(c)
  p.outfit={coat:2,shirt:1,jeans:1,boots:2}
  const street=cast.create(p),data=group.userData.vehicle
  let before=null,frames=0
  function pose(){
    poseCar(group,c,g.t)
    group.updateMatrixWorld(true)
    streetOccupants(group,c,cast,g.t,dt,camera,0,p)
    street.visible=!!(p.ride?.hero||!p.car)
    if(street.visible){
      cast.pose(street,p.ride?.pose||p,g.t,dt)
      if(!p.ride?.progress)street.scale.setScalar(1)
      if(p.ride)boardSeat(street,p,group)
    }
    const driver=data.crew?.[0]?.actor
    assert.equal(+!!driver?.visible+ +!!street.visible+ +!!data.driver.visible,1,'frame '+frames)
    const actor=street.visible?street:driver
    assert.equal(actor.userData.skin,'hero')
    for(const [k,v] of Object.entries(p.outfit))assert.equal(actor.userData[k],v)
    assert.equal(cast.player,p)
    const hip=actor.userData.bones.torso.getWorldPosition(new T.Vector3())
    if(before){
      const step=before.distanceTo(hip)
      assert.ok(step<.193,'frame '+frames+' hip '+step)
    }
    before=hip
    frames++
  }
  pose()
  for(let i=0;i<2;i++){
    g.ride()
    for(let j=0;j<36;j++){g.step(dt,{});pose()}
  }
  assert.equal(frames,73)
  assert.equal(p.car,c)
  cast.dispose(street)
  disposeCar(group)
})

test('A car passing at walking speed cannot steal focus while Dania is still at his own door',()=>{
  const g=between('tipper')
  const {player:p,car:c,life}=g
  g.ride()
  for(let i=0;i<42;i++)g.step(dt,{})
  const passing=life.cars[1]
  Object.assign(passing,{variant:1,model:'city',speed:2.08})
  for(let i=0;i<=42;i++){
    const along=(i-21)*passing.speed*dt
    passing.x=p.x-Math.cos(c.yaw)*1.32+Math.sin(c.yaw)*along
    passing.z=p.z-Math.sin(c.yaw)*1.32-Math.cos(c.yaw)*along
    assert.ok(gap(p,passing)<gap(p,c))
    assert.ok(touchesCar(passing,p.x,p.z,1.66)&&!touchesCar(passing,p.x,p.z,.33))
    assert.equal(g.nearCar,c)
  }
  p.x+=.234*Math.sin(c.yaw)
  p.z-=.234*Math.cos(c.yaw)
  assert.equal(g.nearCar,passing)
  g.step(dt,{})
  assert.equal(life.lastDoor,null)
})

test('A burning or destroyed car cannot prevent escape in a working neighbour',()=>{
  for(const hp of [7,0]){
    const g=between('cab',1.646)
    const {player:p,car:c,life}=g
    g.ride()
    for(let i=0;i<32;i++)g.step(dt,{})
    const adjacent=life.cars[1]
    assert.ok(gap(p,c)<gap(p,adjacent))
    assert.equal(g.nearCar,c)
    c.hp=hp
    c.fire=true
    assert.equal(g.nearCar,adjacent)
    g.ride()
    assert.equal(p.car,adjacent)
    assert.equal(life.lastDoor,null)
    for(let i=0;i<39;i++)g.step(dt,{})
    assert.ok(!p.ride&&adjacent.driven)
  }
})
