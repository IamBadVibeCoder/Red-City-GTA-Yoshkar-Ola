import { test } from 'node:test'
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { World } from '../src/geo/index.js'
import { Life } from '../src/life/index.js'
import { makePerson } from '../src/life/people.js'
import { insideCar, gap } from '../src/life/math.js'
import { canPlaceStand, parkingSpace, ridingZone, scooterLane, walkingPace, topPace } from '../src/life/scooter-map.js'
import { blankScooter, link } from '../src/life/scooter-motion.js'
import { giveWay } from '../src/life/yield.js'
import { twoWheel } from '../src/life/two-wheel.js'

const dt=1/30
const walk={type:'footway',width:3,p:[0,80,0,-80]}
const road={type:'residential',name:'проезд',width:7.6,drive:true,p:[-900,0,900,0]}

function setup(roads=[walk,road],hooks={},lights=[]){
  const world=new World({
    bounds:[-1000,-1000,1000,-1000,1000,1000,-1000,1000],
    buildings:[],areas:[],lights,roads:structuredClone(roads),
  })
  const life=new Life(world,hooks)
  life.refreshAt=Infinity
  const p=life.player={x:0,z:13,yaw:0,speed:0,hp:100,ground:0}
  const tick=(input={gas:1})=>{
    if(p.scooter)life.rideScooter(p,input,dt)
    life.update(dt,p)
  }
  const mount=(model='go')=>{
    const unit=blankScooter(p,1,model)
    life.scooters.push(unit)
    assert.equal(life.nearScooter(p),unit)
    assert.equal(life.takeScooter(p),true)
    return unit
  }
  const rider=(model='go')=>{
    const a=world.segments[0]
    const n=makePerson(life,a,66,1,2)
    n.walk=scooterLane(world,a,66,1)
    n.x=n.walk.offset
    const unit=blankScooter(n,4,model)
    link(unit,n,ridingZone(world,unit))
    unit.ai={cruise:4.7}
    unit.speed=3
    life.scooters.push(unit)
    life.people.push(n)
    return unit
  }
  return {world,life,p,tick,mount,rider}
}

test('На всех двухколёсных моделях можно пятиться шагом со свежего нажатия после торможения',()=>{
  for(const model of Object.keys(twoWheel))for(const fps of [20,30,60,120]){
    const {life,p,mount}=setup()
    const s=mount(model)
    const run=(seconds,input)=>{
      for(let i=0;i<seconds*fps;i++){
        life.time+=1/fps
        assert.equal(life.rideScooter(p,input,1/fps),0)
      }
    }
    run(1,{gas:1})
    assert.ok(p.speed>2)
    run(3,{gas:-1})
    assert.equal(p.speed,0)
    run(.5,{})
    const at=p.z,roll=s.roll,crank=s.crank
    run(2,{gas:-1})
    assert.ok(p.speed>=-1.3&&p.speed<-.8,model)
    assert.ok(p.z-at>1.5&&p.z-at<2.6)
    assert.ok(Math.abs((p.z-at)+(s.roll-roll))<.04)
    assert.equal(s.crank,crank)
    assert.equal(s.pushing,1)
    run(.5,{gas:-1,steer:1})
    assert.ok(p.yaw<0)
    run(.5,{gas:-1,handbrake:true})
    assert.equal(p.speed,0)
    run(.5,{gas:-1})
    assert.equal(p.speed,0)
    run(.5,{})
    assert.equal(s.pushing,0)
    run(.5,{gas:-1})
    assert.ok(p.speed<0)
    run(.5,{pedalStop:true})
    assert.equal(p.speed,0)
    run(1,{gas:-1})
    run(.5,{})
    assert.equal(p.speed,0)
    assert.ok(life.leaveScooter(p))
  }
})

test('Заднее колесо упирается в ограду, машину или пешехода, после чего можно отъехать вперёд',()=>{
  for(const model of ['go','trail','road'])for(const kind of ['post','car','person']){
    const {life,p,mount}=setup()
    const s=mount(model)
    if(kind==='post')life.hooks.fixture=(x,z,r)=>z+r>=15
    if(kind==='car')life.cars.push({x:0,z:17.21,yaw:0,parked:true,variant:0,speed:0})
    if(kind==='person')life.people.push({x:0,z:15,hp:100})
    for(let i=0;i<120;i++)life.rideScooter(p,{gas:-1},dt)
    assert.ok(p.z>13.4&&p.z+twoWheel[model].nose<=14.8,model+' '+kind)
    assert.equal(p.speed,0)
    assert.equal(p.scooter,s)
    assert.equal(p.hp,100)
    const at=p.z
    for(let i=0;i<30;i++)life.rideScooter(p,{gas:1},dt)
    assert.ok(p.z<at-.6)
  }
})

