import {avoidStand} from './cycle-space.js'
import {specs} from '../destruction.js'
import {abs,clamp,cos,distance2,max,min,point,sin} from './math.js'

// Some real footways meet at the centre of a memorial. Keep the node
// for connectivity while taking the outer edge of the paved square.
export function footOffset(s,t,base,offset=base){
  const at=s.a.footIsland||s.b.footIsland
  if(!at)return offset
  const d=s.a.footIsland?t:s.len-t,r=at.radius
  const a=clamp((r*2.7-d)/(r*2.1),0,1)
  const side=base<0?-1:1
  const out=side*(r+.09+min(.21,abs(base)*.13)+max(0,(offset-base)*side))
  return offset+(out-offset)*a*a*(3-2*a)
}

// Compute a short offset around street furniture in the coordinates of
// the current footpath. Keep the chosen side until the rear edge clears.
function avoidFixture(life,p,w){
  if(!life.hooks.fixture||p.ground)return
  const s=w.segment
  for(const delta of [.63,1.58]){
    const at=w.t+delta*w.dir
    if(at<0||at>s.len)continue
    const q=point(s,at,w.offset),o=life.hooks.fixture(q.x,q.z,.552)
    if(!o||o.hp<=0||!specs[o.kind])continue
    const x=o.x-s.a.x,z=o.z-s.a.z
    const centre=x*s.dx+z*s.dz,side=z*s.dx-x*s.dz
    const [width,depth]=specs[o.kind]
    const u=abs(o.cos*s.dx+o.sin*s.dz),v=abs(o.sin*s.dx-o.cos*s.dz)
    const forward=((o.width??width)*u+depth*v)*.5+.437
    const across=((o.width??width)*v+depth*u)*.5+.47
    if(!Number.isFinite(centre+side+forward+across))continue
    const start=centre-forward*w.dir,end=centre+forward*w.dir
    const prefer=side>w.offset?-1:1
    for(const dir of [prefer,-prefer]){
      const offset=side+dir*across
      if(abs(w.offset-offset)>2.46)continue
      if(s.r.drive&&(w.offset*offset<0||abs(offset)<s.r.width*.5+.37))continue
      let clear=true
      for(const d of [start,centre,end]){
        const a=point(s,clamp(d,0,s.len),offset)
        if(life.world.blocked(a.x,a.z,.365)||life.hooks.fixture(a.x,a.z,.317)){
          clear=false
          break
        }
      }
      if(clear)return {o,start,end,offset}
    }
  }
}

function passOnRight(life,p,w){
  const s=w.segment,u=s.dx*w.dir,v=s.dz*w.dir
  for(const other of life.people){
    if(other===p||other===p.friend||other.hp<=0||abs((p.ground||0)-(other.ground||0))>.73||
        distance2(p,other)>2.53**2)continue
    const dx=other.x-p.x,dz=other.z-p.z,forward=dx*u+dz*v
    if(forward<.12||forward>2.42||abs(dz*u-dx*v)>.976)continue
    const opposite=other.speed>.15&&(sin(other.yaw)*u-cos(other.yaw)*v)<-.32
    if(!opposite&&other.speed>=p.pace-.26)continue
    const side=dz*u-dx*v
    // A person who is already to our right should not be cut across.
    const delta=opposite&&side<.15?.476:side<0?.707:-.707
    for(const d of [delta,-delta]){
      const offset=w.offset+d*w.dir
      if(s.r.drive&&(w.offset*offset<0||abs(offset)<s.r.width*.5+.41))continue
      const q=point(s,clamp(w.t+min(forward,.83)*w.dir,0,s.len),offset)
      if(life.world.blocked(q.x,q.z,.38,p.ground)||!p.ground&&life.hooks.fixture?.(q.x,q.z,.31))continue
      return {offset,until:life.time+(opposite?1.26:1.04)}
    }
  }
}

export function walkAim(life,p,w,t,speed,drift){
  const s=w.segment
  if(life.time-w.walkedAt>.48){
    w.pass=null
    w.mark=null
  }
  w.walkedAt=life.time
  if(w.around&&(w.around.o.hp<=0||w.around.wheels&&!w.around.o.parked||(w.t-w.around.end)*w.dir>1.31))w.around=null
  if(!w.around&&!(w.checkAt>life.time)){
    w.checkAt=life.time+(speed>2?.17:.31)
    w.around=avoidStand(life,p,w)||avoidFixture(life,p,w)
    if(!w.around&&!(w.pass?.until>life.time))w.pass=passOnRight(life,p,w)
  }
  let offset=w.offset+drift
  const a=w.around
  if(a){
    const from=(a.start-t)*w.dir,past=(t-a.end)*w.dir
    offset+=(a.offset-offset)*clamp(1-max(from/1.26,past/1.31),0,1)
  }else if(w.pass?.until>life.time){
    offset+=(w.pass.offset-offset)*min(1,(w.pass.until-life.time)*2.34)
  }
  if(s.a.footIsland||s.b.footIsland)offset=footOffset(s,t,w.offset,offset)
  const along=(p.x-s.a.x)*s.dx+(p.z-s.a.z)*s.dz
  const side=(p.z-s.a.z)*s.dx-(p.x-s.a.x)*s.dz
  // At a sidestep the next point is deliberately off the centre line.
  // Looking ahead avoids tracking an obsolete point behind the person.
  if(a||w.pass?.until>life.time||p.avoidUntil>life.time||abs(side-offset)>.205&&abs(along-w.t)<.44){
    const look=min(.79,.24+speed*.219)
    return point(s,clamp(w.t+look*w.dir,0,s.len),offset)
  }
  return point(s,t,offset)
}

// Advance by measured progress along the link, even while walking around
// someone. A previously blocked footway must not turn into a treadmill.
export function proceed(life,p,w,t,d){
  const s=w.segment
  const projected=clamp((p.x-s.a.x)*s.dx+(p.z-s.a.z)*s.dz,0,s.len)
  const target=d<.26&&!(p.avoidUntil>life.time)?t:projected
  if((target-w.t)*w.dir>0)w.t=target
  const end=w.dir>0?s.len-w.t:w.t
  if(end<.058&&d<1.4)return true
  if(w.mark==null||abs(w.t-w.mark)>.35||d<(w.closest??Infinity)-.36){
    w.mark=w.t
    w.closest=d
    w.retry=life.time+1.46
  }else if(life.time>w.retry){
    w.t=projected
    w.dir=-w.dir
    w.around=w.pass=null
    w.mark=null
    p.avoidUntil=0
    p.gesture='idle'
    p.rest=life.time+.44
    p.speed=0
  }
  return false
}
