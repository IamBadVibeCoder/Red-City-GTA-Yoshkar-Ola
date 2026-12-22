import {roadWetness} from '../weather.js'
import { sin, cos, abs, clamp, min, max, angle, distance2, gap, yawTo, insideCar, vehicleLength, vehicleWidth } from './math.js'
import { canFit, collision } from './traffic.js'
import {followDeck} from './river-pursuit.js'
import { driveCar, specs } from '../vehicles/handling.js'
import { hurtCar } from '../vehicles/damage.js'

const offset = (p,yaw,d) => ({x:p.x+d*cos(yaw),z:p.z+d*sin(yaw)})
const half = s => s.r.oneway ? 0 : min(1.87,max(0,s.r.width*.5-1.42),s.r.width*.25)

// Route through the car network once. Keep the centreline at entrances,
// narrow bends and gates, otherwise bias the path into the right lane.
// Consecutive anchors use the same snap point, including on divided roads.
export function roadCourse(world, anchors) {
  const nodes=[]
  let from
  for (const p of anchors) {
    if(!Number.isFinite(p.x+p.z))return null
    const to=world.nearest?.(p.x,p.z,32,s=>s.r.drive&&(!world.network||world.network.component[s.a.id]===world.network.main))||p
    if(from){
      const leg=world.path(from,to)
      if(!leg.length&&gap(from,to)>3)return null
      for(const q of leg)if(!nodes.length||distance2(nodes.at(-1),q)>.24)nodes.push(q)
    }
    from=to
  }
  if(nodes.length<2)return null
  const offsets=[]
  for(let i=1;i<nodes.length;i++){
    const a=nodes[i-1],b=nodes[i],yaw=yawTo(a,b)
    const s=world.nearest?.((a.x+b.x)*.5,(a.z+b.z)*.5,4)?.s
    offsets.push({yaw,d:s?half(s):0})
  }
  const points=nodes.map((p,i)=>{
    const l=offsets[max(0,i-1)], r=offsets[min(i,offsets.length-1)]
    const yaw=l.yaw+angle(r.yaw-l.yaw)*.5
    const q=offset(p,yaw,(l.d+r.d)*.5)
    return world.blocked(q.x,q.z,1.15)?p:q
  })
  let length=0
  const links=[]
  for(let i=1;i<points.length;i++){
    const a=points[i-1],b=points[i],len=gap(a,b)
    if(len<.15)continue
    links.push({a,b,len,yaw:yawTo(a,b),ux:(b.x-a.x)/len,uz:(b.z-a.z)/len,at:length})
    length+=len
  }
  return length>6?{links,length}:null
}

export function aheadOn(course,at,i=0) {
  const {links}=course
  while(i+1<links.length&&links[i+1].at<at)i++
  const link=links[i],d=clamp(at-link.at,0,link.len)
  return {x:link.a.x+d*link.ux,z:link.a.z+d*link.uz,yaw:link.yaw}
}

// Compare a short window of upcoming edges only, so returning along
// the same road never jumps to the end of a hairpin or a later lap.
function nearestProgress(driver,car) {
  const {links}=driver.course
  let distance=Infinity
  const end=driver.at+24
  for(let i=max(0,driver.edge-2);i<links.length&&links[i].at<=end;i++){
    const l=links[i],x=car.x-l.a.x,z=car.z-l.a.z
    const t=clamp(x*l.ux+z*l.uz,0,l.len)
    const d=(x-l.ux*t)**2+(z-l.uz*t)**2
    if(d<distance){
      distance=d
      driver.edge=i
      driver.at=l.at+t
    }
  }
}

function risks(life,car,player) {
  const ux=sin(car.yaw),uz=-cos(car.yaw)
  const half=vehicleLength(car)*.5
  let closest=31, ahead=null, avoid=0, stop=Infinity, meetingBike=false
  for(const other of life.cars){
    if(other===car||distance2(other,car)>35**2||abs((other.ground||0)-(car.ground||0))>3.74)continue
    const x=other.x-car.x,z=other.z-car.z, d=x*ux+z*uz
    if(d<=0)continue
    const align=abs(cos(other.yaw-car.yaw))
    const side=z*ux-x*uz
    if(abs(side)>1.18+.5*(vehicleWidth(other)*align+vehicleLength(other)*abs(sin(other.yaw-car.yaw))))continue
    const room=d-half-vehicleLength(other)*.5*align
    if(room>=closest)continue
    closest=room
    ahead=other
    avoid=side
  }
  const walk=p=>{
    if(p.ground>(car.ground||0)+2.65||p.swimming||p.ground<(car.ground||0)-1.94)return
    const x=p.x-car.x,z=p.z-car.z,d=x*ux+z*uz
    if(d<=0||d>=25)return
    const across=abs(z*ux-x*uz)
    // NPC motorcyclists live in the pedestrian list. Allow for the
    // front wheel and slow early so both vehicles can clear the bend.
    if(car.hired&&p.scooter?.ai?.proxy&&d<16&&across<2.45&&cos(p.yaw-car.yaw)<-.75){
      meetingBike=true
      if(across<1.56)stop=min(stop,d-half-1.42)
    }else if(across<1.53)stop=min(stop,d-half-.76)
  }
  if(!player.hidden&&!player.car&&!player.passenger)walk(player)
  for(const n of life.people)if(n.hp>0&&n.gesture!=='down')walk(n)
  return {closest,ahead,avoid,stop,meetingBike}
}

