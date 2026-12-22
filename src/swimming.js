import {ladderApproach,ladderStep} from './geo/coffee-pier.js'
import {atCoffee} from './life/coffee-walk.js'
import {otherVessel} from './river-life.js'
import {localBanks} from './geo/foreshore.js'
import {bankGrade} from './life/shore-watch.js'
import {navigable,surfaceY,swimDepth} from './geo/water.js'
import {atPier} from './life/pier.js'

const {min,max,sin,cos,hypot}=Math
const safeGrade=1.2
const shortest=a=>Math.atan2(sin(a),cos(a))

export function walkableBank(w,x,z,info={}){
  // Both slabs beside the pier steps share the steps' gentle grade.
  // Only NPC routing avoids the slabs. The actual railings are colliders.
  if(atCoffee(w,x,z)||atPier(w,x,z))return true
  const level=w.riverBank?.(x,z,info)
  return !level||info.quay===true||!!info.a&&bankGrade(info.a,info.b,x,z)<=safeGrade
}
function exitPoint(w,x,z){
  const info={},level=w.riverBank?.(x,z,info)
  if(!(level< -2.52))return false
  if(!info.quay&&(!info.a||info.style>=3||bankGrade(info.a,info.b,x,z)>safeGrade))return false
  return !w.blocked(x,z,0,level)
}

export function endSwim(p){
  p.shoreHint=null;p.swimWarn=0;p.swimming=false;p.swimDepth=0;p.swimMix=0;p.stroke=0;p.crawl=0;p.swimSpeed=0
}
function inWater(g,x,z,resume=false){
  const p=g.player,d=swimDepth(g.world,x,z)
  p.shoreHint=null;p.swimWarn=0
  g.weapon=g.searching=g.reloadUntil=0
  g.aiming=g.lockAim=g.cover=false
  g.dodgeAt=-1
  Object.assign(p,{x,z,swimming:true,swimDepth:d,ground:surfaceY-d,swimSpeed:resume?0:min(p.speed,2.7),
    swimMix:0,stroke:0,crawl:0,armed:false,blocking:false,crouch:0,swing:null,dodge:0,
    punch:0,focus:false,vy:0,y:0})
  if(!resume){
    if(g.goal)g.hint('Выход на пологом берегу',2200)
    g.sound.fx('splash')
  }
}
export function restoreWater(g,data){
  if(!data.swimming||!Number.isFinite(data.location?.x)||!Number.isFinite(data.location?.z))return
  const p=g.player,{x,z,yaw}=data.location
  if(p.car||data.riding||data.terrace||data.suite||data.wheel||!navigable(g.world,x,z))return
  inWater(g,x,z,true)
  p.yaw=yaw||0
  p.swimMix=max(0,min(1,(p.swimDepth-.7)/.6))
  g.pitch=.176
}
export function shoreStep(g,x,z){
  const p=g.player
  if(p.ground> -2.47||p.swimming||p.y>.25||p.ragdoll||g.room||g.photo)return false
  const w=g.world
  if(w.walkSpan?.(p.x,p.z)<0)return false
  const q=ladderStep(w,p,x,z,false)
  if(q){
    if(!navigable(w,q.x,q.z)||otherVessel(g.boats,q.x,q.z,true))return false
    inWater(g,q.x,q.z)
    return true
  }
  if(!navigable(w,x,z)||!exitPoint(w,p.x,p.z))return false
  inWater(g,x,z)
  return true
}

function swimStep(g,x,z){
  const p=g.player,w=g.world
  if(otherVessel(g.boats,x,z,true))return false
  if(navigable(w,x,z)){p.x=x;p.z=z;return true}
  const q=ladderStep(w,p,x,z,true)
  if(q&&!w.blocked(q.x,q.z,.33)){
    endSwim(p)
    p.x=q.x;p.z=q.z;p.ground=w.riverBank(q.x,q.z)
    g.sound.fx('splash')
    return true
  }
  if(!w.submerged?.(x,z)&&exitPoint(w,x,z)){
    endSwim(p)
    p.x=x;p.z=z;p.ground=w.riverBank(x,z)
    g.sound.fx('splash')
    return true
  }
  return false
}
export function swim(g,dt,keys){
  const p=g.player
  const {forward=0,side=0,sprint=false}=keys
  const power=min(1,hypot(forward,side))
  const heading=g.cameraYaw+Math.atan2(side,forward)
  const sprinting=sprint&&power>.71&&p.swimDepth>.93
  const moving=power>.01
  if(moving)p.yaw+=shortest(heading-p.yaw)*(1-Math.exp(-7.65*dt))
  const desired=moving?(sprinting?2.45:1.55)*power:0
  p.swimSpeed+=(desired-p.swimSpeed)*(1-Math.exp(-dt*(moving?4.7:6.7)))
  const dx=sin(p.yaw)*p.swimSpeed*dt,dz=-cos(p.yaw)*p.swimSpeed*dt
  const x=p.x,z=p.z
  if(p.swimSpeed>.018&&!swimStep(g,x+dx,z+dz)){
    if(dx)swimStep(g,x+dx,z)
    if(dz&&p.swimming)swimStep(g,p.x,z+dz)
  }
  p.speed=hypot(p.x-x,p.z-z)/dt
  if(!p.swimming)return
  if(power>.52&&p.speed<.35&&p.swimSpeed>.82&&!otherVessel(g.boats,p.x,p.z,false)){
    p.swimWarn=(p.swimWarn||0)+dt
    if(p.swimWarn>.38&&g.t>=(p.findShoreAt||0)){
      p.findShoreAt=g.t+2.6
      const spot=shoreExit(g.world,p)
      if(spot)p.shoreHint={...spot,expires:g.t+14}
    }
  }else p.swimWarn=0
  if(p.shoreHint?.next&&hypot(p.x-p.shoreHint.x,p.z-p.shoreHint.z)<.87)
    p.shoreHint={...p.shoreHint.next,expires:g.t+9}
  if(p.shoreHint&&p.shoreHint.expires<g.t)p.shoreHint=null
  const depth=swimDepth(g.world,p.x,p.z)
  p.swimDepth+=max(-dt*1.65,min(dt*1.65,depth-p.swimDepth))
  p.ground=surfaceY-p.swimDepth
  p.swimMix=max(0,min(1,(p.swimDepth-.7)/.6))
  p.crawl+=((sprinting?1:0)-p.crawl)*(1-Math.exp(-5.3*dt))
  const last=p.stroke
  p.stroke+=dt*(.438+min(1,p.speed/1.53)*.249+.231*p.crawl)
  if(p.swimMix>.5&&p.speed>.6){
    // In render/swimmer.js the right hand enters as its recovery ends.
    // The left follows half a cycle later. Breaststroke has one broad pull.
    const crawl=p.crawl>.55
    const cycles=crawl?2:1,offset=crawl?.05:.86
    const next=Math.floor(p.stroke*cycles+offset)
    if(Math.floor(last*cycles+offset)!==next)g.sound.fx('stroke',{side:crawl?(next%2?-1:1):0,
      speed:p.speed,depth:p.swimMix,view:g.cameraYaw-p.yaw})
  }
}

