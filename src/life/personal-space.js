import {stepToRail} from './coffee-walk.js'
import {stage,stageAt,stageLocal,byLanding} from '../geo/landing-stage.js'
import {abs,max,min,sin,cos,distance2} from './math.js'

// Walking direction and camera heading are different when strafing,
// turning quickly or aiming. Observe the actual motion once per frame.
export function footTraffic(life,p,dt){
  const v=life.flow??={x:p.x,z:p.z}
  const dx=p.x-v.x,dz=p.z-v.z
  v.x=p.x;v.z=p.z
  v.speed=0
  if(p.car||p.passenger||p.scooter||p.hidden||p.ride||p.swimming||p.ragdoll||p.y>.56)return
  const d=Math.hypot(dx,dz)
  if(d<.58*dt||d>8.5*dt)return
  v.speed=d/dt
  v.u=dx/d;v.v=dz/d
  v.ahead=min(4.5,max(1.37,v.speed*.65))
  v.yaw=Math.atan2(v.u,-v.v)
}

// Step to the nearer side of a runner's line or pause when about to
// cross it. Nearby actors keep their own destination and conversation.
export function stepAside(life,n,p,dt,openStep,walk){
  const f=life.flow
  if(!f?.speed||n.police||n.rail||n.interview||n.crossing||n.errand&&!n.errand.yard||n.appearance||
    distance2(n,p)>25)return false
  if(n.walk?.segment?.r.coffeePier&&stepToRail(life,n,p,dt,walk))return true
  if(abs((n.ground||0)-(p.ground||0))>.9)return false
  const x=n.x-p.x,z=n.z-p.z,along=x*f.u+z*f.v,side=z*f.u-x*f.v
  if(along<-.36||along>f.ahead||abs(side)>1.65)return false
  // A sidestep along the pontoon can leave a walker squarely in the
  // mouth of a narrow gangway. Leave the centre of that entrance clear
  // before the runner has to turn onto it.
  if(n.ground< -1.6&&life.world.sites?.pier&&byLanding(n.x,n.z)&&
     abs(side)>.738&&abs(side)<1.45&&along<2.1&&abs(f.u*stage.c+f.v*stage.s)>.928){
    const q=stageLocal(n.x,n.z)
    const lane=q.u-stage.spans[q.u<0?0:1]
    if(abs(lane)<.441){
      const dir=lane<0?-1:1
      const next=stageAt(q.u+dir*.226,q.d)
      if(openStep(life,n,next,p)){
        n.avoidUntil=0
        n.gesture='walk'
        walk(life,n,p,dt,Math.atan2(stage.c*dir,-stage.s*dir),min(1.9,(.473-abs(lane))/dt))
        return true
      }
    }
  }
  const toward=n.speed*(sin(n.yaw)*f.u-cos(n.yaw)*f.v)
  const drift=n.speed*(-cos(n.yaw)*f.u-sin(n.yaw)*f.v)
  const eta=along/max(.5,f.speed-toward)
  // A last short step is needed when a runner turns sharply across a
  // gangway. Accelerate only when there is very little lateral clearance.
  const haste=max(0,(.204-eta)*6.7)*min(1,max(0,(.72-abs(side))*5))
  const pace=min(3.02,1.63+min(1.32,f.speed*.24)+haste)
  const holding=n.yieldAt>life.time&&abs(n.yieldYaw-f.yaw)<.7
  // A slow overtake has a long time to collision even when shoulders
  // are already beside one another. Keep a little lateral clearance
  // while the player is still catching up, including a walking pace.
  const close=along>=-.15&&along<.958&&abs(side)<.713&&toward<f.speed+.25
  if(!holding&&!close&&(eta>.72||abs(side+drift*eta)>.89||abs(side)>.9&&side*drift>=0))return false
  if(abs(side)>(holding?n.yieldWidth-.039:.8)){
    if(!holding&&side*drift>=0)return false
    if(holding)n.yieldAt=life.time+.14
    n.speed=0
    n.gesture='idle'
    return true
  }
  if(!holding||Math.sign(side)!==n.yieldSide&&abs(side)>.47){
    let sign=side<0?-1:1
    if(abs(side)<.08)sign=drift?Math.sign(drift):n.variant%2?1:-1
    let choice=0
    // A wide stair has room to turn. A 2.1 m gangway leaves a
    // pedestrian just under 70 cm to the side of the centre line.
    for(const signed of [sign*.91,sign*.69,sign*.614,-sign*.88,-sign*.672]){
      const dir=Math.sign(signed)
      if(dir!==sign&&abs(side)>.1&&eta<(abs(side)+.59)/pace+.084)continue
      const d=signed-side
      const q={x:n.x-d*f.v,z:n.z+d*f.u}
      if(!openStep(life,n,q,p)||life.hooks.fixture?.(q.x,q.z,.26))continue
      if(n.walk?.segment?.r.drive||n.waiting){
        const road=life.world.nearest(q.x,q.z,9)
        if(road&&road.d<road.s.r.width*.5+.12)continue
      }
      choice=dir
      n.yieldWidth=abs(signed)
      break
    }
    if(!choice){
      if(!n.walk?.segment?.r.landingStage)return false
      // A neighbour on the same gangway can occupy the endpoint.
      // Let the movement solver find a shorter diagonal step instead.
      choice=sign
      n.yieldWidth=.68
    }
    n.yieldSide=choice
    n.yieldYaw=f.yaw
  }
  n.yieldAt=life.time+.22
  n.avoidUntil=0
  n.gesture='walk'
  const speed=min(max(0,n.yieldWidth-n.yieldSide*side)/dt,pace)
  walk(life,n,p,dt,f.yaw+n.yieldSide*Math.PI*.5,speed)
  return true
}
