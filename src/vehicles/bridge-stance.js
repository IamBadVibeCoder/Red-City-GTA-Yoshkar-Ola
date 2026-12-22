import {nearTower} from '../geo/beach.js'
import {bankGrade} from '../life/shore-watch.js'
import {atCoffee} from '../life/coffee-walk.js'
import {coffeeLevel} from '../geo/coffee-pier.js'
import {atPier,pierSurface} from '../life/pier.js'
import {Vector3,Quaternion} from 'three'
import {solveLimb} from '../render/people.js'
import {clamp} from '../life/math.js'

// Work in the actor's rest frame so the result follows every outfit,
// including changes in the length of the shin and the size of the boot.
// The scratch values are reused for every nearby character.
const scratch=()=>({at:new Vector3(),q:new Quaternion(),hip:new Vector3()})
const left=scratch(),right=scratch(),grip=scratch()
const sole=new Vector3(),pitch=new Quaternion(),across=new Vector3(1,0,0)
const xs=[-.066,.066],zs=[-.192,-.158,-.124,-.089,-.055,-.02,.014,.049,.083]
const deck={},bankInfo={},slope=new Quaternion(),up=new Vector3(0,1,0),normal=new Vector3()

function pose(out,root,a,b,c){
  out.hip.copy(a.position).applyQuaternion(root.quaternion).add(root.position)
  out.q.multiplyQuaternions(root.quaternion,a.quaternion)
  out.at.copy(b.position).applyQuaternion(out.q).add(out.hip)
  out.q.multiply(b.quaternion)
  out.at.add(sole.copy(c.position).applyQuaternion(out.q))
  out.q.multiply(c.quaternion)
}

// A tread is not a continuous ramp. Test both edges of the toe, the
// instep and heel. Preserve clearance while the moving foot is airborne.
function contact(foot,project=false){
  const {world,x,z,sn,cs,ground,scale}=deck
  let low=Infinity,need=-Infinity,toe=-Infinity,heel=-Infinity
  for(const d of zs)for(const side of xs){
    sole.set(side,-.105,d).applyQuaternion(foot.q).add(foot.at).multiply(scale)
    const u=x+cs*sole.x-sn*sole.z,v=z+sn*sole.x+cs*sole.z
    let h
    if(deck.bank){
      // A stride can cross the diagonal of two sloping triangles. Sample
      // the ends and the middle instead of using the centre plane there.
      if(project){
        if(d!==zs[0]&&d!==zs[4]&&d!==zs[8])continue
        const height=world.riverBank(u,v)
        h=height?height-ground:ground<-1?-3.29-ground:-ground
      }else h=0
    }else{
      h=(deck.pier?pierSurface(u,v):deck.coffee?coffeeLevel(u,v,true)??ground:world.walkSurface(u,v,ground))-ground
      if(Math.abs(h)>(deck.coffee?.495:.235))h=0
    }
    if(d===zs[0])toe=Math.max(toe,h)
    if(d===zs[8])heel=Math.max(heel,h)
    low=Math.min(low,sole.y)
    need=Math.max(need,h-sole.y)
  }
  foot.angle=clamp((toe-heel)*3.29,-.242,.242)
  foot.low=low+.014
  foot.rise=need+low
}

function plan(foot,root,a,b,c,last){
  pose(foot,root,a,b,c)
  contact(foot)
  const rest=foot.low
  if(deck.bank){
    // Project the stride along the bank, preserving the length of the
    // step on its surface. Keep the original heel roll in local space.
    const delta=sole.copy(foot.at).sub(foot.hip)
    delta.y=0
    delta.applyQuaternion(slope)
    foot.at.x=foot.hip.x+delta.x
    foot.at.z=foot.hip.z+delta.z
    foot.q.premultiply(slope)
    contact(foot,true)
  }else if(foot.low<.057&&Math.abs(foot.angle)>.042){
    // Leave the original heel roll intact as the trailing toe lifts.
    const tip=sole.set(0,0,-1).applyQuaternion(foot.q).y
    if(Math.abs(tip)<.32){
      foot.q.premultiply(pitch.setFromAxisAngle(across,(foot.angle-tip)*.78))
      contact(foot)
    }
  }
  const raised=foot.rise+Math.max(.003,deck.bank?rest:foot.low)-foot.low
  foot.offset=deck.bank?clamp(raised,-.4,.51):deck.coffee?
    clamp(Math.max(raised,(last??raised)-deck.decay),-.2,.41):clamp(Math.max(raised,(last??raised)-deck.decay),-.124,.198)
  foot.at.y+=foot.offset/deck.scale.y
  foot.allowed=extension(foot,b,c,.0002)
}

