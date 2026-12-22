// Fixed observers by real junctions. Throughput, queue duration, sharp
// speed changes and SAT contacts are sampled independently of AI flags.
import {readFileSync} from 'node:fs'
import {pathToFileURL} from 'node:url'
import {World} from '../src/geo/index.js'
import {Life,localModel} from '../src/life/index.js'
import {Parking} from '../src/life/bays.js'
import {Fixtures} from '../src/destruction.js'
import {collision,redDistance,driveable} from '../src/life/traffic.js'
import {distance2,gap,yawTo,sin,cos,abs,min,max,vehicleWidth} from '../src/life/math.js'

const dt=1/30, round=n=>+n.toFixed(2)
export const sites=[
  [790,-579,'bridge'],[2178,977,'lenin'],[90,76,'pushkin'],[-223,-347,'victory'],
  [-3816,-95,'med'],[-367,1939,'rail'],[1549,833,'alley'],[-946,-1202,'stadium'],
  [2436,-477,'uraeva'],[-5338,84,'culture'],[1199,181,'chavaina'],[1709,354,'petrov']
]
function viewpoint(world,fixtures,center){
  fixtures.refresh(center)
  for(const d of [23,34,41])for(let i=0;i<18;i++){
    const a=2*Math.PI*i/18,x=center.x+d*sin(a),z=center.z+d*cos(a)
    if(world.blocked(x,z,.6)||world.wet(x,z)||fixtures.at(x,z,.6))continue
    const road=world.nearest(x,z,24,driveable)
    if(road&&road.d>road.s.r.width*.5+.6&&road.d<road.s.r.width*.5+4.5)
      return {x,z,yaw:yawTo({x,z},center),hp:100,speed:0}
  }
  throw new Error('No safe pavement at '+JSON.stringify(center))
}

export function junction(world,place,{quality=0,rain=0,roadWater,day,minutes=995,seed=0x121026}={}){
  const [x,z,id]=place,center={x,z},parking=new Parking(),fixtures=new Fixtures(world)
  const p=viewpoint(world,fixtures,center)
  const life=new Life(world,{quality,seed,fixture:(x,z,r)=>fixtures.at(x,z,r)})
  Object.assign(life,{rain,roadWater,day,minutes,cameraYaw:p.yaw,peopleRange:[92,128,155][quality],carRange:[165,220,285][quality]})
  return {id,life,parking,fixtures,center,p}
}

function describe(life,car,stamp){
  const nearby=[]
  for(const b of [...life.cars,...life.people]){
    if(b===car||distance2(b,car)>15**2)continue
    const x=b.x-car.x,z=b.z-car.z,f=x*sin(car.yaw)-z*cos(car.yaw),r=x*cos(car.yaw)+z*sin(car.yaw)
    const type=b.transit?'bus':b.gesture?b.scooter?.model||'walk':b.parked?'park':b.model||String(b.variant)
    nearby.push([type,round(f),round(r),round(cos(b.yaw-car.yaw)),round(b.speed),round(b.wait||0)])
  }
  const link=life.world.nearest(car.x,car.z,25)
  const goal=car.route?.points[0]
  return {t:round(life.time),at:[round(car.x),round(car.z),round(car.yaw)],kind:car.model||car.variant,
    phase:stamp,road:link?.s.r.name||link?.s.r.type,id:link?.s.id,span:link?.s.r.width,side:round(link?.d||0),
    yaw:round(car.yaw),move:car.manoeuvre?.dir,wait:round(car.wait||0),bias:round(car.bias),a:round(car.accel),
    goal:goal?[round(gap(car,goal)),round(yawTo(car,goal)),goal.turn]:null,
    distance:round(redDistance(life,car)),nearby}
}