test('A player keeps riding across the road and can stop and leave the scooter',()=>{
  const {p,life,tick,mount}=setup()
  const s=mount()
  let riding=0,passed=false
  for(let i=0;i<250;i++){
    tick()
    assert.equal(s.speed,p.speed)
    assert.equal(s.yaw,p.yaw)
    assert.equal(gap(p,s),0)
    if(Math.abs(s.z)<3.5){
      riding++
      assert.equal(s.walking,false)
      assert.ok(s.speed>5)
      assert.equal(s.mount,1)
      if(!passed){
        passed=true
        assert.equal(life.leaveScooter(p),false)
      }
    }
  }
  assert.ok(riding>=22&&s.z< -12)
  assert.equal(s.walking,false)
  assert.equal(s.speed*3.6,32)
  assert.equal(life.leaveScooter(p),false)
  for(let i=0;i<35;i++)tick({handbrake:true})
  assert.equal(life.leaveScooter(p),true)
  assert.ok(s.parked&&!s.rider&&!p.scooter&&gap(s,p)>.72)
  for(let i=0;i<22;i++)tick({})
  assert.equal(life.nearScooter(p),s)
})

test('Manual riding and parking ignore zebra, sidewalk, school and park limits across reloads',()=>{
  for(const name of ['набережная Брюгге','бульвар Чавайна','Патриаршая площадь','школа № 1']){
    for(const [model,tune] of Object.entries(twoWheel)){
      // A motorbike passes the old 80 m end of the test path during
      // this run. Keep the entire speed trial on the named pavement.
      const {life,p,mount,tick,world}=setup([{...walk,name,p:[0,80,0,-300]},road],{},[{x:0,z:0}])
      Object.assign(p,{z:0})
      const s=mount(model)
      assert.equal(s.mount,1)
      assert.equal(life.leaveScooter(p),true)
      assert.ok(s.parked)
      for(let i=0;i<15;i++)tick({})
      assert.ok(life.takeScooter(p,s))
      const saved=life.saveScooter(p)
      life.reset()
      // Only test the road rules here. A fresh civilian car can otherwise
      // randomly ram the player on the crossing during the speed trial.
      life.refreshAt=Infinity
      assert.ok(life.restoreScooter(p,saved))
      const r=p.scooter
      assert.equal(r.mount,1)
      assert.equal(r.walking,false)
      assert.ok(!parkingSpace(life,{...s,x:0,z:0},r))
      if(model==='go')assert.ok(ridingZone(world,r).walking)
      for(let i=0;i<225;i++)tick()
      assert.equal(r.mount,1,name+' '+model+' '+r.z)
      assert.ok(r.speed>tune.limit*.94,model+' '+r.speed)
      assert.ok(!life.wanted&&!life.inspection&&!life.pending)
    }
  }
})

test('All six two-wheel models have separate controls and serialise only a trusted stopped pose',()=>{
  const speeds=new Set()
  for(const [model,entry] of Object.entries(twoWheel)){
    const {life,p,mount,tick}=setup([road])
    Object.assign(p,{x:20,z:0,yaw:Math.PI*.5})
    const s=mount(model)
    for(let i=0;i<10*30;i++)tick()
    assert.ok(s.speed>entry.limit*.956&&s.speed<=entry.limit)
    assert.equal(s.kind,entry.kind)
    speeds.add(s.speed.toFixed(2))
    if(s.kind==='bicycle')assert.ok(s.crank>0)
    const saved=JSON.parse(JSON.stringify(life.saveScooter(p)))
    assert.deepEqual(Object.keys(saved).sort(),['ground','model','x','yaw','z'])
    life.reset()
    assert.ok(!p.scooter)
    assert.equal(life.restoreScooter(p,{...saved,model:'constructor'}),false)
    assert.equal(life.restoreScooter(p,{...saved,x:NaN}),false)
    assert.equal(life.restoreScooter(p,{...saved,x:saved.x+76}),false)
    assert.equal(life.restoreScooter(p,saved),true)
    assert.equal(p.speed,0)
    assert.equal(p.scooter.rider,p)
    assert.equal(p.scooter.model,model)
    assert.equal(life.restoreScooter(p,saved),false)
    assert.equal(life.scooters.length,1)
  }
  assert.equal(speeds.size,6)
})

