import { endInspection } from './inspection.js'
import { endInquiry } from './inquiry.js'
import { abs, min, max, distance2, gap, yawTo, clear } from './math.js'
import { active, sees, inReach } from './perception.js'

export function canHide(life,player){
  if(life.alarm||life.pending||life.yielding||life.wanted>3)return false
  if(!life.wanted)return true
  if(!life.search||life.seen||!player||player.hidden||player.car||player.passenger)return false
  // The door action can arrive between two periodic sight checks.
  return !life.people.some(n=>sees(life,n,player))&&!life.cars.some(c=>sees(life,c,player))
}

export function shelter(life,dt,outside){
  if(life.inspection)endInspection(life)
  outside=life.alarm?.site||outside
  if(!outside||!Number.isFinite(outside.x+outside.z))return
  const search=life.pending||life.wanted
  if(!search){
    const m=life.meeting
    if(!m||!m.person.ride&&!m.person.crossing&&distance2(m.person,m.target)<=.32**2)return
  }
  // Interior coordinates are local to the room. Keep the stream around
  // the building's exterior and let the search continue on the street.
  const hidden=life.indoor??={speed:0,hidden:true,yaw:0}
  hidden.x=outside.x
  hidden.z=outside.z
  hidden.ground=outside.ground||0
  life.update(!search||life.alarm?dt:dt*.67,hidden)
}

function eligible(life,p){
  return p&&!p.hidden&&!p.swimming&&!p.car&&!p.passenger&&!p.dodge&&!p.ragdoll&&!(p.hp<=0)&&
    !life.pending&&life.wanted>0&&life.wanted<=2&&life.arrest<1&&
    (life.firedAt==null||life.time-life.firedAt>=6)
}

export function surrenderTo(life,p){
  if(life.yielding||!eligible(life,p))return null
  let chosen=null,best=14**2
  for(const n of life.people){
    if(!active(n)||n.returning||n.boarded)continue
    const d=distance2(p,n)
    if(d>best||!sees(life,n,p)||!inReach(life,n,p)||!clear(life.world,n,p,.31))continue
    best=d
    chosen=n
  }
  return chosen
}

export function surrender(life,p){
  const officer=surrenderTo(life,p)
  if(!officer)return false
  endInquiry(life)
  life.yielding=true
  life.yieldTo=officer
  life.yieldAt=life.time
  life.cuffAt=null
  life.nextCommand=life.time+5
  life.search=0
  life.lastSeen={x:p.x,z:p.z,ground:p.ground||0}
  life.lastContact=life.time
  life.seen=true
  p.speed=0
  p.yaw=yawTo(p,officer)
  officer.returning=false
  officer.flankUntil=0
  officer.yaw=yawTo(officer,p)
  life.voice(officer,'surrender',(officer.rank||0)%2,true)
  return true
}

export function interrupt(life){
  if(life.yielding)life.arrest=0
  life.yielding=false
  life.yieldTo=null
  life.cuffAt=null
}

// The officer has to be present and able to reach the player. Losing
// that officer breaks the agreement and restores ordinary controls.
export function accept(life,p){
  const n=life.yieldTo
  const elapsed=life.time-life.yieldAt
  if(!eligible(life,p)||!active(n)||!life.people.includes(n)||abs(p.speed||0)>1.4||
     elapsed>5.5||!inReach(life,n,p)||!sees(life,n,p)){
    interrupt(life)
    return
  }
  const close=gap(n,p)<2.06
  if(close&&elapsed>=1.83&&life.cuffAt==null){
    life.cuffAt=life.time
    life.voice(n,'surrender',2+(n.rank||0)%2,true)
  }
  const done=close&&life.cuffAt!=null&&life.time-life.cuffAt>=.48
  life.arrest=min(done?1:.92,max(life.arrest,elapsed/2.4))
}
