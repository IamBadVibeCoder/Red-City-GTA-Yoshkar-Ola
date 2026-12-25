import {reactTo} from './life/confrontation.js'
import { punch,clearView,tickFight as encounter } from './fighting.js'
import { fall } from './ragdoll.js'
import {dist} from './geo/index.js'
import {bearing,clamp,wrap} from './render/mesh.js'
import {dropWeapon} from './weapon-drops.js'
import {toss,tickThrows} from './throwables.js'
import {weapons,isGun,isMelee,isThrowable} from './activities.js'
import {trace,throughPerson} from './ballistics.js'
import {hurtCar} from './vehicles/index.js'
import {Vector3} from 'three'

const from=new Vector3(),dir=new Vector3()
const barrel=new Vector3(),sight=new Vector3(),pellet=new Vector3()
// Denser core keeps mid-range hits useful. The outer pellets can
// still hit an adjacent pane, a parked car or a bystander.
const spread=[[0,0],[.044,0],[-.038,.017],[.013,.018],[-.011,-.014],[.008,-.019],[-.009,.022],[.061,-.013],[-.054,-.02]]
// A responding officer keeps the same protection on both sides of a door.
export function applyInjury(target,amount,id){
  if(target.armor>0){
    const absorb=Math.min(target.armor,Math.ceil(amount*(id?.72:.32)))
    target.armor-=absorb
    amount-=absorb
  }
  target.hp=Math.max(0,target.hp-amount)
}
function hurt(g,target,amount,id,source=g.player){
  applyInjury(target,amount,id)
  target.next=Math.max(target.next||0,g.t+.5)
  target.hitReaction=.23
  if(target.hp===0){
    dropWeapon(g,target)
    fall(target,target.x-source.x,target.z-source.z,id===9?8:0,id===9?'car':isMelee(id)?'fist':'shot')
    target.removeAt=g.life.time+16
  }else if(isMelee(id)&&!target.hostile&&target.hp<42){
    fall(target,target.x-g.player.x,target.z-g.player.z,0,'fist')
    target.down=g.life.time+2.55
  }
  if(!target.hostile){
    const fight=reactTo(g.life,target,g.player,isMelee(id)?'punch':'shot')
    const minor=!id&&!target.police&&amount<35&&target.hp>45&&!target.ragdoll&&
      !(target.struckUntil>g.life.time)
    target.struckUntil=g.life.time+9
    g.life.report(fight&&minor?'scuffle':'assault',g.player,target.police?3:minor?1:2,!!target.police)
  }
  g.hitUntil=g.t+.16
}
export function updateThrows(g,dt){
  tickThrows(g,dt,hurt)
}
export function tickFight(g,dt){
  encounter(g,dt,(target,amount,id=0)=>hurt(g,target,amount,id))
}
const threat=(g,n)=>n.hostile||n.police&&g.life.wanted&&(n.focus||n.aiming)
function openLine(g,n){
  if(n.hp<=0||n.hidden||n.ragdoll||n.gesture==='down'||n.inCar||!n.hostile)return false
  const p=g.player
  from.set(p.x,(p.ground||0)+1.407,p.z)
  dir.set(n.x,(n.ground||0)+1.19-.5*(n.crouch||0),n.z).sub(from)
  const d=dir.length()
  return d>.7&&d<Math.min(38,weapons[g.weapon].reach)&&trace(g,from,dir.normalize(),d).object===n
}

// The sight recoils, then settles on the pitch from which the shot
// was fired. Manual adjustments take precedence. No target is consulted.
export function settleSight(g,dt){
  const recoil=g.recoil
  if(!recoil)return
  const p=g.player
  if(g.pitch!==recoil.pitch||g.weapon!==recoil.weapon||g.room||g.dialogue||g.photo||
    p.car||p.boat||p.scooter||p.passenger||p.ragdoll||p.swimming){
    g.recoil=null
    return
  }
  const gap=recoil.rest-g.pitch
  const delta=gap*(1-Math.exp(-dt*(g.weapon===2?10.4:15.1)))
  g.pitch=recoil.pitch=g.pitch+delta
  if(Math.abs(gap-delta)<.00033){
    g.pitch=recoil.rest
    g.recoil=null
  }
}

