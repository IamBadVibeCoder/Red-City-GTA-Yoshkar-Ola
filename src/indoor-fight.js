import {dist} from './geo/index.js'
import {bearing,clamp,wrap} from './render/mesh.js'
import {isGun,isMelee} from './activities.js'
import {dropWeapon} from './weapon-drops.js'
import {applyInjury} from './combat.js'
import {punch,reachFor,strike} from './fighting.js'
import {approachCorner} from './fight-path.js'
import {screened} from './indoor-sight.js'

export function canBrawl(g){
  const r=g.room
  return !!(r&&!r.home&&!r.suite&&(r.clerk||r.guards?.length||r.visitors?.length||r.waiting?.length)&&
    (!r.alarm||r.brawl)&&!g.raid&&!g.show&&!g.cinema&&!g.dialogue&&!g.photo&&
    !g.player.ragdoll&&!g.player.caseReach&&!g.life?.yielding)
}

export function resetRoomFight(g){
  if(g.room?.brawl||g.player.swing||g.player.blocking)g.input?.clear()
  Object.assign(g.player,{swing:null,punch:0,blocking:false,dodge:0,hitReaction:0})
  g.lastStrike=g.streak=g.counterUntil=0
  g.dodgeAt=-1
  g.raiseShot=null
}

const present=n=>n&&!n.offstage&&!n.hidden&&!(n.hp<=0)&&!n.yielded&&!n.ragdoll
const seated=n=>n.seated||n.sitting
const level=(a,b)=>Math.abs((a.ground||0)-(b.ground||0))<.42
const waitingLimit=g=>g.graphics?.q===0?2:4

export function roomCrowd(g){
  const r=g.room
  return [r.clerk,...(r.guards||[]),...(r.responders||[]),...(r.visitors||[]),...(r.waiting||[]).slice(0,waitingLimit(g))].filter(present)
}

// Interior positions are local. Only use the room's own solids and sight
// screens, never the outdoor cars or fixtures at these coordinates.
export function clearRoomPath(r,a,b){
  if(!level(a,b))return false
  const y=a.ground||0
  if(screened(r,a,y+1.4,b,(b.ground||0)+(seated(b)?1:1.32)))return false
  const d=dist(a,b)
  for(let i=.16;i<d-(seated(b)?.43:.14);i+=.105){
    if(r.blocked(a.x+(b.x-a.x)*i/d,a.z+(b.z-a.z)*i/d,.04,y))return false
  }
  return true
}

function touch(g,a,b){
  if(!present(b)||dist(a,b)>reachFor(a,b)+.085)return false
  if(!b.remote&&b!==g.player&&!roomCrowd(g).includes(b))return false
  return clearRoomPath(g.room,a,b)
}

function choose(g){
  const p=g.player,r=g.room
  let best,score=Infinity
  for(const n of [...(g.net?.targets||[]),...roomCrowd(g)]){
    const d=dist(p,n)
    if(d>2.15||d<.01)continue
    const yaw=bearing(p,n),angle=Math.abs(wrap(yaw-g.cameraYaw))
    if(angle>(g.mobile?1.32:1.12))continue
    const rank=d+angle*.87-(n.hostile?.21:0)
    if(rank>=score||!clearRoomPath(r,p,n))continue
    best=n
    score=rank
  }
  if(best)best.hp??=best.security?75:64
  return best
}

function initiate(g,n,reason){
  const {room:r}=g
  const threat=reason==='threat',shot=reason==='shot'
  const delay=threat ? .45 : shot ? 1.15 : 2.05
  // The teller's alarm silences purchases and conversations. No money,
  // raid state, or armed-robbery flags are awarded for a scuffle.
  const call=r.react?.('fight')
  r.alarm=true
  r.brawl={life:{},room:r,stars:0,nextPlan:0}
  if(!threat){
    g.subtitle=null
    g.sound.stopVoice?.()
    if(call&&n!==r.clerk)g.roomLine(call)
  }
  for(const person of roomCrowd(g)){
    Object.assign(person,{phone:false,reading:false,speaking:threat?!!person.speaking:person===call?.actor&&person!==n,
      speed:0,glance:0,flank:person.x<0?-1:1})
    if(person.security||r.guards?.includes(person)){
      person.hostile=true
      person.next=g.t+.55
      if(person.weapon)person.fireAt=g.t+delay+.37*(person.voiceIndex||0)
    }
  }
  g.hint((threat?'Угроза оружием':shot?'Стрельба':'Драка')+' · Вызвали полицию',2300)
}

