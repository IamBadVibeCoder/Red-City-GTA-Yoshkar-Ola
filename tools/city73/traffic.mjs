import {pathToFileURL} from 'node:url'
import {writeFileSync} from 'node:fs'
import {paintFork} from '../../src/render/road-forks73.js'
import {inside,World} from '../../src/geo/index.js'
import {Life} from '../../src/life/index.js'
import {assignLane} from '../../src/life/lanes.js'
import {drive,driveable,makeCar} from '../../src/life/traffic.js'
import {angle,vehicleWidth} from '../../src/life/math.js'
import {steeringAngle} from '../../src/vehicles/steering.js'

const degrees=180/Math.PI
const round=x=>+x.toFixed(3)

// Preserve the actual streets and lane widths. Isolate the chosen through
// movement at one junction without touching any nodes in the live graph.
export function* joins(world){
  for(const s of world.segments){
    if(!driveable(s)||s.len<14||!s.r.name||s.r.type==='service')continue
    for(const dir of s.r.oneway?[1]:[-1,1]){
      const node=dir>0?s.b:s.a
      for(const b of node.links){
        if(b===s||!driveable(b)||b.len<12||!b.r.name||b.r.type==='service')continue
        const sign=b.a===node?1:-1
        if(sign<0&&b.r.oneway)continue
        const dot=dir*sign*(s.dx*b.dx+s.dz*b.dz)
        if(dot>=.964)yield {s,b,dir,sign,node,dot}
      }
    }
  }
}

function edgeGap(p,s){
  const x=p.x-s.a.x,z=p.z-s.a.z
  const t=Math.max(0,Math.min(s.len,x*s.dx+z*s.dz))
  return s.r.width*.5-Math.hypot(x-t*s.dx,z-t*s.dz)
}

// Keep the original radius test on the two road ribbons. Separately
// test actual wheel points against asphalt triangles drawn at forks.
export function asphalt(world,join){
  const patches=[]
  const group={world,use:()=>({strip(){}})}
  const tar={pos:[],quad(_,a,b,c,d){
    patches.push([a,b,c,d].flatMap(p=>[p[0],p[2]]))
  }}
  const {s,b,node}=join
  if(node.links.length>=3&&!!s.r.oneway!==!!b.r.oneway)
    paintFork(group,s.r.oneway?b:s,0,tar,0)
  return p=>edgeGap(p,s)>=0||edgeGap(p,b)>=0||patches.some(q=>inside(p.x,p.z,q))
}

export function through(life,join,{fps=30,variant=0,side=1,speed=9,observe}={}){
  const {dir,sign,dot}=join
  const node={...join.node}
  const s={...join.s,[dir>0?'b':'a']:node}
  const b={...join.b,[sign>0?'a':'b']:node}
  node.links=[s,b]
  const dt=1/fps,start=Math.min(s.len-2,28),t=dir>0?s.len-start:start
  const player=life.player={x:node.x+10,z:node.z+14,hidden:true}
  life.time=7
  life.cars.length=0
  life.seed=12345678
  const c=Object.assign(makeCar(life,s,t,dir,variant),{speed,priority:side>0?.96:.01,style:.98})
  assignLane(c,s,t,dir)
  life.cars.push(c)
  // Use one wheelbase for before/after comparison. The renderer applies
  // the actual vehicle lock, steering rate and wheelbase at runtime.
  const wheel={steer:0,spec:{span:2.7}}
  const finish=Math.min(12,b.len-6)
  let rate=0,peak=0,jump=0,visible=0,lock=0,acc=0,edge=Infinity,frames=0,exited=false
  for(let i=0;i<6*fps;i++){
    const yaw=c.yaw,v=c.speed,last=wheel.steer
    life.time+=dt
    drive(life,c,player,dt)
    frames++
    if(observe)observe(c)
    const x=c.x-node.x,z=c.z-node.z
    const next=angle(c.yaw-yaw)/dt
    wheel.steer=steeringAngle(wheel,c,next,dt)
    if(c.speed>4&&v>4&&-(x*s.dx+z*s.dz)*dir<12){
      jump=Math.max(jump,Math.abs(next-rate))
      peak=Math.max(peak,Math.abs(next))
      visible=Math.max(visible,Math.abs(wheel.steer-last))
      lock=Math.max(lock,Math.abs(wheel.steer))
      acc=Math.max(acc,c.speed*Math.abs(next))
      edge=Math.min(edge,Math.max(edgeGap(c,s),edgeGap(c,b))-vehicleWidth(c)*.5)
    }
    rate=next
    if((x*b.dx+z*b.dz)*sign>finish&&sign*(Math.sin(c.yaw)*b.dx-Math.cos(c.yaw)*b.dz)>.74){
      exited=true
      break
    }
  }
  return {id:s.id,to:b.id,name:s.r.name,dir,sign,bend:round(Math.acos(Math.min(1,dot))*degrees),
    side,variant,jump:round(jump*degrees),peak:round(peak*degrees),visible:round(visible*degrees),
    lock:round(lock*degrees),acc:round(acc),edge:Number.isFinite(edge)?round(edge):null,frames,exited}
}

if(process.argv[1]&&pathToFileURL(process.argv[1]).href===import.meta.url){
  const {default:data}=await import('../../public/data/world.json',{with:{type:'json'}})
  const world=new World(data),life=new Life(world)
  const options=Object.fromEntries(process.argv.slice(2).map(s=>s.slice(2).split('=')))
  const all='all' in options,fps=Number(options.fps||30),stride=Number(options.stride||1)
  if(![30,60].includes(fps)||!Number.isInteger(stride)||stride<=0)throw Error('Use --fps=30 or --fps=60 and a positive integer stride')
  const rows=[],start=process.cpuUsage()
  const check='aprons' in options
  let n=0
  for(const join of joins(world)){
    if(options.id&&join.s.id!==Number(options.id))continue
    if(n++%stride)continue
    for(const variant of all?[0,2]:[0])for(const side of all?[-1,1]:[1])
    {
      const covered=check&&asphalt(world,join)
      let off=0
      const observe=check&&((car)=>{
        for(const half of [-1.4,1.4])for(const side of [-.795,.795]){
          const x=car.x+Math.sin(car.yaw)*half+Math.cos(car.yaw)*side
          const z=car.z-Math.cos(car.yaw)*half+Math.sin(car.yaw)*side
          if(!covered({x,z}))off++
        }
      })
      const row=through(life,join,{variant,side,fps,observe})
      if(check)row.uncoveredWheels=off
      rows.push(row)
    }
  }
  const clock=process.cpuUsage(start)
  const completed=rows.filter(q=>q.exited),frames=rows.reduce((n,q)=>n+q.frames,0)
  const result={fps,frames,runs:rows.length,completed:completed.length,
    cpuMicrosecondsPerStep:round((clock.user+clock.system)/frames),
    jumpsOver10:completed.filter(q=>q.jump>10).length}
  for(const key of ['jump','peak','visible','lock','acc']){
    const values=completed.map(q=>q[key]).sort((a,b)=>a-b)
    result[key]=[.5,.9,.95,.99,1].map(f=>values[Math.round(f*(values.length-1))])
  }
  if(check){
    result.negativeEdge=completed.filter(q=>q.edge!=null&&q.edge<0).length
    result.wheelOffAsphalt=completed.filter(q=>q.uncoveredWheels>0).length
  }
  console.log(result)
  if(options.out)writeFileSync(options.out,JSON.stringify({result,rows}))
}
