import {canFit,collision,redDistance,fixedPost} from './road-space.js'
import {streetBodies,sin,cos,abs,min,max,angle,clamp,yawTo,gap,insideCar,vehicleLength,vehicleWidth,distance2} from './math.js'

// Sample only at a stopped bottleneck and only in the two closest lanes.
// Both vehicles need room to turn their noses before the other one goes.
export function paved(segments,p,radius){
  if(!segments.length)return true
  for(const s of segments){
    const t=clamp((p.x-s.a.x)*s.dx+(p.z-s.a.z)*s.dz,0,s.len)
    const x=p.x-s.a.x-s.dx*t,z=p.z-s.a.z-s.dz*t
    if(x*x+z*z<(s.r.width*.5-radius+.39)**2)return true
  }
  return false
}
function conflict(life,c){
  const u=sin(c.yaw),v=-cos(c.yaw)
  const l=vehicleLength(c)/2,w=vehicleWidth(c)/2
  let nearest,dist=Infinity
  function check(other){
    if(other===c||distance2(other,c)>12**2||abs(other.speed)>.82)return
    const alignment=cos(c.yaw-other.yaw),across=abs(sin(c.yaw-other.yaw))
    const dx=other.x-c.x,dz=other.z-c.z,front=u*dx+v*dz,side=u*dz-v*dx
    // Another bumper or a rider's front wheel can sit just off the
    // rear corner as the leading vehicle turns. Straighten first.
    const pinned=front<.32&&abs(side)>w+.23&&(
      (other.bike||c.route?.points?.[0]?.turn||c.wait>1.82&&c.accel>=0)&&collision(c,c,c.yaw,other,.14)||
      c.wait>2&&c.accel>=0&&abs(alignment)<.35&&collision(c,c,c.yaw,other,.02))
    const alongside=pinned||alignment>.81&&abs(side)>1.38&&abs(front)<(other.transit?7:2.55)
    // A vehicle perpendicular to our door can still pin the rear
    // corner on a turn, just after its centre falls behind ours.
    if(!alongside&&front<.3&&(abs(alignment)>.35||front< -l*.62))return
    const length=vehicleLength(other)/2,width=vehicleWidth(other)/2
    const buffer=front-l-abs(alignment)*length-across*width
    if(buffer>(c.wait>5?3.12:2.34)||abs(side)>w+abs(alignment)*width+across*length+.64)return
    const value=buffer+abs(side)*.3
    if(value<dist){dist=value;nearest={other,alignment,front,side,buffer,alongside}}
  }
  for(const b of life.cars)check(b)
  for(const n of life.people)if(n.scooter?.ai?.proxy)check(n.scooter.ai.proxy)
  return nearest
}

