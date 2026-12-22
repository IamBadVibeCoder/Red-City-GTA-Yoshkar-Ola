import test from 'node:test'
import assert from 'node:assert/strict'
import {World} from '../src/geo/index.js'
import {Life} from '../src/life/index.js'
import {assignLane,carriageway,paintedLanes,runningLanes} from '../src/life/lanes.js'
import {drive,makeCar,collision,canFit} from '../src/life/traffic.js'
import {angle,point,vehicleWidth} from '../src/life/math.js'
import {joins,through} from '../tools/city73/traffic.mjs'
import data from '../public/data/world.json' with {type:'json'}

const w=new World(data)
const runs=[...joins(w)]

test('Четыре и пять полос на Воинов, сужение на Панфилова и лёгкий изгиб дороги без скачка руля',t=>{
  const life=new Life(w)
  const rows=[]
  for(const [from,to] of [[36406,59728],[59728,59729],[63992,6330],[7778,7779],[97283,97284]]){
    const join=runs.find(q=>q.s.id===from&&q.b.id===to)
    assert.ok(join,from)
    for(const fps of [30,60])for(const side of [-1,1])for(const variant of [0,2]){
      const r=through(life,join,{fps,variant,side})
      rows.push(r)
      const msg=JSON.stringify(r)
      assert.ok(r.exited,msg)
      assert.ok(r.jump<9,msg)
      assert.ok(r.visible<2,msg)
      assert.ok(r.edge>.06,msg)
    }
  }
  t.diagnostic(JSON.stringify({runs:rows.length,peakChange:Math.max(...rows.map(q=>q.jump))}))
})

test('У широких односторонних участков совпадают все ряды от левого до правого края',()=>{
  let probes=0
  for(const id of [7778,7779,15664,15665,59728,59729]){
    const s=w.segments[id],p=paintedLanes(s)
    assert.equal(carriageway(s),null)
    assert.equal(p.count,id===59728||id===59729?5:6)
    assert.equal(runningLanes(s),p)
    assert.ok(s.r.oneway)
    const car={variant:2}
    for(let i=0;i<p.count;i++){
      const side=p.left+i*p.w
      assert.ok(Math.abs(side-(i+.5-p.count*.5)*p.w)<1e-6)
      const samples=Math.ceil(s.len/.36)
      for(let k=0;k<=samples;k++){
        const pos=point(s,s.len*k/samples,side)
        assert.ok(canFit(w,car,pos,Math.atan2(s.dx,-s.dz)),[id,i,k])
        probes++
      }
    }
  }
  assert.ok(probes>3500)
  for(const s of w.segments)if(!s.r.oneway||![5,6].includes(Number(s.r.lanes)))
    assert.equal(paintedLanes(s),carriageway(s))
})

test('Четыре водителя минуют границу четырёх и пяти полос одновременно без подрезаний',()=>{
  const life=new Life(w),player=life.player={x:1800,z:-195,hidden:true}
  const join=runs.find(q=>q.s.id===36406&&q.b.id===59728)
  const {s,b}=join
  for(let i=0;i<4;i++){
    const c=Object.assign(makeCar(life,s,s.len-30,1,i%2?0:2),{speed:9,priority:(i+.5)/4,style:.99})
    assignLane(c,s,s.len-30,1)
    life.cars.push(c)
  }
  let passed=0
  for(let i=0;i<240&&!passed;i++){
    life.time+=1/30
    for(const c of life.cars){
      const yaw=c.yaw
      drive(life,c,player,1/30)
      assert.ok(Math.abs(angle(c.yaw-yaw))<.026)
      for(const q of life.cars)if(c!==q)assert.ok(!collision(c,c,c.yaw,q,.24))
    }
    const ahead=c=>(c.x-b.a.x)*b.dx+(c.z-b.a.z)*b.dz
    if(life.cars.every(c=>ahead(c)>18))passed++
  }
  assert.equal(passed,1)
  const p=paintedLanes(b)
  for(const [i,c] of life.cars.entries()){
    const across=(c.z-b.a.z)*b.dx-(c.x-b.a.x)*b.dz
    assert.ok(Math.abs(across-p.left-[0,1,3,4][i]*p.w)<.35,[i,across])
  }
})

