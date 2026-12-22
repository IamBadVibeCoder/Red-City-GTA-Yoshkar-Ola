import {pierHead,pierStep} from './pier.js'
import {tower,nearTower,towerAt,towerAngle} from '../geo/beach.js'
import {matchDeck} from '../vehicles/deck.js'
import {abs,clamp,distance2,gap,sin,cos} from './math.js'
import {canEnter} from './streaming.js'

// Narrow river decks lie outside the road graph. All navigation here is
// based on the last report, never a new position of the hidden player.
const along=(b,q)=>(q.x-b.x0)*b.c+(q.z-b.z0)*b.s
const across=(b,q)=>(q.z-b.z0)*b.c-(q.x-b.x0)*b.s
const end=(b,dir)=>dir>0?-b.first:b.length+b.last
const nearby=(world,q)=>world.layers?.walkSpan?.at(q.x,q.z)
function span(world,q,margin=0){
  const spans=nearby(world,q)
  if(!spans)return null
  for(const b of spans){
    const t=along(b,q)
    if(t>=-b.first-margin&&t<=b.length+b.last+margin&&abs(across(b,q))<b.width*.5+margin)return b
  }
  return null
}

// Moving police and mission cars can reach either kind of raised deck.
// Only probe the wheels near a deck and after the car has moved.
export function followDeck(world,c){
  const old=c.deckPose
  if(old&&distance2(old,c)<.025**2&&abs(c.yaw-old.yaw)<.006)return
  const road=world.roadDeck?.(c.x,c.z,c.ground,c.yaw)
  if(!road&&!span(world,c,2.4)){
    if(old||c.grade||c.ground||c.crossfall){
      c.deckPose=null
      c.ground=c.grade=c.crossfall=0
    }
    return
  }
  const pose=c.deckPose??={}
  pose.x=c.x
  pose.z=c.z
  pose.yaw=c.yaw
  matchDeck(world,c,road)
}

// The eastern end of the Theatre bridge extends between two buildings.
// Line up before entering the passage; the other landings are open.
const leadIn=(b,dir)=>b.id===4557&&dir>0?23.5:4.2
const sign=(b,q)=>along(b,q)<b.length*.5?1:-1
export function patrolLanding(life,view,target,origin){
  const b=span(life.world,target)
  if(!b)return null
  const side=sign(b,target)
  for(const dir of [side,-side]){
    for(const d of [1.9,5.3,12.4,22.6]){
      const q=b.at(end(b,dir)-dir*d)
      const range=gap(q,target)
      if(range<37||range>126||distance2(q,origin)<32**2||!canEnter(view,q,true))continue
      if(life.world.blocked(q.x,q.z,.41)||life.hooks.fixture?.(q.x,q.z,.34))continue
      if(life.people.some(p=>distance2(p,q)<4**2)||life.cars.some(c=>distance2(c,q)<5**2))continue
      return q
    }
  }
  return null
}

// A direct diagonal to a person on a bridge meets the railing well
// before the stairs. Return the actual entrance, then the original
// target as soon as the path is aligned with the narrow deck.
export function riverStep(world,p,target){
  if(world.sites?.beach){
    if(nearTower(p.x,p.z)&&(p.ground>.001||p.leavingBeachTower)||
      nearTower(target.x,target.z)&&target.ground>.001)return towerStep(p,target)
    if(p.leavingBeachTower)p.leavingBeachTower=false
  }
  const here=span(world,p),there=span(world,target)
  if(here===there)return here?target:pierStep(world,p,target)
  const b=here||there
  const outside=here?target:p
  const dir=sign(b,outside)
  const t=end(b,dir)
  const depth=leadIn(b,dir)
  const offset=abs(across(b,outside))
  if(offset<1.12&&dir*(along(b,outside)-t)<0)return target
  const q=b.at(t-dir*depth)
  return gap(p,q)>.55?q:target
}

// Keep a rescuer or officer on the tangent of the spiral. Steering
// directly to the top would point at the wall below the observation deck.
function towerStep(p,goal){
  const inside=q=>Math.hypot(q.x-tower.x,q.z-tower.z)
  const here=inside(p),there=inside(goal)
  const top=4.785
  const goingUp=goal.ground>.001&&there<tower.outer
  const inCore=goingUp&&there<tower.inner
  const finish=inCore?top:goingUp?towerAngle(goal.x,goal.z):-.28
  if(here<tower.inner&&p.ground>5.53)return inCore?goal:towerAt(top)
  const t=towerAngle(p.x,p.z)
  if(goingUp)p.leavingBeachTower=false
  else if(p.ground)p.leavingBeachTower=true
  if(!p.ground){
    if(!goingUp){
      if(here<3.53)return towerAt(-.39,4.27)
      const bearing=towerAngle(goal.x,goal.z)
      const delta=Math.atan2(Math.sin(bearing-t),Math.cos(bearing-t))
      if(abs(delta)>.46)return towerAt(t+Math.sign(delta)*.47,4.27)
      p.leavingBeachTower=false
      return goal
    }
    const first=towerAt(-.305)
    if(t>5.91&&here>2.198&&here<2.77)return towerAt(.046)
    // Approach the southeast opening from around the outside of the rail.
    const a=first.x-tower.x,b=first.z-tower.z
    if(here<3.6||(p.x-tower.x)*a+(p.z-tower.z)*b>here*1.7)return first
    const delta=Math.atan2(Math.sin(t+.305),Math.cos(t+.305))
    return towerAt(t-Math.sign(delta)*.47,4.27)
  }
  if(abs(t-finish)<.137)return inCore&&here>tower.inner?towerAt(top,1.42):goal
  return towerAt(t+Math.sign(finish-t)*.18)
}

// A car cannot overtake on stairs or steer towards a GPS snap point on
// the opposite bank. Look a few metres along the deck until it opens up.
export function riverDrive(world,c,target){
  const here=span(world,c),there=span(world,target)
  if(!here&&!there){
    const landing=pierHead(world,target)
    return landing?{aim:landing,approach:gap(c,landing),limit:8}:null
  }
  const b=here||there
  const t=along(b,c),goal=along(b,target)
  const dir=here?Math.sign(goal-t)||1:sign(b,c)
  const side=abs(across(b,c))
  const entry=end(b,dir)
  const lead=leadIn(b,dir)
  const d=dir*(entry-t)
  if(!here&&(side>1.17||d<0)){
    const point=b.at(entry-dir*(lead+3.1))
    return {aim:point,approach:gap(c,point),limit:8}
  }
  const preview=clamp(5+abs(c.speed)*.43,5,11)
  const alongDeck=dir*(sin(c.yaw)*b.c-cos(c.yaw)*b.s)
  const offset=clamp(across(b,target),-.42,.42)
  const aim=b.at(t+dir*preview,there&&abs(t-goal)<16?offset:0)
  return {aim,limit:alongDeck<.81?3.5:here&&b.rise&&(t<1||t>b.length-1)?7.4:12.5}
}