// Both the lower boot on a descent and the hand on the bicycle grip
// limit how high the centre of the body can be lifted.
function extension(limb,b,c,margin){
  const dx=limb.at.x-limb.hip.x,dz=limb.at.z-limb.hip.z
  const reach=b.position.length()+c.position.length()-margin
  return limb.at.y+Math.sqrt(Math.max(.01,reach*reach-dx*dx-dz*dz))-limb.hip.y
}

export function plantOnBridge(world,actor,n,dt){
  deck.coffee=n.ground<=0&&atCoffee(world,n.x,n.z)
  if(!n.ground&&!deck.coffee||n.swimming||n.ground>2.32&&!nearTower(n.x,n.z)&&!(n.x>427&&n.x<541&&n.z>781&&n.z<840)||n.ragdoll||n.gesture==='down'||n.y>.02||n.seated>0||
      n.scooter?.mount>0||n.ride?.progress||n.ride?.hero)return
  deck.pier=n.ground<0&&atPier(world,n.x,n.z)
  deck.bank=n.ground<0&&!deck.pier&&!deck.coffee&&!(world.walkSpan?.(n.x,n.z)<0)
  if(deck.bank){
    bankInfo.a=null
    if(!world.riverBank?.(n.x,n.z,bankInfo)||!bankInfo.a||
       bankGrade(bankInfo.a,bankInfo.b,n.x,n.z,deck)>1.24)return
  }else if(!deck.pier&&!deck.coffee&&!world.walkSurface?.(n.x,n.z,n.ground))return
  const data=actor.userData,{bones:b,rig}=data
  const sn=Math.sin(n.yaw),cs=Math.cos(n.yaw),scale=rig.scale
  if(deck.bank){
    const {dx,dz}=deck
    normal.set(-dx*cs-dz*sn,1,dx*sn-dz*cs).normalize()
    slope.setFromUnitVectors(up,normal)
  }
  const state=data.bridge??={}
  const decay=1.86*clamp(dt,.003,.1)
  Object.assign(deck,{world,x:n.x,z:n.z,ground:n.ground,sn,cs,scale,decay})
  const root=b.torso
  plan(left,root,b.thighL,b.shinL,b.footL,state.l)
  plan(right,root,b.thighR,b.shinR,b.footR,state.r)
  state.l=left.offset
  state.r=right.offset
  const side=n.scooter?.side
  const hand=side===1?'R':'L'
  if(side)pose(grip,root,b['arm'+hand],b['fore'+hand],b['hand'+hand])
  const reach=side?extension(grip,b['fore'+hand],b['hand'+hand],.00052):Infinity
  const rise=.416*(state.l+state.r)/scale.y
  const lower=deck.bank?-.23:deck.coffee?-.185:-.127
  const allowed=Math.max(lower,Math.min(reach,left.allowed,right.allowed,.081))
  const target=clamp(rise,lower+.01,allowed)
  const prev=state.lift??target
  const lift=state.lift=clamp(prev+(target-prev)*Math.min(1,dt*11),lower,allowed)
  root.position.y+=lift
  solveLimb(root,b.thighL,b.shinL,b.footL,left.at,left.q,-.127,0,-1)
  solveLimb(root,b.thighR,b.shinR,b.footR,right.at,right.q,.127,0,-1)
  if(side)solveLimb(root,b['arm'+hand],b['fore'+hand],b['hand'+hand],grip.at,grip.q,side*.91,-.76,.36)
}
