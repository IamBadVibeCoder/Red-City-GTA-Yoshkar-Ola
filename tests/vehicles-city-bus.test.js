import test from 'node:test'
import assert from 'node:assert/strict'
import * as T from 'three'
import {makeCar,poseCar,disposeCar,cabinEye,hurtCar,repairCar} from '../src/vehicles/index.js'
import {busModel,transitDoors} from '../src/life/transit-doors.js'
import {insideCar,vehicleLength,vehicleWidth} from '../src/life/math.js'
import {collision} from '../src/life/traffic.js'
import {Life} from '../src/life/index.js'
import {platformExchange,makePerson,updatePerson} from '../src/life/people.js'
import {World} from '../src/geo/index.js'
import geometry from '../src/vehicles/bus-catalog.js'
import {revs} from '../src/vehicles/revs.js'

const variants=[
  ['midCab',false,'22К',8.11,2.41,2],
  ['vector',false,'1К',7.645,2.445,3],
  ['stepCab',true,'22К',6.62,2.2,2],
  ['lineCab',true,'21К',6.088,2.2,1],
  ['vector',true,'2А',7.645,2.445,3],
  ['vega',true,'24-П',9.07,2.5,4],
  ['nefaz',false,'24-П',12.25,2.55,4],
]
function bus(shortBus,routeNumber){
  return {x:0,z:0,yaw:0,variant:4,transit:true,bus:true,shortBus,routeNumber,
    riders:[],speed:0,doorsOpen:true,next:{name:'Центр'},stopName:'Вокзал',hp:100}
}
function road(){
  return new World({
    bounds:[-100,-100,100,-100,100,100,-100,100],
    roads:[{p:[0,80,0,-80],drive:true,width:8,type:'primary'},
      {p:[3.5,80,3.5,-80],width:3,type:'footway'}],
    buildings:[],areas:[],lights:[],
  })
}

test('Each private and municipal engine drives the tachometer of a seized vehicle',()=>{
  for(const [name,short,route] of variants){
    const c={...bus(short,route),seized:true,driven:true,line:null}
    for(const velocity of [-1,0,1.3,5,12,16,19,23]){
      const {gear,rpm,hz}=revs(c,0,velocity)
      assert.ok(Number.isFinite(rpm)&&rpm>0&&rpm<3700,name+' rpm')
      assert.ok(Number.isFinite(hz)&&hz>0)
      assert.ok(velocity>0?gear>0:velocity<0?gear<0:gear===0)
    }
  }
})

test('Door openings, body dimensions, wheelbases, roof heights and body collision agree for each city bus',()=>{
  for(const [name,short,route,length,width,pages] of variants){
    const c=bus(short,route)
    assert.equal(busModel(c),name)
    assert.equal(vehicleLength(c),length)
    assert.equal(vehicleWidth(c),width)
    const shape=geometry[name],offset=transitDoors(c)
    assert.equal(shape.half*2,length)
    assert.equal(shape.side*2,width)
    assert.equal(shape.doors[0][0],-offset[0])
    assert.equal((shape.doors[1]||shape.doors[0])[0],-offset[1]||0)
    assert.equal(offset[1],offset[2])
    const model=makeCar(c)
    const d=model.userData.vehicle
    assert.equal(d.style,name)
    assert.equal(d.spec.span,shape.span)
    assert.equal(d.spec.wheel,shape.wheel)
    assert.equal(d.doors.pages.length,pages)
    assert.equal(d.detailed.userData.busModel,name)
    assert.ok(insideCar({x:width*.5-.001,z:length*.5-.001},c))
    assert.ok(collision(c,c,0,{...c,x:width-.001,z:length-.001}))
    assert.equal(collision(c,c,0,{...c,z:length+.003}),false)
    assert.ok(Math.max(...shape.p.filter((_,i)=>i%3===1))<3.36)
    assert.ok(!shape.p.some(x=>!Number.isFinite(x)))
    disposeCar(model)
  }
  for(const route of ['2а','3-П','6-П','7-П','10-П','3п'])assert.equal(busModel(bus(true,route)),'vector')
  assert.equal(busModel({...bus(false,'10'),bus:false}),'')
})