// Ignoring an armed guard is an offence, but neither a shot nor an
// automatic robbery. Keep both the demand and walk-out options available.
export function alarmThreat(g){
  initiate(g,null,'threat')
  report(g,2,false)
}

function report(g,stars,shot){
  const {room:r,life}=g
  if(shot)life.firedAt=life.time
  const state=g.raid||r.brawl
  if((state.stars||state.wanted||0)>=stars)return
  state.stars=stars
  const event=shot?'shot':'assault',where=g.outside||g.door
  if(!life.alarm&&life.alarmAt?.(where,stars,g.lobby?.door||g.door,event))return
  life.report(event,life.alarm?.site||where,stars,!!life.alarm||r.shop?.category==='police')
}

export function alarmShot(g){
  panicVisitors(g)
  if(g.raid)return
  if(!g.room.brawl)initiate(g,null,'shot')
  report(g,2,true)
}

// Panic belongs to this instance of the room. A shot heard from another
// player must never start a local robbery or accuse the listener.
export function panicVisitors(g){
  const r=g.room
  if(!r||r.panic||!r.exit)return
  const guests=new Map()
  const doors=[r.exit,...(r.shopDoors||[]),r.shopExit,r.fieldGate].filter(Boolean)
  for(const n of [...(r.visitors||[]),...(r.waiting||[])]){
    if(!present(n)||n===r.clerk||r.guards?.includes(n)||n.security||n.police||n.seller||n.till||n.hostile||
       n.job&&!['customer','dancer'].includes(n.job))continue
    // Keep occupied benches and tables solid. Standing visitors in the
    // queue leave through a real door, with a staggered reaction time.
    const stay=seated(n)||r.waiting?.includes(n)
    const exit=doors.reduce((a,b)=>dist(n,a)<=dist(n,b)?a:b)
    const i=guests.size
    guests.set(n,{exit,stay,delay:.095+.074*(i%4),speed:2.55+.18*(i%3)})
    Object.assign(n,{speaking:false,phone:false,reading:false,speed:0,glance:0,detour:null,flank:n.x<0?-1:1})
    if(n.task){n.task.weight=0;n.task.talking=false}
  }
  if(guests.size)r.panic=guests
}

function escapeTarget(room,n,state){
  const b=room.balcony,h=n.ground||0
  if(!b||!state.flight&&level(n,state.exit))return state.exit
  // Flights can share a plan position across several levels. Approach
  // from the landing, then keep the same lane through the whole run.
  if(!state.flight){
    const down=h>(state.exit.ground||0)
    const flights=b.flights||[{x:b.x,start:b.start,end:b.end,from:0,to:b.rise}]
    for(const f of flights){
      if(Math.abs(h-(down?f.to:f.from))>.24||!Number.isFinite(f.start+f.end+f.x))continue
      const start={x:f.x,z:down?f.end-.48:f.start+.48,ground:h}
      if(!state.flight||dist(n,start)<dist(n,state.flight.start)){
        state.flight={start,end:{x:f.x,z:down?f.start+.48:f.end-.48,ground:down?f.from:f.to}}
      }
    }
  }
  const f=state.flight
  if(!f)return null
  if(!f.onStairs&&dist(n,f.start)>.14)return f.start
  f.onStairs=true
  if(dist(n,f.end)>.17)return f.end
  state.flight=null
  return null
}

