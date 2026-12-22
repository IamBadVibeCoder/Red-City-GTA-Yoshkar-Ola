import {test} from 'node:test'
import assert from 'node:assert/strict'
import {Vector3,PerspectiveCamera} from 'three'
import {Run} from '../src/run.js'
import {Campaign,driverBeats} from '../src/story/driver.js'
import {feedMarks,liveLens,departFeed,insideCoach} from '../src/direct-feed.js'
import {transitDoors,transitLength} from '../src/life/transit-doors.js'
import {World,dist} from '../src/geo/index.js'
import {touchesCar} from '../src/vehicles/index.js'
import {throughCar} from '../src/ballistics.js'
import {lowCover,opponentStep} from '../src/fight-behavior.js'
import {shielding,clearView} from '../src/fighting.js'
import data from '../public/data/world.json' with {type:'json'}
import stage from '../src/render/direct-feed.json' with {type:'json'}
import props from '../src/vehicles/live-set.json' with {type:'json'}
import coach from '../src/vehicles/city-bus.json' with {type:'json'}

const world=new World(data)
const s=new Campaign()
while(s.goal?.id!=='d52-g1'&&!s.done){
  if(s.goal)s.complete()
  else s.next(s.dialogue.choice?0:undefined)
}
function arrive(){
  const g=new Run({world,mobile:true,settings:{quality:0,aim:true},hint(){},sound:{fx(){},speak(){},stopVoice(){}}})
  g.load(false,{story:{campaign:s.snapshot(),location:s.goal,driving:true,car:{x:s.goal.x,z:s.goal.z,yaw:-.189}}})
  g.step(1/30,{})
  return g
}
test('Direct Feed. Новый монтаж сохраняет старые реплики. Камера из UE видит говорящего и салон',()=>{
  const g=arrive()
  const bus=g.directFeed.bus
  assert.equal(g.nearCar,null)
  assert.ok(!bus.transit&&bus.parked)
  assert.equal(bus.routeNumber,'ЗАКАЗ')
  assert.equal(transitLength(bus),9.07)
  const camera=new PerspectiveCamera(50,16/9,.06,200)
  const expected=['liveWide','liveTable','liveExit']
  for(const [index,key] of expected.entries()){
    assert.equal(g.dialogue.id,'d52-live'+(index+1))
    assert.equal(g.dialogue.shot,key)
    assert.ok(liveLens(g,camera,.81,h=>2*Math.atan(Math.tan(h*Math.PI/360)/(16/9))*180/Math.PI,new Vector3()))
    camera.updateProjectionMatrix();camera.updateMatrixWorld()
    const pos=key==='liveWide'?bus:key==='liveTable'?insideCoach(bus,0,-3.352):feedMarks.radio
    const target=new Vector3(pos.x,key==='liveExit'?1.68:1.55,pos.z).project(camera)
    assert.ok(Math.abs(target.x)<.61&&Math.abs(target.y)<.64&&target.z>0&&target.z<1,JSON.stringify(target))
    g.action()
  }
  assert.equal(g.goal.id,'d52-g2')
  assert.equal(driverBeats.find(a=>a.id==='d52-l1').speaker,'Лида')
  const near=insideCoach(bus,4,0)
  const v={x:-Math.cos(bus.yaw),y:0,z:-Math.sin(bus.yaw)}
  assert.ok(throughCar({...near,y:2.012},v,bus,7)<3)
  assert.equal(throughCar({...near,y:3.38},v,bus,7),7)
  const flat=arrive()
  assert.equal(flat.directFeed.actors.length,3)
  assert.equal(flat.life.cars.filter(c=>c.production).length,1)
  assert.ok(flat.life.people.every(n=>n.evacuating||!touchesCar(flat.directFeed.bus,n.x,n.z,.23)))
})
test('Direct Feed. Выход из обоих проёмов без касания створок, оборудования, кузова и гаражей',t=>{
  for(const hz of [20,30,60,90]){
    const g=arrive()
    const d=g.directFeed,{actors,bus}=d
    for(let i=0;i<3;i++)g.action()
    g.combat={}
    let min=Infinity,wall=Infinity
    for(let i=0;i<20*hz;i++){
      g.t+=1/hz
      departFeed(g,1/hz)
      for(const a of actors){
        const {n}=a
        for(const b of actors)if(b!==a)min=Math.min(min,dist(n,b.n))
        if(n.inCar){
          const index=a.index-1
          const [z,width]=coach.vega.doors[index]
          assert.ok(Math.abs(z+transitDoors(bus)[index])<.001)
          if(a.right>.826){
            assert.ok(bus.doorsOpen)
            wall=Math.min(wall,width/2-Math.abs(a.along+z))
          }
          continue
        }
        assert.ok(!world.blocked(n.x,n.z,.322,n.ground)&&!g.fixtures.at(n.x,n.z,.266))
        assert.ok(!touchesCar(bus,n.x,n.z,.268),i+' / '+a.index)
      }
    }
    t.diagnostic(hz+' Hz, nearest actor '+min.toFixed(3)+' m, threshold to jamb '+wall.toFixed(3)+' m')
    assert.ok(min>.625)
    assert.ok(wall>.51)
    t.diagnostic('arrival '+JSON.stringify(actors.map(o=>[o.at,o.n.x,o.n.z,o.n.evacuating])))
    assert.ok(actors.every(o=>o.at===4&&!o.n.evacuating))
    assert.ok(!bus.doorsOpen)
  }
})
test('Direct Feed. Размеры переносных кофров совпадают с моделью. Разрушение и уход из укрытия',()=>{
  const g=arrive(),f=g.fixtures
  const boxes=[...f.objects.values()].filter(o=>o.kind==='equipment')
  assert.equal(boxes.length,3)
  const {p}=props.equipment
  const axis=i=>p.filter((_,k)=>k%3===i)
  const bounds=[0,1,2].map(i=>Math.max(...axis(i))-Math.min(...axis(i)))
  for(const [i,n] of [1.597,1.09,.928].entries())assert.ok(Math.abs(n-bounds[i])<.002)
  assert.ok(Object.values(stage.cases).every(([x,z])=>!world.blocked(stage.at[0]+x,stage.at[1]+z,.93)))
  const o=boxes[0]
  Object.assign(g.player,{car:null,x:o.x-o.sin*8,z:o.z+o.cos*8})
  const n={x:o.x+o.sin*2,z:o.z-o.cos*2,weapon:1,hp:79,serial:1,stayUntil:100,scanAt:100,next:1}
  g.enemies=[n]
  n.refuge=lowCover(g,n,()=>true,shielding,clearView)
  assert.equal(n.refuge?.prop?.id,o.id)
  assert.equal(f.at(o.x,o.z),o)
  f.damage(o,71,{x:o.sin,z:-o.cos},null,n)
  assert.ok(o.hp>0)
  f.damage(o,41,{x:o.sin,z:-o.cos},null,n)
  assert.ok(o.hp===0&&!f.at(o.x,o.z))
  opponentStep(g,n,.03,10,true,()=>true,shielding,clearView)
  assert.equal(n.refuge,null)
})