test('Sharp impact on a narrow post throws the rider once and leaves the unit on the street',()=>{
  for(const model of ['go','trail','road']){
    let hp=100,hits=0
    const {life,p,tick,mount}=setup([road],{
      fixture:(x,z,r)=>Math.abs(x-50)<r+.06,
      damage:d=>hp-=d,knockdown:()=>hits++,
    })
    Object.assign(p,{x:0,z:0,yaw:Math.PI*.5})
    const s=mount(model)
    for(let i=0;i<440;i++)tick()
    assert.ok(s.x<50&&s.x>48.5)
    assert.equal(s.rider,null)
    assert.ok(s.parked&&s.fallenAt>0&&!p.scooter)
    assert.ok(hp<100&&hits===1)
    assert.equal(life.wanted,0)
  }
})

test('A parked car stops the bicycle and the same car cannot be reached through a wall',()=>{
  const {life,p,tick,mount}=setup([walk],{fixture:(x,z,r)=>Math.abs(z-4)<r})
  const hidden=blankScooter({...p,z:3.26},4)
  life.scooters.push(hidden)
  p.z=4.82
  assert.equal(life.nearScooter(p),null)
  p.z=29
  const s=mount('city')
  const car={x:0,z:10,yaw:0,speed:0,parked:true,hp:100,variant:0}
  life.cars.push(car)
  for(let i=0;i<215;i++)tick()
  assert.ok(!s.rider&&s.z<14&&!insideCar(s,car,.4))
})

test('A rider approaches a zebra on foot, waits for a phase and passes on green',()=>{
  const {life,p,tick,rider}=setup([walk,road],{},[{x:0,z:0}])
  p.x=31
  const s=rider()
  let first=0,waiting=0
  for(let i=0;i<30*30;i++){
    tick()
    if(s.ai?.wait&&s.speed===0)waiting++
    if(!first&&s.z<1){
      first=life.time
      assert.equal(s.walking,true)
      assert.equal(s.mount,0)
    }
  }
  assert.ok(waiting>7*30,waiting)
  assert.ok(first>16&&first<24,first)
  assert.ok(s.z< -17&&!s.walking)
})

test('An approaching NPC slows down and steers around a walker before rejoining the path',()=>{
  const {p,tick,rider}=setup([walk])
  Object.assign(p,{x:.63,z:5})
  const s=rider()
  let nearest=Infinity,side=0,braked=false
  for(let i=0;i<11*30;i++){
    tick()
    nearest=Math.min(nearest,gap(p,s))
    side=Math.max(side,Math.abs(s.x-.63))
    braked||=s.braking
  }
  assert.ok(braked&&nearest>.81&&side>.8,[braked,nearest,side].join(' '))
  assert.ok(s.z<1&&Math.abs(s.x-.63)<1.02,[s.x,s.z].join(' '))
})

test('An NPC hit by the player car separates from the scooter and falls',()=>{
  const {p,tick,rider,life}=setup([walk])
  const s=rider()
  const n=s.rider
  p.car={x:n.x,z:n.z,yaw:0,speed:9,hp:100,variant:0,driven:true}
  life.cars.push(p.car)
  tick()
  assert.equal(s.rider,null)
  assert.equal(n.scooter,null)
  assert.ok(n.ragdoll&&n.hp<100&&s.parked)
})

test('The right edge is used only on a wide, quiet road lacking a parallel path',()=>{
  const a=setup([road])
  const b=setup([road,{...walk,p:[-90,4.7,90,4.7]}])
  const c=setup([{...road,width:6}])
  for(const [{world},edge] of [[a,true],[b,false],[c,false]]){
    const lane=scooterLane(world,world.segments[0],900,1)
    assert.equal(lane.edge,edge)
    assert.equal(lane.offset<world.segments[0].r.width*.5,edge)
  }
})

