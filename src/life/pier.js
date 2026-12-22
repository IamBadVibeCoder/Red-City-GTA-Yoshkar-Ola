import {stage,stageAt,stageLocal,byLanding,landingLevel} from '../geo/landing-stage.js'
import {abs,clamp} from './math.js'
import {atCoffee,coffeeStair,coffeeStep} from './coffee-walk.js'

const {foot,high,back,half,bottom,steps,spans}=stage
const riser=-bottom/steps,depth=(high-foot)/steps,wharf=-7.56

export const atPier=(world,x,z)=>world.sites?.pier&&byLanding(x,z)&&landingLevel(x,z)!=null
export function onSlope(world,x,z){
  if(!world.sites?.pier||!byLanding(x,z))return false
  const {d,u}=stageLocal(x,z)
  return d>foot&&d<high&&abs(u)>half&&u>=stage.left&&u<=stage.right
}

// Avoid blocking a narrow gangway for an entire conversation.
export function pierPassage(world,n){
  if(atCoffee(world,n.x,n.z))return coffeeStair(n.x,n.z)
  if(!world.sites?.pier||!byLanding(n.x,n.z))return false
  const {u,d}=stageLocal(n.x,n.z)
  return d>foot&&d<high&&abs(u)<half||d<=back+1.6&&d>wharf-1.6&&spans.some(v=>abs(v-u)<1.36)
}

// Physics uses the continuous slope. Shoes and tyre treads rest on the
// actual upper face of each of the 16 steps, including the pale nosing.
export function pierSurface(x,z){
  const level=landingLevel(x,z)
  if(level==null)return 0
  const {u,d}=stageLocal(x,z)
  if(d>=foot&&d<high&&abs(u)<half){
    const i=Math.floor((d-foot)/depth)
    return bottom+Math.min(i+1,steps)*riser+(d-foot-i*depth<.072?.004:0)
  }
  if(d<back&&d>wharf&&(d-wharf)%((back-wharf)/15)<.027)return level+.015
  return level
}

export function pierHead(world,q){
  return atPier(world,q.x,q.z)?stageAt(0,high+5.25):null
}

const ramp=u=>abs(u-spans[0])<abs(u-spans[1])?spans[0]:spans[1]
// Only two narrow gangways join the pontoon to the landing. Approach
// them straight, leave them straight, then turn along the lower planks.
// Reuse this route when an officer returns to the parked patrol car.
export function pierStep(world,p,target){
  if(world.sites?.coffeePier){
    const from=atCoffee(world,p.x,p.z),to=atCoffee(world,target.x,target.z)
    if(from||to)return coffeeStep(p,target,from,to)
  }
  const from=atPier(world,p.x,p.z),to=atPier(world,target.x,target.z)
  if(!from&&!to)return target
  const a=stageLocal(p.x,p.z),b=stageLocal(target.x,target.z)
  const onSteps=from&&a.d>foot
  const below=to&&b.d<back
  if(!from&&to){
    if(abs(a.u)>half-1||a.d<high)return stageAt(clamp(b.u,-4,4),high+1.9)
    if(b.d<=foot)return stageAt(below?ramp(b.u):clamp(b.u,-5,5),foot-.8)
  }
  if(a.d<back+.48&&(!to||b.d>=back)){
    const u=ramp(a.u)
    if(a.d<wharf&&abs(a.u-u)>.23)return stageAt(u,wharf-1)
    return stageAt(u,back+.98)
  }
  if(!to){
    if(!onSteps&&abs(a.u)>half-1)return stageAt(5*Math.sign(a.u),foot-2.56)
    return stageAt(clamp(b.u,-4,4),high+1.24)
  }
  if(onSteps&&b.d<foot)return stageAt(below?ramp(b.u):clamp(b.u,-5,5),foot-.85)
  if(!onSteps&&b.d>foot&&abs(a.u)>half-1)return stageAt(5*Math.sign(a.u),foot-2.56)
  if(below&&a.d>wharf-.51){
    const u=a.d<back?ramp(a.u):ramp(b.u)
    if(a.d>back&&abs(a.u-u)>.26)return stageAt(u,back+1.47)
    if(b.d>wharf&&abs(a.u-b.u)<.53)return target
    return stageAt(u,wharf-.93)
  }
  return target
}
