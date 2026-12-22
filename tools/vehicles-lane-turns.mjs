// Isolate each near-right-angle multi-lane approach on real street
// geometry. Give the driver one possible exit. Keep the actual width,
// posts, buildings, lights and turning space. No live traffic in this test.
import {pathToFileURL} from 'node:url'
import map from '../public/data/world.json' with {type:'json'}
import {World} from '../src/geo/index.js'
import {Life} from '../src/life/index.js'
import {Fixtures} from '../src/destruction.js'
import {makeCar,drive,driveable} from '../src/life/traffic.js'
import {assignLane} from '../src/life/lanes.js'
import {sin,cos,min,max,abs,vehicleWidth} from '../src/life/math.js'

const dt=1/30,r=x=>+x.toFixed(2)

export function* approaches(world){
  for(const s of world.segments){
    const road=s.r
    if(!driveable(s)||!road.name||road.type==='service'||s.len<48||
      !(road.lanes>=2&&(road.oneway||road.lanes===4)))continue
    for(const dir of road.oneway?[1]:[-1,1]){
      const node=dir===1?s.b:s.a
      for(const b of node.links){
        if(s===b||!driveable(b)||b.r.type==='service'||b.len<14||b.a!==node&&b.r.oneway)continue
        const sign=b.a===node?1:-1
        const dot=dir*sign*(s.dx*b.dx+s.dz*b.dz)
        if(abs(dot)>=.48)continue
        const turn=Math.sign(dir*sign*(s.dx*b.dz-s.dz*b.dx))
        const incoming={...s},outgoing={...b}
        const center={...node,links:[incoming,outgoing]}
        incoming[dir===1?'b':'a']=center
        outgoing[sign===1?'a':'b']=center
        yield {s:incoming,dir,b:outgoing,sign,turn,node:center}
      }
    }
  }
}

export function approach(life,fixtures,{s,dir,b,sign,turn,node},side,van=false){
  life.reset()
  fixtures.refresh(node)
  life.time=7
  const p=life.player={x:node.x+20,z:node.z+3,hidden:true}
  const start=min(s.len-4,75)
  const t=dir===1?s.len-start:start
  const c=Object.assign(makeCar(life,s,t,dir,van?2:0),{speed:9,priority:side>0?.96:.01,style:.98})
  assignLane(c,s,t,dir)
  life.cars.push(c)
  let first=0,slow=0,crossed=false,aligned=false,distance=0,room=0,exited=false
  const width=s.r.width/s.r.lanes
  const goal=turn===1?(s.r.width-width)*.5:s.r.oneway?(width-s.r.width)*.5:width*.5
  const finish=min(12,b.len*.69)
  const result={id:s.id,to:b.id,road:s.r.name,van,side,turn}
  for(let i=0;i<30*50;i++){
    const previous=c.speed
    life.time+=dt
    drive(life,c,p,dt)
    slow=max(slow,(previous-c.speed)/dt)
    const x=c.x-node.x,z=c.z-node.z,along=-(x*s.dx+z*s.dz)*dir
    if(!first&&c.turn===turn)first=along
    if(!crossed&&along<b.r.width*.5+7){
      distance=(z*s.dx-x*s.dz)*dir
      aligned=abs(distance-goal)<width*.39
      crossed=true
    }
    let clearance=Infinity
    for(const lane of [s,b]){
      const x=c.x-lane.a.x,z=c.z-lane.a.z
      const t=max(0,min(lane.len,x*lane.dx+z*lane.dz))
      const d=Math.hypot(x-t*lane.dx,z-t*lane.dz)
      clearance=min(clearance,d+vehicleWidth(c)*.5-lane.r.width*.5)
    }
    room=max(room,clearance)
    if(sign*(x*b.dx+z*b.dz)>finish&&sign*(sin(c.yaw)*b.dx-cos(c.yaw)*b.dz)>.84){
      exited=true
      break
    }
  }
  return {...result,first:r(first),slow:r(slow),aligned,distance:r(distance),target:r(goal),
    room:r(room),exited,time:r(life.time-7)}
}

if(process.argv[1]&&pathToFileURL(process.argv[1]).href===import.meta.url){
  const world=new World(map),fixtures=new Fixtures(world)
  const life=new Life(world,{fixture:(x,z,r)=>fixtures.at(x,z,r)})
  for(const item of approaches(world))for(const side of [-1,1])for(const van of [false,true]){
    console.log(JSON.stringify(approach(life,fixtures,item,side,van)))
  }
}
