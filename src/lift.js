import {vehicleLength,vehicleWidth} from './life/math.js'

// Kinematic gate with a short-range induction loop on either side of the
// lane. All positions are in metres from the centre of the closed arm.
// armX and armY are shared by the mesh, collision volume and shot ray.
export function setupLift(o,q){
  o.liftGate=true
  o.osm=q.osm
  o.folding=q.folding
  o.pivot=o.baton?-1.827:-o.width*.5+.177
  o.tip=o.baton?1.913:o.width*.5-.045
  o.postH=o.baton?1.037:1.06
  o.armX=1
  o.armY=o.lift=o.hold=0
  if(q.crossing!==undefined){
    o.crossing=q.crossing
    o.lift=o.armY=1;o.armX=0
  }
}
function detected(o,c){
  if(!c)return false
  const x=c.x-o.x,z=c.z-o.z
  if(Math.abs(x)>62||Math.abs(z)>62)return false
  const across=x*o.cos+z*o.sin,along=z*o.cos-x*o.sin
  const offset=Math.abs(across),near=Math.abs(along),half=o.width*.5
  // Keep the beam up over abandoned vehicles but ignore the row of cars
  // parked along the same driveway. This also covers a stalled motor.
  if(c.parked&&!c.driven||c.hp<=0||c.fire){
    if(near>7.5||offset>half+7.5)return false
    const yaw=(c.yaw||0)-o.angle,a=Math.abs(Math.cos(yaw)),b=Math.abs(Math.sin(yaw))
    const L=vehicleLength(c)*.5,H=vehicleWidth(c)*.5
    return near<a*L+b*H+.17&&offset<half+b*L+a*H
  }
  if(near<(c.transit?8:4.62)&&offset<half+1.32)return true
  const speed=c.speed||0
  if(near>Math.min(59,12.6+Math.abs(speed)*1.47))return false
  const yaw=c.yaw-o.angle,cos=Math.cos(yaw)
  if(near<9.21&&offset<half+.85&&Math.abs(cos)>.42)return true
  if(along*speed*cos<=0||Math.abs(cos)<.29)return false
  // Extrapolate to the centre line rather than triggering for traffic
  // travelling along the street in front of this particular driveway.
  return Math.abs(across+Math.tan(yaw)*along)<half+2.036+near*.168
}
function armCovers(o,p){
  if(!p||p.car||p.passenger)return false
  const dx=p.x-o.x,dz=p.z-o.z
  return Math.abs(dx*o.cos+dz*o.sin)<o.width*.5+.45&&Math.abs(dz*o.cos-dx*o.sin)<.88
}
// A train should not trap a slow road vehicle between the two barriers.
// In the local gate frame positive depth is on the track side. Only the
// exit arm remains open when a vehicle has already crossed the stop line.
function leavingCrossing(o,c){
  if(!c||!c.driven&&!c.rider&&(c.parked||c.hp<=0))return false
  const x=c.x-o.x,z=c.z-o.z
  if(Math.abs(x)>23||Math.abs(z)>23||Math.abs(x*o.cos+z*o.sin)>o.width*.5+.35)return false
  const t=z*o.cos-x*o.sin
  return t>-.14&&t<17.29&&Math.cos((c.yaw||0)-o.angle)*((c.speed||0)<0?-1:1)>.38
}
export function moveLift(o,dt,life){
  const was=o.lift
  if(o.crossing!==undefined){
    const gate=life.railSignals?.[o.crossing]
    let lift=1-(gate?.arm||0)
    if(lift<was&&was>.41){
      // Allow a vehicle that has passed the stop line to leave the box.
      // A late arrival cannot press an already lowered arm back up.
      if(armCovers(o,life.player))lift=was
      if(life.people)for(const p of life.people)if(armCovers(o,p)){lift=was;break}
      if(life.scooters)for(const s of life.scooters){
        if(!s.parked&&(leavingCrossing(o,s)||armCovers(o,s))){lift=was;break}
      }
      if(life.cars)for(const car of life.cars){
        if(leavingCrossing(o,car)){lift=was;break}
        const x=car.x-o.x,z=car.z-o.z
        if(Math.abs(x)>8||Math.abs(z)>8)continue
        if(Math.abs(x*o.cos+z*o.sin)<o.width*.5+.65&&
           Math.abs(z*o.cos-x*o.sin)<vehicleLength(car)*.5+.25){lift=was;break}
      }
    }
    setLift(o,Math.max(was-dt*.526,Math.min(was+dt*.692,lift)))
    return
  }
  let open=detected(o,life.player?.car)
  if(!open&&life.cars)for(const car of life.cars){
    if(detected(o,car)){open=true;break}
  }
  // Motorcycles live in the two-wheeler simulation rather than in
  // life.cars. A vacant rental or a pedestrian beside it is no trigger.
  const ridden=life.player?.scooter
  if(!open&&ridden?.kind==='motorcycle'&&!ridden.parked)open=detected(o,ridden)
  if(!open&&life.scooters)for(const m of life.scooters){
    if(m!==ridden&&m.kind==='motorcycle'&&!m.parked&&m.rider&&detected(o,m)){open=true;break}
  }
  if(!open&&was>.41){
    open=armCovers(o,life.player)
    if(!open&&life.people)for(const p of life.people){
      if(armCovers(o,p)){open=true;break}
    }
  }
  if(open)o.hold=1.83
  else o.hold=Math.max(0,o.hold-dt)
  const next=was+(o.hold?1.053:-.733)*dt
  setLift(o,Math.max(0,Math.min(1,next)))
}
function setLift(o,lift){
  if(o.lift===lift)return
  o.lift=lift
  const angle=(o.lift*o.lift*(3-2*o.lift))*Math.PI*.5
  o.armX=Math.cos(angle)
  o.armY=Math.sin(angle)
}
function oblong(u,v,l,h,half,r){
  const a=Math.max(0,l-u,u-h),b=Math.max(0,Math.abs(v)-half)
  return a*a+b*b<r*r
}
export function liftHit(o,x,z,r){
  const a=x-o.x,b=z-o.z
  const u=a*o.cos+b*o.sin,d=b*o.cos-a*o.sin
  if(oblong(u,d,o.pivot-.155,o.pivot+.155,.154,r))return true
  if(o.baton&&oblong(u,d+.123,1.559,1.697,.076,r))return true
  // Conservative projection of the moving beam, including folded tip.
  const extent=o.pivot+(o.tip-o.pivot)*o.armX
  return oblong(u,d,o.pivot,extent,o.baton?.174:o.folding?.142:.058,r)
}
export function liftRay(o,from,dir,range){
  const dx=from.x-o.x,dz=from.z-o.z
  const u=dx*o.cos+dz*o.sin,y=from.y-(o.ground||0)-.028,d=dz*o.cos-dx*o.sin
  const ax=dir.x*o.cos+dir.z*o.sin,ay=dir.y,az=dir.z*o.cos-dir.x*o.sin
  let near,far,best=Infinity
  function clip(p,k,r){
    if(Math.abs(k)<1e-8)return Math.abs(p)<=r
    const a=(-r-p)/k,b=(r-p)/k
    near=Math.max(near,Math.min(a,b));far=Math.min(far,Math.max(a,b))
    return near<=far
  }
  function box(x,z,h,w,H,D,c=1,s=0){
    near=0;far=range
    if(clip((u-x)*c+(y-h)*s,ax*c+ay*s,w)&&clip((y-h)*c-(u-x)*s,ay*c-ax*s,H)&&clip(d-z,az,D))
      best=Math.min(best,near)
  }
  box(o.pivot,0,.53,.17,.549,.183)
  if(o.baton)box(1.628,-.123,.46,.094,.515,.089)
  const c=o.armX,s=o.armY,L=o.tip-o.pivot
  if(o.folding){
    box(o.pivot+c*L*.25,0,o.postH+s*L*.25,.25*L,.092,.065,c,s)
    box(o.pivot+c*L*.75,.113,o.postH+s*L*.25,.25*L,.092,.065,c,-s)
  }else if(o.baton){
    box(o.pivot+c*.729,0,o.postH+s*.729,.739,.21,.23,c,s)
    box(o.pivot+c*2.568+s*.061,-.133,o.postH+s*2.568-c*.061,1.172,.052,.058,c,s)
  }else box(o.pivot+c*L*.5,0,o.postH+s*L*.5,.5*L,.088,.061,c,s)
  return best
}