const wiggle=[0,.052,-.052,.124,-.124,.225,-.225,.285,-.285]
const parallel=[0,.007,-.007,.014,-.014,.025,-.025,.046,-.046,.102,-.102]
const distances=[.021,.12,.33,.62,.97,1.31,1.73,2.1,2.56,3,3.55,4,4.55]
function manoeuvre(life,c,b,goal,player,stop,alongside){
  const nearby=life.cars.filter(n=>n!==c&&distance2(c,n)<14**2)
  const people=[]
  for(const n of streetBodies(life)){
    if(n.hp<=0&&n!==life.emergency?.person||abs((n.ground||0)-(c.ground||0))>2.65||distance2(c,n)>11**2)continue
    if(n.scooter?.ai?.proxy)nearby.push(n.scooter.ai.proxy)
    else people.push(n)
  }
  if(!player.hidden&&!player.car&&!player.passenger)people.push(player)
  const segments=life.world.near(c.x,c.z,11,'segments').filter(q=>q.r?.drive)
  const width=vehicleWidth(c)*.5
  // A rear corner pinned across a tight turn can already lie off
  // the carriageway. Allow only a short forward arc within the kerb.
  const clipped=alongside&&!paved(segments,c,width)&&abs(cos(c.yaw-b.yaw))<.35
  const p={x:c.x,z:c.z,yaw:c.yaw,variant:c.variant,model:c.model,bike:c.bike}
  const angle0=angle(yawTo(c,goal)-c.yaw),gap0=gap(c,goal)
  const k=c.route.freight?.14:c.bike?.35:.28
  const turns=[clamp(2*angle0/max(gap0,2),-k,k),...(alongside?parallel:wiggle)]
  const ux=sin(b.yaw),uz=-cos(b.yaw)
  const trial=distances.map(d=>({x:b.x+ux*d,z:b.z+uz*d}))
  function free(q){
    const i=trial.findIndex(a=>collision(b,a,b.yaw,q))
    return i<0?distances.at(-1):i?distances[i-1]:0
  }
  const old=free(c)
  const trapped=c.wait>5.72&&b.wait>3.1&&abs(cos(c.yaw-b.yaw))<.94
  let best,base=.19
  for(const dir of [1,-1]){
    if(dir<0&&(best?.length>1.13||c.backed>life.time||c.bike&&c.wait<1.72))continue
    for(const turn of turns){
      if(abs(turn)>k+.01)continue
      p.x=c.x;p.z=c.z;p.yaw=c.yaw
      let previous=0
      for(const d of distances){
        if(dir>0&&d>stop||dir<0&&d>(c.bike?1.82:2.65)||abs(turn*d)>.94)break
        const ds=d-previous
        previous=d
        p.yaw+=ds*turn
        p.x+=sin(p.yaw)*dir*ds
        p.z-=cos(p.yaw)*dir*ds
        if(nearby.some(n=>collision(c,p,p.yaw,n))||people.some(n=>insideCar(n,p,.412)))break
        if(d<.32)continue
        if(!canFit(life.world,c,p,p.yaw))break
        if(!paved(segments,p,width)&&(!clipped||dir<0||d>2.18||!paved(segments,p,-.18)||
          life.hooks?.fixture?.(p.x,p.z,width)))break
        if(d<(alongside?.55:.91))continue
        const nextAngle=abs(angle(yawTo(p,goal)-p.yaw))
        const improvement=free(p)-old
        const toward=dir>0?min(gap0,d)-max(0,gap(p,goal)-max(0,gap0-d)):.03
        const release=dir<0&&trapped?.52*min(d,1.66):0
        const score=release+toward+.52*improvement+.67*(abs(angle0)-nextAngle)-.27*abs(turn)*d-(dir<0?.12+.11*d:0)
        if(score<=base)continue
        base=score
        best={dir,turn,length:d,distance:0,cap:dir>0?2.16:1.55,arc:5,relief:true}
      }
    }
  }
  return best
}
export function junctionRoom(life,c,goal,player){
  c.nextPass=life.time+.84+(c.priority??.5)*.24
  if(c.parkingMove||c.pullOff||c.siren||c.speed>.18||c.route.end&&gap(c,goal)<11)return
  const pair=conflict(life,c)
  if(!pair)return
  const {other:b,alignment}=pair
  // A stopped long vehicle already asks its neighbours to clear the
  // swept rear corner. Do not send one of them back into its turning arc.
  if(b.manoeuvre||b.transit&&(!pair.alongside||b.stuck>.46)||b.chase||b.parkingMove||b.siren||b.pullOff)return
  if(alignment>.68&&!b.parked&&b.hp>0&&!pair.alongside&&!(c.wait>5.72&&b.wait>3.1&&alignment<.94))return
  const stop=redDistance(life,c)
  if(stop<.93)return
  if(alignment<-.982&&pair.front>2.7&&meetHeadOn(life,c,b,pair.side,player))return
  const move=manoeuvre(life,c,b,goal,player,stop,pair.alongside)
  if(!move)return
  c.manoeuvre=move
  if(move.dir<0)c.backed=life.time+8
}