const shooting=n=>n.trigger>0
export function tickVisitorPanic(g,dt){
  const r=g.room
  if(!r)return
  // The target phase of a bank raid and the response units have their own
  // firing paths, separate from ordinary indoor gun controls.
  if(!r.panic&&(g.raid?.fired||r.guards?.some(shooting)||r.responders?.some(shooting)))panicVisitors(g)
  if(!r.panic?.size)return
  const crowd=roomCrowd(g)
  for(const [n,state] of r.panic){
    if(!present(n)||n.hostile){r.panic.delete(n);continue}
    n.speed=0
    n.hitReaction=Math.max(0,(n.hitReaction||0)-dt)
    state.delay-=dt
    if(state.delay>0||n.flinch>g.t)continue
    const to=state.stay?null:escapeTarget(r,n,state)
    if(to&&to===state.exit&&dist(n,to)<.85&&level(n,to)){
      n.offstage=true
      r.panic.delete(n)
      continue
    }
    if(to){
      // In an atrium the door can be far beyond the 24 m local path
      // search. Aim for a nearer clear section of the same aisle first.
      const gap=dist(n,to)
      let target=to
      if(gap>24){
        for(let d=9;d>2;d-=2){
          const x=n.x+(to.x-n.x)*d/gap,z=n.z+(to.z-n.z)*d/gap
          if(!r.blocked(x,z,.32,n.ground||0)){target={x,z,ground:n.ground};break}
        }
      }
      roomMove(g,n,target,state.speed,dt,crowd)
    }
    if(n.speed>0)n.handsUp=n.crouch=0
    else{
      n.handsUp=Math.min(1,(n.handsUp||0)+dt*3.5)
      if(!seated(n))n.crouch=Math.min(.76,(n.crouch||0)+dt*2.7)
    }
  }
}

// The standing fall pose extends from the feet in the facing direction.
// At a counter there is space along the aisle, seldom across the till.
// Sample once on impact, leaving the actor's and the pickup's origin intact.
export function roomFall(r,n){
  if(!r.blocked||!Number.isFinite(n.yaw))return
  const side=n.x>0?-1:1
  let best=-1
  for(const arc of [0,.45,-.45,.96,-.96,side*Math.PI/2,-side*Math.PI/2,2.1,-2.1,Math.PI]){
    const yaw=n.yaw+arc,dx=Math.sin(yaw),dz=-Math.cos(yaw)
    let reach=.21
    for(;reach<=1.8;reach+=.15){
      if(r.blocked(n.x+reach*dx,n.z+reach*dz,.187,n.ground||0))break
    }
    const score=reach-(Math.abs(arc)*.06)
    if(score>best){n.fallTurn=arc;best=score}
    if(reach>1.8)break
  }
}

export function hurt(g,n,damage,weapon){
  const r=g.room
  const shot=isGun(weapon)
  if(!g.raid&&!r.brawl)initiate(g,n,shot?'shot':'fight')
  const guard=n.security||r.guards?.includes(n)
  n.hp??=guard?75:64
  applyInjury(n,damage,weapon)
  n.punch=0
  n.contact=null
  n.flinch=g.t+.24
  if(n.hp<=0){
    roomFall(r,n)
    dropWeapon(g,n,n.weapon,r)
    Object.assign(n,{weapon:0,focus:false,trigger:0,speed:0,blocking:false,handsUp:0,crouch:0,speaking:false,hostile:false,gesture:'down'})
  }else if(!seated(n)&&(guard||n!==r.clerk&&!weapon&&((n.variant||0)+(r.door?.id||0))%3===0)){
    n.hostile=true
    n.handsUp=n.crouch=0
    n.next??=g.t+.41
    n.detour=null
  }
  if(!g.raid||n.police)report(g,n.police?3:weapon||!n.hp||r.shop?.category==='police'?2:1,shot)
}

// Reuse the short obstacle detour search with a room-only navigation
// context. No outdoor traffic or pursuit state is consulted or modified.
function walkable(arena,q,from){
  const r=arena.room,y=from.ground||0
  q.ground=r.floor?.(q.x,q.z,y)??y
  return Math.abs(y-q.ground)<.17&&!r.blocked(q.x,q.z,.269,y)
}