// One deliberate tap can recover a lost opponent on a small screen.
// Never track after the turn or change targets halfway through.
export function turnToFight(g,dt){
  let turn=g.findOpponent
  g.findOpponent=null
  const p=g.player
  if(!turn||!g.mobile||!g.aiming||!g.lockAim||!g.settings.aim||!g.combat||!isGun(g.weapon)||
    p.ragdoll||p.dodge||p.car||p.swimming||g.room||g.dialogue||g.life.yielding)return
  if(turn===true){
    let best=Infinity
    for(const n of g.enemies){
      const gap=dist(p,n),error=Math.abs(wrap(bearing(p,n)-g.cameraYaw))
      const score=gap+error*9
      if(score>=best||!openLine(g,n))continue
      best=score
      turn={n,end:g.t+.48}
    }
    if(turn===true)return
    // Keep fine manual placement, including the player's choice of height.
    const n=turn.n,d=Math.max(.87,dist(p,n))
    const offset=Math.atan2(.35+(p.ground||0)-(n.ground||0)+.5*(n.crouch||0),d)
    if(Math.abs(wrap(bearing(p,n)-g.cameraYaw))<.19&&Math.abs(g.pitch-offset)<.098)return
  }else if(g.t>=turn.end||!g.enemies.includes(turn.n)||!openLine(g,turn.n))return
  const n=turn.n,d=Math.max(.87,dist(p,n))
  const yaw=bearing(p,n)-Math.asin(.47/d)
  const pitch=Math.atan2(.35+(p.ground||0)-(n.ground||0)+.5*(n.crouch||0),d)
  const x=wrap(yaw-g.cameraYaw),y=pitch-g.pitch
  const k=Math.min(1-Math.exp(-17*dt),dt*8.6/Math.max(.001,Math.hypot(x,y)))
  g.cameraYaw+=k*x
  g.pitch+=k*y
  g.lookAt=g.t
  if(Math.abs(x)+Math.abs(y)>.032)g.findOpponent=turn
}
function nearestPerson(g,weapon){
  const p=g.player
  let best=null,score=Infinity
  const soft=g.settings.aim!==false
  const facing=weapon&&g.aiming
  for(const n of [...(g.net?.targets||[]),...g.enemies,...g.life.people]){
    if(n.hp<=0||n.gesture==='down'||n.hidden)continue
    const d=dist(p,n)
    if(!weapon&&Math.abs((p.ground||0)-(n.ground||0))>.9)continue
    if(d>weapons[weapon].reach)continue
    const angle=Math.abs(wrap(bearing(p,n)-g.cameraYaw))
    const direct=weapon&&throughPerson(from,dir,n,d+7)<d+7
    const vertical=Math.abs(dir.y-((n.ground||0)+1.14-from.y)/Math.max(1,Math.hypot(n.x-from.x,n.z-from.z)))
    const assist=soft&&threat(g,n)&&angle<(weapon===8?.047:facing?.24:.74)&&vertical<(weapon===8?.043:facing?.23:.49)
    if(!weapon?(angle>1.75&&!threat(g,n)):!(direct||assist))continue
    // The follow camera is offset by almost a metre. When shooting
    // from the hip, an aligned threat takes precedence over a pedestrian
    // in the camera ray. The actual pellets still collide on their way.
    const focused=weapon&&soft&&!facing&&g.combat&&n.hostile&&assist&&angle<.31
    const priority=focused?angle*102+d*.31-218:direct?d-150:d+angle*5-(threat(g,n)?20:0)
    if(priority>=score||!clearView(g,p,n))continue
    best=n;score=priority
  }
  return best
}
// Preview and shot use the same camera ray and shoulder ray. The camera
// can be beside a wall while the hero's hands are still behind it.
function lineOfFire(g,id,preview=false){
  const p=g.player
  const cam=g.graphics.camera,w=weapons[id]
  cam.getWorldDirection(dir);from.copy(cam.position)
  let crouch=p.crouch||0
  if(preview&&g.cover){from.y+=.449*crouch;crouch=0}
  const target=nearestPerson(g,id)
  const correct=target?.hostile&&!g.aiming&&g.combat&&g.settings.aim!==false&&
    Math.abs(wrap(bearing(p,target)-g.cameraYaw))<.31
  const aimed=target&&g.settings.aim!==false&&threat(g,target)&&(correct||throughPerson(from,dir,target,w.reach+7)>=w.reach+7)
  if(aimed){
    sight.set(target.x,1.18+(target.ground||0)-.46*(target.crouch||0),target.z)
  }else{
    const offset=Math.max(0,Math.hypot(from.x-p.x,from.z-p.z)-.04)
    from.addScaledVector(dir,offset)
    const result=trace(g,from,dir,w.reach)
    sight.copy(from).addScaledVector(dir,result.d+.026)
  }
  const yaw=g.cameraYaw
  barrel.set(p.x+.16*Math.cos(yaw),1.409+(p.ground||0)+(p.y||0)-.61*crouch,p.z+.16*Math.sin(yaw))
  dir.subVectors(sight,barrel).normalize()
  return trace(g,barrel,dir,w.reach)
}

