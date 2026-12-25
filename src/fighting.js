import {reachFor} from './strike-reach.js'
export {reachFor}
import {approachCorner} from './fight-path.js'
import {crewVariant,planMeeting,approachMeeting,meetCrew,leaveScene} from './rendezvous.js'
import {dryWalk,waterPost,radioSpot} from './life/shore-watch.js'
import {riverStep} from './life/river-pursuit.js'
import {stationAim} from './life/overpass.js'
import {throughCar,throughTrain} from './ballistics.js'
import {shotBarrier,inTheWay} from './crossfire.js'
import {consumeRound,inPicture,opponentStep,remark,lowCover} from './fight-behavior.js'
import {dist} from './geo/index.js'
import {bearing,clamp,wrap} from './render/mesh.js'
import {weapons,isGun,isMelee} from './activities.js'
import {meleeEncounter,waveSizes,rivalWeapon,rivalGuns,handWeapons} from './rival-arms.js'
import {touchesCar,hurtCar} from './vehicles/index.js'
import {simulate} from './ragdoll.js'

const styles=['jab','cross','hook','kick']
const times=[.29,.34,.41,.51],harm=[22,29,34,41]
const side=(p,a,r)=>({x:p.x+Math.sin(a)*r,z:p.z-Math.cos(a)*r})
const nearest=(g,p)=>g.enemies.filter(n=>n.hp>0).sort((a,b)=>dist(p,a)-dist(p,b))[0]