test('All passenger cameras look through the windscreen, boarding opens and closes both door sets',()=>{
  for(const [name,short,route] of variants){
    const c=bus(short,route)
    const model=makeCar(c),d=model.userData.vehicle
    const camera=new T.PerspectiveCamera()
    cabinEye(c,camera.position)
    model.updateMatrixWorld(true)
    camera.updateMatrixWorld()
    d.lod.update(camera)
    const start=d.doors.geometry.getAttribute('position').clone()
    const doorGlass=d.doors.panes.getAttribute('position'),closed=doorGlass.clone()
    assert.equal(doorGlass.count,d.doors.pages.length*4)
    for(let i=1;i<=9;i++)poseCar(model,c,i*.12,.34,true,750)
    assert.ok(d.cabin&&d.cabin.screen.transparent)
    assert.equal(d.cabin.busDoors.value,1)
    assert.equal(d.doors.value,1)
    assert.equal(d.doors.mesh.visible,false)
    const open=d.doors.geometry.getAttribute('position')
    for(const [index,leaf] of d.doors.pages.entries()){
      const moved=open.getZ(leaf.start)-start.getZ(leaf.start)
      assert.ok(Math.abs(moved-leaf.side*leaf.travel)<.00001)
      assert.ok(Math.abs(doorGlass.getZ(index*4)-closed.getZ(index*4)-moved)<.00001)
    }
    const at=cabinEye(c)
    model.updateMatrixWorld(true)
    for(const angle of [0,.068,-.068])for(const pitch of [0,.072,.118]){
      const ray=new T.Raycaster(at,new T.Vector3(Math.sin(angle),-Math.tan(pitch),-Math.cos(angle)).normalize(),.079,6.38)
      const hits=[]
      model.traverseVisible(o=>{if(o.isMesh&&!o.material.transparent)ray.intersectObject(o,false,hits)})
      assert.equal(hits.length,0,[name,angle,pitch,hits[0]?.distance].join('/'))
    }
    c.doorsOpen=false
    for(let i=10;i<17;i++)poseCar(model,c,i*.12,.34,true,750)
    assert.equal(d.cabin.busDoors.value,0)
    assert.equal(d.doors.value,0)
    hurtCar(c,0,-vehicleLength(c)/2,19)
    poseCar(model,c,2.1,1)
    assert.equal(d.cabin,null)
    assert.ok(d.doors.mesh.visible)
    repairCar(c)
    poseCar(model,c,2.23,.7)
    assert.equal(d.body.geometry,d.detailed)
    disposeCar(model)
  }
})

test('NPCs enter the right doors of each vehicle, a passenger exits on the pavement and the player can board',()=>{
  for(const [name,short,route] of variants){
    const c=bus(short,route)
    const life=new Life(road())
    const p=life.player={x:4,z:8,speed:0,yaw:0}
    const path=life.world.segments[1]
    life.cars.push(c)
    const [front,back]=transitDoors(c)
    const arrivals=[front,back].map((along,i)=>{
      const n=makePerson(life,path,80+along+(front===back?i*1.14:0),1,i)
      n.waiting={};n.x=3.54
      life.people.push(n)
      return n
    })
    platformExchange(life,c,p)
    if(front===back)assert.ok(arrivals[1].board.before===arrivals[0])
    for(const [i,n] of arrivals.entries()){
      assert.equal(n.board.bus,c)
      assert.equal(n.board.enter.z,-[front,back][i]||0,name)
      assert.ok(n.board.enter.x>1.5)
      for(let j=0;j<90&&!n.embarked;j++)updatePerson(life,n,p,1/30)
      assert.equal(n.embarked,true,name+' '+i)
      life.people=life.people.filter(p=>!p.embarked)
    }
    assert.equal(c.riders.length,2)
    life.people.length=0
    c.riders[0].stops=1
    c.riders[1].stops=4
    platformExchange(life,c,p)
    assert.equal(c.riders.length,1)
    assert.equal(life.people.length,1)
    const n=life.people[0]
    assert.equal(n.z,-back||0)
    assert.ok(n.x>1.5&&!insideCar(n,c,.34))
    life.people.length=0
    p.x=2.7
    p.z=-front
    assert.equal(life.board(p),c)
    const point=life.disembark(c)
    assert.ok(point&&point.x>1.64&&!insideCar(point,c,.4))
  }
})

test('Every bus door and a right-side exit are free at each scheduled platform',async()=>{
  const [{readRoute,wireAnchor,publicLines},{boardingPoint,ride},{readFileSync}]=await Promise.all([
    import('../src/life/transit.js'),import('../tools/vehicles-transit.mjs'),import('node:fs')])
  const read=url=>JSON.parse(readFileSync(new URL(url,import.meta.url)))
  const w=new World(read('../public/data/world.json'))
  const routes=[...read('../src/life/bus-lines.json'),...read('../src/life/shuttle-lines.json')]
  const life=new Life(w)
  let count=0
  for(const raw of routes){
    const line=readRoute(raw)
    for(const compact of ['24-П','1К','21К','22К'].includes(raw.ref)?[true,false]:[true])for(const stop of line.stops){
      const car={...bus(compact,raw.ref),...wireAnchor(w,line,stop.at)}
      life.cars[0]=car
      const info=raw.ref+' '+stop.name+' '+busModel(car)
      const sin=Math.sin(car.yaw),cos=Math.cos(car.yaw)
      for(const d of new Set(transitDoors(car))){
        const x=car.x+sin*d+1.91*cos,z=car.z-cos*d+1.91*sin
        assert.ok(!w.blocked(x,z,.41),info+' '+d)
      }
      const q=boardingPoint(w,line,stop)
      assert.ok(q&&life.nearTransit(q)===car,info)
      const e=life.disembark(car)
      assert.ok(e&&(e.x-car.x)*cos+(e.z-car.z)*sin>1.6&&!insideCar(e,car,.4),info)
      count++
    }
  }
  assert.equal(count,885)
  // 22К turns off Lebedeva with a motorcycle on the driver's left.
  // Previously both stood still until a forced exit in the live lane.
  const reverse=publicLines[19]
  const stop=reverse.stops.find(s=>s.name==='Микрорайон Нагорный')
  const result=ride(w,reverse,stop,{assigned:true,large:true,rain:1,audit:true})
  assert.equal(result.metrics.model,'midCab')
  assert.equal(result.result,'arrived')
  assert.equal(result.collisions+result.metrics.motor+result.metrics.walkers,0)
  assert.ok(result.metrics.jam<12)
})
