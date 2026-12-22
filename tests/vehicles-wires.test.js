import test from 'node:test'
import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import {World} from '../src/geo/index.js'
import {Life} from '../src/life/index.js'
import {serviceWorld,transitLines,wireAnchor} from '../src/life/transit.js'
import {makeCar,poseCar,disposeCar} from '../src/vehicles/index.js'
import {contactHeight,trolleyWires} from '../src/vehicles/wires.js'
import {deckLocal,roadPose} from '../src/vehicles/deck.js'
import {collectorTip} from '../src/vehicles/collectors.js'

const world=new World(JSON.parse(readFileSync(new URL('../public/data/world.json',import.meta.url))))
const line=transitLines.find(l=>l.ref==='10')
function spans(p){
  const cables=[]
  const batch={quad(color,a,b,c,d){
    if(a[1]!==b[1]||Math.hypot(a[0]-b[0],a[2]-b[2])>.033)return
    const x=(a[0]+b[0])*.5,z=(a[2]+b[2])*.5
    cables.push({x,z,dx:(c[0]+d[0])*.5-x,dz:(c[2]+d[2])*.5-z})
  },box(){},strip(color,x,z,a,b,r,y){
    if(y===contactHeight)cables.push({x,z,dx:a-x,dz:b-z})
  }}
  for(const s of world.near(p.x,p.z,37,'segments'))trolleyWires({world,use:()=>batch},s)
  return cables
}
function error(cables,x,z){
  let d=Infinity
  for(const c of cables){
    const t=Math.max(0,Math.min(1,((x-c.x)*c.dx+(z-c.z)*c.dz)/(c.dx*c.dx+c.dz*c.dz||1)))
    d=Math.min(d,Math.hypot(x-c.x-t*c.dx,z-c.z-t*c.dz))
  }
  return d
}

test('Видимые на Патриаршей штанги касаются той же пары проводов, что построена в плитке карты',()=>{
  const life=new Life(world,{quality:0})
  life.serviceLines=[line]
  const p={x:1177.4,z:-414.5,speed:0,yaw:0}
  life.update(1/30,p)
  const bus=life.cars.find(c=>c.transit)
  assert.ok(bus)
  assert.equal(serviceWorld(bus),world)
  const model=makeCar(bus)
  const data=model.userData.vehicle
  assert.ok(data.collectors)
  assert.ok(data.collectors.shape.index.count<=300)
  let checked=0
  for(let i=1;i<=18*30;i++){
    life.update(1/30,p)
    poseCar(model,bus,i/30)
    if(i%30)continue
    const wires=spans(bus)
    for(const tip of data.collectors.tips){
      assert.ok(Number.isFinite(tip.score))
      const point=deckLocal({...tip},bus)
      const x=bus.x+point.x*Math.cos(bus.yaw)-point.z*Math.sin(bus.yaw)
      const z=bus.z+point.z*Math.cos(bus.yaw)+point.x*Math.sin(bus.yaw)
      const d=error(wires,x,z)
      assert.ok(d<.028,'Промах по проводу '+d+' м')
      assert.ok(Math.abs(point.y+(bus.ground||0)+model.position.y+.034-contactHeight-tip.rise)<.001)
      ++checked
    }
    assert.ok(data.collectors.pos.array.every(Number.isFinite))
  }
  assert.equal(checked,36)
  let freed=false
  data.collectors.shape.addEventListener('dispose',()=>{freed=true})
  disposeCar(model)
  assert.ok(freed)
})

test('Обе головки следуют по проводам при смещении троллейбуса от тротуара',()=>{
  for(const route of transitLines){
    const stop=route.stops[Math.floor(route.stops.length*.57)]
    const at=stop.at
    const base=wireAnchor(world,route,at)
    const strips=spans(base)
    for(const side of [-1,1]){
      const pivot={x:side*.264,y:3.22,z:-.58}
      const tip={}
      for(let i=0;i<32;i++){
        const d=(i-16)*.06
        const c={...base,x:base.x+d*Math.cos(base.yaw),z:base.z+d*Math.sin(base.yaw),at,line:route}
        roadPose(world,c)
        collectorTip(world,c,side,pivot,tip,1/30)
        assert.ok(Number.isFinite(tip.score))
        const dist=error(strips,tip.wireX,tip.wireZ)
        assert.ok(dist<.028,route.ref+' '+stop.name+' '+dist)
        const length=Math.hypot(tip.x-pivot.x,tip.y-pivot.y,tip.z-pivot.z)
        assert.ok(Math.abs(length-6.644)<.01)
      }
    }
  }
})

test('У дизельного автобуса нет штанг, у троллейбуса между уровнями сохраняется одна пара',()=>{
  const car={x:0,z:0,yaw:0,hp:100,variant:4,transit:true,routeNumber:'2А',bus:true,shortBus:true}
  const a=makeCar(car)
  assert.equal(a.userData.vehicle.collectors,null)
  disposeCar(a)
  const b=makeCar({...car,bus:false,routeNumber:'М11'})
  const {lod,collectors}=b.userData.vehicle
  const contains=o=>o.children.some(mesh=>mesh.geometry===collectors.shape)
  assert.equal(contains(lod.levels[0].object),true)
  assert.equal(contains(lod.levels[1].object),true)
  assert.equal(contains(lod.levels[2].object),false)
  disposeCar(b)
})

test('Подвески обоих мостов заканчиваются точно на поднятых проводах встречных и попутных линий',async()=>{
  const {bridgePosts}=await import('../src/geo/bridge-posts.js')
  const {contactDrops}=await import('../src/vehicles/wires.js')
  const posts=bridgePosts(world)
  let checked=0
  for(const a of posts){
    if(!a.crossWire||a.side>0)continue
    const b=posts.find(o=>o!==a&&a.crossWire===o.crossWire)
    const deck=world.sites.roadBridges[a.bridgeLamp]
    const drops=contactDrops(world,a,b)
    assert.equal(drops.length,4)
    const wires=[]
    const batch={quad(color,a,b,c,d){
      // The centre of each vertical edge is the collector's contact.
      if(a[0]!==d[0]||a[2]!==d[2])return
      wires.push({x:a[0],y:(a[1]+d[1])*.5,z:a[2],dx:b[0]-a[0],dy:b[1]-a[1],dz:b[2]-a[2]})
    },box(){},strip(){}}
    for(const s of world.near(a.x,a.z,59,'segments'))trolleyWires({world,use:()=>batch},s)
    for(const p of drops){
      const onWire=wires.some(w=>{
        const t=Math.max(0,Math.min(1,((p.x-w.x)*w.dx+(p.z-w.z)*w.dz)/(w.dx*w.dx+w.dz*w.dz||1)))
        return Math.hypot(w.x+t*w.dx-p.x,w.y+t*w.dy-p.y,w.z+t*w.dz-p.z)<.00001
      })
      assert.ok(onWire,a.crossWire)
      assert.ok(p.y<deck.height(p.x,p.z)+5.43+1.01*Math.pow(2*p.t-1,4))
    }
    checked+=drops.length
  }
  assert.equal(checked,32)
})