const access=type=>type==='service'||type==='living_street'
const local=type=>type==='residential'||type==='unclassified'||access(type)
const avenue=type=>type==='tertiary'||type==='secondary'||type==='primary'||type==='trunk'

// Keep an exit beyond the crossing free for at least one full car.
// Consider the outgoing lane, including the offset on a two-way road.
export function boxAt(s,dir,next,sign,out,turn){
  const node=dir>0?s.b:s.a
  if(node.links.length<3)return null
  let half=0,priority=false
  for(const a of node.links){
    if(a===s||!a.r.drive||a.r.type==='service')continue
    if(abs(s.dx*a.dz-s.dz*a.dx)>.52){
      half=max(half,a.r.width*.5)
      if(local(s.r.type)&&avenue(a.r.type)||access(s.r.type)&&a.r.type==='residential')priority=true
    }
  }
  if(!half)return null
  return {x:node.x,z:node.z,u:s.dx*dir,v:s.dz*dir,out,w:next.dx*sign,k:next.dz*sign,half,turn,priority,
    narrow:s.r.width<=8.4&&next.r.width<=8.4&&half<=4.2}
}

// On a minor road, check both directions before turning left or crossing.
// For a right turn only the near lane conflicts. Project the passing car
// back to the crossing rather than treating a neighbouring road as traffic.
function priorityGap(box,b,u,v){
  if(b.speed<.74)return false
  const side=v*box.u-u*box.v
  if(abs(side)<.64||box.turn===1&&side<0)return false
  const x=b.x-box.x,z=b.z-box.z
  const d=(x*box.v-z*box.u)/side
  const half=vehicleLength(b)*.5
  if(d< -half-2||d>half+3.1+b.speed*(box.turn===1?3.14:3.64))return false
  const track=(x+d*u)*box.u+(z+d*v)*box.v
  return abs(track)<box.half+1.23
}

// A resident already easing off at the driveway will stop before the
// edge. Do not have a driver on the avenue predict that both vehicles
// continue at their current speed all the way to the same point.
export function givingWay(life,b,u,v){
  const box=b.route?.box
  if(!box?.priority||b.driven||b.parked||b.siren||b.weave||b.manoeuvre||
      !(box.yielding>life.time||box.turn===1&&u*box.w+v*box.k<-.78))return false
  if(abs(u*box.u+v*box.v)>.66||sin(b.yaw)*box.u-cos(b.yaw)*box.v<.87)return false
  const room=(box.x-b.x)*box.u+(box.z-b.z)*box.v-box.half-vehicleLength(b)*.5
  return room>.53+b.speed*b.speed/8.1
}

export function approachBox(life,c){
  const box=c.route.box
  if(!box||distance2(box,c)>39**2)return Infinity
  const road=(box.x-c.x)*box.u+(box.z-c.z)*box.v
  const length=vehicleLength(c)
  const stop=road-box.half-length*.5-.42
  if(stop<-.18||stop>32)return Infinity
  const left=box.turn===-1&&road<24
  const outer=box.half+length+1.6
  for(const b of life.cars){
    if(b===c||b.parked||b.hp<=0||b.parkingMove||distance2(b,box)>44**2)continue
    const u=sin(b.yaw),v=-cos(b.yaw)
    if(box.narrow&&stop<17&&abs(b.speed)<2.85&&abs(u*box.u+v*box.v)<.84){
      const x=b.x-box.x,z=b.z-box.z
      if(abs(x*box.u+z*box.v)<box.half+.84&&abs(z*box.u-x*box.v)<box.half+.84)return stop
    }
    if(box.priority&&stop<18&&priorityGap(box,b,u,v)){
      box.yielding=life.time+.31
      return stop
    }
    if(left&&b.turn!==-1&&b.speed>1.17&&u*box.u+v*box.v<-.86){
      const x=b.x-box.x,z=b.z-box.z
      const d=x*box.u+z*box.v
      const lane=z*box.u-x*box.v
      if(d>0&&d<min(36,4+b.speed*2.35)&&lane<-.16&&lane> -6.4)return stop
    }
    // A long left-turning vehicle must keep the swept part of the
    // junction clear if a bus already protrudes into it on the far side.
    if(left&&length>5.32&&b.transit&&u*box.w+v*box.k<-.84){
      const x=b.x-box.x,z=b.z-box.z
      const nose=x*box.w+z*box.k-vehicleLength(b)*.5
      if(nose> -2&&nose<box.half+.53&&abs(x*box.k-z*box.w)<box.half+1)return stop
    }
    if(abs(b.speed)>.71||u*box.w+v*box.k<.79)continue
    const x=b.x-box.out.x,z=b.z-box.out.z
    const ahead=x*box.w+z*box.k
    if(ahead<0||ahead-vehicleLength(b)*.5>outer)continue
    const offset=abs(z*box.w-x*box.k)
    if(offset<(vehicleWidth(c)+vehicleWidth(b))*.5+.17)return stop
  }
  return Infinity
}

