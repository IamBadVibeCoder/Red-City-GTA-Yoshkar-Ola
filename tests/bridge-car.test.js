import {test} from 'node:test'
import assert from 'node:assert/strict'
import {PerspectiveCamera,Vector3} from 'three'
import {World} from '../src/geo/index.js'
import {Run} from '../src/run.js'
import {Graphics} from '../src/render/graphics.js'
import {throughCar} from '../src/ballistics.js'
import {matchDeck,deckPoint} from '../src/vehicles/deck.js'
import {cabinEye} from '../src/vehicles/index.js'
import data from '../public/data/world.json' with {type:'json'}
const world=new World(data),spans=world.sites.riverBridges.filter(b=>b.walk)
const carAt=(b,t)=>({...b.at(t*b.length),yaw:Math.atan2(b.c,-b.s),cab:true,variant:0,hp:100})
function explore(saved){
  const g=new Run({world,mobile:true,settings:{quality:0,aim:true,auto:false},hint(){},sound:{fx(){},speak(){},stopVoice(){}}})
  g.load(true,saved)
  return g
}
test('Машина, камера и силуэт для попаданий повторяют подъём и спуск моста',()=>{
  assert.equal(spans.length,3)
  for(const b of spans)for(const t of [.05,.5,.95]){
    const c=carAt(b,t)
    matchDeck(world,c)
    assert.ok(Math.abs(c.ground-b.deck(b.length*t))<.003,b.name)
    if(t===.5)assert.ok(Math.abs(c.grade)<.00001)
    else assert.equal(Math.sign(c.grade),Math.sign(.5-t))
    const across={x:-b.s,y:0,z:b.c}
    for(const [h,expected] of [[.35,true],[1.33,true],[1.65,false]]){
      const a=deckPoint({x:c.x-6*across.x,y:h,z:c.z-6*across.z},c)
      assert.equal(throughCar(a,across,c,40)<6,expected,b.name)
    }
    const camera=new PerspectiveCamera(55,844/390,.03,1000)
    const graphics=Object.assign(Object.create(Graphics.prototype),{world,camera})
    graphics.lens({player:{car:c},cameraYaw:c.yaw,pitch:0,t:1,lineStart:0,vehicleView:'inside'})
    const eye=deckPoint(cabinEye(c,new Vector3()),c)
    assert.ok(eye.distanceTo(camera.position)<.001)
    assert.ok(Math.abs(camera.getWorldDirection(new Vector3()).y-Math.sin(c.grade))<.0001)
  }
})
test('При выходе, повторной посадке и загрузке над рекой герой остаётся на настиле',()=>{
  for(const b of spans){
    const g=explore({explore:{driving:true,car:carAt(b,.5)}})
    const p=g.player,top=b.deck(b.length*.5)
    assert.ok(Math.abs(p.ground-top)<.004,b.name)
    g.ride()
    assert.ok(!p.car,b.name)
    for(let i=0;i<60;i++)g.step(1/30,{})
    assert.ok(Math.abs(p.ground-top)<.004,b.name)
    assert.equal(g.nearCar?.owned,true,b.name)
    g.ride()
    for(let i=0;i<60;i++)g.step(1/30,{})
    assert.ok(p.car,b.name)
    assert.ok(Math.abs(p.ground-top)<.004,b.name)
    g.save()
    const saved=explore(g.runs)
    assert.ok(saved.player.car,b.name)
    assert.ok(Math.abs(saved.player.ground-top)<.004,b.name)
  }
})
test('Повреждения шин и стёкол на подъёме остаются в местных координатах кузова',async()=>{
  const {hurtCar}=await import('../src/vehicles/damage.js')
  const b=spans[0],car=carAt(b,.056)
  matchDeck(world,car)
  for(const [z,y] of [[-1.29,.34],[-.17,1.2]]){
    const a=deckPoint({x:car.x+.838*Math.cos(car.yaw)-z*Math.sin(car.yaw),y,
      z:car.z+.838*Math.sin(car.yaw)+z*Math.cos(car.yaw)},car)
    const result=hurtCar(car,a.x,a.z,7,'shot',a.y)
    assert.ok(Math.abs(result.y-y)<.0001)
    assert.ok(Math.abs(result.z-z)<.0001)
  }
  assert.equal(car.punctures,2)
  assert.equal(car.glassOut,2)
})
