import {test} from 'node:test'
import assert from 'node:assert/strict'
import {World} from '../src/geo/index.js'
import {Life} from '../src/life/index.js'
import {makeCar,drive,collision} from '../src/life/traffic.js'
import {approachBox,boxAt,gated,joinTraffic,junctionRoom} from '../src/life/junction.js'
import {sweptBrake} from '../src/life/road-space.js'
import {vehicleLength,vehicleWidth,gap} from '../src/life/math.js'

const dt=1/30

function grid(roads,lights=[]){
  const world=new World({bounds:[-400,-400,400,-400,400,400,-400,400],buildings:[],areas:[],lights,roads})
  const life=new Life(world)
  const p=life.player={x:32,z:0,speed:0,yaw:0}
  life.refreshAt=Infinity
  function add(x,z,v,more={}){
    const c=Object.assign(makeCar(life,world.segments[0],325-z,v<0?-1:1,more.variant??0,more.parked),
      {x,z,speed:Math.abs(v),...more})
    life.cars.push(c)
    return c
  }
  function step(){
    life.time+=dt
    for(const c of life.cars){
      const before={x:c.x,z:c.z,speed:c.speed}
      drive(life,c,p,dt)
      assert.ok(gap(before,c)<=Math.max(Math.abs(c.speed),Math.abs(before.speed))*dt+.0001,'Перемещение больше пройденного пути')
    }
    for(let i=0;i<life.cars.length;i++)for(let j=i+1;j<life.cars.length;j++){
      const a=life.cars[i],b=life.cars[j]
      assert.ok(!collision(a,a,a.yaw,b),'Автомобили пересеклись')
    }
  }
  return {life,p,world,add,step}
}
const lane=(width=10,lights=[])=>grid([{type:'primary',width,p:[0,325,0,-325]}],lights)
const intersection=()=>grid([
  {type:'primary',name:'А',width:10,p:[0,325,0,0,0,-325]},
  {type:'primary',name:'Б',width:8,p:[-240,0,0,0,240,0]},
])

test('Очередь ждёт красного сигнала, трогается с задержкой водителя, затем по одному',()=>{
  const {life,add,step}=lane(10,[{x:0,z:0}])
  life.time=15.01
  const cars=Array.from({length:6},(_,i)=>add(2.1,14+i*10,i*1.7))
  for(let i=0;i<850;i++){
    step()
    if(life.time<32)assert.ok(cars[0].z>5)
    if(life.time>31.8)for(const c of cars)if(c.speed>.21&&!c.go)c.go=life.time
  }
  assert.ok(cars[0].go>32.14&&cars[0].go<32.97)
  assert.ok(cars[5].go<39)
  for(let i=1;i<cars.length;i++)assert.ok(cars[i].go-cars[i-1].go>.31)
})

test('При занятом выезде водитель сохраняет свободным поперечный проезд',()=>{
  const {life,world,add,step}=intersection()
  life.random=()=>.96
  const a=add(2.1,30,9),b=add(2.1,-9.2,0,{driven:true})
  for(let i=0;i<340;i++){
    step()
    assert.ok(a.z-vehicleLength(a)*.5>4)
  }
  assert.equal(a.speed,0)
  assert.equal(a.route.box.half,4)
  assert.ok(approachBox(life,a)<Infinity)
  Object.assign(b,makeCar(life,world.segments[1],9.2,1,0),{speed:0,driven:false})
  for(let i=0;i<200;i++)step()
  assert.ok(a.z< -20)
})

test('Перед левым поворотом водитель пропускает встречного. Машина не появляется посреди перекрёстка',()=>{
  const {life,world,add}=intersection()
  const [s,,next]=world.segments
  const a=add(2.1,16,6)
  a.route.box=boxAt(s,1,next,-1,{x:0,z:2},-1)
  const b=add(-2.1,-18,-9)
  assert.ok(approachBox(life,a)>0&&approachBox(life,a)<10)
  b.z=6
  assert.equal(approachBox(life,a),Infinity)
  assert.equal(joinTraffic(life,a,s,s.len-3,1),false)
  assert.ok(joinTraffic(life,a,s,s.len-8,1))
  assert.ok(a.speed<4)
})

test('При поперечном движении заранее замечают задний угол фургона, свободный соседний ряд не тормозит',()=>{
  const {add}=lane()
  const a=add(2.1,16,10),b=add(9.4,1,5,{variant:2,model:'bread',yaw:-Math.PI/2})
  assert.ok(sweptBrake(a,b,15,7.3,0,b.speed)<-1)
  assert.equal(sweptBrake(a,b,15,-8,0,b.speed),Infinity)
  b.yaw=a.yaw
  assert.equal(sweptBrake(a,b,15,3.8,1,0),Infinity)
  assert.equal(sweptBrake(a,b,7,0,1,13),Infinity)
})

test('У стоящей машины водитель перестраивается, показывает оба манёвра и возвращается на свою полосу',()=>{
  for(const width of [5.5,6.8,8,10,14])for(const wreck of [false,true]){
    const {add,step}=lane(width)
    const offset=Math.min(width/4,2.1)
    const c=add(offset,35,9),b=add(2.4,0,0,{parked:true,hp:wreck?0:100})
    const signals=new Set()
    let along=false
    for(let i=0;i<500;i++){
      step()
      if(c.turn)signals.add(c.turn)
      if(Math.abs(c.z)<2){
        assert.ok(Math.abs(c.x-b.x)>1.95)
        along=true
      }
      assert.ok(Math.abs(c.x)+vehicleWidth(c)*.5<=width/2+.02)
      if(c.z< -32)break
    }
    assert.ok(along&&c.z< -30&&Math.abs(c.x-offset)<.25)
    assert.equal(signals.size,2)
    assert.equal(c.turn,0)
    assert.equal(b.z,0)
  }
})