test('Yoshkar-Ola stands, slow zones and rider streaming keep the mobile budget',()=>{
  const w=new World(JSON.parse(readFileSync(new URL('../public/data/world.json',import.meta.url))))
  const life=new Life(w,{quality:0})
  const p={x:2436.35,z:-477.43,yaw:2.55,speed:0}
  life.update(dt,p)
  assert.ok(life.scooters.some(s=>s.parked&&s.kind==='scooter'&&gap(s,p)<9))
  assert.ok(life.scooters.some(s=>s.ai&&s.kind==='motorcycle'))
  assert.ok(life.scooters.some(s=>s.ai&&s.kind==='bicycle'))
  assert.ok(life.people.length<=17)
  assert.ok(ridingZone(w,{x:1231,z:-55,yaw:.33}).block)
  assert.ok(ridingZone(w,{x:-12,z:-244,yaw:0}).limit<=10/3.6)
  const previous=life.scooters.slice()
  Object.assign(p,{x:-5338,z:84,yaw:1.4})
  for(let i=0;i<40;i++)life.update(dt,p)
  assert.ok(!life.scooters.some(s=>previous.includes(s)))
  for(const n of life.people)if(n.scooter)assert.equal(n.scooter.rider,n)
  for(const s of life.scooters)if(s.ai)assert.ok(life.people.includes(s.rider))
})

test('Прокат оставляет подход к переходу через широкую улицу и площадку второй двери автобуса',()=>{
  const world=new World({
    bounds:[-200,-200,200,-200,200,200,-200,200],buildings:[],areas:[],
    roads:[{...structuredClone(road),width:15},{type:'footway',width:3,p:[-80,8.7,80,8.7]}],
    crossings:[{x:0,z:0}],stops:[{x:32,z:8.81}],
  })
  const life=new Life(world)
  const check=(x,model='go')=>parkingSpace(life,{x,z:8.73,yaw:Math.PI*.5,model})
  assert.equal(check(0),false)
  assert.equal(check(3.2),false)
  assert.equal(check(4.05,'road'),false)
  assert.equal(check(7),true)
  assert.equal(check(25.5),false)
  assert.equal(check(39.1),false)
  assert.equal(check(42.4),true)
})

test('Прокат оставляет середину обеих дорожек на перекрёстке, мотоциклы размещаются у подъезда с улицы',()=>{
  const world=new World({
    bounds:[-100,-100,100,-100,100,100,-100,100],buildings:[],areas:[],
    roads:[{...structuredClone(road),width:8},{type:'footway',width:1.8,p:[-80,8,80,8]},
       {type:'footway',width:2.1,p:[0,5,0,81]}],
  })
  const life=new Life(world)
  const check=(x,z,model='go')=>canPlaceStand(life,{x,z,yaw:Math.PI*.5,model})
  assert.ok(!check(0,9))
  assert.ok(!check(1.13,9))
  assert.ok(!check(3.1,8.2))
  assert.ok(check(3.1,9))
  assert.ok(check(3.1,9,'road'))
  assert.ok(check(1.9,27,'trail'))
  assert.ok(!check(1.9,27,'road'))
})

test('Велосипедист выходит из пятимиллиметрового запаса у носа фургона без касания бампера',()=>{
  for(const hz of [30,60]){
    const {life,rider}=setup()
    life.player.hidden=true
    const s=rider('city')
    const car={x:0,z:0,yaw:0,variant:2,speed:0,hp:100}
    life.cars.push(car)
    Object.assign(s,{x:1.242,z:-2.788,speed:0})
    Object.assign(s.rider,{x:s.x,z:s.z,speed:0})
    s.ai.request={car,until:life.time+1.6}
    assert.ok(insideCar(s,car,.325)&&!insideCar(s,car,.32))
    const z=s.z
    let x=s.x
    for(let i=0;i<hz;i++){
      life.time+=1/hz
      assert.ok(giveWay(life,s,1/hz))
      assert.ok(!insideCar(s,car,.32)&&s.x>x)
      x=s.x
    }
    assert.ok(Math.abs(s.z-z)<.001&&s.x>2.42)
    assert.ok(!insideCar(s,car,1.05))
  }
})

test('У переднего угла 24-П пешеход ведёт велосипед около столба, не попадая под бампер',()=>{
  for(const hz of [30,60]){
    const {life,rider}=setup()
    life.player.hidden=true
    const s=rider('trail')
    const bus={x:0,z:0,yaw:0,variant:4,transit:true,bus:true,routeNumber:'24-П',speed:0,
      stuck:4,sweep:[{}],hp:100}
    life.cars.push(bus)
    Object.assign(s,{x:1.534,z:-6.455,speed:0})
    Object.assign(s.rider,{x:s.x,z:s.z,speed:0})
    life.hooks.fixture=(x,z)=>x>2.42&&z> -6.94&&z< -6.35
    for(let i=0;i<hz;i++){
      life.time+=1/hz
      assert.ok(giveWay(life,s,1/hz))
      assert.ok(!insideCar(s,bus,.32))
      assert.ok(!life.hooks.fixture(s.x,s.z))
    }
    assert.ok(s.x>2.42&&s.z< -6.94&&s.walking)
  }
})

