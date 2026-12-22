import {trackPose} from '../src/geo/training.js'
import {angle,yawTo,clamp,gap} from '../src/life/math.js'
import {specFor} from '../src/vehicles/handling.js'

const half=Math.PI*.5,pi=Math.PI
const curve=(u,v)=>[u,v]
const blend=(u,t,v)=>t+(v-t)*(.5-.5*Math.cos(pi*u))
function guide(){
  const stages=[]
  let path=[[10,37]]
  function point(u,v){path.push([u,v])}
  function add(n,fn){
    for(let i=1;i<=n;i++)path.push(fn(i/n))
  }
  function line(x,z){
    const [u,v]=path.at(-1)
    add(Math.ceil(Math.hypot(x-u,z-v)/.125),t=>curve(u+t*(x-u),v+t*(z-v)))
  }
  function part(next,backwards=false,pace=2.86){
    stages.push({next,sign:backwards?-1:1,pace,path:path.map(([u,v])=>trackPose(u,v))})
    path=[path.at(-1)]
  }
  add(115,t=>curve(10+14*t,blend(t,37,33.7)))
  add(475,t=>curve(24+57*t,37-3.3*Math.cos(3*pi*t)))
  add(92,t=>curve(81+11*t,blend(t,40.3,37)))
  add(221,t=>curve(92+8.675*Math.sin(pi*t),28.325+8.675*Math.cos(pi*t)))
  line(62.85,19.65)
  part(6)
  // Pull up parallel to the bay. Back into the opening, then return to
  // the traffic lane facing the square allotted to the three-point turn.
  line(65.75,19.65)
  add(72,t=>curve(65.75+7.462*t,blend(t,19.65,15.42)))
  part(7,true,1.52)
  add(72,t=>curve(73.212-7.462*t,blend(t,15.42,19.65)))
  line(52,19.65)
  line(20.31,19.65)
  add(86,t=>curve(20.31-6.3*Math.sin(t*half),13.35+6.3*Math.cos(t*half)))
  part(9,false,1.97)
  add(62,t=>curve(9.36+4.65*Math.cos(t*half),13.35+4.65*Math.sin(t*half)))
  part(9,true,1.41)
  line(34.85,18)
  add(107,t=>curve(34.85+8.15*Math.sin(t*half),9.85+8.15*Math.cos(t*half)))
  part(12,false,2.25)
  line(43,26)
  part(13,true,1.64)
  return stages
}
export const stages=guide()

export function practicePilot(car,state){
  const stage=stages[state.stage]
  if(!stage)return {gas:0,steer:0,handbrake:true}
  const {path,pace,sign}=stage,end=path.at(-1),spec=specFor(car)
  let i=state.i
  const preview=sign===1?2.287:1.923
  while(i+1<path.length&&gap(car,path[i+1])<=gap(car,path[i]))i++
  let j=i
  while(j+1<path.length&&gap(path[j],path[i])<preview)j++
  const target=path[j],short=gap(car,end)
  const braking=i>path.length-9&&(short<.166||i===path.length-1)
  const aim=angle(yawTo(car,target)-car.yaw-(sign<0?pi:0))
  const turn=Math.atan2(2*spec.span*Math.sin(aim),Math.max(1.37,gap(car,target)))
  const steer=sign*clamp((turn*1.107-.024*sign*(car.yawRate||0))/spec.lock,-1,1)
  const speed=Math.min(pace,Math.sqrt(Math.max(0,short-.059)*3.883))
  const gas=braking?0:sign*clamp((speed-car.speed*sign)*.68+(sign<0?.143:.071),-1,1)
  state.i=i
  if(braking&&Math.abs(car.speed)<.002){
    state.stage++;state.i=0
  }
  return {gas,steer,handbrake:braking}
}

// A digital driver presses only whole pedals, releases to coast and
// turns by alternating steering keys or dragging a thumbstick.
export function digitalPilot(car,state,stick=false){
  const cmd=practicePilot(car,state)
  const speed=Math.abs(car.speed)
  let gas=0
  if(!cmd.handbrake){
    if(speed<.5||cmd.gas*car.speed>0&&Math.abs(cmd.gas)>.164)gas=Math.sign(cmd.gas)
    if(speed>.41&&cmd.gas*car.speed<-.15)gas=Math.sign(cmd.gas)
  }
  let steer=cmd.steer
  state.error??=0
  if(!stick||Math.abs(steer)<.113){
    const limit=stick?.146:1
    state.error+=steer
    steer=clamp(Math.round(state.error/limit),-1,1)*limit
    state.error-=steer
  }
  return {gas,steer,handbrake:cmd.handbrake}
}
