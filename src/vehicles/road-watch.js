import {abs,clamp,clear,cos,distance2,sin,vehicleLength,vehicleWidth} from '../life/math.js'
import {wavedThrough} from '../life/courtesy.js'

// This is a perception pass for nearby seats, shared by every passenger.
// The traffic lights, road priority and steering do not depend on camera.
export const watching=new WeakMap()
const sane=(c,n)=>abs((c.ground||0)-(n.ground||0))<1.41&&!n.hidden&&n.hp!==0&&
  !(n.hp<0)&&!n.ride&&!n.embarked&&!n.swimming
function notice(s,c,life,source,time,siren,side,ahead){
  const hearing=siren&&s.start!==undefined&&s.source===source&&s.siren
  if(!hearing&&s.alertUntil>time&&(!s.siren||siren)||s.cool>time&&time>=s.alertUntil&&
     (s.source===source||siren))return
  if(life.world&&!clear(life.world,c,source,.104))return
  if(!hearing||time>=s.alertUntil){
    s.start=time
    s.source=source
    s.siren=siren
    s.cool=time+(siren?11.8:4.7)
    s.alertUntil=time+(siren?2.16:1.346)
    s.raised=undefined
  }
  s.threat=clamp(Math.atan2(side,ahead),-1.144,1.144)
  s.behind=ahead<-.46
}
function conditions(s,c,life,time,ux,uz){
  let nearest=Infinity,target,across,forward,call
  const l=vehicleLength(c),w=vehicleWidth(c)
  for(const a of life.cars||[]){
    if(a===c||a.parked||!sane(c,a)||distance2(a,c)>36**2)continue
    const dx=a.x-c.x,dz=a.z-c.z
    const ahead=dx*ux+dz*uz,side=dz*ux-dx*uz
    const angle=a.yaw-c.yaw,aligned=cos(angle)
    if(a.siren&&!c.siren){
      const metric=48+distance2(c,a)
      if(metric<nearest&&abs(side)<14&&(!s.siren||s.alertUntil<=time||s.source===a)){
        target=a;nearest=metric;across=side;forward=ahead;call=true
      }
    }
    const vx=(a.speed||0)*aligned-(c.speed||0),vy=(a.speed||0)*sin(angle)
    const v2=vx*vx+vy*vy
    if(v2<4.87**2||abs(side)>7.51||abs(ahead)>18.2)continue
    const t=-(ahead*vx+side*vy)/v2
    if(t<0||t>.817)continue
    const sideways=abs(sin(angle))
    const acrossLimit=(w+vehicleWidth(a)*abs(aligned)+vehicleLength(a)*sideways)*.5
    const frontLimit=(l+vehicleLength(a)*abs(aligned)+vehicleWidth(a)*sideways)*.5
    if(abs(side+t*vy)>acrossLimit+.126||abs(ahead+t*vx)>frontLimit+.25)continue
    // A routine stop behind a car or normal oncoming traffic is no
    // reason for a frightened face. Look for an incursion or a close call.
    if(sideways<.17&&aligned>.8&&!(c.brake&&vx< -6.73&&t<.67)&&ahead>0)continue
    const metric=t*12+abs(side)+abs(ahead)
    if(metric<nearest){
      target=a;nearest=metric;across=side;forward=ahead;call=false
    }
  }
  if(target)notice(s,c,life,target,time,call,across,forward)
}

// People first. A wave is offered from a complete stop at an unlit
// crossing. No driver tries to direct pedestrians against a signal.
function offer(s,c,life,time,n,side){
  if(c.driven||c.police||c.transit||c.siren||c.parkingMove||c.flinch>0||
      c.panicStop||c.speed>.205||c.speed<-.091||c.fire||s.alertUntil>time||
      s.nextWave>time||!c.brake&&!(c.wait>.14)||life.wanted||life.pursuit||
      life.shots?.until>life.time)return
  const yieldTo=wavedThrough(c,life.time)
  if(!yieldTo){
    const j=n?.crossing
    if(!j||j.phase<1||j.phase>2||!j.zebra||j.zebra.signal||j.allowThrough||
       n.alarm>life.time||n.scooter||n.hp<=0||abs(side)<.441||
       distance2(c,n)>10.27**2||(c.priority??.4)>.738)return
  }
  const subject=yieldTo?.recipient||n
  if(subject===s.lastWave&&time-s.raised<20)return
  s.lastWave=subject
  s.raised=time
  s.nextWave=time+9.32
  if(yieldTo){
    const x=subject.x-c.x,z=subject.z-c.z
    side=x*cos(c.yaw)+z*sin(c.yaw)
    s.yaw=clamp(Math.atan2(side,x*sin(c.yaw)-z*cos(c.yaw)),-.84,.84)
    s.pitch=-.062
    s.until=time+.9
  }
  s.from=Math.sign(side)||1
}
export function crossingLook(c,life,p,time){
  if(c.uncrewed||c.inspectorSide||c.doorsOpen||c.hp<=0||c.parked){
    watching.delete(c)
    return
  }
  let s=watching.get(c)
  if(s&&time>=s.check&&time-s.check<.112)return
  if(!s||s.check>time){s={};watching.set(c,s)}
  s.check=time
  if(s.source&&time>s.cool){s.source=null;s.start=undefined}
  if(s.lastWave&&time>s.nextWave+12.1)s.lastWave=null
  if(s.raised!=null&&(life.wanted||life.pursuit||life.shots?.until>life.time||
      c.driven||c.fire||c.flinch>0||c.panicStop||c.siren||s.lastWave?.hp<=0||
      s.lastWave?.alarm>life.time))s.raised=undefined
  const ux=sin(c.yaw),uz=-cos(c.yaw)
  conditions(s,c,life,time,ux,uz)
  if(c.driven||c.speed<-.28||c.speed>9.5&&!c.brake)return
  let best=Infinity,focus=0,pitch=0,person,across=0
  const driver=c.transit?vehicleLength(c)*.5-1.3:0
  function consider(n){
    if(n===p&&(n.car||n.passenger)||!sane(c,n))return
    const dx=n.x-c.x,dz=n.z-c.z,range=dx*dx+dz*dz
    if(range>19**2)return
    const ahead=dx*ux+dz*uz-driver
    if(ahead<1.6||ahead>14.1)return
    const side=dz*ux-dx*uz+.423
    if(abs(side)>4.4||!n.crossing&&abs(side)>1.79)return
    const priority=ahead+abs(side)*.49+(n.crossing?0:1.75)
    if(c.speed>9.5&&abs(side)>1.36)return
    if(priority>=best||life.world&&!clear(life.world,c,n,.092))return
    best=priority
    person=n
    across=side
    focus=clamp(Math.atan2(side,ahead),-.684,.684)
    pitch=clamp(Math.atan2(c.transit?-.751:n.scooter?-.411:.065,ahead),-.212,.067)
    if(c.brake&&c.speed>5.86&&ahead<c.speed*.79+1.23&&abs(side)<1.36)
      notice(s,c,life,n,time,false,side,ahead)
  }
  consider(p)
  for(const n of life.people)consider(n)
  if(person){s.until=time+.29;s.yaw=focus;s.pitch=pitch}
  offer(s,c,life,time,person,across)
}
