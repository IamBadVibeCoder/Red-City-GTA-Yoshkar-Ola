import {CatmullRomCurve3,Vector3} from 'three'
import {navigable,surfaceY} from './geo/water.js'
import {fairway} from './life/river-path.js'
const {abs,hypot,min,max,sin,cos,atan2,exp}=Math
const wrap=a=>atan2(sin(a),cos(a))
// Separate trips along the channel, around the bend and under Theatre Bridge.
// Arc-length lookup is built on demand on the first visit to the river.
const trips=[
  {crew:[24,25],pace:2.05,from:.324,points:[[904,-323],[906,-379],[918,-409],[927,-385],[924,-339],[940,-294],[934,-263],[904,-277]]},
  {crew:[13],pace:1.67,from:.747,points:[[1095,-201],[1157,-193],[1205,-144],[1194,-87],[1144,-48],[1107,-63],[1090,-117],[1063,-174]]},
  {crew:[10,27],pace:2.19,from:.105,points:[[1011,-17],[1074,-3],[1095,51],[1071,127],[1027,212],[975,215],[996,172],[1029,118],[1021,62]]}
]
const curves=[]
export function cruisePoint(i,s,out={}){
  if(!curves[i]){
    const c=new CatmullRomCurve3(trips[i].points.map(([x,z])=>new Vector3(x,0,z)),true)
    c.arcLengthDivisions=512
    curves[i]={curve:c,length:c.getLength()}
  }
  const {curve,length}=curves[i],k=((s%length)+length)%length/length
  const p=curve.getPointAt(k),v=curve.getTangentAt(k)
  out.x=p.x;out.z=p.z;out.yaw=atan2(v.x,-v.z);out.length=length
  return out
}
export function cruiseCrew(i,solo=false){
  const crew=trips[i]?.crew
  return solo&&crew?.length===2?[crew[0]]:crew
}
export const toStern=1.293,fromStern=1.33

const drivers=new WeakMap()

// A radio emitter follows the same tourist rather than a fixed spot
// on the river. Keep it out of the save and out of the street crowd.
export function tourHost(b){
  let n=drivers.get(b)
  if(!n){
    const variant=b.crew[0]
    n={variant,gender:variant%2?'f':'m',hp:100,ground:surfaceY}
    drivers.set(b,n)
  }
  n.x=b.x;n.z=b.z;n.yaw=b.yaw
  return n
}
export function speakTour(g,b,index){
  const n=tourHost(b)
  if(!index&&g.t<n.invitedUntil)return
  // Never interrupt a story line or an active warning. If the helm is
  // taken during the greeting, allow one brief chance to answer it.
  n.reply=null
  const heard=g.life?.voice?.(n,'riverRide',index,true)
  if(!heard&&index)n.reply={index,after:g.t+.22,until:g.t+2.35}
  if(!index)n.invitedUntil=g.t+(heard?28:.72)
}
export function answerTour(g,b){
  const n=tourHost(b),word=n.reply
  if(!word||g.t<word.after)return
  if(g.t>=word.until||g.life?.voice?.(n,'riverRide',word.index,true)!==false)n.reply=null
  else word.after=g.t+.23
}