export function observe(world,place,options={}){
  const {id,life,parking,center,p}=junction(world,place,options)
  const visits=new Map(),contacts=new Map(),issues=[],times=[]
  const metrics={site:id,q:life.quality,seconds:options.seconds||90,drivers:0,entered:0,through:0,departed:0,
    stopped:0,jams:0,delays:0,wait:0,braked:0,impulse:0,jumps:0,contact:0,contacts:0,turns:0,posted:0,average:0,still:0}
  let count=0,speed=0,held=0
  for(let i=0;i<30*metrics.seconds;i++){
    parking.update(life,p,localModel)
    const start=performance.now()
    life.update(dt,p)
    times.push(performance.now()-start)
    for(const c of life.cars){
      if(c.transit||c.police&&life.wanted||c.hp<=0||c.parkingMove||c.pullOff||c.siren||c.chase)continue
      const d=distance2(c,center)
      if(d>118**2)continue
      let v=visits.get(c)
      if(!c.route||c.parked){
        if(v&&!v.ended&&d<77**2){
          v.ended=true
          metrics.departed++
          const road=world.nearest(c.x,c.z,17)
          if(road&&road.d<road.s.r.width*.5+vehicleWidth(c)*.31)metrics.posted++
        }
        continue
      }
      if(!v){
        v={x:c.x,z:c.z,s:c.speed,since:life.time,anchor:{x:c.x,z:c.z},brake:0,inside:false}
        visits.set(c,v)
      }
      if(d<97**2){
        if(!v.counted){metrics.drivers++;v.counted=true}
        count++
        speed+=abs(c.speed)
        if(abs(c.speed)<.35)held++
        if(d<34**2&&!v.inside){v.inside=true;metrics.entered++}
        if(d>49**2&&v.inside&&!v.out){v.out=true;metrics.through++}
        if(i===v.last+1){
          const change=(v.s-c.speed)/dt
          if(change>6.4&&life.time>v.brake){metrics.braked++;v.brake=life.time+.8}
          if(change>30&&v.s>2.3){
            metrics.impulse++
            if(options.detail)issues.push({...describe(life,c,'impulse'),was:round(v.s),
              motion:v.motion,heading:round(c.yaw-v.yaw),control:round(v.accel||0)})
          }
          if(gap(v,c)>max(.41,(abs(c.speed)+1.2)*dt))metrics.jumps++
        }
        if(c.turn&&!v.signal)metrics.turns++
        v.signal=c.turn
        if(gap(v.anchor,c)>1.65){
          v.anchor={x:c.x,z:c.z}
          v.since=life.time
        }
        const wait=life.time-v.since
        if(wait>3&&!v.stopped){metrics.stopped++;v.stopped=true}
        if(wait>19&&!v.delayed){metrics.delays++;v.delayed=true}
        if(wait>36&&!v.jam){
          metrics.jams++
          v.jam=true
          if(options.detail)issues.push(describe(life,c,'queue'))
        }
        metrics.wait=max(wait,metrics.wait)
        if(i%5===0){
          for(const b of life.cars){
            if(b===c||!collision(c,c,c.yaw,b))continue
            if(!contacts.get(c)?.has(b)){
              if(!contacts.has(c))contacts.set(c,new Set())
              contacts.get(c).add(b)
              metrics.contacts++
              if(options.detail)issues.push(describe(life,c,'body'))
            }
            metrics.contact++
          }
        }
      }else{
        v.since=life.time
        v.anchor={x:c.x,z:c.z}
      }
      v.last=i;v.x=c.x;v.z=c.z;v.s=c.speed
      v.motion=c.manoeuvre?.dir;v.yaw=c.yaw;v.accel=c.accel
    }
  }
  metrics.average=round(speed/max(1,count))
  metrics.still=round(held/max(1,count))
  metrics.wait=round(metrics.wait)
  times.sort((a,b)=>a-b)
  metrics.cpu=[.5,.95,.99].map(q=>+times[Math.floor(times.length*q)].toFixed(4))
  metrics.issues=issues
  return metrics
}

if(process.argv[1]&&import.meta.url===pathToFileURL(process.argv[1]).href){
  const flags=Object.fromEntries(process.argv.slice(2).map(p=>p.replace(/^--/,'').split('=')))
  const w=new World(JSON.parse(readFileSync(new URL('../public/data/world.json',import.meta.url))))
  const options={quality:+(flags.q??0),seconds:+flags.seconds,rain:+(flags.rain??0),detail:'detail'in flags,
    day:'day'in flags?+flags.day:undefined,roadWater:'wet'in flags?+flags.wet:undefined,
    minutes:+(flags.minutes??995),seed:+(flags.seed??0x121026)}
  for(const site of sites){
    if(flags.only&&!flags.only.split(',').includes(site[2]))continue
    console.log(JSON.stringify(observe(w,site,options)))
  }
}
