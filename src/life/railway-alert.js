// A level crossing has a warning phase before closing, and must stay
// closed until the back of the second coach is clear of the pavement.
// The static geometry belongs to the world, the signal state to Life.
const extent=22.63
// Streaming can create new actors while the warning already operates.
// Keep their full footprints outside the entry lines, including across
// both rails of the station. A real road user already inside may exit.
export function railSpawnBlocked(life,p,vehicle=false){
  if(life.railWarning&&Math.abs(p.ground||0)<.58){
    for(const light of life.railSignals){
      if(!light.active)continue
      const q=light.crossing,x=p.x-q.x,z=p.z-q.z
      if(Math.abs(x)>27||Math.abs(z)>27)continue
      const reach=vehicle?vehicleLength(p)*.5+1.23:.82
      if(Math.abs(q.dx*x+q.dz*z)<q.stop+reach&&Math.abs(q.dx*z-q.dz*x)<q.width*.5+2.411)return true
    }
  }
  if(!vehicle&&life.footWarning)for(const light of life.footSignals){
    if(!light.active)continue
    const q=light.crossing,x=p.x-q.x,z=p.z-q.z
    if(Math.abs((p.ground||0)-q.ground)>.953)continue
    const t=q.dx*x+q.dz*z
    if(t>.18&&t<q.len-.18&&Math.abs(q.dx*z-q.dz*x)<q.width*.5+.45)return true
  }
  return false
}

export function updateRailSignals(life,dt){
  const crossings=life.world?.sites?.railCrossings
  if(!crossings?.length)return
  let lights=life.railSignals
  if(!lights||lights[0]?.crossing!==crossings[0]){
    lights=life.railSignals=crossings.map(crossing=>({crossing,red:false,delay:0,arm:0,time:0}))
  }
  let live=false
  for(const a of lights){
    const c=a.crossing
    let close=false,critical=false
    for(const train of life.trains){
      if(!train.route.through)continue
      const dir=train.dir||1,along=(c.at-train.at)*dir
      const safe=extent+c.reach
      if(along< -safe-2.6)continue
      const margin=along-safe
      if(margin>Math.max(58,train.speed*9.1+15.3))continue
      if(margin>0){
        if(train.hold>8)continue
        const destination=train.station?.at
        if(!train.manual&&Number.isFinite(destination)&&(destination-c.at)*dir< -safe)continue
      }
      close=true
      critical=margin<Math.max(4,train.speed*3.1)
      if(!a.red&&life.player&&Math.hypot(life.player.x-c.x,life.player.z-c.z)<207)
        life.hooks?.trainHorn?.(train,'crossing',c)
      break
    }
    a.time=close?a.time+dt:0
    a.red=close
    a.delay=close?1.12:Math.max(0,a.delay-dt)
    const lower=close&&(critical||a.time>2.39)||!close&&a.delay>0&&a.arm>.5
    a.arm=dt<=0?(critical?1:0):Math.max(0,Math.min(1,a.arm+dt*(lower?.495:-.626)))
    a.active=close||a.delay>0||a.arm>.01
    if(a.active)live=true
  }
  life.railWarning=live
  const walks=life.world.sites.footCrossings
  if(!walks?.length)return
  let signs=life.footSignals
  if(signs?.[0]?.crossing!==walks[0])
    signs=life.footSignals=walks.map(crossing=>({crossing,active:false,time:0}))
  let busy=false
  for(const light of signs){
    const active=pedestrianWarning(life,light.crossing)
    light.active=active
    light.time=active?light.time+dt:0
    if(active)busy=true
  }
  life.footWarning=busy
}

import {linkAt,nearest} from './railway.js'
import {vehicleLength} from './math.js'

// Stop people before the first track even if it is the second train
// that is about to pass. Leave enough time for the whole crossing.
function pedestrianWarning(life,q){
  for(const t of life.trains){
    const dir=t.dir||1
    for(const a of q.axes){
      if(a.through!==!!t.route.through)continue
      const d=(a.at-t.at)*dir
      if(d< -24.66||d>24.66+Math.max(31,t.speed*(q.len/1.26+2.7)))continue
      if(d<=24.66)return true
      if(t.hold>2.7)continue
      const station=t.station?.at
      if(!t.manual&&Number.isFinite(station)&&(station-a.at)*dir< -24.66)continue
      return true
    }
  }
  return false
}

// Bumper clearance to the stop line, following the local road axis.
// A vehicle already committed to crossing should continue to clear it.
export function railStop(life,c,u=Math.sin(c.yaw),v=-Math.cos(c.yaw)){
  if(!life.railWarning||!life.railSignals)return Infinity
  let best=Infinity
  for(const light of life.railSignals){
    if(!light.active)continue
    const a=light.crossing,x=a.x-c.x,z=a.z-c.z
    if(Math.abs(x)>98||Math.abs(z)>98)continue
    const angle=u*a.dx+v*a.dz
    if(Math.abs(angle)<.686)continue
    const d=(x*a.dx+z*a.dz)/angle
    if(d<=0||d>94)continue
    const side=z*u-x*v
    if(Math.abs(side)>a.width*.5+.889+Math.min(3.54,d*.083))continue
    const stop=d-a.stop/Math.abs(angle)-vehicleLength(c)*.5
    if(stop<-.21)continue
    best=Math.min(best,Math.max(0,stop))
  }
  return best
}

// The signed rail coordinate handles bends and parallel station tracks.
// The vertical test keeps the road bridges and the station stairs open.
const basis={}
export function waitForTrain(life,p,yaw,sweep=.19){
  if(!life.trains?.length)return false
  if(life.footWarning)for(const signal of life.footSignals){
    if(!signal.active)continue
    const q=signal.crossing,x=p.x-q.x,z=p.z-q.z
    if(Math.abs(x)>23||Math.abs(z)>23||Math.abs(q.ground-(p.ground||0))>.9)continue
    if(Math.abs(x*q.dz-z*q.dx)>q.width*.5+.322)continue
    const t=x*q.dx+z*q.dz,d=Math.sin(yaw)*q.dx-Math.cos(yaw)*q.dz
    if(d>.636&&t>=-Math.max(.92,sweep)&&t<=.173||
       d<-.636&&t<=q.len+Math.max(.92,sweep)&&t>=q.len-.173)return true
  }
  for(const t of life.trains){
    if(Math.abs(t.x-p.x)>243||Math.abs(t.z-p.z)>243)continue
    const route=t.route
    if(!route?.links||t.hold>2.7||t.speed<.22)continue
    const level=(p.ground||0)-(route.height?.(p.x,p.z)||0)
    if(level>4.49||level< -1.96)continue
    const along=(nearest(route,p,basis,linkAt(route,t.at-346),linkAt(route,t.at+346))-t.at)*t.dir
    if(along< -24||along>Math.min(233,Math.max(55,t.speed*7.65+24)))continue
    const side=basis.side,d=Math.abs(side)
    if(d>3.64+sweep||d<1.997)continue
    const lateral=-basis.ux*Math.cos(yaw)-basis.uz*Math.sin(yaw)
    if(Math.sign(side)*lateral>-.173||d+Math.sign(side)*lateral*sweep>3.397)continue
    if(!t.manual&&t.station&&along>(t.station.at-t.at)*t.dir+24)continue
    return true
  }
  return false
}
