import {dist} from './geo/index.js'
import {bearing,clamp,wrap} from './render/mesh.js'
import {isGun} from './activities.js'
import {npcLine} from './story/street.js'
import {alarmLine} from './story/alarm.js'
import {active} from './life/perception.js'
import {besideRoad} from './life/people.js'
import {outfit,cycleWeapon,engage,lowerWeapon,occupiedLine} from './life/response.js'
import {screened} from './indoor-sight.js'
import {alarmThreat,clearRoomPath,roomCrowd,roomMove} from './indoor-fight.js'

// A bystander can block a shot without concealing the threat. Use only
// solid cover here and keep the stricter firing test below.
export function watchThreat(g,target,dt){
  const {room:r,player:p,t}=g
  let speaker
  for(const n of r.guards){
    if(n.speaksUntil<t)n.speaking=false
    if(!n.weapon||n.hp<=0||n.yielded||n.hidden||n.offstage||n.ragdoll)continue
    const from=(n.ground||0)+1.55,to=(p.ground||0)+1.4
    if(target&&Math.abs((n.ground||0)-(p.ground||0))<.42&&!screened(r,n,from,p,to)){
      if(!speaker||n===target)speaker=n
      n.watchUntil=t+.48
      n.yaw+=wrap(bearing(n,p)-n.yaw)*Math.min(1,dt*11)
      n.aimPitch=Math.atan2(from-to,dist(n,p))
    }
    n.focus=n.watchUntil>t
  }
  // Briefly crossing the gap between two people should neither restart
  // the warning nor give the player a fresh grace period.
  r.guardPressure=Math.max(0,(r.guardPressure||0)+dt*(speaker?1:-2))
  if(!speaker)return
  if(r.guardPressure>=.12&&!(r.guardWarnedAt>t-4)){
    r.guardWarnedAt=t
    g.line(speaker,alarmLine('halt',speaker.voiceIndex))
  }
  if(r.guardPressure>=1.65)alarmThreat(g)
}

function canFire(g,n,crowd){
  const p=g.player,d=dist(n,p)
  const from=(n.ground||0)+1.42-(n.crouch||0)*.51,to=(p.ground||0)+1.23
  if(Math.abs((n.ground||0)-(p.ground||0))>.42||screened(g.room,n,from,p,to))return false
  if(occupiedLine({people:crowd},n,p,d,from,to))return false
  n.aimPitch=Math.atan2(from-to,d)
  return true
}

// Both scenes use the same gun. A warning, a hit reaction, reloading or a
// civilian stepping in front of the muzzle can interrupt the next round.
export function guardFire(g,n,dt,crowd=roomCrowd(g)){
  const {t,player:p}=g
  if(n.reloading){
    n.loadProgress=clamp(1-(n.reloadAt-t)/1.92,0,1)
    if(t<n.reloadAt)return
    n.reloading=false
    n.rounds=7
  }
  const visible=canFire(g,n,crowd)
  n.focus=visible
  if(!visible){
    n.fireAt=Math.max(n.fireAt,t+.45)
    roomMove(g,n,p,2.38,dt,crowd)
    return
  }
  n.speed=0
  if(n.fireAt>t||n.flinch>t||Math.abs(wrap(bearing(n,p)-n.yaw))>.39)return
  n.trigger=.134
  n.fireAt=t+1.04+.154*(n.voiceIndex||0)
  if(!--n.rounds){
    n.reloading=true
    n.reloadAt=t+1.92
    n.loadProgress=0
  }
  g.sound.fx('shot1')
  g.effects.push({at:{x:p.x,y:(p.ground||0)+1.24,z:p.z},shooter:n,when:t})
  g.damage(13+(n.voiceIndex||0)*2)
  p.hitReaction=.21
  g.hitDirection(n)
}

function enterAt(r,p,crowd){
  const e=r.exit,a=e.yaw??Math.PI
  // The door can be on a side wall. Do not materialise on the player,
  // on a person leaving the building, inside a counter or below a landing.
  for(const forward of [0,.67,1.22])for(const side of [0,.61,-.61]){
    const q={x:e.x-forward*Math.sin(a)+side*Math.cos(a),
      z:e.z+forward*Math.cos(a)+side*Math.sin(a),ground:e.ground||0}
    if(r.blocked(q.x,q.z,.28,q.ground)||dist(p,q)<.84||crowd.some(n=>dist(n,q)<.63))continue
    if(clearRoomPath(r,e,q))return q
  }
}

