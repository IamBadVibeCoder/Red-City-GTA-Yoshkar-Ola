import {localBanks,rimY,toeY} from '../geo/foreshore.js'
import {stageAt,stageLocal} from '../geo/landing-stage.js'
import {atPier,onSlope} from './pier.js'
import {atCoffee} from './coffee-walk.js'
import {coffeeSteps} from '../geo/coffee-pier.js'
import {abs,clamp,distance2,gap,min,sin} from './math.js'

// The two triangles on a bank share the diagonal a.toe -> b.rim.
// Measure the actual rise perpendicular to the horizontal side of
// the triangle underfoot. A skewed river edge may be much steeper
// than the distance between its two corresponding vertices suggests.
export function bankGrade(a,b,x,z,out=null){
  const u=b.u-a.x,v=b.v-a.z,dx=a.u-a.x,dz=a.v-a.z
  // A hardened bank can collapse one rim vertex onto its toe. Match
  // foreshore.barycentric by rejecting the resulting empty triangle.
  const area=u*dz-v*dx
  const top=abs(area)>=1e-8&&(u*(z-a.z)-v*(x-a.x))*area>=0
  const k=top?b.u-a.u:b.x-a.x,l=top?b.v-a.v:b.z-a.z
  const length=Math.hypot(k,l)
  const width=k*(top?dz:b.v-b.z)-l*(top?dx:b.u-b.x)
  if(abs(width)<.00001){
    if(out)out.dx=out.dz=0
    return Infinity
  }
  const slope=(rimY-toeY)/width
  if(out){
    out.dx=-l*slope
    out.dz=k*slope
  }
  return abs(slope)*length
}

export function bankGradient(a,b,x,z,out={}){
  bankGrade(a,b,x,z,out)
  return out
}
export function dryWalk(world,x,z,h){
  if(!(h<0))return true
  if(atPier(world,x,z))return !onSlope(world,x,z)
  if(atCoffee(world,x,z))return true
  if(h< -2.943)return false
  if(!world.riverBank)return true
  const info={}
  const level=world.riverBank(x,z,info)
  return !level||!!info.a&&bankGrade(info.a,info.b,x,z)<=.85
}

function clearLeg(world,p,q){
  const n=Math.ceil(gap(p,q)/1.28)
  for(let i=1;i<=n;i++){
    const x=p.x+(q.x-p.x)*i/n,z=p.z+(q.z-p.z)*i/n
    if(world.blocked(x,z,.37))return false
    const h=world.riverBank?.(x,z)
    if(h&&!dryWalk(world,x,z,h))return false
  }
  return true
}

function lookFromDeck(world,n,target,shift){
  for(const b of world.layers?.riverDeck?.at(n.x,n.z)||[]){
    const u=n.x-b.x0,v=n.z-b.z0
    const d=u*b.c+v*b.s,r=v*b.c-u*b.s
    if(d<0||d>b.length||r<b.left||r>b.right)continue
    const x=target.x-b.x0,z=target.z-b.z0
    const t=clamp(x*b.c+z*b.s+shift,1.3,b.length-1.3)
    const side=z*b.c-x*b.s
    // Do not cross a concrete median or step off the outside kerb.
    const margin=b.walk?.548:.82
    const left=b.median&&r>b.median?b.median+1.3:b.left+margin
    const right=b.median&&r<b.median?b.median-1.3:b.right-margin
    const q=b.at(t,clamp(side,left,right))
    if(!world.blocked(q.x,q.z,.34))return q
  }
  return null
}