// A steep bank or the underside of a bridge is not a valid landing.
// Only suggest a path whose entire width-wise profile can be climbed.
// Keep it separate from the player's GPS pin and the mission target.
export function climbGuide(g,dt,desired){
  const p=g.player
  if(p.ground>=0||g.world.walkSpan?.(p.x,p.z)<0||atPier(g.world,p.x,p.z)||atCoffee(g.world,p.x,p.z)||p.shoreHint&&p.shoreHint.expires<g.t||g.room){
    p.shoreHint=null;p.swimWarn=0;return
  }
  if(desired<1||p.speed>.66){p.swimWarn=0;return}
  p.swimWarn=(p.swimWarn||0)+dt
  if(p.swimWarn<.49||g.t<(p.findShoreAt||0))return
  p.findShoreAt=g.t+3.1
  const exit=shoreExit(g.world,p)
  if(exit)p.shoreHint={...exit,expires:g.t+14}
}
function uphill(w,p){
  let best,limit=8.5
  for(let i=0;i<32;i++){
    const a=2*Math.PI*i/32,s=sin(a),c=cos(a)
    let previous=p.ground??w.riverBank(p.x,p.z)
    for(let d=.117;d<=limit;d+=.221){
      const x=p.x+s*d,z=p.z+c*d,h=w.riverBank(x,z)
      if(!walkableBank(w,x,z)||Math.abs(h-previous)>.395||h<previous-.056||w.blocked(x,z,.33))break
      if(!h){
        if(!w.blocked(x+s*.71,z+c*.71,.33)&&!w.riverBank(x+s*.71,z+c*.71)){
          limit=d;best={x:x+s*.71,z:z+c*.71,y:.43}
        }
        break
      }
      previous=h
    }
  }
  return best
}
export function shoreExit(w,p){
  const ladder=ladderApproach(w,p,navigable)
  if(ladder)return ladder
  if(!p.swimming&&p.ground<0){
    const direct=uphill(w,p)
    if(direct)return direct
  }
  const sections=new Set(),near=[]
  for(let i=-2;i<=2;i++)for(let j=-2;j<=2;j++){
    for(const edge of localBanks(w,p.x+i*32,p.z+j*32)){
      if(sections.has(edge))continue
      sections.add(edge)
      const {s,t}=edge
      if(s.style>=3)continue
      for(const f of [.5,.2,.8]){
        const x=s.x+(t.x-s.x)*f,z=s.z+(t.z-s.z)*f
        const u=s.u+(t.u-s.u)*f-x,v=s.v+(t.v-s.v)*f-z
        const length=hypot(u,v)
        if(length<2.64)continue
        const gap=hypot(x-p.x,z-p.z)
        near.push({x,z,u,v,length,gap})
      }
    }
  }
  near.sort((a,b)=>a.gap-b.gap)
  for(const {x,z,u,v,length} of near.slice(0,42)){
    const outer=1+.64/length
    if(!navigable(w,x-.54*u/length,z-.54*v/length)||!exitPoint(w,x+.01*u,z+.01*v))continue
    let pass=true,last=-3.29
    for(let i=1;i<=29;i++){
      const a=x+outer*u*i/29,b=z+outer*v*i/29,level=w.riverBank(a,b)
      if(!walkableBank(w,a,b)||Math.abs(last-level)>.43||
        w.blocked(a,b,level< -2.41&&w.wet(a,b,.33)?0:.33,level)){pass=false;break}
      last=level
    }
    if(pass&&last===0){
      const landing={x:x+u*outer,z:z+v*outer,y:.43}
      if(!p.swimming)return landing
      for(const depth of [.94,1.81,3.8]){
        const a=x-u*depth/length,b=z-v*depth/length
        const reach=hypot(a-p.x,b-p.z)
        const n=min(28,Math.ceil(reach/.33))
        let open=true
        for(let i=1;i<=n;i++)if(!navigable(w,p.x+(a-p.x)*i/n,p.z+(b-p.z)*i/n)){
          open=false;break
        }
        if(!open)continue
        return reach<.76?landing:{x:a,z:b,y:-2.74,next:landing}
      }
    }
  }
}
