import {besideRoad} from './life/people.js'
import {angle,clamp,gap,sin,cos,yawTo} from './life/math.js'
import {inPicture} from './fight-behavior.js'

// Keep the build and coat consistent from the opening street scene.
export function crewVariant(i,goal,wave=0){
  if(goal.collectors&&!wave)return i?18:12
  const body=[4,6,2,0][(i+wave)%4]
  const block=Math.round(Math.abs(goal.x)+Math.abs(goal.z))
  let coat=(block+Math.floor(i/2)+wave)%3
  // The escort wears a fluorescent vest outside the coach.
  if(goal.id==='d52-g2'&&body===6&&!coat)coat=2
  return body+8*coat
}

function release(n,life){
  n.roadRole=false
  n.rejoin=true
  n.nextChat=life.time+8
  n.noRide=life.time+19
  n.glance=0
  if(n.gesture==='chat')n.gesture='idle'
}

// These are regular street actors until the confrontation. They are
// visible on approach and traffic already has to yield to them.
export function planMeeting(g){
  const next=g.free?null:g.campaign?.meetingAhead
  if(g.crowd?.goal===next?.goal&&(!g.crowd?.actors.length||
     g.crowd.actors.some(n=>n&&g.life.people.includes(n))))return
  if(g.crowd)for(const n of g.crowd.actors)if(n)release(n,g.life)
  g.crowd=next?{...next,actors:[],next:0}:null
}

function place(g,group,index,count,melee,usable,clearView){
  const {world,life,player}=g
  const {goal,approach}=group
  const near=approach||player
  const centre=yawTo(goal,near)
  const turn=(index-(count-1)*.5)*(melee?.47:.79)
  const reach=melee?7.3:4.7
  for(let i=0;i<34;i++){
    const a=centre+turn+(i?i*.728*(i%2?-1:1):0)
    const r=reach+(i%6-2)*.94
    const q={x:goal.x+sin(a)*r,z:goal.z-cos(a)*r}
    const d=gap(q,player)
    if(d<5||d<(life.peopleRange||92)*.93&&inPicture(g,q))continue
    if(!usable(g,q,goal)||!clearView(g,q,goal))continue
    if(life.people.some(n=>gap(n,q)<1.76))continue
    const road=world.nearest(q.x,q.z,14)
    if(road&&road.d<road.s.r.width*.5+.66)continue
    const n=Object.assign(besideRoad(life,q,crewVariant(index,goal)),q,{
      yaw:yawTo(q,goal),roadRole:true,noRide:Infinity,nextChat:Infinity,
    })
    life.people.push(n)
    return n
  }
  return null
}

function interrupted(life,n){
  return n.hp<100||n.ragdoll||n.gesture==='down'||n.evadeUntil>life.time||
    n.alarm>life.time||n.call>life.time||n.ride||!life.people.includes(n)
}

export function approachMeeting(g,dt,count,melee,usable,clearView){
  const group=g.crowd
  const {life,player:p}=g
  const d=gap(p,group.goal)
  if(d>(life.peopleRange||92)+31){
    if(group.actors.length){
      for(const n of group.actors)if(n)release(n,life)
      group.actors=[]
    }
    return
  }
  if(group.next<=g.t){
    group.next=g.t+1.23
    for(let i=0;i<count;i++){
      const n=group.actors[i]
      if(n&&!interrupted(life,n))continue
      if(n)release(n,life)
      group.actors[i]=place(g,group,i,count,melee,usable,clearView)
    }
  }
  const time=g.t*.417
  const talk=Math.floor(time)%count
  for(let i=0;i<count;i++){
    const n=group.actors[i]
    if(!n||interrupted(life,n))continue
    const watch=gap(n,p)<(p.car?21:15)+.69*i&&clearView(g,n,p)
    const other=group.actors[talk===i?(talk+1)%count:talk]
    const facing=watch?p:other||group.goal
    const delta=angle(yawTo(n,facing)-n.yaw)
    n.speed=0
    n.yaw+=clamp(delta,-dt*2.35,dt*2.35)
    n.glance=clamp(delta*.7,-.6,.6)
    n.gesture=!watch&&other&&i===talk&&time%1<.76?'chat':'idle'
  }
}

export function meetCrew(g,usable,clearView){
  const {life,player:p}=g
  const crew=g.crowd
  if(!crew||crew.goal!==g.goal)return []
  g.crowd=null
  return crew.actors.map(n=>{
    if(!n)return null
    release(n,life)
    // A passing car or a coach can block the shot. Preserve the actor
    // and let the existing foot navigation find the open end of the car.
    if(interrupted(life,n)||gap(n,p)<1.3||!usable(g,n,p,true)||!clearView(g,n,p))return null
    life.people.splice(life.people.indexOf(n),1)
    n.walk=null
    n.gesture='idle'
    return n
  })
}

// Keep the same character and ragdoll after the mission marker changes.
// The ordinary streaming rules retire a street actor only out of view.
export function leaveScene(g){
  const {life}=g
  life.rivals=life.streetContacts=null
  for(const n of g.enemies){
    if(n.hp>0)continue
    life.hooks?.downed?.(n)
    n.roadRole=n.hostile=n.focus=n.blocking=false
    n.weapon=n.speed=0
    n.gesture='down'
    n.removeAt=life.time+18
    n.hitUntil=life.time+12
    n.down=life.time+15
    life.people.push(n)
  }
  g.enemies=[]
}
