import test from 'node:test'
import assert from 'node:assert/strict'
import {Euler,Vector3} from 'three'
import {throughCar} from '../src/ballistics.js'
import {matchDeck,deckPoint,deckLocal,roadPose} from '../src/vehicles/deck.js'
import {wireProfile,contactHeight} from '../src/vehicles/wires.js'
import {specFor} from '../src/vehicles/handling.js'
import {hurtCar} from '../src/vehicles/damage.js'
import {vehicleWidth} from '../src/life/math.js'
import {followDeck} from '../src/life/river-pursuit.js'

// Exercise a known plane independently from the authored bridges. The
// height at a wheel is measured from the road, not from car.ground.
const near=(a,b,tol=1e-7)=>assert.ok(Math.abs(a-b)<tol,a+' vs '+b)
const road={height:(x,z)=>1.15+x*.017-z*.026}
const world={roadDeck:(x,z)=>Math.abs(x)<20&&Math.abs(z)<40?road:null,
  walkSpan:(x,z)=>world.roadDeck(x,z)?.height(x,z)||0}
const bodies=[
  {variant:0,cab:true},{variant:0,model:'executive'},{variant:1,model:'touring'},{variant:2,model:'bread'},
  {variant:2,model:'tipper'},{variant:3,police:true},{variant:4,transit:true},
  {variant:4,transit:true,bus:true,shortBus:true,routeNumber:'2А'}
]

test('Все колеи стоят на плоскости проезда с уклоном вдоль и поперёк моста',()=>{
  for(const body of bodies)for(const yaw of [0,.38,1.56,2.14,3.14159,-1.57]){
    const c={...body,x:2,z:-3,yaw}
    roadPose(world,c)
    near(c.ground,road.height(c.x,c.z))
    const spec=specFor(c),half=vehicleWidth(c)*.5-.343*spec.wheel
    const angles=new Euler(c.grade,-yaw,c.crossfall,'YXZ')
    for(const z of spec.axles||[-spec.span*.5,spec.span*.5]){
      for(const x of [-half,half]){
        const v=new Vector3(x,0,z).applyEuler(angles)
        near(v.y+c.ground,road.height(v.x+c.x,v.z+c.z),.00027)
      }
    }
    const p=new Vector3(.7,1.28,-2.14)
    const actual=p.clone().applyEuler(angles).add(new Vector3(c.x,c.ground,c.z))
    const seat=p.clone().applyAxisAngle(new Vector3(0,1,0),-yaw)
    seat.x+=c.x;seat.z+=c.z
    near(deckPoint(seat,c).distanceTo(actual),0)
    near(deckLocal(deckLocal(p.clone(),c),c,true).distanceTo(p),0)
  }
})

test('У патруля после спуска сбрасываются наклон и высота, дальняя дорога не вызывает замеры колёс',()=>{
  const c={x:1,z:0,yaw:0,variant:3}
  followDeck(world,c)
  assert.ok(c.ground>1&&c.grade>0&&c.crossfall>0)
  c.z=71
  followDeck(world,c)
  assert.deepEqual([c.ground,c.grade,c.crossfall],[0,0,0])
  roadPose({...world,walkSpan:()=>assert.fail('Колёса за границей моста')},c)
})

test('Урон и баллистика соответствуют поднятому правому борту',()=>{
  for(const yaw of [0,1.57,-1,2.4]){
    const c={x:1,z:0,yaw,hp:100,variant:0}
    matchDeck(world,c)
    const angles=new Euler(c.grade,-yaw,c.crossfall,'YXZ')
    const pos=new Vector3(.905,.52,-1.29).applyEuler(angles).add(new Vector3(c.x,c.ground,c.z))
    const dir=new Vector3(-1,0,0).applyEuler(angles)
    const from=pos.clone().addScaledVector(dir,-2)
    near(throughCar(from,dir,c,10),2,.046)
    hurtCar(c,pos.x,pos.z,3,'shot',pos.y)
    const dent=c.dents[0]
    near(dent.x,.905)
    near(dent.y,.52)
    near(dent.z,-1.29)
    assert.equal(c.punctures,2)
  }
})

test('Продольная дуга для общей секции проводов хранится один раз',()=>{
  const b={height:(x,z)=>.84*(1-z*z/(33*33))}
  const here={roadDeck:(x,z)=>Math.abs(z)<34?b:null},a={x:1,z:-33},end={x:1,z:33}
  const path=wireProfile(here,a,end)
  assert.ok(path.length>10)
  assert.equal(wireProfile(here,a,end),path)
  for(const p of path)near(contactHeight+p.h-b.height(p.x,p.z),contactHeight)
  assert.equal(wireProfile(here,{x:1,z:46},{x:1,z:94}),null)
})