// The two pontoons, nose and keel all have to clear a bridge pier.
export function boatClear(w,x,z,yaw){
  if(!navigable(w,x,z,.807,1.75))return false
  const a=sin(yaw),b=cos(yaw)
  for(const k of [-.657,.657])for(const d of [-1.485,0,1.52]){
    if(!navigable(w,x+k*b+d*a,z+k*a-d*b,.196,1.743))return false
  }
  return true
}
export function otherVessel(boats,x,z,swim=false,except=null){
  if(boats)for(const b of boats){
    if(b===except||!b.active||abs(b.x-x)>4.4||abs(b.z-z)>4.4)continue
    if((b.x-x)**2+(b.z-z)**2<(swim?2.16**2:3.691**2))return true
  }
  return false
}
function afloat(w,x,z,yaw){
  if(!navigable(w,x,z,.974,1.87))return false
  for(const d of [-1.18,1.27]){
    if(!navigable(w,x+sin(yaw)*d,z-cos(yaw)*d,.878,1.87))return false
  }
  return true
}
function initial(i,t){
  const trip=trips[i],at=cruisePoint(i,0)
  const s=at.length*trip.from+t*trip.pace
  return cruisePoint(i,s,{i,s,crew:trip.crew,active:false,crank:i*1.41,speed:trip.pace,yawSpeed:0,helm:0,side:0,swerve:0,wait:0})
}
// A crew can inherit a boat wedged between a bridge support and
// the swimmer. Reserve space to pivot first. The crew can push off
// sideways; open water favours going astern with the pedals.
function clearTurn(w,x,z){
  for(let i=0;i<12;i++){
    const a=i*Math.PI/6
    if(!navigable(w,x+sin(a)*1.881,z-cos(a)*1.881,.29,1.87))return false
  }
  return true
}
function space(g,b,x,z){
  const p=g.player
  return (!(p.swimming||p.boat)||hypot(p.x-x,p.z-z)>(p.boat?3.726:2.232))&&
    !otherVessel(g.boats,x,z,false,b)&&boatClear(g.world,x,z,b.yaw)
}
function setOut(g,b,first=true){
  const w=g.world
  if(clearTurn(w,b.x,b.z))return
  let reverse
  for(const a of [0,.201,-.201,.386,-.386,.514,-.514,.669,-.669,.878,-.878,Math.PI,1.241,-1.241,1.56,-1.56,
      2.834,-2.834,2.4,-2.4,1.975,-1.975]){
    const dx=-sin(b.yaw+a),dz=cos(b.yaw+a)
    for(let d=.22;d<6.2;d+=.22){
      const x=b.x+dx*d,z=b.z+dz*d
      if(!space(g,b,x,z))break
      // In an inside corner there may be no single clear diagonal.
      // Give the bow half a metre of breathing room and check again.
      if(first&&!a&&d>.615&&!reverse)reverse={dx,dz,d,speed:.676,along:-1,check:true}
      if(d<.846||!clearTurn(w,x,z))continue
      return {dx,dz,d,speed:.515+.706*abs(cos(a)),along:-cos(a)}
    }
  }
  return reverse
}
function pushOff(g,b,dt){
  const drift=b.drift
  if(!drift)return false
  const d=min(drift.d,dt*drift.speed)
  const x=b.x+drift.dx*d,z=b.z+drift.dz*d
  if(!space(g,b,x,z)){
    b.drift=null;b.speed=0
    return false
  }
  b.x=x;b.z=z;b.yawSpeed=0;b.helm=0;b.speed=drift.along*drift.speed
  b.crank+=d*2.7*drift.along
  drift.d-=d
  if(drift.d<.005)b.drift=drift.check?setOut(g,b,false):null
  return true
}
function clearHeading(b,p,range,goal){
  const bearing=atan2(p.x-b.x,b.z-p.z)
  const angle=wrap(goal-bearing)
  const margin=Math.asin(min(1,(p.boat?4.052:2.52)/range))
  if(abs(angle)>=margin+.16)return goal
  const sign=angle<0?-1:1
  return bearing+sign*(margin+.16)
}
// A solo tourist who sees someone swimming towards the craft can
// present the free starboard seat. Don't turn back for a recent rider
// or alongside a bridge support. A stationary swimmer gets a clear lane.
function invite(g,b,dx,dz,range,dt){
  const p=g.player
  if(!p.swimming||range>13**2||b.crew.length!==1||b.rejoin||b.cooldown||g.t<b.passAt||
    g.life?.wanted||g.enemies?.length||g.remaining>0||g.passengers||g.chase?.active){
    b.meet=0
    return false
  }
  if(!b.meet){
    if(range>10.9**2||!(p.speed>.42)||g.t<b.lookAt||
       dz*cos(p.yaw)-dx*sin(p.yaw)<.59*Math.sqrt(range))return false
    if(!clearTurn(g.world,b.x,b.z)){b.lookAt=g.t+.35;return false}
    b.meet=5.2
    b.wait=0
  }
  b.meet=max(0,b.meet-dt)
  if(!b.meet)b.passAt=g.t+19
  else if(range<7.7**2)speakTour(g,b,0)
  return b.meet>0
}
function move(g,b,dt){
  const p=g.player,i=b.i,t=g.t,w=g.world,aboard=p.boat===b
  const dx=p.x-b.x,dz=p.z-b.z,r=dx*dx+dz*dz
  const open=g.minutes>=9*60+i*26&&g.minutes<19*60-i*15
  const visible=r<306**2
  if(!b.active){
    if(!open||r<7**2)return
    // Never switch an occupied or visible crew when the date changes.
    const day=(g.day||0)%3
    b.crew=cruiseCrew(i,i===0&&day===1||i===2&&day===2)
    b.meet=0;b.passAt=0
    b.active=true
  }else if(!open&&!visible&&!aboard){b.active=false;return}
  if(b.cooldown)b.cooldown=max(0,b.cooldown-dt)
  if(b.returnSeat){
    b.returnSeat=max(0,b.returnSeat-dt)
    if(!b.returnSeat&&b.rejoin)b.drift=setOut(g,b)
    return
  }
  if(!aboard&&pushOff(g,b,dt))return
  const guide=fairway(w,b,cruisePoint)
  if(guide?.anchor){
    b.speed=0
    return
  }
  const offering=!aboard&&invite(g,b,dx,dz,r,dt)
  const wake=sin(.269*t+5*i)
  const power=trips[i].pace*(.915+.079*wake+.048*sin(.158*t+2*i))
  if(!aboard&&(p.swimming||p.boat)){
    if(r<17**2){
      const cross=dx*cos(b.yaw)+dz*sin(b.yaw)
      const ahead=dx*sin(b.yaw)-dz*cos(b.yaw)
      const watch=ahead>-.25&&abs(cross)<(p.boat?5.4:3.4)
      if(watch&&!offering){
        if(!b.wait)b.swerve=cross>0?-1:1
        b.wait=4.4
      }
      b.alert=2.8
    }
  }
  if(b.alert)b.alert=max(0,b.alert-dt)
  if(b.wait)b.wait=max(0,b.wait-dt)
  const side=b.wait&&!guide?b.swerve*6.28:0
  b.side+=(side-b.side)*(1-exp(-dt*(b.wait?.735:.37)))
  const look=guide||cruisePoint(i,b.s+5.25)
  const x=look.x+cos(look.yaw)*b.side,z=look.z+sin(look.yaw)*b.side
  let aim=atan2(x-b.x,b.z-z)
  if(offering)aim=atan2(dx,-dz)-Math.PI/2
  else if((p.swimming||p.boat)&&!aboard&&r<12**2)aim=clearHeading(b,p,Math.sqrt(r),aim)
  b.helm=max(-1,min(1,wrap(aim-b.yaw)*1.79))
  b.yawSpeed+=(b.helm*(offering?.539:.879)-b.yawSpeed)*(1-exp(-dt*4.85))
  const yaw=b.yaw+b.yawSpeed*dt
  // A swimmer within speaking distance must be able to reach the side.
  // Leave the central fairway clear well before a close encounter.
  const approach=p.swimming&&r<7.4**2
  const speed=power*(offering?.068:approach?.326:b.alert?.772:1)*(1-.32*abs(b.helm))*
    (guide&&abs(wrap(aim-b.yaw))>1.17?.11:1)
  b.speed+=(speed-b.speed)*(1-exp(-dt*2.35))
  const nx=b.x+sin(yaw)*dt*b.speed,nz=b.z-cos(yaw)*dt*b.speed
  const jam=!aboard&&(p.boat||p.swimming)&&r<4.2**2&&hypot(nx-p.x,nz-p.z)<(p.boat?3.72:2.23)||
    otherVessel(g.boats,nx,nz,false,b)
  const sensitive=offering||guide||abs(b.side)>.012||aboard||b.offTrack
  const hard=sensitive&&w.submerged&&!boatClear(w,nx,nz,yaw)
  if(jam||hard||abs(b.side)>.012&&!afloat(w,nx,nz,yaw)){
    if(!jam){b.wait=0;b.side*=.91}
    if(!sensitive||!w.submerged||boatClear(w,b.x,b.z,yaw))b.yaw=yaw
    else b.yawSpeed=0
    b.speed=0
    return
  }
  b.yaw=yaw;b.x=nx;b.z=nz;b.crank+=dt*(2.62*b.speed+.79)
  if(guide)return
  // Let the target wait while going around a swimmer.
  b.s+=dt*b.speed*min(1.38,max(0,1+(5.25-hypot(b.x-look.x,b.z-look.z))*.35))
}
export function passengerCourse(g,b,dt){move(g,b,dt)}

export function riverLife(g,dt){
  if(!g.world.sites.pier)return
  const {x,z}=g.player
  if(!g.player.boat?.tour&&(x<503||x>1610||z< -819||z>635)&&
      !g.boats?.some(b=>b.active&&hypot(b.x-x,b.z-z)<338)){
    g.boats=null
    return
  }
  g.boats??=trips.map((_,i)=>initial(i,g.t))
  const taken=g.player.boat
  if(taken?.tour)g.boats[taken.i]=taken
  for(const b of g.boats)if(b!==taken){
    // Hospital or checkpoint recovery can release the craft as well.
    if(b.tour){b.tour=0;b.change=null;b.rejoin=!b.guest;b.guest=false}
    move(g,b,dt)
  }
}
