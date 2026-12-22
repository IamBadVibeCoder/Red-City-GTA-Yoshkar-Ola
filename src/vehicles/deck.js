import {vergeAt} from '../geo/nagorny-bank.js'
import {specFor} from './handling.js'
import {vehicleWidth} from '../life/math.js'

// Resolve wheel contact heights at the axles, not at a floating pivot.
// The angle is positive when the bonnet is above the rear axle. The
// independently measured crossfall lifts the right side when positive.
export function matchDeck(world,c,road=undefined){
  if(!world.walkSpan||!c)return
  if(road===undefined)road=world.roadDeck?.(c.x,c.z,c.ground,c.yaw)
  const spec=specFor(c),axles=spec.axles
  const front=axles?-axles[0]:spec.span*.5,rear=axles?axles.at(-1):front
  const u=Math.sin(c.yaw),v=-Math.cos(c.yaw)
  const fx=c.x+u*front,fz=c.z+v*front,rx=c.x-u*rear,rz=c.z-v*rear
  let a,b,roll=0,lift=0
  if(!road&&world.sites?.hillBank&&c.x>=3249&&c.x<=3283&&c.z>=1211&&c.z<=1253){
    road={height:(x,z)=>vergeAt(world,x,z)}
  }
  if(road){
    const half=vehicleWidth(c)*.5-.343*spec.wheel
    const dx=-v*half,dz=u*half
    const fr=road.height(fx+dx,fz+dz),fl=road.height(fx-dx,fz-dz)
    const rr=road.height(rx+dx,rz+dz),rl=road.height(rx-dx,rz-dz)
    a=(fr+fl)*.5
    b=(rr+rl)*.5
    roll=Math.atan2(fr+rr-fl-rl,4*half)
    if(axles?.length===3){
      // A tandem bogie straddling a change of gradient cannot follow
      // all three contacts exactly. Split the residual across the axles.
      const z=axles[1],x=c.x-u*z,y=c.z-v*z
      const medium=(road.height(x+dx,y+dz)+road.height(x-dx,y-dz))*.5
      const predicted=a+(b-a)*(front+z)/(front+rear)
      lift=(medium-predicted)*.5
    }
  }else{
    a=world.walkSpan(fx,fz,c.ground??0)||0
    b=world.walkSpan(rx,rz,c.ground??0)||0
  }
  if(!a&&!b&&!lift&&!c.ground&&!c.grade&&!c.crossfall)return
  c.ground=(a*rear+b*front)/(front+rear)+lift
  c.grade=Math.atan2(a-b,front+rear)
  c.crossfall=roll
}

// Traffic on an ordinary road can skip all wheel probes. The enclosing
// boundary includes a bus overhang at both ends of a road bridge.
export function roadPose(world,c){
  if(!world.roadDeck)return
  const road=world.roadDeck(c.x,c.z,c.ground,c.yaw)
  if(road)matchDeck(world,c,road)
  else if(c.ground||c.grade||c.crossfall)c.ground=c.grade=c.crossfall=0
}

// In car-local coordinates the renderer applies roll and then pitch
// before yaw (Three YXZ). The roof fittings also need the inverse.
export function deckLocal(p,c,inverse=false){
  if(inverse){
    if(c.grade){
      const a=Math.sin(c.grade),b=Math.cos(c.grade),y=p.y
      p.y=y*b+p.z*a
      p.z=p.z*b-y*a
    }
    if(c.crossfall){
      const a=Math.sin(c.crossfall),b=Math.cos(c.crossfall),x=p.x
      p.x=x*b+p.y*a
      p.y=p.y*b-x*a
    }
  }else{
    if(c.crossfall){
      const a=Math.sin(c.crossfall),b=Math.cos(c.crossfall),x=p.x
      p.x=x*b-p.y*a
      p.y=p.y*b+x*a
    }
    if(c.grade){
      const a=Math.sin(c.grade),b=Math.cos(c.grade),y=p.y
      p.y=y*b-p.z*a
      p.z=p.z*b+y*a
    }
  }
  return p
}

export function deckPoint(point,c){
  if(c.grade||c.crossfall){
    const u=Math.sin(c.yaw),v=Math.cos(c.yaw)
    const x=point.x-c.x,z=point.z-c.z
    point.x=v*x+u*z
    point.z=v*z-u*x
    deckLocal(point,c)
    const side=point.x
    point.x=c.x+side*v-point.z*u
    point.z=c.z+side*u+point.z*v
  }
  point.y+=c.ground||0
  return point
}
export function aboveStreet(world,p){
  return p.ground>.55&&!(world.walkSpan?.(p.x,p.z,p.ground)>.004)
}