export function roomMove(g,n,to,speed,dt,crowd){
  const a=g.room.brawl||(g.room.approach??={life:{},room:g.room,nextPlan:0})
  a.player=to
  a.t=g.t
  const next=approachCorner(a,n,walkable)||to
  const yaw=bearing(n,next),step=Math.min(speed*dt,dist(n,next),.145)
  if(step<.001)return
  const offsets=[0,.67*n.flank,-.67*n.flank,1.31*n.flank,-1.31*n.flank]
  if(g.room.panic?.has(n))offsets.push(1.73*n.flank,-1.73*n.flank)
  for(const offset of offsets){
    const dir=yaw+offset
    const q={x:n.x+Math.sin(dir)*step,z:n.z-Math.cos(dir)*step}
    if(!walkable(a,q,n)||level(q,g.player)&&dist(q,g.player)<.63&&dist(q,g.player)<dist(n,g.player))continue
    if(crowd.some(o=>o!==n&&level(q,o)&&dist(o,q)<.55&&dist(o,q)<dist(o,n)))continue
    Object.assign(n,q,{speed:step/dt,yaw:n.yaw+wrap(dir-n.yaw)*Math.min(1,dt*11)})
    return
  }
}

function respond(g,n,dt,crowd){
  const p=g.player,r=g.room
  n.speed=0
  n.hitReaction=Math.max(0,(n.hitReaction||0)-dt)
  n.punch=Math.max(0,(n.punch||0)-dt)
  if(n.flinch>g.t||!level(n,p))return
  const gap=dist(n,p),yaw=bearing(n,p)
  if(!n.hostile){
    if(n===r.clerk||seated(n)||r.waiting?.includes(n)||n.job){
      n.handsUp=Math.min(1,(n.handsUp||0)+dt*3)
      if(!seated(n))n.crouch=Math.min(.65,(n.crouch||0)+dt*1.3)
    }else if(dist(n,r.exit)<.85)n.offstage=true
    else roomMove(g,n,r.exit,2.25,dt,crowd)
    return
  }
  n.yaw+=wrap(yaw-n.yaw)*Math.min(1,dt*13)
  if(n.contact&&n.contact<=g.t){
    n.contact=null
    if(touch(g,n,p)&&Math.abs(wrap(yaw-n.yaw))<.86&&!p.dodge){
      if(p.blocking&&Math.abs(wrap(bearing(p,n)-p.yaw))<1.53){
        g.counterUntil=g.t+.73
        n.next+=.59
        g.sound.fx('block')
      }else{
        p.hitReaction=.23
        g.hitDirection(n)
        g.damage(n.security?10:6)
        g.sound.fx('punch')
      }
    }
  }
  if(n.punch>0)return
  if(gap>.96||!clearRoomPath(r,n,p)){
    roomMove(g,n,p,n.security?2.74:2.05,dt,crowd)
    return
  }
  if(n.next>g.t||Math.abs(wrap(yaw-n.yaw))>.62)return
  n.strike=n.strike==='jab'?'cross':'jab'
  n.punch=n.strike==='jab'?.29:.34
  n.contact=g.t+n.punch*.43
  n.next=g.t+(n.security?1.06:1.43)
  g.sound.fx('swing')
}

export function indoorFight(g,dt,keys){
  const {room:r,player:p}=g
  if(!g.canBrawlInside)return
  if(isMelee(g.weapon)){
    if(p.blocking)p.yaw=g.cameraYaw
    if(p.swing&&g.t>=p.swing.at)strike(g,p,(...args)=>hurt(g,...args),touch)
    if(keys.fire&&!p.swing&&!p.dodge&&g.t>=g.nextShot&&g.t>=g.reloadUntil){
      const target=choose(g)
      punch(g,target)
      if(p.swing&&!target)p.yaw=g.cameraYaw
    }
  }
  if(r.brawl)updateWitnesses(g,dt)
}

export function updateWitnesses(g,dt){
  const p=g.player,crowd=roomCrowd(g)
  for(const n of crowd){
    if(n.police||n.security&&n.weapon||g.room.panic?.has(n))continue
    respond(g,n,dt,crowd)
    if(p.hp<=0){g.recover('Госпитализация');return}
  }
}