export function aimPreview(g){
  if(!isGun(g.weapon))return null
  const hit=lineOfFire(g,g.weapon,true)
  const block=hit.kind!=='air'&&hit.kind!=='person'&&hit.d<9&&hit.d+.25<barrel.distanceTo(sight)
  if(block)return {type:'blocked',at:hit.at}
  if(hit.kind==='person')return {type:threat(g,hit.object)?'enemy':'bystander',at:hit.at}
  return null
}

export function attack(g){
  const p=g.player
  if(p.dodge||g.dialogue||g.room||g.photo||p.car||p.passenger||g.t<g.nextShot||g.t<g.reloadUntil)return
  const id=g.weapon,w=weapons[id]
  if(isMelee(id)){punch(g,nearestPerson(g,0));return}
  if(!g.clip[id]){g.reload();return}
  if(isThrowable(id))return toss(g)
  let centre=lineOfFire(g,id)
  const scatter=w.scatter*(g.aiming?id===8?0:.32:1)
  if(scatter){
    const horizontal=(Math.random()-.5)*scatter
    dir.x+=horizontal*Math.cos(g.cameraYaw)
    dir.z+=horizontal*Math.sin(g.cameraYaw)
    dir.y+=(Math.random()-.5)*scatter
    centre=trace(g,barrel,dir.normalize(),w.reach)
  }
  g.nextShot=g.t+w.delay
  p.trigger=.134
  if(g.blues)g.blues.shots=(g.blues.shots||0)+1
  g.clip[id]--
  g.flash=g.t+.085;g.sound.fx('shot'+id)
  p.yaw=g.cameraYaw
  let witness=false
  if(g.net)witness=g.life.gunfire(p,true)
  else if(!g.enemies.length)g.life.report('shot',p,1)
  else g.life.gunfire?.(p)
  const rest=g.recoil?.weapon===id&&g.recoil.pitch===g.pitch?g.recoil.rest:g.pitch
  g.pitch=clamp(g.pitch-(w.kick||.014),-.96,1.05)
  g.recoil={rest,weapon:id,pitch:g.pitch}
  const hits=new Map()
  const count=id===2?spread.length:1
  const factor=g.aiming?.77:1
  for(let i=0;i<count;i++){
    const [dx,dy]=spread[i]
    pellet.copy(dir)
    if(i){
      pellet.x+=dx*Math.cos(p.yaw)*factor
      pellet.z+=dx*Math.sin(p.yaw)*factor
      pellet.y+=dy*factor
      pellet.normalize()
    }
    const {at,kind,object}=i?trace(g,barrel,pellet,w.reach):centre
    const impact=kind!=='air'&&kind!=='person'
    if(!i||impact)g.effects.push({at,shooter:p,when:g.t,impact,secondary:!!i})
    if(!object)continue
    let hit=hits.get(object)
    if(!hit)hits.set(object,hit={kind,at,amount:0})
    hit.amount+=w.damage/count
  }
  if(g.net){
    const target=[...hits.keys()].find(q=>q.remote)
    if(target)p.yaw=bearing(p,target)
    g.net.attack(target,id,witness)
  }
  for(const [object,{kind,amount,at}] of hits){
    if(object.remote)continue
    const value=Math.round(amount)
    if(kind==='person')hurt(g,object,value,id)
    if(kind==='car'){
      hurtCar(object,at.x,at.z,value*.38,'shot',at.y)
      g.life.report('hit',object,object.police?3:1,object.police)
    }
    if(kind==='fixture')g.fixtures.damage(object,value,dir)
    g.hitUntil=g.t+.16
  }
}