function bankPost(world,p,target,shift){
  if(!world.layers?.water||!world.near||!world.floor)return null
  const candidates=[],edges=new Set()
  // Only inspect shore sections in cells around the officer, not every
  // river ring in the region. Where possible choose the predicted exit
  // on this bank. The candidate must be reachable over dry ground.
  for(let i=-1;i<=1;i++)for(let j=-1;j<=1;j++){
    for(const edge of localBanks(world,p.x+i*32,p.z+j*32))edges.add(edge)
  }
  for(const edge of edges){
    const {s:a,t:b}=edge,x=b.x-a.x,z=b.z-a.z,length=Math.hypot(x,z)
    if(length<.24)continue
    const f=clamp(((target.x-a.x)*x+(target.z-a.z)*z)/(length*length)+shift/length,.025,.975)
    const u=a.u+(b.u-a.u)*f,v=a.v+(b.v-a.v)*f
    const dx=a.x+x*f-u,dz=a.z+z*f-v
    const width=Math.hypot(dx,dz)
    if(width<.1)continue
    for(const fraction of p.siren?[-2.65/width]:[.7,-1.23/width]){
      const q={x:u+dx*fraction,z:v+dz*fraction}
      const distance=gap(p,q)
      if(distance>46)continue
      const score=gap(q,target)+distance*.42
      candidates.push({...q,score})
    }
  }
  candidates.sort((a,b)=>a.score-b.score)
  let attempts=0
  for(const q of candidates){
    if(world.wet?.(q.x,q.z,.37)||world.blocked(q.x,q.z,.4))continue
    if(!dryWalk(world,q.x,q.z,world.floor(q.x,q.z)))continue
    if(++attempts>5)break
    if(clearLeg(world,p,q))return q
  }
  return null
}

function approach(world,p,target){
  const d=gap(p,target)
  let q=p
  for(let i=.72;i<min(d,34);i+=.72){
    const x=p.x+(target.x-p.x)*i/d,z=p.z+(target.z-p.z)*i/d
    if(world.blocked(x,z,.38)||!dryWalk(world,x,z,world.floor?.(x,z)))break
    q={x,z}
  }
  return {x:q.x,z:q.z}
}

// No live player coordinates enter this estimate during a search. The
// radio retains the last sighting and a short velocity trend, which also
// keeps officers from changing banks whenever the swimmer rotates.
export function waterPost(life,n,report,search=life.search){
  const now=life.time,world=life.world
  const memo=n.waterPost
  if(memo&&now<memo.next&&!!search===memo.search&&distance2(memo,report)<3.2**2)return memo.goal
  const rank=n.rank??n.serial??0
  const side=rank%3===0?0:rank%3===1?1:-1
  const shift=search?side*(6+4*sin(now*.43)):side*3.6
  const lead=search?0:clamp(gap(report,n)*.093,.68,2.4)
  const target={x:report.x+lead*(report.vx||0),z:report.z+lead*(report.vz||0)}
  let goal=lookFromDeck(world,n,target,shift)
  if(!goal&&atPier(world,n.x,n.z)){
    const pos=stageLocal(target.x,target.z)
    goal=stageAt(clamp(pos.u+shift,-20.3,21),-8.6)
  }
  if(!goal&&atCoffee(world,n.x,n.z)){
    const {landing}=coffeeSteps
    const {u}=landing.local(target.x,target.z)
    goal=landing.at(clamp(u+shift,1.9,5.78),-2.39)
  }
  goal??=bankPost(world,n,target,shift)||approach(world,n,target)
  n.waterPost={goal,x:report.x,z:report.z,search:!!search,next:now+.48+(rank%4)*.079}
  return goal
}

export function radioSpot(p,prior,elapsed){
  const ground=p.car?.ground??p.ground??0
  const spot=ground?{x:p.x,z:p.z,ground}:{x:p.x,z:p.z}
  if(!p.swimming&&!p.boat?.tour)return spot
  spot.swimming=true
  if(prior?.swimming&&elapsed>.04&&elapsed<.5){
    const a=clamp(elapsed/.24,.15,1)
    const speed=Math.hypot(p.x-prior.x,p.z-prior.z)/elapsed
    if(speed<7){
      spot.vx=(prior.vx||0)*(1-a)+(p.x-prior.x)*a/elapsed
      spot.vz=(prior.vz||0)*(1-a)+(p.z-prior.z)*a/elapsed
    }
  }
  return spot
}
