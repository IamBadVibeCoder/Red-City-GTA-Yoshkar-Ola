// Sample the visible centre and intended turn of moving cars on multi-lane
// sections. No internal lane state is used to score lateral position.
import {pathToFileURL} from 'node:url'
import map from '../public/data/world.json' with {type:'json'}
import {World} from '../src/geo/index.js'
import {localModel} from '../src/life/index.js'
import {collision} from '../src/life/road-space.js'
import {distance2,point,sin,cos,abs,min,max,vehicleWidth} from '../src/life/math.js'
import {junction} from './vehicles-queue.mjs'

const dt=1/30, round=n=>+n.toFixed(2)
export const sites=[59747,17328,65068,669,45361,61099,60352,18941,7205,63336,902,54155]

function ahead(s,c,ux,uz){
  return (s.x-c.x)*ux+(s.z-c.z)*uz
}
function laneSample(world,c){
  const u=sin(c.yaw),v=-cos(c.yaw)
  const p=world.nearest(c.x,c.z,12,s=>s.r.drive&&abs(u*s.dx+v*s.dz)>.958)
  if(!p||p.t<6||p.s.len-p.t<6)return null
  const road=p.s.r,count=+road.lanes
  const n=road.oneway?count:count*.5
  if(!Number.isInteger(n)||n<2||n>4)return null
  const w=road.width/count
  if(w<2.8||w>4.24)return null
  const sign=u*p.s.dx+v*p.s.dz>0?1:-1
  const side=((c.z-p.z)*p.s.dx-(c.x-p.x)*p.s.dz)*sign
  const origin=road.oneway?-road.width*.5:0
  const slot=Math.max(0,Math.min(n-1,Math.floor((side-origin)/w)))
  const offset=side-(origin+w*(slot+.5))
  const box=c.route.box
  let turn=0
  if(box?.turn&&box.u*u+box.v*v>.95){
    const dist=ahead(box,c,u,v)-box.half
    if(dist>=5&&dist<=12)turn=box.turn
  }
  return {roadId:p.s.id,side,offset,w,n,slot,turn}
}

export function observe(world,id,options={}){
  const s=world.segments[id],mid=point(s,s.len*.53)
  const {life,p,center,parking}=junction(world,[mid.x,mid.z,id],options)
  const cars=new Map(),turns=new Set(),details=[],contacts=new Set()
  const seconds=options.seconds||110
  const out={id,q:life.quality,road:s.r.name,seconds,cars:0,moving:0,length:0,
    left:0,middle:0,right:0,straddle:0,turns:0,proper:0,signals:0,shifts:0,
    sudden:0,impact:0,hop:0,wait:0,jams:0}
  const bad=(kind,c,record={})=>{
    if(!options.detail||details.length>60)return
    details.push({kind,t:round(life.time),at:[round(c.x),round(c.z),round(c.yaw)],
      model:c.model||c.variant,v:round(c.speed),...record})
  }
  for(let i=0;i<30*seconds;i++){
    parking.update(life,p,localModel)
    life.update(dt,p)
    for(const c of life.cars){
      if(!c.route||c.parked||c.parkingMove||c.siren||c.transit||c.hp<=0||c.pullOff||c.chase)continue
      if(distance2(c,center)>98**2)continue
      let record=cars.get(c)
      if(!record){
        record={last:-10,since:i,x:c.x,z:c.z,anchor:{x:c.x,z:c.z},speed:c.speed,slot:null,seen:false}
        cars.set(c,record)
      }
      if(record.last===i-1){
        if(distance2(c,record)>max(.41,(abs(c.speed)+1.2)*dt)**2)out.hop++
        if(record.speed-c.speed>30*dt&&record.speed>2.3){
          out.sudden++
          bad('brake',c,{from:round(record.speed)})
        }
        if(distance2(record.anchor,c)>1.65**2){
          record.anchor.x=c.x
          record.anchor.z=c.z
          record.since=i
        }
        const wait=(i-record.since)*dt
        out.wait=max(out.wait,wait)
        if(wait>36&&!record.held){
          out.jams++
          bad('queue',c)
          record.held=true
        }
      }else record.since=i
      Object.assign(record,{x:c.x,z:c.z,last:i,speed:c.speed})
      if(i%5)continue
      if(!contacts.has(c)&&life.cars.some(b=>b!==c&&collision(c,c,c.yaw,b))){
        contacts.add(c)
        bad('impact',c)
      }
      if(c.speed<2.15)continue
      const lane=laneSample(world,c)
      if(!lane)continue
      const {n,slot,w,offset,turn,roadId}=lane
      if(!record.seen){out.cars++;record.seen=true}
      out.moving++
      out.length+=c.speed*dt*5
      if(slot===0)out.left++
      else if(slot===n-1)out.right++
      else out.middle++
      if(abs(offset)+vehicleWidth(c)*.5>w*.5+.09)out.straddle++
      if(record.slot!=null&&record.roadId===roadId&&slot!==record.slot)out.shifts++
      record.slot=slot
      record.roadId=roadId
      if(turn&&!turns.has(c.route.box)){
        turns.add(c.route.box)
        out.turns++
        if(c.turn===turn)out.signals++
        if(slot===(turn<0?0:n-1)&&abs(offset)<w*.36)out.proper++
        else bad('turn',c,{turn,slot,n,roadId})
      }
    }
  }
  out.impact=contacts.size
  out.length=round(out.length)
  out.wait=round(out.wait)
  if(details.length)out.details=details
  return out
}

if(process.argv[1]&&pathToFileURL(process.argv[1]).href===import.meta.url){
  const flags=Object.fromEntries(process.argv.slice(2).map(p=>p.replace(/^--/,'').split('=')))
  const world=new World(map)
  const opts={quality:+(flags.q??1),minutes:+(flags.minutes??510),rain:+(flags.rain??0),
    seconds:+flags.seconds,detail:'detail'in flags,seed:+(flags.seed??0x121026)}
  for(const id of sites){
    if(flags.only&&!flags.only.split(',').includes(String(id)))continue
    console.log(JSON.stringify(observe(world,id,opts)))
  }
}