// The sensor can raise a gate even if an NPC has not yet joined its road.
// Use the moving beam's actual footprint and forget a destroyed cabinet.
export function gated(life,s){
  if(!life.hooks?.fixture)return false
  if(s.liftGates){
    for(const g of s.liftGates){
      const o=life.hooks.fixture(g.x,g.z,.15)
      if(o?.kind==='barrier'&&o.hp>0)return true
    }
    return false
  }
  if(s.barrier){
    const o=life.hooks.fixture(s.barrier.x,s.barrier.z,.15)
    if(o?.kind==='barrier'&&o.hp>0)return true
  }
  if(s.r.type!=='service'||s.len<4)return false
  const x=s.a.x+s.dx*4,z=s.a.z+s.dz*4
  const o=life.hooks.fixture(x,z,.15)
  return o?.kind==='barrier'&&o.hp>0
}

// A pursuit can leave the route graph or reach a gate after it was routed.
export function closedArm(life,c,q,yaw){
  const layer=life.world.layers?.liftGates
  if(!layer)return touchesArm(life,c,q,yaw,life.world.sites?.baton)
  for(const gate of layer.at(q.x,q.z)){
    if(touchesArm(life,c,q,yaw,gate))return true
  }
  return false
}

function touchesArm(life,c,q,yaw,gate){
  if(!gate||distance2(gate,q)>9**2||!life.hooks?.fixture)return false
  const o=life.hooks.fixture(gate.x,gate.z,.13)
  if(o?.kind!=='barrier'||o.hp<=0)return false
  const l=vehicleLength(c)*.5,w=vehicleWidth(c)*.5
  const a=o.cos,b=o.sin,h=(o.width??3.85)*.5
  const u=sin(yaw),v=-cos(yaw),x=q.x-o.x,z=q.z-o.z
  const F=abs(a*u+b*v),S=abs(a*v-b*u)
  if(abs(x*a+z*b)>l*F+w*S+h||abs(z*a-x*b)>w*F+l*S+.11||
     abs(x*u+z*v)>l+h*F+.11*S||abs(z*u-x*v)>w+h*S+.11*F)return false
  return distance2(c,gate)>distance2(q,gate)||abs((c.z-gate.z)*a-(c.x-gate.x)*b)>abs(z*a-x*b)
}

export function edgeBias(life,c,bias){
  if(!bias)return 0
  const hit=life.world.nearest?.(c.x,c.z,9)
  if(!hit)return 0
  const {s}=hit
  const sign=sin(c.yaw)*s.dx-cos(c.yaw)*s.dz>0?1:-1
  const lateral=((c.z-hit.z)*s.dx-(c.x-hit.x)*s.dz)*sign
  const clearance=(s.r.width-vehicleWidth(c))*.5-.12-Math.sign(bias)*lateral
  return Math.sign(bias)*min(abs(bias),max(0,clearance)*1.32)
}