// A parked van or a person waiting near the corner can leave no room
// to finish a turn. Only retreat from a stationary person with a clear
// escape path. Bounding volumes still stop the vehicle during the move.
function backAway(life,car,player){
  const u=sin(car.yaw),v=-cos(car.yaw)
  const half=vehicleLength(car)*.5
  const clear=p=>{
    const a=p.x-car.x,b=p.z-car.z,forward=a*u+b*v
    return abs(b*u-a*v)>2.2||forward< -half-6||forward>1&&(p.speed||0)<.24
  }
  return (player.car||player.hidden||car.hired&&player.passenger===car||clear(player))&&life.people.every(clear)
}

// Test the whole passing corridor before committing to a lateral move.
function laneOpen(life,driver,car,side,distance,player){
  const {course,at,edge}=driver
  for(let t=0;t<=distance;t+=2.5){
    const road=aheadOn(course,at+t,edge)
    const p=offset(road,road.yaw,side)
    if(side){
      const street=life.world.nearest?.(p.x,p.z,14)
      if(street&&street.d>street.s.r.width*.5+.7)return false
    }
    if(!canFit(life.world,car,p,road.yaw))return false
    // A clear strip of asphalt can still contain a post at the kerb.
    if(car.hired&&side&&life.hooks?.fixture?.(p.x,p.z,1.05))return false
    for(const c of life.cars){
      if(c===car)continue
      if(collision(car,p,road.yaw,c))return false
      if(t>0&&cos(c.yaw-road.yaw)<-.72&&distance2(c,p)<9)return false
    }
    // The rider travels at the taxi's centre. Counting them as a walker
    // blocks both a small sidestep and the return to the original lane.
    if(life.people.some(n=>n.hp>0&&distance2(p,n)<8)||
       !player.car&&!(car.hired&&player.passenger===car)&&!player.hidden&&!player.swimming&&distance2(player,p)<10)return false
  }
  return true
}
function pass(life,driver,car,avoid,distance,player,meeting) {
  const sign=avoid<-.22?1:-1
  // Two oncoming drivers both keep right rather than choosing sides
  // according to small differences in heading while they approach.
  const steps=meeting?[.81,1.52,2.26,3.1]:[1.28,2.52,3.54,4.35]
  for(const d of steps)for(const side of (meeting?[d]:[sign*d,-sign*d])){
    if(laneOpen(life,driver,car,side,max(13,distance+7),player))return side
  }
  return 0
}

