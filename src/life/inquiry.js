import { abs, sin, cos, clamp, distance2, gap, yawTo, angle } from './math.js'
import { active, obstruction, inReach } from './perception.js'
import { walk, walkable, endChat } from './people.js'
import {riverStep} from './river-pursuit.js'
import { stationAim } from './overpass.js'

// Only remember what was visible before the patrol lost contact. A report
// can redirect a sweep, never reveal the current position through a wall
// or reset the remaining search time.
export function remember(life,p,source){
  if(source.hidden||p.police||p.hp<=0||p.gesture==='down')return
  const heading=(source.yaw||0)+(source.speed<0?Math.PI:0)
  p.statement={time:life.time,x:source.x,z:source.z,heading,vehicle:!!source.car}
}

export function observers(life,player){
  if(life.recordAt>life.time||player.hidden)return
  life.recordAt=life.time+.68
  for(const n of life.people){
    if(n.police||n.hp<=0||n.gesture==='down'||n.ride||n.rail||n.board)continue
    const d=distance2(n,player)
    if(d>22**2||d>8**2&&abs(angle(yawTo(n,player)-n.yaw))>1.36)continue
    if(!obstruction(life,n,player))remember(life,n,player)
  }
}

function release(life,q){
  const n=q.witness
  if(n){
    n.interview=false
    n.rest=Math.min(n.rest||0,life.time)
    n.nextChat=life.time+5
    if(n.gesture==='wave')n.gesture='idle'
  }
  if(q.officer){
    q.officer.crouch=0
    q.officer.glance=0
  }
  q.witness=q.officer=q.vehicle=null
  q.phase='done'
}

export function endInquiry(life){
  if(life.inquiry)release(life,life.inquiry)
  life.inquiry=null
}

// Reserve one crew. Other officers continue their own search sectors.
export function coordinate(life){
  const q=life.inquiry??={site:{...life.lastSeen},phase:'approach',start:life.time}
  if(q.phase==='done')return
  if(q.officer){
    if(active(q.officer)&&life.people.includes(q.officer)&&!q.officer.returning)return
    release(life,q)
    return
  }
  if(q.check>life.time)return
  q.check=life.time+.42
  let nearest=38**2
  for(const p of life.people){
    if(!active(p)||p.patrol?.blockade||p.returning)continue
    const d=distance2(p,q.site)
    if(d<nearest){
      q.officer=p
      nearest=d
    }
  }
  if(q.officer){
    q.vehicle=null
    q.officer.sweep=null
    return
  }
  if(active(q.vehicle)&&life.cars.includes(q.vehicle))return
  q.vehicle=null
  nearest=125**2
  for(const c of life.cars){
    if(!active(c)||c.blockade||c.parked)continue
    const d=distance2(c,q.site)
    if(d<nearest){
      q.vehicle=c
      nearest=d
    }
  }
}

function ready(life,n){
  return n?.statement&&life.time-n.statement.time<22&&n.hp>0&&n.gesture!=='down'&&
    !(n.alarm>life.time||n.evadeUntil>life.time||n.call>life.time||
      n.scooter||n.bench||n.waiting||n.board||n.ride||n.rail||n.crossing||n.errand||n.roadRole||n.friend)
}

function findWitness(life,q,p){
  let nearest=12.4**2
  for(const n of life.people){
    if(!ready(life,n)||n.rest>life.time||distance2(n.statement,q.site)>24**2)continue
    const d=distance2(n,p)
    if(d>nearest||!inReach(life,p,n))continue
    nearest=d
    q.witness=n
  }
  const n=q.witness
  if(!n)return false
  endChat(life,n)
  n.rest=life.time+11
  n.speed=0
  n.yaw=yawTo(n,p)
  n.interview=true
  n.gesture='idle'
  return true
}

function approach(life,p,player,aim,dt){
  p.gesture='walk'
  walk(life,p,player,dt,yawTo(p,aim),2.52)
}

export function investigate(life,p,player,dt){
  const q=life.inquiry
  if(!life.search||q?.officer!==p)return false
  p.focus=false
  p.readyAt=p.aimPitch=0
  const now=life.time
  if(q.phase==='approach'){
    const aim=stationAim(life.world,p,riverStep(life.world,p,q.site))
    if(aim!==q.site||gap(p,aim)>3.02){
      if(now-q.start>14.2){release(life,q);return false}
      approach(life,p,player,aim,dt)
      return true
    }
    q.face=yawTo(p,q.site)
    q.phase='inspect'
    q.since=now
    q.spoke=life.voice(p,'inspect',(p.rank||0)+Math.floor(now)%4)
  }
  p.speed=0
  p.gesture='idle'
  if(q.phase==='inspect'){
    const elapsed=now-q.since
    if(!q.spoke&&elapsed<1&&life.speakAt<=now)q.spoke=life.voice(p,'inspect',(p.rank||0)+Math.floor(now)%4)
    p.crouch=.62*sin(Math.min(1,elapsed/1.94)*Math.PI)
    p.yaw=q.face+.92*sin(elapsed*3.23)
    if(elapsed<1.94)return true
    p.crouch=0
    if(!findWitness(life,q,p)){release(life,q);return false}
    q.phase='meet'
    q.since=now
  }
  const n=q.witness
  if(!ready(life,n)||!life.people.includes(n)||!inReach(life,p,n)){
    release(life,q)
    return false
  }
  if(q.phase==='meet'){
    n.yaw=yawTo(n,p)
    if(gap(n,p)>2.47){
      if(now-q.since>5.63){release(life,q);return false}
      approach(life,p,player,n,dt)
      return true
    }
    if(life.speakAt>now&&now-q.since<1.2)return true
    q.phase='question'
    q.since=now
    q.heard=life.voice(p,'question',(p.rank||0)+Math.floor(now)%4)
  }
  p.yaw=yawTo(p,n)
  if(q.phase==='question'){
    p.gesture='chat'
    if(now-q.since<2.83)return true
    q.phase='answer'
    q.since=now
    const note=n.statement
    if(q.heard)life.voice(n,'testimony',(note.vehicle?2:0)+((n.variant>>>1)&1))
    n.gesture='wave'
    n.yaw=note.heading
  }
  if(now-q.since>=2.6){
    const note=n.statement
    const dir=note.heading+clamp(.24*sin(n.variant*1.74),-.23,.23)
    const lane=life.world.nearest(note.x+26*sin(dir),note.z-26*cos(dir),22,walkable)
    if(lane)p.sweep={x:lane.x,z:lane.z,until:now+8}
    release(life,q)
  }
  return true
}
