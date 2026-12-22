import {abs,min,clamp,sin,cos,gap,point,angle,yawTo} from './math.js'
import {canFit} from './road-space.js'
import {active,inReach} from './perception.js'

// Schedule changes are based on a report shared by the crews. Once
// visual contact is lost this record cannot follow the hidden player.
export function radioCourse(life,p){
  life.course=life.wanted>=3&&p.car&&abs(p.speed)>5.2&&!(p.ground>.08)?{
    bearing:p.yaw+(p.speed<0?Math.PI:0),speed:abs(p.speed),time:life.time,
  }:null
}

const street=s=>s.r.drive&&s.r.width>4.5&&!s.r.bridge&&!s.r.passage&&
  s.r.type!=='service'&&s.r.type!=='track'
const enter=(s,node)=>!s.r.oneway||s.a===node

// Follow connected street tangents only. Projecting the car's direction
// across a bend would send an intercept through the neighbouring block.
function futureLane(life,c,course,search){
  const origin=life.lastSeen
  const road=life.world.nearest(origin.x,origin.z,10,street)
  if(!road||road.d>road.s.r.width*.5+.38)return
  let {s,t}=road
  const u=sin(course.bearing),v=-cos(course.bearing)
  let dir=s.dx*u+s.dz*v>0?1:-1
  if(dir<0&&s.r.oneway||dir*(s.dx*u+s.dz*v)<.77)return
  const highway=s.r.type==='trunk'||s.len>143&&s.r.type!=='residential'
  const fast=highway&&course.speed>13.4
  const horizon=search?3.15:fast?2.54:c.rank%2?1.52:2.08
  const distance=clamp(course.speed*horizon,17,search?92:fast?78:54)
  let covered=0,mode=fast?'highway':'ahead'
  for(let i=0;i<8;i++){
    const remains=dir>0?s.len-t:t
    if(covered+remains>=distance){
      t+=dir*(distance-covered)
      covered=distance
      break
    }
    const node=dir>0?s.b:s.a
    const a=dir*s.dx,b=dir*s.dz
    let best=.48,choices=0,exit=null
    for(const next of node.links){
      if(next===s||!street(next)||!enter(next,node))continue
      const d=next.a===node?1:-1
      const forward=(a*next.dx+b*next.dz)*d
      if(forward<-.34)continue
      choices++
      if(forward<.42||d*(u*next.dx+v*next.dz)<.38)continue
      const score=forward+(next.r.name&&s.r.name===next.r.name?.22:0)+min(.12,next.r.width*.008)
      if(score>best){best=score;exit=next}
    }
    // Leave the intersection itself clear. One crew watches the far
    // side while another follows the suspect's current road.
    if(!exit)return
    covered+=remains
    s=exit
    dir=s.a===node?1:-1
    t=dir>0?0:s.len
    if(!fast&&choices>=2&&covered>=12&&s.len>10&&!(c.rank%2)){
      t+=dir*5.2
      mode='junction'
      break
    }
  }
  if(covered<12)return
  const aim=point(s,t,s.r.oneway?0:dir*min(2.2,s.r.width*.24))
  if(gap(c,aim)>gap(c,origin)+distance*1.02||!canFit(life.world,c,aim,Math.atan2(s.dx*dir,-s.dz*dir)))return
  return {...aim,mode}
}

export function relay(life,c){
  const course=life.course,search=!!life.search
  const enabled=course&&life.wanted>=3&&!life.alarm&&c.intercept&&c.rank>=2&&
    (life.seen||search&&life.time-course.time<7.7)&&
    gap(c,life.lastSeen)>(search?13:43)
  if(!enabled){
    if(c.plan?.aim)c.track=null
    c.plan=null
    return null
  }
  const old=c.plan
  if(!old||old.next<=life.time||old.search!==search||abs(angle(course.bearing-old.yaw))>.49){
    const aim=futureLane(life,c,course,search)
    c.plan={aim,next:life.time+(search?3.34:.86),search,yaw:course.bearing}
    if(old?.search!==search||!!old?.aim!==!!aim)c.track=null
  }
  return c.plan.aim
}

// Two officers arriving together avoid crowding the same car window.
// If the approaching officer loses contact or is obstructed, the second
// officer can take over. Nobody covers a non-existent partner.
export function secondOfficer(life,n,player,dt){
  if(life.wanted<3||!n.patrol||n.key!==1||n.returning||n.patrol.blockade||
      !life.seen||life.search||!n.confirmed||player.armed||player.hidden||
      abs(player.speed||0)>1.65||player.swimming||player.dodge)return false
  const d=gap(n,player)
  if(d<3.12||d>23)return false
  const other=life.people.find(m=>m!==n&&m.patrol===n.patrol&&active(m)&&!m.returning&&!m.boarded)
  if(!other||gap(other,player)>d+4)return false
  const check=n.coverCheck
  if(!check||life.time-check.at>1.17){
    const now=gap(other,player)
    n.coverCheck={at:life.time,d:now,stuck:now>3.32&&check&&now>=check.d-.46?check.stuck+1:0,
      clear:inReach(life,n,player)}
  }
  if(n.coverCheck.stuck>=3||!n.coverCheck.clear)return false
  n.speed=0
  n.gesture='stop'
  n.yaw+=clamp(angle(yawTo(n,player)-n.yaw),-dt*5.34,dt*5.34)
  n.glance=.21*sin(life.time*2.52)
  n.watching=true
  return true
}
