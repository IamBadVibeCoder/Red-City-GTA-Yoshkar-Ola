import test from 'node:test'
import assert from 'node:assert/strict'
import {World} from '../src/geo/index.js'
import {Life} from '../src/life/index.js'
import {Fixtures} from '../src/destruction.js'
import {makeCar,drive,canFit,collision} from '../src/life/traffic.js'
import {angle} from '../src/life/math.js'
import {entries,approach} from '../tools/vehicles-entries.mjs'
import {boxAt,approachBox,givingWay,junctionRoom} from '../src/life/junction.js'
import map from '../public/data/world.json' with {type:'json'}

const w=new World(map)

test('При выезде с дворов уступают полосам по ходу движения, у встречной на правом повороте не стоят',()=>{
  const junctions=[...entries(w)]
  assert.ok(junctions.length>170)
  const f=new Fixtures(w),life=new Life(w,{fixture:(x,z,d)=>f.at(x,z,d)})
  let active=0,clear=0
  for(const [i,site] of junctions.entries()){
    if(i%17&&site.s.id!==19995)continue
    for(const direction of [0,1])for(const side of [0,1]){
      const r=approach(life,f,site,direction,side)
      if(!r)continue
      const info=JSON.stringify(r)
      assert.ok(r.closest>.61&&!r.hits&&!r.blocked,info)
      assert.ok(r.passed>0&&r.passed<12,info)
      if(r.conflict){
        assert.ok(r.atSide>r.atMain,info)
        active++
      }else{
        assert.ok(r.atSide<r.atMain,info)
        clear++
      }
    }
  }
  assert.ok(active>=30&&clear>=10)
})

test('Два фургона в дождь проезжают примыкание без пересечения бамперов',()=>{
  const junctions=[...entries(w)]
  const f=new Fixtures(w),life=new Life(w,{fixture:(x,z,d)=>f.at(x,z,d)})
  let count=0
  for(const [i,site] of junctions.entries()){
    if(i%33)continue
    for(const direction of [0,1])for(const side of [0,1]){
      const r=approach(life,f,site,direction,side,{rain:.82,van:true,mainVan:true,cross:9.6})
      if(!r)continue
      assert.ok(!r.hits&&r.closest>.39&&r.passed,JSON.stringify(r))
      if(r.conflict)assert.ok(r.atSide>r.atMain)
      count++
    }
  }
  assert.ok(count>=20)
})

test('На главной дороге водитель не полагается на остановку игрока или слишком быстрой машины',()=>{
  const node={x:0,z:0,links:[]}
  const minor={b:node,dx:0,dz:-1,r:{type:'service',width:5,drive:true}}
  const major={a:node,dx:1,dz:0,r:{type:'secondary',width:9,drive:true}}
  const branch={b:node,dx:1,dz:0,r:major.r}
  node.links.push(minor,major,branch)
  const c={x:1.2,z:12,variant:0,yaw:0,speed:3.88,hp:100}
  const other={x:-19,z:2.1,variant:2,yaw:Math.PI*.5,speed:11,hp:100}
  const life={time:45,cars:[c,other]}
  c.route={box:boxAt(minor,1,major,1,{x:0,z:2.1},1)}
  assert.ok(approachBox(life,c)<6)
  assert.ok(givingWay(life,c,1,0))
  c.driven=true
  assert.ok(!givingWay(life,c,1,0))
  c.driven=false
  c.speed=12.4
  assert.ok(!givingWay(life,c,1,0))
  c.speed=3
  life.time+=.7
  assert.ok(!givingWay(life,c,1,0))
  Object.assign(other,{x:19,z:-2.1,yaw:-Math.PI*.5})
  assert.equal(approachBox(life,c),Infinity)
  c.route.box.turn=-1
  assert.ok(approachBox(life,c)<6)
  Object.assign(other,{z:-18.5})
  assert.equal(approachBox(life,c),Infinity)
})