test('На развилке велосипедист выбирает доступный поворот вместо встречной велополосы',()=>{
  const {p,tick,rider}=setup([
    {type:'footway',width:2.1,p:[0,80,0,7]},
    {type:'cycleway',width:1.2,oneway:true,p:[0,-65,0,7]},
    {type:'footway',width:2.4,p:[0,7,26,7]}
  ])
  p.x=8;p.z=23
  const c=rider('city')
  for(let i=0;i<126;i++){
    tick()
    assert.ok(c.rider)
    assert.notEqual(c.rider.walk.segment.r.type,'cycleway')
  }
  assert.ok(c.x>5)
})

test('По узкой односторонней велодорожке самокат едет посередине, в тупике возвращается пешком',()=>{
  const {world,p,tick,rider}=setup([{type:'cycleway',width:1.2,oneway:true,p:[0,80,0,7]}])
  p.x=8;p.z=23
  const c=rider()
  assert.equal(scooterLane(world,world.segments[0],42,1).offset,0)
  let steps=0
  for(let i=0;i<226;i++){
    tick()
    if(c.rider.walk.dir>0)continue
    if(c.mount<.18&&c.speed>.1)steps++
    assert.ok(c.walking)
    assert.ok(c.mount>.18||c.speed<=walkingPace+.01)
  }
  assert.ok(steps>45)
})

test('После загрузки самокат игрока достигает 32 км/ч на твёрдом покрытии при 12–90 FPS независимо от правил НПС',()=>{
  assert.equal(topPace*3.6,20)
  for(const [name,npcLimit] of [['улица Лебедева',topPace],['бульвар Победы',10/3.6],['набережная Амстердам',walkingPace]]){
    for(const rain of [0,1])for(const fps of [12,30,60,90]){
      const {world,life,p}=setup([{...walk,name},road])
      life.rain=rain
      for(const flag of ['rental','stolen']){
        Object.assign(p,{x:0,z:13,yaw:0,ground:0})
        const saved={x:0,z:13,yaw:0,ground:0,model:'go',[flag]:true}
        assert.ok(life.restoreScooter(p,saved))
        assert.deepEqual(life.saveScooter(p),saved)
        const s=p.scooter
        assert.equal(ridingZone(world,s).limit,npcLimit)
        for(let j=0;j<4*fps;j++)life.rideScooter(p,{gas:1},1/fps)
        const z=p.z
        for(let j=0;j<5*fps;j++)life.rideScooter(p,{gas:1},1/fps)
        assert.ok(Math.abs((z-p.z)/5*3.6-32)<1e-6,name+' '+flag+' '+fps)
        assert.equal(s.walking,false)
        assert.equal(s.mount,1)
        life.reset()
      }
    }
  }
})
test('Самокат проходит границу пешеходной зоны без рывка, в дождь медленнее разгоняется и дольше тормозит',()=>{
  for(const fps of [12,30,60,90])for(const rain of [0,1]){
    const messages=[]
    const {life,p,mount}=setup([walk,{...walk,name:'набережная Брюгге',p:[0,-15,0,-21]}],{notify:m=>messages.push(m)})
    const s=mount()
    s.rental=true
    life.rain=rain
    for(let i=0;i<6*fps;i++){
      life.rideScooter(p,{gas:1},1/fps)
      if(i+1===fps)assert.ok(Math.abs(p.speed-(rain?2.8475:3.35))<1e-6)
      if(i>=4*fps)assert.equal(p.speed*3.6,32)
    }
    assert.ok(p.z< -25)
    assert.deepEqual(messages,[])
    const start=p.z
    for(let i=0;i<2*fps;i++)life.rideScooter(p,{gas:-1},1/fps)
    const distance=start-p.z
    assert.equal(p.speed,0)
    assert.ok(rain?distance>7.7&&distance<8.1:distance>6&&distance<6.4,distance)
    assert.ok(life.leaveScooter(p))
  }
})
