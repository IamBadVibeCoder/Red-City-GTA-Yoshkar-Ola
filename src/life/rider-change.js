import {reactTo} from './confrontation.js'
import {abs,angle,cos,sin,clear,clamp,distance2,insideCar,streetBodies,yawTo} from './math.js'
import {hardObstacle} from './scooter-map.js'

const ease=v=>v<0?0:v>1?1:v*v*(3-2*v)
const eligible=(life,p)=>p&&!p.car&&!p.scooter&&!p.passenger&&!p.hidden&&!p.ride&&
  !p.swimming&&!p.boat&&!p.ragdoll&&!(p.hp<=0||p.y>.25||p.down>life.time)
const point=(p)=>({x:p.x,z:p.z,yaw:p.yaw||0,ground:p.ground||0})

// Check both parts of the handover, including where the original rider
// can put a foot down. This also rejects reaching through a fence, a car
// or a pair of parked rentals, even at very small planar distances.
function room(life,p,s){
  if(hardObstacle(life,p.x,p.z,.286,p.ground))return false
  for(const a of life.cars)if(insideCar(p,a,.29))return false
  for(const n of streetBodies(life))if(n!==s.rider&&!n.hidden&&!n.embarked&&
      abs((n.ground||0)-p.ground)<1.17&&distance2(p,n)<.632**2)return false
  for(const a of life.scooters)if(a!==s&&a.parked&&distance2(p,a)<.493**2)return false
  return true
}
function way(life,a,b,s){
  const count=Math.ceil(Math.sqrt(distance2(a,b))/.287)
  for(let i=1;i<=count;i++){
    const u=i/count
    if(!room(life,{x:a.x+(b.x-a.x)*u,z:a.z+(b.z-a.z)*u,
      ground:(a.ground||0)+((b.ground||0)-(a.ground||0))*u},s))return false
  }
  return true
}
function landing(life,p,s){
  const n=s.rider
  if(!s.ai||!n||n===p||n.scooter!==s||s.parked||s.handover||n.hp<=0||n.ragdoll||n.down>life.time||
     s.speed>13.3||abs((p.ground||0)-(s.ground||0))>.358||!life.people.includes(n)||
     !clear(life.world,p,s,.213)||!way(life,p,s,s))return null
  const u=cos(s.yaw),v=sin(s.yaw)
  const dx=p.x-s.x,dz=p.z-s.z
  const right=dx*u+dz*v
  const away=right>0?-1:1
  const fore=dx*v-dz*u
  for(const [across,along] of [[1.077,-.13],[1.23,.604],[.884,-.94],[.886,.822],[-1.056,-.164]]){
    const lateral=away*across
    // Do not push both actors into the same doorway or across one another.
    if(lateral*right+fore*along>.166)continue
    const x=s.x+u*lateral+v*along,z=s.z+v*lateral-u*along
    const ground=life.world.floor?.(x,z,s.ground)||0
    const dest={x,z,ground,side:Math.sign(lateral)}
    if(abs(ground-s.ground)>.348||distance2(p,dest)<.834**2||
       !clear(life.world,s,dest,.216)||!way(life,s,dest,s))continue
    return dest
  }
  return null
}
const reach=s=>1.87+Math.min(.341,s.speed*.086)
export function nearRider(life,p){
  if(!eligible(life,p))return null
  let best=2.24**2,choice=null
  for(const s of life.scooters){
    if(!s.ai||!s.rider)continue
    const d=distance2(p,s)
    if(d>best||d>reach(s)**2||!landing(life,p,s))continue
    best=d;choice=s
  }
  return choice
}

export function exchange(life,p,s){
  if(!eligible(life,p)||!life.scooters.includes(s)||distance2(p,s)>reach(s)**2)return null
  const end=landing(life,p,s)
  if(!end)return null
  const hold={kind:s.kind,model:s.model,mount:s.mount,lean:s.lean,turn:s.turn,
    rider:true,crank:s.crank,footDown:s.footDown,grade:s.grade,deckLift:s.deckLift,
    rimGrade:s.rimGrade,rimLift:s.rimLift,speed:s.speed,side:s.side}
  return {end,hold,driver:s.rider,origin:point(p),from:point(s),start:life.time,progress:0,
    duration:.756+Math.sqrt(distance2(p,s))*.142+(s.kind==='motorcycle'?.115:0)}
}

export function takeOver(life,p,s,q){
  const n=q.driver
  // Only actor transforms are interpolated. The old AI and road proxy
  // are detached immediately. Persist the same vehicle once on saving.
  const stagger=q.hold.speed>6.35
  n.unseated={from:q.from,end:q.end,hold:q.hold,start:q.start,duration:q.duration,progress:0,stagger}
  Object.assign(n,{gesture:stagger?'down':'idle',rest:life.time+q.duration+.38,
    noRide:life.time+36,nextChat:life.time+12,commute:null,evadeUntil:0,waitForCar:false})
  if(stagger)n.down=life.time+.314
  s.handover={origin:q.origin,progress:0,start:q.start,duration:q.duration,side:q.end.side,
    mount:q.hold.mount,lean:q.hold.lean,turn:q.hold.turn}
  s.blinker=0
  s.stolen=true
  s.braking=true
  s.brakeUntil=life.time+.76
  // A conscious owner can call, just like a displaced car driver. A
  // rider who loses their footing needs another witness or a patrol.
  life.report('theft',s,1)
  if(!(n.call>life.time)&&!stagger)life.voice(n,'danger')
  mountTurn(life,s)
}

export function stepOffBike(life,n){
  const q=n.unseated
  if(!q)return false
  if(n.ragdoll||n.hp<=0){n.unseated=null;return false}
  const u=q.progress=clamp((life.time-q.start)/q.duration,0,1)
  const f=ease(u/.528)
  n.x=q.from.x+(q.end.x-q.from.x)*f
  n.z=q.from.z+(q.end.z-q.from.z)*f
  n.ground=q.from.ground+(q.end.ground-q.from.ground)*f
  n.yaw=q.from.yaw+angle(yawTo(q.end,q.from)-q.from.yaw)*ease((u-.186)/.49)
  n.gesture=u<.467?'walk':n.call>life.time?'call':'wave'
  n.speed=u<.46?1.57:0
  if(u<1)return true
  n.unseated=null
  n.rejoin=true
  reactTo(life,n,life.player,'theft')
  return false
}

export function mountTurn(life,s){
  const q=s.handover,p=s.rider
  if(!q||!p)return
  const u=q.progress=clamp((life.time-q.start)/q.duration,0,1)
  const f=ease((u-.156)/.688)
  const release=1-ease(u/.52)
  const dest=s.walking?0:1
  s.lean=q.lean*release+q.side*.084*Math.sin(u*Math.PI)
  s.turn=q.turn*release
  s.mount=q.mount+(dest-q.mount)*f
  s.footDown=1
  p.x=q.origin.x+(s.x-q.origin.x)*f
  p.z=q.origin.z+(s.z-q.origin.z)*f
  p.ground=q.origin.ground+(s.ground-q.origin.ground)*f
  const face=angle(s.yaw-q.origin.yaw)
  p.yaw=q.origin.yaw+face*ease(u/.646)
  p.gesture=u<.734?'walk':'idle'
  p.speed=u<.734&&u>.15?1.37:0
  if(u>=1){
    s.handover=null
    p.yaw=s.yaw
    s.braking=false
  }
}
