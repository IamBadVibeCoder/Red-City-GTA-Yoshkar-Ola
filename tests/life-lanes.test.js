import {test} from 'node:test'
import assert from 'node:assert/strict'
import {World} from '../src/geo/index.js'
import {Life} from '../src/life/index.js'
import {assignLane,carriageway} from '../src/life/lanes.js'
import {drive,makeCar,collision} from '../src/life/traffic.js'
import {angle,gap,vehicleWidth} from '../src/life/math.js'
import {Fixtures} from '../src/destruction.js'
import {scanLanes} from '../tools/vehicles-lane-clearance.mjs'
import {approaches,approach} from '../tools/vehicles-lane-turns.mjs'
import data from '../public/data/world.json' with {type:'json'}

const dt=1/30

function grid(lanes,oneway,turn,continuation=false){
  const road={type:'primary',name:'А',p:[0,96,0,0,turn*96,0],width:3.35*lanes,lanes,oneway}
  const roads=[road]
  if(continuation)roads.push({...road,p:[0,0,0,-96]})
  const world=new World({bounds:[-180,-180,180,-180,180,180,-180,180],buildings:[],areas:[],roads})
  const life=new Life(world)
  const player=life.player={x:22,z:5,hidden:true}
  const s=world.segments[0]
  function add(side,t=12,v=9){
    const c=Object.assign(makeCar(life,s,t,1,1),{speed:v,priority:side>0?.96:.01,style:.98})
    assignLane(c,s,t,1)
    life.cars.push(c)
    return c
  }
  function update(){
    life.time+=dt
    for(const c of life.cars){
      const last={x:c.x,z:c.z,v:c.speed,yaw:c.yaw}
      drive(life,c,player,dt)
      assert.ok(gap(last,c)<=Math.max(Math.abs(c.speed),Math.abs(last.v))*dt+1e-4)
      assert.ok(Math.abs(angle(last.yaw-c.yaw))<=1.33*dt)
      for(const b of life.cars)if(c!==b)assert.ok(!collision(c,c,c.yaw,b))
    }
  }
  return {life,s,add,update,world}
}

test('На двух, трёх и четырёх полосах поворот начинается из крайней, без скачков через островок',()=>{
  for(const [lanes,one]of [[4,false],[2,true],[3,true],[4,true]]){
    for(const turn of [-1,1])for(const side of [-1,1]){
      const {world,s,add,update}=grid(lanes,one,turn)
      const car=add(side)
      const setup=carriageway(s),expected=turn===-1?setup.left:setup.right
      let aligned=false,indicated=0
      for(let i=0;i<30*18;i++){
        const speed=car.speed
        update()
        if(car.turn===turn)indicated++
        if(car.z>7&&car.z<10&&Math.abs(car.x-expected)<1.02)aligned=true
        assert.ok(speed-car.speed<.31,'неожиданное торможение')
        const nearest=world.nearest(car.x,car.z,30)
        assert.ok(nearest.d+vehicleWidth(car)*.5<s.r.width*.5+.11)
        if(car.x*turn>30)break
      }
      assert.ok(car.x*turn>30)
      assert.ok(aligned)
      assert.ok(indicated>=10)
    }
  }
})

test('Упущенная возможность перестроиться оставляет машину на прежнем направлении',()=>{
  const {life,s,add,update}=grid(2,true,1,true)
  const left=add(-1),right=add(1)
  left.speed=right.speed=11
  // Both drivers initially prefer the first exit, a right turn.
  life.random=()=>.99999
  update()
  // Adjacent cars must never both turn into the same outgoing lane.
  assert.equal(left.route.s.r.name,'А')
  assert.ok(left.route.s.b.z<0&&right.route.s.b.x>0)
  for(let i=0;i<30*14;i++)update()
  assert.ok(left.z<-18&&right.x>18)
})

test('Длинные многополосные подходы допускают поворот из обеих стартовых полос на реальной сети',()=>{
  const world=new World(data),fixtures=new Fixtures(world)
  const life=new Life(world,{fixture:(x,z,r)=>fixtures.at(x,z,r)})
  let count=0
  for(const site of approaches(world))for(const side of [-1,1])for(const van of [false,true]){
    const result=approach(life,fixtures,site,side,van)
    const id=result.road+' '+result.id+'→'+result.to
    assert.ok(result.exited,id+' не закончил поворот')
    assert.ok(result.aligned,id+' повернул не со своей полосы')
    assert.ok(result.first>13,id+' нет заблаговременного сигнала')
    assert.ok(result.slow<10,id+' резкая остановка')
    count++
  }
  assert.ok(count>=84)
})

test('Самосвал в крайней правой полосе не задевает отбойник на съезде с Вознесенского моста',()=>{
  const world=new World(data),fixtures=new Fixtures(world)
  const life=new Life(world,{fixture:(x,z,d)=>fixtures.at(x,z,d)})
  const player=life.player={x:850,z:-530,hidden:true},s=world.segments[18941]
  const c=Object.assign(makeCar(life,s,30,1,2),{model:'tipper',priority:.96,speed:9,style:.98})
  c.route.freight=2
  assignLane(c,s,30,1)
  life.cars=[c]
  for(let i=0;i<30*13;i++){
    life.time+=dt
    if(i%30===0)fixtures.refresh(c)
    const v=c.speed
    drive(life,c,player,dt)
    assert.ok(v-c.speed<=9*dt)
  }
  assert.ok(c.x>s.b.x+26)
})

test('Профиль улицы оставляет место фургону у всех фасадов и при сужении у 56А',()=>{
  const world=new World(data)
  const {probes,blocked,boundary}=scanLanes(world)
  assert.ok(probes>380000)
  assert.deepEqual(blocked,[])
  assert.ok(boundary.every(p=>p.z>=world.extent.bottom-1))
  const fixtures=new Fixtures(world),life=new Life(world,{fixture:(x,z,d)=>fixtures.at(x,z,d)})
  const routes=[[1037,64739,64740,64741,64742],
    [92883,92884,92885,92886,60806,60807,60808,60809,60810]]
  // Isolate the through movement on each real avenue. Side streets
  // would otherwise let a car turn out before reaching the test point.
  for(const ids of routes){
    const chain=ids.map(id=>({...world.segments[id]}))
    for(let i=1;i<chain.length;i++){
      const a=chain[i-1],b=chain[i]
      assert.equal(a.b,b.a)
      a.b=b.a={...a.b,links:[a,b]}
    }
    for(const dir of [-1,1])for(const priority of [.01,.98])for(const variant of [0,2]){
      const s=dir>0?chain[0]:chain.at(-1),end=dir>0?chain.at(-1):chain[0]
      const t=dir>0?Math.min(s.len*.35,12):Math.max(s.len*.65,s.len-12)
      life.reset()
      life.player={x:0,z:0,hidden:true}
      const c=Object.assign(makeCar(life,s,t,dir,variant),{priority,speed:9,style:.98})
      assignLane(c,s,t,dir)
      life.cars=[c]
      let done=false
      for(let i=0;i<30*58;i++){
        life.time+=dt
        if(i%30===0)fixtures.refresh(c)
        const v=c.speed
        drive(life,c,life.player,dt)
        assert.ok(v-c.speed<=9*dt)
        const reach=(c.x-end.a.x)*end.dx+(c.z-end.a.z)*end.dz
        const enough=Math.min(end.len*.3,8)
        if(dir>0?reach>enough:reach<end.len-enough){done=true;break}
      }
      assert.ok(done,s.r.name+' '+s.id+' → '+end.id)
    }
  }
})