test('Стык перед светофором сохраняет остановку перед стоп-линией и очередь в своей полосе',()=>{
  const world=new World({bounds:[-180,-180,180,-180,180,180,-180,180],buildings:[],areas:[],
    lights:[{x:0,z:0}],roads:[
      {type:'primary',width:7.6,lanes:2,p:[-1.6,96,0,16]},
      {type:'primary',width:7.2,lanes:2,p:[0,16,0,-100]}
    ]})
  const life=new Life(world),s=world.segments[0],player=life.player={x:14,z:2,hidden:true}
  life.time=15.1
  const queue=[30,42,54].map(a=>Object.assign(makeCar(life,s,s.len-a,1,0),{speed:9}))
  life.cars.push(...queue)
  for(let i=0;i<17*30;i++){
    life.time+=1/30
    for(const c of queue){
      drive(life,c,player,1/30)
      if(life.time<32)assert.ok(c.z>5)
      const across=c.z>16?(c.z-s.b.z)*s.dx-(c.x-s.b.x)*s.dz:c.x
      assert.ok(across>vehicleWidth(c)*.5)
      for(const q of queue)if(q!==c)assert.ok(!collision(c,c,c.yaw,q))
    }
  }
  assert.ok(queue[0].z<10&&queue[0].speed<.1)
  for(let i=0;i<300;i++){
    life.time+=1/30
    for(const c of queue)drive(life,c,player,1/30)
  }
  assert.ok(queue[2].z<0)
})

test('«Вятка» · оба конца развилки сохраняют полосу и ограниченный угол руля',()=>{
  const life=new Life(w)
  for(const [a,b] of [[65651,4850],[65651,21208],[60569,65651],[60563,60575],[60574,60563]]){
    const join=runs.find(q=>q.s.id===a&&q.b.id===b)
    assert.ok(join,a)
    for(const fps of [30,60])for(const side of [-1,1])for(const variant of [0,2]){
      const row=through(life,join,{fps,side,variant}),message=JSON.stringify(row)
      assert.ok(row.exited,message)
      assert.ok(row.jump<10,message)
      assert.ok(row.visible<2,message)
      assert.ok(row.edge>=0,message)
    }
  }
})

test('«Вятка» · два параллельных фургона и один встречный освобождают развилку',()=>{
  const life=new Life(w)
  for(const exit of [4850,21208])for(const side of [.01,.98])for(const speed of [6,9,13,16]){
    const node={...w.segments[65651].b}
    const s={...w.segments[65651],b:node}
    const b={...w.segments[exit],a:node}
    const other={...w.segments[60569],b:node}
    node.links=[s,b,other]
    const p=life.player={x:node.x+10,z:node.z+14,hidden:true}
    life.time=7
    life.cars.length=0
    life.seed=12345678
    const enter=(seg,priority)=>{
      const t=seg.len-28
      const car=Object.assign(makeCar(life,seg,t,1,2),{speed,priority,style:.98})
      assignLane(car,seg,t,1)
      life.cars.push(car)
      return car
    }
    const a=enter(s,side),left=enter(other,.01),right=enter(other,.98)
    const along=(x,seg)=>(x.x-node.x)*seg.dx+(x.z-node.z)*seg.dz
    let clear=false
    for(let i=0;i<300&&!clear;i++){
      life.time+=1/30
      for(const car of life.cars){
        drive(life,car,p,1/30)
        for(const q of life.cars)if(q!==car)assert.ok(!collision(car,car,car.yaw,q))
      }
      clear=along(a,b)>=10&&along(left,s)<=-10&&along(right,s)<=-10
    }
    assert.ok(clear,[exit,side,speed])
    const offset=c=>(c.x-node.x)*s.dz-(c.z-node.z)*s.dx
    assert.ok(offset(right)-offset(left)>2.35)
  }
})