function bodyLine(a,b,low=false){
  const origin={x:a.x,y:(a.ground||0)+(a.y||0)+1.44-.51*(a.crouch||0),z:a.z}
  const dx=b.x-a.x,dz=b.z-a.z
  const dy=(b.car?.ground??b.ground??0)+(b.remote?0:b.y||0)+(b.swimming?1.55:low?.69:1.41)-origin.y
  const d=Math.hypot(dx,dy,dz)||.001
  return {origin,v:{x:dx/d,y:dy/d,z:dz/d},d}
}
export function clearView(g,a,b,low=false){
  const {origin:q,v,d}=bodyLine(a,b,low)
  if(throughTrain(g.life,q,v,d)<d)return false
  for(let l=.25;l<d-.22;l+=.41){
    const x=q.x+v.x*l,z=q.z+v.z*l
    if(g.world.solid(x,q.y+v.y*l,z))return false
  }
  return true
}
function usable(g,pos,base,walking=false){
  const {x,z}=pos
  const ground=g.world.floor?.(x,z,base.ground||0)||0
  if(g.world.bluesTower&&base.ground===g.world.bluesTower.height&&ground!==base.ground)return false
  if(walking&&Math.abs(ground-(base.ground||0))>.44)return false
  if(!dryWalk(g.world,x,z,ground)||g.world.blocked(x,z,.36,ground))return false
  if(ground<=2.65&&(g.fixtures.at(x,z)||g.life.cars.some(c=>touchesCar(c,x,z,.27))))return false
  pos.ground=ground
  return true
}
function inReach(a,b){
  return !a.swimming&&!b.swimming&&Math.abs((a.ground||0)-(b.ground||0))<.91
}
function canLand(g,a,b){
  if(!b||b.hp<=0||b.ragdoll||b.inCar||!inReach(a,b))return false
  const d=dist(a,b)
  if(d>reachFor(a,b)+.074||Math.abs((a.ground||0)+(a.y||0)-(b.ground||0)-(b.remote?0:b.y||0))>.41)return false
  if(!clearView(g,a,b))return false
  const {origin,v,d:limit}=bodyLine(a,b)
  if(a.strike==='kick')origin.y-=.39
  for(const car of g.life.cars)if(throughCar(origin,v,car,limit)<limit)return false
  return !g.fixtures.trace?.(origin,v,limit)
}
// A vehicle only shields the part of the body below its actual roof line.
// The bonnet and the trunk provide less protection than the passenger cell.
export function shielding(g,source,target,low){
  const {origin,v,d}=bodyLine(source,target,low)
  if(d<1.6)return null
  let nearest=null,max=d
  for(const car of g.life.cars){
    if(source.car===car||car===source||Math.abs(car.x-source.x)>max+7||Math.abs(car.z-source.z)>max+7)continue
    const l=throughCar(origin,v,car,max)
    if(l>=max)continue
    nearest={x:origin.x+v.x*l,y:origin.y+v.y*l,z:origin.z+v.z*l,car}
    max=l
  }
  return nearest
}
export function readyFight(g){
  planMeeting(g)
  g.life.rivals=g.life.streetContacts=null
  g.nextPlan=0
  g.volley=0;g.combat=null;g.cover=false;g.lockAim=false
  g.raiseShot=null
  g.streak=0;g.counterUntil=0;g.dodgeAt=-1;g.dodgeReady=0
  g.effects=[];g.casings=[]
  g.takedowns=0
  Object.assign(g.player,{blocking:false,dodge:0,crouch:0,swing:null,focus:false,trigger:0,punch:0,hitReaction:0,reloading:false})
}
export function dodge(g,x){
  const p=g.player
  if(p.car||p.scooter||p.passenger||p.y||g.t<g.dodgeReady||p.swing||g.dialogue||g.room||g.photo)return
  const dir=Math.abs(x)>.2?Math.sign(x):(p.dodgeSide===1?-1:1)
  g.dodgeAt=g.t;g.dodgeReady=g.t+.92
  p.dodgeSide=dir
  g.cover=false
  g.raiseShot=null
  g.sound.fx('evade')
}
// A single tap from cover should finish the movement, fire once and
// return below the bonnet. Never carry the tap to a different weapon,
// encounter, dialogue, or beyond a cancelled movement.
export function triggerReady(g,fire){
  const p=g.player
  const waiting=g.raiseShot
  g.raiseShot=null
  if(p.dodge||p.ragdoll||p.swimming||p.scooter||p.boat||p.car||p.passenger||
    p.ride?.hero||g.dialogue||g.room||g.photo||g.waitForTrigger||g.life.yielding)return false
  if(!g.cover||isMelee(g.weapon))return fire
  if(g.t<g.reloadUntil||g.t<g.nextShot)return false
  const pressed=waiting&&waiting.weapon===g.weapon&&waiting.combat===g.combat&&waiting.until>=g.t
  if(!fire&&!pressed)return false
  if(!g.clip[g.weapon])return fire
  if(!(p.crouch>.015))return true
  g.raiseShot=pressed?waiting:{weapon:g.weapon,combat:g.combat,until:g.t+.25}
  return false
}
export function position(g,keys,dt){
  const p=g.player
  p.punch=Math.max(0,(p.punch||0)-dt)
  p.trigger=Math.max(0,(p.trigger||0)-dt)
  p.hitReaction=Math.max(0,(p.hitReaction||0)-dt)
  p.reloading=g.reloadUntil>g.t
  p.loadProgress=p.reloading?1-(g.reloadUntil-g.t)/(weapons[g.weapon]?.reload||1.04):0
  const onFoot=!p.car&&!p.scooter&&!p.passenger&&(!g.room||g.canBrawlInside)&&!g.photo
  const ratio=(g.t-g.dodgeAt)/.39
  p.dodge=onFoot&&ratio>=0&&ratio<1?Math.max(.001,ratio):0
  const close=isMelee(g.weapon||0)
  p.blocking=onFoot&&close&&!p.dodge&&!p.swing&&!!keys.guard
  if(!onFoot||close){g.cover=false;g.raiseShot=null}
  const rise=g.cover&&!p.reloading&&!g.waitForTrigger&&(g.raiseShot||keys.fire)
  p.focus=!close&&!!(g.aiming||rise)
  const lower=g.cover&&!p.focus&&!p.trigger?1:0
  p.crouch=clamp(p.crouch+Math.sign(lower-p.crouch)*dt*6,0,1)
  if(p.dodge){
    const stride=1.37*Math.sin(Math.PI*ratio)
    return {...keys,forward:-.22,side:stride*p.dodgeSide,sprint:true,lungeRate:6.25}
  }
  const swing=p.swing
  if(swing){
    if((swing.weapon||0)!==(g.weapon||0)||!onFoot||p.ragdoll){p.swing=null;p.punch=0}
    else{
      p.punch=clamp(swing.duration+swing.begin-g.t,0,swing.duration)
      const n=swing.target
      if(n&&n.hp>0&&!n.ragdoll&&inReach(p,n)){
        const yaw=bearing(p,n)
        p.yaw+=clamp(wrap(yaw-p.yaw),-dt*17,dt*17)
        const d=dist(p,n)
        if(d>2.53||(keys.forward||0)<-.58)return keys
        const heading=yaw-g.cameraYaw
        const speed=clamp((d-reachFor(p,n)+.024)/Math.max(dt,swing.at-g.t+.004),0,3.8)
        return {...keys,forward:Math.cos(heading)*speed/3.85,side:Math.sin(heading)*speed/3.85,sprint:false,lungeRate:3.85}
      }
    }
  }
  if(p.blocking||p.crouch>.23){
    return {...keys,forward:(keys.forward||0)*.51,side:(keys.side||0)*.51,sprint:false,runBlend:0}
  }
  return keys
}
export function punch(g,target){
  const p=g.player
  const id=g.weapon||0,hand=handWeapons[id]
  if(!isMelee(id)||p.dodge||p.swing||p.blocking&&!g.combat&&!g.room?.brawl)return
  if(!g.lastStrike||g.t-g.lastStrike>1.08)g.streak=0
  const i=p.blocking?2:g.streak%4
  p.strike=hand?'cross':styles[i]
  const duration=hand?.duration??times[i],contact=duration*.43
  const approach=target?clamp((dist(p,target)-reachFor(p,target,id))/3.58-contact*.81,0,.33):0
  p.punch=p.swingDuration=duration;p.blocking=false
  g.nextShot=g.t+approach+(hand?weapons[id].delay:duration+(i===3?.24:.055))
  g.lastStrike=g.t;g.streak++
  const damage=hand?weapons[id].damage:harm[i]
  p.swing={target,weapon:id,duration,begin:g.t+approach,at:g.t+approach+contact,damage:damage+(g.t<g.counterUntil?23:0)}
  g.sound.fx('swing')
}
export function strike(g,p,damage,canTouch=canLand){
  const n=p.swing.target
  if(canTouch(g,p,n)&&Math.abs(wrap(bearing(p,n)-p.yaw))<.75){
    p.yaw=bearing(p,n)
    const guard=n.blocking&&!(g.t<g.counterUntil)&&p.strike!=='kick'
    if(n.remote)g.net.attack(n,p.swing.weapon||0)
    else damage(n,guard?6:p.swing.damage,p.swing.weapon||0)
    g.sound.fx(guard?'block':'punch')
    if(!guard)n.hitReaction=.23
  }else if(!g.room){
    const yaw=n?p.yaw:g.cameraYaw
    const dir={x:Math.sin(yaw),y:0,z:-Math.cos(yaw)}
    const start={x:p.x,y:(p.ground||0)+(p.strike==='kick'?1:1.28),z:p.z}
    const target=g.fixtures.trace?.(start,dir,reachFor(p,{})+.02)
    if(target)g.fixtures.damage(target.o,handWeapons[p.swing.weapon]?.prop??10,dir)
  }
  p.swing=null
}
function spawn(g,number){
  const p=g.player,f=g.combat
  // Immediately after a checkpoint or a cut the camera can still be
  // hundreds of metres away. Its old frustum may contain the entire site.
  const camera=g.graphics?.camera
  if(camera?.isPerspectiveCamera&&dist(p,camera.position)>12)g.graphics.lens?.(g)
  const count=f.waves[number]
  const melee=f.melee
  const crew=number?[]:meetCrew(g,usable,clearView)
  let added=0
  for(let i=0;i<count;i++){
    const weapon=rivalWeapon(g.goal,number,i,melee)
    const armed=isGun(weapon)
    const start=g.cameraYaw+(i-(count-1)*.5)*.81+number*.47
    const waiting=crew[i]
    const opening=!waiting&&armed&&i===1?lowCover(g,p,usable,shielding,clearView,true):null
    // Narrow yards and the construction deck may have no out-of-frame
    // point at a rifle's usual 19–32 m stand-off. Try tighter rings
    // before giving up, retaining the line-of-sight and camera checks.
    for(let k=0;k<148;k++){
      const flank=number?(i+k)%2:f.side
      const a=k<8?g.cameraYaw+(flank?1:-1)*((armed?1.49:1.98)+.173*(i+k)%1):start+k*1.393
      const r=k<76?(weapon===8?19:armed?8+number*2:2.92)+i*1.24+.144*k:
        (armed?3.7:2.14)+(147-k)*.118
      const refuge=k===0&&opening||null
      const pos=waiting||(refuge?{x:refuge.x,z:refuge.z,ground:refuge.ground}:side(p,a,r))
      if(!waiting&&inPicture(g,pos,.93))continue
      if(!waiting&&(crew.some(n=>n&&dist(n,pos)<1.9)||g.life.people?.some(n=>dist(n,pos)<1.12)))continue
      if(!waiting&&(!usable(g,pos,p)||!armed&&!inReach(pos,p)||!clearView(g,pos,p)||g.enemies.some(e=>dist(e,pos)<1.9)))continue
      if(!waiting&&pos.ground&&inPicture(g,pos,.93))continue
      // When the curb is crowded, enter behind a vehicle and walk around
      // it. Never fall back to an on-screen position in the last attempts.
      if(!waiting&&armed&&k<62&&shielding(g,pos,p,false))continue
      const n=Object.assign(pos,{yaw:bearing(pos,p),hp:armed?81:76,hostile:true,weapon,speed:0,
        refuge,stayUntil:g.t+4.8,
        next:g.t+1.54+i*.47+(number?.78:0)+(weapon===8?1.06:0),variant:crewVariant(i,g.goal,number),punch:0,flank:i%2?1:-1,
        ammo:!armed?0:weapon===2||weapon===8?2:4+(i+number)%3,burst:0,
        scanAt:g.t+.43+.21*i,lastView:g.t,crouch:0,
        strafeUntil:g.t+1.32+i*.62,serial:i,focus:armed,trigger:0,tactics:0,hitReaction:0})
      g.enemies.push(n);added++
      break
    }
  }
  if(!added)return false
  f.index=number;f.moreAt=0
  if(number||melee)remark(g,g.enemies[g.enemies.length-added],number?'newGroup':'scuffle')
  if(number){
    p.hp=Math.min(100,p.hp+14)
    g.hint('Подкрепление · '+(number+1)+' / '+f.waves.length,2100)
    g.sound.fx('alert')
  }
  return true
}
function start(g,goal){
  const melee=!g.highest||meleeEncounter(goal)
  g.combat={waves:waveSizes(goal),index:0,melee,moreAt:0,side:Math.sin(goal.x*1.1+goal.z)>0}
  if(!spawn(g,0)){g.combat=null;return false}
  g.life.rivals=g.enemies
  g.pin=null;g.counterUntil=0
  const selected=melee?(isMelee(g.weapon)?g.weapon:0):g.highest
  if(selected!==g.weapon){
    g.weapon=selected
    g.player.swing=g.raiseShot=null
    g.player.punch=g.reloadUntil=0
    g.aiming=g.lockAim=g.cover=false
  }
  if(!melee){
    // Budget all waves, including a partial magazine on arrival. At the
    // longer ranges a shotgun shell lands only a few of its pellets.
    const count=g.combat.waves.reduce((n,k)=>n+k,0)
    const budget=count*({2:4,3:7,6:10,7:7,8:2}[g.weapon]??5)
    g.rounds[g.weapon]=Math.max(g.rounds[g.weapon],budget-g.clip[g.weapon],weapons[g.weapon].clip*2)
    if(!g.clip[g.weapon])g.reload()
    if(g.world.bluesTower&&g.player.ground===g.world.bluesTower.height)
      g.hint(g.mobile?'Укрывайтесь за шахтой лифта. Следите за флангами.':'C · пригнуться     ПКМ · прицелиться     Укрытие у лифта',4300)
    else g.hint(g.mobile?'Приседайте за машиной. Прицел поднимет вас над укрытием.':'C · пригнуться за машиной     ПКМ · прицелиться',4300)
  }else{
    g.hint(g.mobile?'Щитом блокируйте удар. Кнопка прыжка поможет увернуться.':'ПКМ · блок     Пробел · уклониться     Ctrl · серия ударов',4300)
  }
  return true
}
function advanceEnemy(g,n,dt,d,r,visible,cover){
  const armed=isGun(n.weapon)
  const wide=armed&&d<21&&d>5&&n.weapon!==8
  const at=stationAim(g.world,n,riverStep(g.world,n,g.player))
  const steer=at===g.player&&(!armed||cover||!visible)
  if(!steer)n.detour=null
  const corner=steer?approachCorner(g,n,usable):null
  const shift=!corner&&wide&&(n.strafeUntil>g.t||cover)
  if(n.strafeUntil<g.t-1.6){n.strafeUntil=g.t+1.8;n.flank=-n.flank}
  if(!shift&&!corner&&visible&&d<=r&&!cover&&(armed||inReach(g.player,n)))return
  const goal=corner||at
  const heading=goal===g.player?n.yaw:bearing(n,goal)
  const stride=Math.min(corner?dist(n,corner):Infinity,dt*(armed?shift?1.87:2.78:3.47))
  if(corner&&!armed)n.yaw=heading
  const turn=shift?n.flank*1.32:0
  for(const delta of [0,.5,-.5,1.08,-1.08,1.66]){
    const pos=side(n,heading+delta*n.flank+turn,stride)
    if(!usable(g,pos,n,true)||dist(pos,g.player)<(armed?1.09:.79)&&inReach(pos,g.player)||g.enemies.some(e=>e!==n&&e.hp>0&&dist(e,pos)<.88))continue
    Object.assign(n,pos);n.speed=stride/dt
    break
  }
}
function incoming(g,n,d,cover){
  const p=g.player
  if(p.swimming)return
  const kit=rivalGuns[n.weapon]
  if(kit){
    // A lateral movement after the sight check may put the muzzle
    // behind a stair or a car. Resolve at the firing position.
    if(!clearView(g,n,p,p.crouch>.5)){n.burst=0;return}
    const ray=bodyLine(n,p,p.crouch>.5)
    if(inTheWay(g,n,ray.origin,ray.v,ray.d)){
      n.strafeUntil=g.t+1.12
      n.next=g.t+.65;n.burst=0
      n.refuge=null
      remark(g,n,'holdFire')
      return
    }
    cover=shielding(g,n,p,p.crouch>.5)
    cover=shotBarrier(g.fixtures,n,p,ray.origin.y,ray.origin.y+ray.d*ray.v.y,kit.barrier,cover)||cover
    g.life.gunfire?.(p)
    n.trigger=.134
    const chance=kit.chance*(p.speed>3?.43:1)
    const hit=!cover&&!p.dodge&&g.life.random()<chance
    const at=cover||{x:p.x+(hit?0:n.flank*(.84+g.life.random())),z:p.z,y:(p.ground||0)+(p.y||0)+(p.crouch>.4?.74:1.26)}
    g.effects.push({at,shooter:n,when:g.t,impact:!!cover})
    if(cover?.car)hurtCar(cover.car,at.x,at.z,3,'shot',at.y)
    if(hit){g.hitDirection(n);g.damage(kit.damage)}
    g.sound.fx('shot'+n.weapon)
    consumeRound(g,n)
  }else{
    if(p.dodge||!canLand(g,n,p))return
    const blocked=p.blocking&&Math.abs(wrap(bearing(p,n)-p.yaw))<1.59
    if(blocked){
      g.counterUntil=g.t+.73
      n.next+=.68;g.sound.fx('block')
    }else{
      p.hitReaction=.23
      g.hitDirection(n);g.damage(handWeapons[n.weapon]?.harm??7);g.sound.fx('punch')
    }
  }
}
// The shore is a pause in the firefight, not a way to complete a wave.
// A hostile moves towards the last head position it could actually see.
function watchWater(g,n,dt){
  n.focus=n.blocking=false
  n.punch=n.swingAt=n.trigger=n.aimPitch=n.burst=0
  n.next=Math.max(n.next,g.t+.75)
  n.speed=0
  if(!(n.lookAt>g.t)){
    n.lookAt=g.t+.147
    if(clearView(g,n,g.player)){
      n.lastWater=radioSpot(g.player,n.lastWater,g.t-n.sawAt)
      n.sawAt=g.t
    }
  }
  if(!n.lastWater||g.t-n.sawAt>5.6)return
  const post=waterPost(g.life,n,n.lastWater,g.t-n.sawAt>.4)
  const target=riverStep(g.world,n,post)
  n.yaw=bearing(n,n.lastWater)
  if(dist(n,target)<.68)return
  const dir=bearing(n,target)
  for(const delta of [0,.62,-.62,1.4,-1.4]){
    const q=side(n,dir+delta,dt*2.39)
    if(!usable(g,q,n,true)||g.enemies.some(a=>a!==n&&a.hp>0&&dist(a,q)<.88))continue
    Object.assign(n,q)
    n.speed=2.39
    break
  }
}