export class RoadDriver {
  constructor(course) {
    this.course=course
    this.edge=this.at=this.clock=this.offset=this.stall=this.best=0
    this.reverse=this.passUntil=this.nextLook=this.side=0
  }
  // Keep the driver's decisions separate from the simulation. A journey
  // test can send the same commands to Run.step, which already moves the
  // player's vehicle and updates its occupants, fixtures and damage.
  controls(life,car,player,dt,limit,hold=false) {
    this.clock+=dt
    nearestProgress(this,car)
    const {course,at,edge}=this
    const {links,length}=course
    const absSpeed=abs(car.speed)
    const cfg=specs[car.variant]
    const preview=max(5.2,3.55+absSpeed*.46)
    let target=min(limit,Math.sqrt(max(0,length-at-1.3)*8))
    if(links[edge].len<3.8)target=min(10,target)
    let indicator=0
    for(let i=edge+1;i<links.length&&links[i].at-at<70;i++){
      const bend=angle(links[i].yaw-links[i-1].yaw)
      if(abs(bend)<.09)continue
      const cap=max(3.2,5.08/(abs(bend)+.14))
      target=min(target,Math.sqrt(cap*cap+max(0,links[i].at-at-5)*10))
      if(!indicator&&abs(bend)>.38&&links[i].at-at<23)indicator=Math.sign(bend)
    }
    const {ahead,closest,avoid,stop,meetingBike}=risks(life,car,player)
    if(this.side&&this.clock>=this.passUntil){
      if(laneOpen(life,this,car,0,14,player))this.side=0
      else this.passUntil=this.clock+.35
    }
    if(ahead){
      const facing=cos(ahead.yaw-car.yaw)
      const meeting=facing<-.42&&!ahead.parked
      const leading=max(0,(ahead.speed||0)*facing)
      // At a shallow fork a merging car crosses the future course of
      // the driver first. Leave a time gap instead of squeezing through.
      const crossing=meeting&&facing>-.981&&ahead.speed>1.3&&closest>1.8
      if(meeting&&this.side<0)this.side=0
      if(crossing)target=min(target,Math.sqrt(max(0,closest-2.8-ahead.speed*1.32)*9))
      if(!crossing&&(!this.side||this.stall>1.3)&&this.clock>=this.nextLook&&closest<17&&ahead!==player.car&&leading<target*.72){
        this.nextLook=this.clock+.36
        this.side=pass(life,this,car,avoid,closest,player,meeting)
        if(this.side)this.passUntil=this.clock+clamp(23/max(4,absSpeed),1.6,4)
      }
      const margin=this.side?.66:1.55
      target=min(target,Math.sqrt(leading**2+max(0,closest-margin)*10))
    }
    if(stop<Infinity)target=min(target,Math.sqrt(max(0,stop)*11))
    if(this.side)indicator=Math.sign(this.side)
    this.offset+=(this.side-this.offset)*min(1,dt*3.2)
    const p=aheadOn(course,at+preview,edge)
    let aim=offset(p,p.yaw,this.offset)
    if(meetingBike)target=min(target,5)
    if(car.hired){
      // On a two-way residential lane as narrow as ул. Аэропорт, the
      // course can put both drivers near the centre. Approach slowly
      // and use the clear right edge, even if the course was re-planned.
      const u=sin(p.yaw),v=cos(p.yaw)
      const road=life.world.nearest?.(p.x,p.z,3.4,s=>s.r.type==='residential'&&s.r.drive&&!s.r.oneway&&
        s.r.width>=3.8&&s.r.width<5.4&&abs(s.dx*u-s.dz*v)>.95)
      if(road){
        const q=offset(road,p.yaw,min(road.s.r.width*.32,1.3))
        if(canFit(life.world,car,q,p.yaw)&&!life.hooks?.fixture?.(q.x,q.z,1.05))aim=q
        target=min(target,6)
      }
    }
    const diff=angle(yawTo(car,aim)-car.yaw)
    const turn=Math.atan2(2*cfg.span*sin(diff),max(1,gap(car,aim)))
    const lock=min(cfg.lock,Math.atan(cfg.span*15*cfg.grip*(1-.21*roadWetness(life))/max(absSpeed**2,.2)))
    const steer=clamp((turn-.046*(car.yawRate||0))*1.16/lock,-1,1)
    if(abs(diff)>.46)target=min(target,3.8)
    if(at>this.best+.8){this.best=at;this.stall=0}
    else this.stall+=dt
    // With a passenger both "no vehicle ahead" and player.car are null.
    // A taxi still needs to back off a fixed obstruction in that case.
    if(this.stall>1.5&&absSpeed<.5&&this.reverse+3.3<this.clock&&
        (ahead!==player.car||car.hired&&!ahead)&&length-at>5&&
        (stop===Infinity||this.stall>3&&stop<1&&backAway(life,car,player))){
      this.reverse=this.clock+1.49
    }
    const backing=this.reverse>this.clock
    const braking=hold||(!backing&&target<.1)
    const controls=braking?{handbrake:true}:backing?{gas:-1,steer:-steer*.36}:
      {gas:clamp((target-car.speed)*.74+.17,-1,1),steer}
    this.indicator=indicator
    return controls
  }
  step(life,car,player,dt,limit,hold=false) {
    const controls=this.controls(life,car,player,dt,limit,hold)
    car.turn=this.indicator
    // The player controller handles body-to-body impacts and urban props.
    // Mission drivers must also stop for people standing behind the van.
    const env={cars:life.cars,people:life.people,rain:life.rain,roadWater:life.roadWater,obstacle:(c,x,z,yaw,speed)=>{
      const pose={x,z,yaw,variant:c.variant}
      if(!player.hidden&&!player.car&&!player.passenger&&insideCar(player,pose,.34))return true
      for(const n of life.people){
        if(n.hp>0&&n.gesture!=='down'&&insideCar(n,pose,.29))return true
        const bike=c.hired&&n.scooter?.ai?.proxy
        if(bike&&collision(c,pose,yaw,bike,.04))return true
      }
      return life.obstacle?.(c,x,z,yaw,speed)
    }}
    const hit=driveCar(car,controls,dt,life.world,env)
    followDeck(life.world,car)
    if(hit>4&&car.hitCar===player.car&&player.car)hurtCar(player.car,car.x,car.z,(hit-4)*.69,'crash')
    if(controls.handbrake)car.brake=true
    return hit
  }
}