// Avoid introducing traffic already halfway into another driver's turn.
// A driver entering on the approach must have enough braking distance.
export function joinTraffic(life,c,s,t,dir){
  const node=dir>0?s.b:s.a
  const gap=dir>0?s.len-t:t
  const half=vehicleLength(c)*.5
  if(gap<31&&node.links.length>2){
    let cross=0
    for(const a of node.links){
      if(a!==s&&a.r.drive&&a.r.type!=='service'&&abs(s.dx*a.dz-s.dz*a.dx)>.54)
        cross=max(cross,a.r.width*.5)
    }
    if(cross){
      const room=gap-half-cross-.44
      if(room<0)return false
      c.speed=min(c.speed,Math.sqrt(room*5))
    }
  }
  const light=redDistance(life,c)
  if(light<Infinity)c.speed=min(c.speed,Math.sqrt(max(0,light-2.1)*5.5))
  return true
}

export function roadsideGap(life,c,goal,u,v){
  if(!life.hooks?.fixture||life.player&&distance2(c,life.player)>166**2)return Infinity
  const l=vehicleLength(c)*.5,w=vehicleWidth(c)*.5
  const range=min(gap(c,goal)+l,6+c.speed*1.72,31)
  for(let t=max(.3,l-.64);t<range;t+=1.29){
    const o=life.hooks.fixture(c.x+u*t,c.z+v*t,w*.83)
    if(!o?.kind||o.hp<=0)continue
    const front=(o.x-c.x)*u+(o.z-c.z)*v
    if(front<0||o.kind==='glass')continue
    return max(0,front-l-.27)
  }
  return Infinity
}

function shoulder(life,c){
  if(!c.route||c.chase||c.police&&life.wanted||c.siren||c.bike||c.transit||c.parked||c.hp<=0||
     c.driven||c.borrowed||c.owned||c.uncrewed||c.pullOff||c.parkingMove||abs(c.speed)>.29||
     c.backed>life.time||c.manoeuvre||c.panicStop)return 0
  const road=life.world.nearest?.(c.x,c.z,9)
  if(!road||road.s.r.oneway||road.s.r.width<4.8)return 0
  const u=sin(c.yaw),v=-cos(c.yaw)
  const {s}=road
  if(abs(u*s.dx+v*s.dz)<.972)return 0
  const side=(c.z-road.z)*u-(c.x-road.x)*v
  return min(1.81,max(0,s.r.width*.5-vehicleWidth(c)*.5-.19-side))
}
// A vehicle displaced onto the shoulder can be facing a roadside
// post. Back towards the centre of its lane once there is room.
export function returnToLane(life,c,player){
  c.nextPass=life.time+.84
  if(c.speed>.1||c.backed>life.time||c.siren||c.bike||c.chase||c.parkingMove||c.pullOff||c.panicStop)return
  const road=life.world.nearest?.(c.x,c.z,9)
  if(!road)return
  const {s}=road,u=sin(c.yaw),v=-cos(c.yaw)
  const side=(c.z-road.z)*u-(c.x-road.x)*v
  const edge=abs(side)+vehicleWidth(c)*.56-s.r.width*.5
  if(edge<-.15||abs(u*s.dx+v*s.dz)<.85)return freePost(life,c,player)
  const delta=clamp(.65+edge,.88,2.1)
  const m=backToSide(life,c,delta,player,-Math.sign(side))
  if(!m)return freePost(life,c,player)
  c.manoeuvre=m
  c.backed=life.time+9
  c.turn=-Math.sign(side)
}

