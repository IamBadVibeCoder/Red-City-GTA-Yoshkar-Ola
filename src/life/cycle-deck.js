import {landingLevel} from '../geo/landing-stage.js'
import {localFlight} from '../geo/local-spans.js'
import {atPier,pierSurface} from './pier.js'
import {sin,cos,abs,clamp} from './math.js'
import {pushBack,isMotor} from './two-wheel.js'

const landing={walkSpan:(x,z)=>landingLevel(x,z)??0,walkSurface:pierSurface}

// The continuous deck is used for control. In a close-up the tread of
// each tyre also has to clear the lip of an individual stair. Probe a
// circle, not just the point directly below the axle.
function support(world,x,z,u,v,radius,base,flight){
  let y=world.walkSurface(x,z,base)
  if(abs(y-base)>(flight?.48:.24))return base+.017
  const initial=y
  const samples=world===landing||flight?Math.ceil(radius/.018):7
  const interval=.999/samples
  for(let sign=-1;sign<=1;sign+=2){
    let previous=initial
    const dx=u*radius*sign,dz=v*radius*sign
    for(let i=1;i<=samples;i++){
      let t=i*interval
      const h=world.walkSurface(x+dx*t,z+dz*t,base)
      if(abs(h-base)>(flight?.61:.247))break
      if(h-previous>.013){
        // Resolve a discontinuity down to one millimetre. Adjacent
        // samples can straddle the front edge of a raised stair.
        let lo=t-interval
        for(let j=0;j<6;j++){
          const mid=(lo+t)*.5
          if(world.walkSurface(x+dx*mid,z+dz*mid,base)>=h-.003)t=mid
          else lo=mid
        }
      }
      const top=h-radius*(1-Math.sqrt(1-t*t))
      if(top>y)y=top
      previous=h
    }
  }
  return y
}

// Keep the game position at the rider's feet. The wheels are forward
// and behind that point, and when pushing they are on a parallel line.
export function cycleDeck(world,s){
  s.rimGrade=s.rimLift=undefined
  if(atPier(world,s.x,s.z))world=landing
  if(!world.walkSpan){
    s.grade=s.deckLift=0
    return
  }
  const go=s.kind==='scooter',motor=isMotor(s)
  const front=go?.451:motor?.738:.536,rear=go?.432:motor?.707:.52
  const side=(1-s.mount)*s.side*.51
  const u=sin(s.yaw),v=-cos(s.yaw)
  const back=pushBack(s)
  const x=s.x-v*side-u*back,z=s.z+u*side-v*back
  const a=world.walkSpan(x+u*front,z+v*front,s.ground)
  const b=world.walkSpan(x-u*rear,z-v*rear,s.ground)
  // A probe across a railing or at the footbridge by the station is
  // outside this surface. Do not tilt the vehicle towards the river.
  const flight=localFlight(world,x,z)
  const span=flight?.523:.22
  if(!a&&!b&&!flight||abs(a-s.ground)>span||abs(b-s.ground)>span){
    s.grade=s.deckLift=0
    return
  }
  s.grade=Math.atan2(a-b,front+rear)
  s.deckLift=(a*rear+b*front)/(front+rear)-s.ground
  if(!world.walkSurface)return
  const rf=go?.15:motor?.33:.342,rr=go?.13:rf
  const pivot=go?.412:motor?.47:.39
  const axle=pivot+(front-pivot)*cos(s.turn)
  const turn=(front-pivot)*sin(s.turn)
  const steep=world===landing||flight
  let angle=s.grade,lo=flight?-.712:-.321,hi=-lo
  const u1=sin(s.yaw+s.turn),v1=-cos(s.yaw+s.turn)
  for(let i=0;i<(steep?11:4);i++){
    const ca=cos(angle),sa=sin(angle)
    const f=axle*ca-rf*sa,r=rear*ca+rr*sa
    const sf=support(world,x+u*f-v*turn,z+v*f+u*turn,u1,v1,rf,a,flight)
    const sr=support(world,x-u*r,z-v*r,u,v,rr,b,flight)
    if(steep){
      // A steep nosing can move one wheel across the edge when the
      // other rises. Bracket pitch instead of alternating between two
      // treads. Lift by the higher support at the final angle.
      const rearHeight=sr+rear*sa+rr*(1-ca)
      const frontHeight=sf-axle*sa+rf*(1-ca)
      const error=frontHeight-rearHeight
      s.rimGrade=angle
      s.rimLift=Math.max(rearHeight,frontHeight)-s.ground-.016
      if(abs(error)<.0017)break
      if(error>0)lo=angle
      else hi=angle
      const next=angle+error/(axle+rear)
      angle=i<3&&next>lo&&next<hi?next:(lo+hi)*.5
      continue
    }
    const slope=clamp((sf-sr+(rf-rr)*(1-ca))/(axle+rear),-.222,.222)
    s.rimGrade=Math.asin(slope)
    s.rimLift=sr+rear*slope+rr*(1-cos(s.rimGrade))-s.ground-.016
    if(abs(s.rimGrade-angle)<.003)break
    angle=s.rimGrade
  }
}