function deploy(g,crowd){
  const {life,room:r,player:p}=g,{alarm:a,wanted:stars,time}=life
  const team=r.responders
  if(team.filter(active).length>=Math.ceil(stars/2)||team.length>=stars+2)return
  const ready=a.nextEntry??a.started+(stars===1?10:stars===2?7.4:5.8)
  if(time<ready-2)return
  // The nearest dismounted officer runs from the perimeter to the door.
  // Large sites, a blocked porch or an unreachable carriageway may require
  // a later foot patrol. It also comes in through the room's entrance.
  if(!active(a.entering)||!life.people.includes(a.entering)){
    a.entering=null
    let best=19
    for(const n of life.people){
      if(!active(n)||n.exitUntil||n.returning||n.ragdoll)continue
      const d=dist(n,a.site)
      if(d<best){best=d;a.entering=n}
    }
  }
  let n=a.entering
  if(time<ready||time<ready+4&&(!n||dist(n,a.site)>1.65))return
  const q=enterAt(r,p,crowd)
  if(!q)return
  if(n){
    life.people.splice(life.people.indexOf(n),1)
    a.positions.delete(n)
    a.entering=null
  }else{
    n=besideRoad(life,a.site,2,true)
    n.rank=team.length
    outfit(life,n)
  }
  Object.assign(n,q,{yaw:bearing(q,p),clerkName:'Полицейский',gesture:'walk',hostile:true,
    speed:0,y:0,detour:null,flankUntil:0,entered:time})
  team.push(n)
  crowd.push(n)
  a.nextEntry=time+(stars>=4?3.7:5.2)
  g.sound.fx('enter')
  if(team.length===1){
    g.line(n,npcLine('police','m',0))
    g.hint('Полиция вошла в здание',1700)
  }
}

// On a mezzanine the same map point can be on opposite sides of a slab.
// Approach the open end of the actual flight before changing elevation.
function stairTarget(r,n,p){
  const b=r.balcony,y=n.ground||0,goal=p.ground||0
  if(Math.abs(y-goal)<.42)return
  if(r.streetLanding){
    // Unlike a balcony, the entrance stair has no overlapping floors.
    // Aim through the centre of its open lower end, then track the player.
    const {base,top}=r.streetLanding
    const z=y<goal?Math.min(top+.51,p.z):Math.max(base-.51,p.z)
    return {x:0,z,ground:r.floor(0,z)}
  }
  if(!b)return
  const up=y<goal
  const i=up?Math.floor(y/b.rise):Math.ceil(y/b.rise)-1
  const f=(i<0?b.basement:b.flights?.[i])||b
  if(!Number.isFinite(f.x+f.start+f.end+b.rise))return
  const low=i*b.rise,high=low+b.rise
  const lowStep={x:f.x,z:f.start+.62,ground:low}
  const highStep={x:f.x,z:f.end-.62,ground:high}
  const first=up?lowStep:highStep
  if(!(y>low+.001&&y<high-.001)&&dist(n,first)>.69)return first
  return up?highStep:lowStep
}

function patrol(g,dt,crowd){
  const {room:r,life,player:p}=g,a=life.alarm
  if(!life.wanted||!a)return
  a.responders=r.responders??=[]
  deploy(g,crowd)
  if(!r.responders.length)return
  // Reuse street weapons, aim times, bursts and reloads in a local arena.
  // Only interior screens and people can occlude the player in this scene.
  const arena=r.patrol??={world:{blocked:()=>false},cars:[],random:()=>life.random(),
    hooks:{damage:life.hooks.damage,policeShot:life.hooks.policeShot}}
  Object.assign(arena,{people:crowd,time:life.time,wanted:life.wanted,firedAt:life.firedAt,arrest:a.detain||0})
  p.armed=isGun(g.weapon)
  let contact=false
  for(const n of r.responders){
    if(!active(n))continue
    cycleWeapon(arena,n,dt)
    if(n.speaksUntil<g.t)n.speaking=false
    n.speed=0
    n.hitReaction=Math.max(0,(n.hitReaction||0)-dt)
    if(n.flinch>g.t)continue
    if(Math.abs(n.ground-(p.ground||0))>.42){
      lowerWeapon(n)
      const step=stairTarget(r,n,p)
      if(step){
        n.gesture='walk'
        roomMove(g,n,step,2.77,dt,crowd)
      }
      continue
    }
    const d=dist(n,p)
    n.yaw+=wrap(bearing(n,p)-n.yaw)*Math.min(1,dt*11)
    if(d<1.53&&clearRoomPath(r,n,p)){
      lowerWeapon(n)
      n.gesture='stop'
      contact=true
      continue
    }
    if(life.time-n.entered>.55&&canFire(g,n,crowd)&&engage(arena,n,p,dt))continue
    lowerWeapon(n)
    n.gesture='walk'
    roomMove(g,n,p,3.32,dt,crowd)
  }
  life.arrest=a.detain=clamp((a.detain||0)+(contact?dt/3.2:-dt*.72),0,1)
}

export function indoorResponse(g,dt){
  const r=g.room
  if(!g.life.alarm&&!r.guards?.length)return
  const crowd=roomCrowd(g)
  if(!g.raid)for(const n of r.guards||[]){
    if(n.speaksUntil<g.t)n.speaking=false
    if(!n.hostile||!n.weapon||n.yielded||n.hp<=0)continue
    n.trigger=Math.max(0,(n.trigger||0)-dt)
    n.hitReaction=Math.max(0,(n.hitReaction||0)-dt)
    n.yaw+=wrap(bearing(n,g.player)-n.yaw)*Math.min(1,dt*9)
    guardFire(g,n,dt,crowd)
  }
  patrol(g,dt,crowd)
  if(g.player.hp<=0||g.life.arrest>=1)g.recover(g.player.hp<=0?'Госпитализация':'Задержание')
}