// A van may have yielded to a turning bus and now face a post from
// across the road. A parallel shunt is of little use in that position.
// Back out while steering the nose towards a clear forward course.
function freePost(life,c,player){
  const goal=c.route?.points[0]
  if(!goal||c.wait<1.6||c.manoeuvre)return
  const streets=life.world.near(c.x,c.z,12,'segments').filter(q=>q.r.drive)
  const neighbours=life.cars.filter(n=>n!==c&&distance2(c,n)<14**2)
  const people=streetBodies(life).filter(n=>(n.hp>0||n===life.emergency?.person)&&distance2(c,n)<11**2)
  if(!player.car&&!player.passenger&&!player.hidden)people.push(player)
  const p={x:c.x,z:c.z,yaw:c.yaw,variant:c.variant,model:c.model,speed:0}
  const angle0=abs(angle(yawTo(c,goal)-c.yaw))
  const half=vehicleWidth(c)*.5
  const tight=c.route.freight?.17:.238
  let best,score=-Infinity
  for(const turn of [-tight,tight,-.09,.09,0]){
    p.x=c.x;p.z=c.z;p.yaw=c.yaw
    for(let i=1;i<=19;i++){
      const d=i*.24
      p.yaw+=turn*.24
      p.x-=sin(p.yaw)*.24;p.z+=cos(p.yaw)*.24
      if(neighbours.some(n=>collision(n,n,n.yaw,p))||people.some(n=>insideCar(n,p,.39))||
          !canFit(life.world,c,p,p.yaw)||fixedPost(life,c,p,-1))break
      if(d<1.34||!paved(streets,p,half*.74))continue
      const diff=abs(angle(yawTo(p,goal)-p.yaw))
      if(diff>max(.61,angle0-.13)||fixedPost(life,c,p,1))continue
      if(roadsideGap(life,p,goal,sin(p.yaw),-cos(p.yaw))<4)continue
      const value=1.42*(angle0-diff)-.12*d
      if(value>score){
        score=value
        best={dir:-1,turn,length:d,distance:0,cap:1.55,arc:5,relief:true}
      }
    }
  }
  if(best){
    c.manoeuvre=best
    c.backed=life.time+7
  }
}

function backToSide(life,c,shift,player,side=1){
  const turn=c.route.freight?.149:.212
  const arc=Math.acos(1-shift*turn*.5)/turn,length=arc*2
  const p={x:c.x,z:c.z,yaw:c.yaw,variant:c.variant,model:c.model}
  const neighbours=life.cars.filter(n=>n!==c&&distance2(c,n)<14**2)
  const people=streetBodies(life).filter(n=>n.hp>0&&n.gesture!=='down'&&distance2(c,n)<12**2)
  if(!player.car&&!player.passenger&&!player.hidden)people.push(player)
  const steps=Math.ceil(arc/.19)*2,ds=length/steps
  for(let i=0;i<steps;i++){
    p.yaw+=side*ds*turn*(i<steps/2?-1:1)
    p.x-=ds*sin(p.yaw)
    p.z+=ds*cos(p.yaw)
    if(neighbours.some(n=>collision(c,p,p.yaw,n))||people.some(n=>insideCar(n,p,.49))||
       !canFit(life.world,c,p,p.yaw)||life.hooks?.fixture?.(p.x,p.z,vehicleWidth(c)*.5))return null
  }
  return {dir:-1,turn:-side*turn,length,distance:0,cap:1.55,arc,relief:true,cooperate:true}
}

// On a narrow, two-way link two cars can end up nose to nose. Backing
// straight lets the other car close the same gap. Both drivers must line
// up to their right, and only if both paths behind them are clear.
function meetHeadOn(life,c,b,side,player){
  const aMax=shoulder(life,c),bMax=shoulder(life,b)
  if(aMax<.28||bMax<.28)return false
  const otherSide=(c.x-b.x)*cos(b.yaw)+(c.z-b.z)*sin(b.yaw)
  const need=(vehicleWidth(c)+vehicleWidth(b)+side+otherSide)*.5+.51
  if(need<.52||aMax+bMax<need)return false
  const shift=clamp(need*.5,max(.26,need-bMax),min(aMax,need-.26))
  const a=backToSide(life,c,shift,player)
  if(!a)return false
  const m=backToSide(life,b,need-shift,player)
  if(!m)return false
  c.manoeuvre=a
  b.manoeuvre=m
  c.backed=b.backed=life.time+11
  c.turn=b.turn=1
  return true
}