test('Острый поворот с улицы Медведево на Некрасова, в дождь фургон разъезжается со встречным авто и объезжает припаркованное',()=>{
  const fixtures=new Fixtures(w),life=new Life(w,{fixture:(x,z,d)=>fixtures.at(x,z,d)})
  const road=w.segments[8065],to=w.segments[38038],dt=1/30,node=road.a
  const p={x:node.x+10,z:node.z,yaw:0,speed:0,hidden:true}
  assert.equal(to.a,node)
  assert.ok(road.dx*to.dx+road.dz*to.dz>.42)
  fixtures.refresh(node)
  life.random=()=>.9999
  life.rain=.76
  for(const van of [false,true])for(const stopped of [false,true])for(const near of [6.9,10.43,15,23.1]){
    life.reset()
    life.player=p
    life.time=0
    const c=makeCar(life,road,19,-1,van?2:1)
    const b=makeCar(life,to,near,-1,1,stopped)
    if(!van)c.model='sport'
    c.speed=7.6
    b.speed=stopped?0:3.47
    life.cars.push(c,b)
    let passed=false,turn=false
    const info=JSON.stringify({van,stopped,near})
    for(let i=0;i<30*10;i++){
      life.time+=dt
      const old=c.yaw
      drive(life,c,p,dt)
      if(!stopped)drive(life,b,p,dt)
      if(c.route?.points[0]?.turn===1)turn=true
      assert.ok(Math.abs(angle(c.yaw-old))<1.34*dt,info)
      assert.ok(!collision(c,c,c.yaw,b)&&canFit(w,c,c,c.yaw),info)
      if((c.x-node.x)*to.dx+(c.z-node.z)*to.dz>19.5){passed=true;break}
    }
    assert.ok(turn&&passed,info)
  }
})

test('На Пушкина перед поворотом налево длинный кузов даёт место встречному троллейбусу',()=>{
  const box={x:90.1,z:76.1,u:.932,v:.362,out:{x:91.74,z:76.67},w:.331,k:-.944,half:3.5,turn:-1}
  const cargo={x:80.18,z:74.35,yaw:1.94,speed:1,variant:2,model:'lorry',route:{box}}
  const trolley={x:90.91,z:68.68,yaw:-2.8,speed:0,variant:4,transit:true}
  const life={cars:[cargo,trolley]}
  assert.ok(approachBox(life,cargo)<3)
  trolley.z-=12
  assert.equal(approachBox(life,cargo),Infinity)
  trolley.z+=12
  box.turn=0
  assert.equal(approachBox(life,cargo),Infinity)
})

test('На бульваре Победы машина освобождает задний угол от переднего колеса мотоцикла',()=>{
  const life=new Life(w)
  const p={x:-220,z:-340,yaw:0,hidden:true}
  life.player=p
  life.time=44
  const goal={x:-226.00244,z:-348.18841,turn:-1}
  const c={variant:0,x:-230.57918857,z:-350.3786134,yaw:2.29101047,
    model:'retro',hp:100,wait:2,speed:0,route:{points:[goal]}}
  const b={x:-233.84819613,z:-351.04859137,yaw:1.92686265,hp:100,variant:1,bike:true,speed:0}
  const n={...b,scooter:{ai:{proxy:b}}}
  life.people.push(n)
  life.cars.push(c)
  const x=c.x,z=c.z
  const ahead={x:x+.003*Math.sin(c.yaw),z:z-.003*Math.cos(c.yaw)}
  assert.ok(!collision(c,c,c.yaw,b))
  assert.ok(collision(c,ahead,c.yaw-.49*.003,b))
  junctionRoom(life,c,goal,p)
  assert.ok(c.manoeuvre?.dir>0)
  for(let i=0;i<180&&c.manoeuvre;i++){
    life.time+=1/30
    drive(life,c,p,1/30)
    assert.ok(!collision(c,c,c.yaw,b))
  }
  assert.ok(Math.hypot(c.x-x,c.z-z)>1.12)
  assert.equal(c.manoeuvre,null)
})

test('На Чавайна встречный автомобиль не зажимает свес кроссовера, завершающего поворот',()=>{
  const life=new Life(w)
  const p={x:1199,z:181,yaw:0,hidden:true}
  life.player=p
  life.time=64
  const goal={x:1216.78279,z:166.35133,turn:-1}
  const c={variant:1,x:1213.81913256,z:166.02859627,yaw:-4.29342119,
    model:'importSuv',hp:100,wait:2,speed:0,route:{points:[goal]}}
  const b={x:1210.34104114,z:167.54474677,yaw:.58623407,hp:100,variant:1,speed:0}
  life.cars.push(c,b)
  const x=c.x,z=c.z
  const ahead={x:x+.003*Math.sin(c.yaw),z:z-.003*Math.cos(c.yaw)}
  assert.ok(!collision(c,c,c.yaw,b))
  assert.ok(collision(c,ahead,c.yaw-.49*.003,b))
  junctionRoom(life,c,goal,p)
  assert.ok(c.manoeuvre?.dir>0)
  for(let i=0;i<180&&c.manoeuvre;i++){
    life.time+=1/30
    drive(life,c,p,1/30)
    assert.ok(!collision(c,c,c.yaw,b))
  }
  assert.ok(Math.hypot(c.x-x,c.z-z)>1.12)
  assert.equal(c.manoeuvre,null)
})