export function tickFight(g,dt,hit){
  const p=g.player,goal=g.goal
  if(p.swing&&g.t>=p.swing.at)strike(g,p,hit)
  if(g.crowd&&!g.combat){
    const q=g.crowd.goal
    // A save may open at the encounter itself.
    if(q!==goal||p.car||p.passenger||p.scooter||dist(p,q)>q.radius)
      approachMeeting(g,dt,q.count,!g.highest||meleeEncounter(q),usable,clearView)
  }
  if(goal?.kind!=='fight'||p.car||p.scooter||p.passenger||g.room)return
  if(g.world.bluesTower&&(goal.ground===g.world.bluesTower.height)!==(p.ground===g.world.bluesTower.height))return
  if(dist(p,goal)>80){
    if(g.combat){leaveScene(g);g.combat=null;g.hint('Вернитесь к месту встречи')}
    return
  }
  if(p.swimming&&(!g.combat||g.combat.moreAt))return
  if(!g.combat){
    // A location can be inside the radius but separated by an entire
    // building. The new sites are marked on the accessible side of it.
    if(dist(p,goal)>goal.radius||goal.groups&&!clearView(g,p,goal)||!start(g,goal))return
  }
  const fight=g.combat
  if(fight.moreAt){
    if(g.t>=fight.moreAt)spawn(g,fight.index+1)
    return
  }
  if(p.blocking||(isMelee(g.weapon)&&p.dodge)){
    const focus=nearest(g,p)
    if(focus)p.yaw+=wrap(bearing(p,focus)-p.yaw)*Math.min(1,dt*13)
  }
  let count=0
  for(const n of g.enemies){
    if(n.ragdoll)simulate(n,dt,g.world,g.life)
    if(n.hp<=0)continue
    count++
    if(p.swimming){watchWater(g,n,dt);continue}
    n.lastWater=null
    const kit=rivalGuns[n.weapon],hand=handWeapons[n.weapon]
    const d=dist(p,n),r=kit?kit.stand+n.serial*1.3:hand?reachFor(n,p):1.04
    n.yaw=bearing(n,p);n.focus=!!kit
    n.punch=Math.max(0,n.punch-dt)
    n.hitReaction=Math.max(0,n.hitReaction-dt)
    n.trigger=Math.max(0,n.trigger-dt)
    n.speed=0
    const visible=clearView(g,n,p,p.crouch>.5)
    const positioned=opponentStep(g,n,dt,d,visible,usable,shielding,clearView)
    n.aimPitch=kit?Math.atan2((n.ground||0)+1.44-(n.crouch||0)*.51-(p.ground||0)-(p.y||0)-(p.crouch>.5?.74:1.26),d):0
    const cover=visible&&kit?shielding(g,n,p,p.crouch>.5):null
    if(n.swingAt&&n.hitReaction<.02&&!p.dodge&&d>reachFor(n,p)&&d<(hand?r+.47:1.6)){
      const step=Math.min(d-reachFor(n,p)+.011,dt*3.1)
      const q=side(n,n.yaw,step)
      if(usable(g,q,n,true)&&!g.enemies.some(e=>e!==n&&e.hp>0&&dist(e,q)<.75)){
        Object.assign(n,q)
        n.speed=step/dt
      }
    }
    if(n.swingAt&&g.t>=n.swingAt){
      if(n.hitReaction<.02)incoming(g,n,d,cover)
      n.swingAt=0
    }
    n.blocking=!kit&&!n.punch&&d<2.8&&n.next-g.t>.32&&n.next-g.t<.85
    if(n.hitReaction>.055||n.punch>0)continue
    if(!positioned)advanceEnemy(g,n,dt,d,r,visible,cover)
    if(n.reloading||n.crouch>.06||n.refuge&&n.speed>0)continue
    const range=kit?.range??(hand?r+.26:1.345)
    if(!n.detour&&visible&&d<range&&g.t>n.next&&(kit||inReach(p,n))){
      n.next=g.t+(kit?.interval??hand?.interval??1.63)+g.life.random()*.49
      if(kit)incoming(g,n,d,cover)
      else{
        const slot=(n.serial+Math.floor(g.t))%4
        n.strike=hand?'cross':styles[slot]
        n.punch=n.swingDuration=hand?.duration??times[slot]
        n.swingAt=g.t+n.punch*.43
        g.sound.fx('swing')
      }
    }
  }
  if(!count){
    if(fight.index<fight.waves.length-1){
      fight.moreAt=g.t+2.55
      g.waitForTrigger=g.mobile||g.settings.aim
      if(isGun(g.weapon)&&g.clip[g.weapon]<weapons[g.weapon].clip*.45&&g.rounds[g.weapon])g.reload()
      g.hint('Подкрепление на подходе · Перезарядитесь',2300)
      return
    }
    leaveScene(g);g.combat=null
    p.hp=Math.min(100,p.hp+27)
    g.life.dismiss();g.advance()
  }
}
