// Real river sweeps with crew routes, moving swimmer, transfers on both
// sides of the hull and controller inputs after taking the helm.
import {readFileSync} from 'node:fs'
import {World,dist} from '../src/geo/index.js'
import {boatClear,boardTour,disembark,pedal,tourTarget} from '../src/boating.js'
import {cruisePoint,riverLife} from '../src/river-life.js'
import {swim,restoreWater} from '../src/swimming.js'
import {navigable} from '../src/geo/water.js'
const w=new World(JSON.parse(readFileSync(new URL('../public/data/world.json',import.meta.url))))
const {cos,sin,atan2,hypot,min,max,PI}=Math
const n=Number(process.argv[2])||48
const dt=1/(Number(process.env.HZ)||24)
const day=Number(process.env.DAY)||0
const details=process.argv.includes('--detail')
const only=process.env.CASE
const stats={scenes:0,guest:0,direct:0,change:0,exit:0,noAccess:0,resume:0,
  maxStep:0,maxApproach:0,minWater:100,maxSettle:0,errors:0}
const issues={}
const context=()=>({world:w,day,minutes:962,t:0,player:{hp:100,x:947,z:-216},
  life:{voice(){},report(){}},sound:{fx(){}},cameraYaw:0,pitch:.176,
  save(){},hint(){},plan(){}})
function run(i,j,mode){
  const key=i+'-'+j+'-'+mode
  if(only&&key!==only)return
  const g=context()
  riverLife(g,0)
  const p=g.player,b=g.boats[i],s0=(j+.37)*b.length/n,spinning=j%10===1
  const at=cruisePoint(i,s0,b)
  b.s=s0
  b.active=true
  let ang=at.yaw+PI*2*((j*13%19)/19)
  const from=3.24+(j%8)*.527
  let start
  for(let k=0;k<8;k++,ang+=PI/4){
    const t={x:b.x+from*cos(ang),z:b.z+from*sin(ang),yaw:ang-PI*.5}
    if(navigable(w,t.x,t.z)){start=t;break}
  }
  if(!start){stats.noAccess++;return}
  stats.scenes++
  restoreWater(g,{swimming:true,location:start})
  const bad=new Set()
  const check=(good,tag)=>{
    if(good||bad.has(tag))return
    bad.add(tag)
    issues[tag]=(issues[tag]||0)+1
    stats.errors++
    if(details||issues[tag]<=3)console.log(key,tag,g.t.toFixed(2),[b.x,b.z,b.yaw,b.speed].map(x=>x.toFixed(3)),b.change?.mode)
  }
  let stage=''
  function tick(keys={}){
    const x=p.x,z=p.z,a=b.x,d=b.z
    g.t+=dt
    if(p.boat)pedal(g,dt,keys)
    else if(p.swimming&&keys.forward)swim(g,dt,keys)
    riverLife(g,dt)
    check(boatClear(w,b.x,b.z,b.yaw),'hull')
    check(g.boats.filter(v=>v.i===i).length===1&&g.boats[i]===b,'same')
    for(const c of g.boats)if(c!==b&&c.active)check(dist(b,c)>3.66,'boats')
    if(p.swimming){
      check(navigable(w,p.x,p.z),'swimmer')
      check(dist(p,b)>=2.158,'overlap')
      stats.minWater=min(stats.minWater,dist(p,b))
    }
    const v=hypot(p.x-x,p.z-z)/dt
    stats.maxStep=max(stats.maxStep,v)
    check(v<4.2&&hypot(b.x-a,b.z-d)/dt<3.51,'jump')
    if(only&&Math.round(g.t/dt)%10===0)console.log(stage,g.t.toFixed(1),[p.x,p.z,b.x,b.z,b.yaw,b.s,b.speed].map(k=>+k.toFixed(2)),b.rejoin,b.guide?.anchor)
  }
  stage='approach'
  for(let k=0;k<14/dt&&!tourTarget(g,mode==='direct');k++){
    g.cameraYaw=atan2(b.x-p.x,p.z-b.z)
    tick({forward:1,sprint:true})
  }
  stats.maxApproach=max(stats.maxApproach,g.t)
  if(!boardTour(g,mode==='direct')){check(false,'approach');return}
  stats[mode]++
  function settle(label){
    stage=label
    const t=g.t
    for(let k=0;k<7/dt&&b.change;k++)tick()
    stats.maxSettle=max(stats.maxSettle,g.t-t)
    check(!b.change,'settle')
  }
  settle('mount')
  if(mode==='change'||mode==='guest'){
    const a={...p}
    stage='cruise'
    for(let k=0;k<4/dt;k++)tick({gas:-1,handbrake:true})
    check(dist(p,a)>2.35,'passenger')
    if(mode==='change'){
      if(!boardTour(g,true)){check(false,'swap');return}
      settle('swap')
    }
  }
  if(!b.guest){
    stage='helm'
    const duration=Number(process.env.SECONDS_HELM)||4.75+j%8*1.22
    const dir=(j%3-1)*.92
    for(let k=0;k<duration/dt;k++){
      const steer=spinning?.71:k*dt<2.1?dir:.173*sin(k*dt*.611)
      tick({gas:1,steer})
    }
  }
  disembark(g)
  if(!b.change){check(false,'exit');return}
  settle('leave')
  check(p.swimming&&!p.boat,'swim')
  if(!p.swimming)return
  stats.exit++
  stage='return'
  const t=g.t
  for(let k=0;k<(Number(process.env.RETURN_S)||49)/dt;k++){
    tick()
    if(k*dt>10&&!b.rejoin&&!b.returnSeat&&dist(b,p)>5.4)break
  }
  if(!b.rejoin&&!b.returnSeat&&dist(b,p)>3.7)stats.resume++
  else check(false,'return')
}
for(let j=0;j<n;j++){
  for(let i=0;i<3;i++){
    run(i,j,'direct')
    if(i===1||i===0&&day%3===1||i===2&&day%3===2){
      run(i,j,'guest')
      run(i,j,'change')
    }
  }
}
console.log(JSON.stringify({day,hz:1/dt,stats,issues}))
if(stats.errors||stats.noAccess||!stats.scenes)process.exitCode=1