test('При объезде на двухполосной улице водитель сначала пропускает встречную машину',()=>{
  const {add,step}=lane(8)
  const c=add(2,35,9)
  add(1.4,0,0,{parked:true})
  const b=add(-2,-40,-13)
  let crossed=false,slow=false
  for(let i=0;i<490;i++){
    step()
    if(c.x<.18){
      crossed=true
      assert.ok(b.z>c.z+4.4)
    }
    if(c.speed<3)slow=true
    if(c.z< -30)break
  }
  assert.ok(crossed&&slow&&c.z< -30)
})

test('На закрытом проезде водитель тормозит заранее и продолжает путь только после освобождения',()=>{
  const {life,add,step}=lane(8)
  const c=add(2,32,8)
  const barrier={kind:'barrier',x:2,z:0,hp:30}
  life.hooks.fixture=(x,z,r)=>Math.abs(x-2)<r+2&&Math.abs(z)<r+.11&&barrier.hp>0?barrier:null
  const s={a:{x:2,z:4},dx:0,dz:-1,len:50,r:{type:'service'}}
  assert.ok(gated(life,s))
  for(let i=0;i<285;i++)step()
  assert.ok(c.z>3&&c.speed<.1)
  barrier.hp=0
  assert.equal(gated(life,s),false)
  for(let i=0;i<240;i++)step()
  assert.ok(c.z< -24)
})

test('Машины в узком месте расходятся задним ходом со сдвигом вправо без скачка между полосами',()=>{
  for(const w of [5.5,6.8,8,10]){
    const {add,step}=lane(w)
    const a=add(.14,2.4,0),b=add(-.12,-2.4,-.01,{speed:0})
    let reversed=false
    for(let i=0;i<540;i++){
      step()
      if(a.speed<-.6&&b.speed<-.6)reversed=true
      for(const c of [a,b])assert.ok(Math.abs(c.x)+vehicleWidth(c)*.5<w/2)
      if(a.z< -15&&b.z>15)break
    }
    assert.ok(reversed&&a.z< -15&&b.z>15)
  }
})

test('Манёвр разъезда не сдвигает машину игрока или пешехода за багажником',()=>{
  const {life,add,step}=lane(6.6)
  const a=add(.14,2.4,0),b=add(-.12,-2.4,-.01,{driven:true,speed:0})
  const n={x:a.x,z:a.z+2.9,yaw:0,speed:0,hp:100}
  life.people.push(n)
  for(let i=0;i<220;i++)step()
  assert.ok(!a.manoeuvre&&!b.manoeuvre)
  assert.deepEqual([a.z,b.z,n.z],[2.4,-2.4,5.3])
})

test('Приближение наряда с сиреной оставляет коридор. После его проезда водитель возвращается в ряд',()=>{
  for(const width of [10,12,14]){
    const {add,step}=lane(width)
    const c=add(2.1,4,8),s=add(1.4,40,16,{driven:true,police:true,siren:true})
    let clear=false,indicated=false
    for(let i=0;i<400;i++){
      step()
      if(c.turn>0&&s.z>c.z)indicated=true
      if(Math.abs(s.z-c.z)<3){
        clear=true
        assert.ok(c.x-s.x>2&&c.speed<4)
      }
      assert.ok(c.x+vehicleWidth(c)*.5<=width*.5)
      s.z-=s.speed*dt
    }
    assert.ok(indicated&&clear&&!c.weave)
    assert.ok(Math.abs(c.x-2.1)<.25&&c.speed>6)
  }
})

test('Начало поворота у двери поперечной машины не запирает оба ряда',()=>{
  const {life,p,add,step}=intersection()
  const a=add(0,0,0,{model:'importExtra'}),b=add(-3.18,.22,0,{model:'retro',yaw:1.5})
  const goal={x:.4,z:-2.49,turn:1,limit:4}
  a.route.points.unshift(goal)
  assert.ok(!collision(a,a,a.yaw,b))
  junctionRoom(life,a,goal,p)
  assert.ok(a.manoeuvre,'Есть пространство вдоль левого борта')
  assert.equal(a.manoeuvre.dir,1)
  for(let i=0;i<60;i++)step()
  assert.ok(a.z< -1.4)
})

test('В тупиковом кармане водитель заканчивает поворот, даже когда конечная точка ещё за плечом',()=>{
  const {add,step}=grid([{type:'service',width:6,p:[0,325,0,-325]}])
  const c=add(2,0,4.7,{yaw:-.354})
  const goal={x:22,z:-3.2,limit:0}
  Object.assign(c.route,{end:true,points:[goal]})
  step()
  assert.ok(!c.parked)
  for(let i=0;i<500&&!c.parked;i++)step()
  assert.ok(c.parked)
  assert.ok(gap(c,goal)<1.7,'До тупика '+gap(c,goal))
})

test('Медленный патруль за очередью не вынуждает грузовик ехать шагом до следующего посёлка',()=>{
  const {add,step}=grid([{type:'trunk',width:6.7,oneway:true,p:[0,325,0,-325]}])
  const lead=add(0,0,8,{variant:2})
  const police=add(0,17,3,{driven:true,police:true,siren:true})
  let first=Infinity
  for(let i=0;i<357;i++){
    step()
    police.z=lead.z+17
    if(i<130)first=Math.min(first,lead.speed)
  }
  assert.ok(first<4)
  assert.ok(lead.speed>6.8&&lead.z< -56)
  assert.ok(Math.abs(lead.x)+vehicleWidth(lead)*.5<3.35)
})
