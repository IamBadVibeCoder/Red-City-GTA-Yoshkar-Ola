import {playJump} from "./footfall.js"
import {clamp,wrap} from './render/mesh.js'

const goal=6
const ease=t=>t<=0?0:t>=1?1:t*t*(3-2*t)
const cycle=count=>1.15+.042*count
const cost=count=>.063+.003*count
export function matPoint(bar,back=1.28){
  return {x:bar.x-Math.sin(bar.yaw)*back,z:bar.z+Math.cos(bar.yaw)*back,yaw:bar.yaw,ground:bar.ground}
}
export function nearBar(g){
  const p=g.player
  if(p.y>.005||p.vy>0||p.swing||p.evade||g.life.wanted||g.life.pending||g.remaining>0||g.passengers||g.chase||g.combat)return null
  for(const bar of g.world.sites?.pullUps||[]){
    const x=p.x-bar.x,z=p.z-bar.z
    if(x*x+z*z>3.74||Math.abs((p.ground||0)-bar.ground)>.081)continue
    const c=Math.cos(bar.yaw),s=Math.sin(bar.yaw)
    if(Math.abs(x*c+z*s)>.54||z*c-x*s<.02)continue
    return ['Турник · начать','workout',bar]
  }
  return null
}
export function takeBar(g,bar){
  const p=g.player
  const to=matPoint(bar,.191)
  const span=Math.hypot(to.x-p.x,to.z-p.z)
  const walk=Math.max(.31,span/1.94)
  const from={x:p.x,z:p.z,yaw:p.yaw,view:g.cameraYaw??p.yaw,pitch:g.pitch||0}
  p.pullUp={bar,from,to,phase:'walk',walk,span,hand:0,weight:0,h:0,seconds:0,count:0,grip:1}
  g.weapon=g.reloadUntil=0
  g.cover=g.aiming=g.lockAim=false
  Object.assign(p,{speed:0,focus:false,blocking:false,crouch:0,swing:null,vy:0,y:0})
  g.input?.release()
}
export function pullPrompt(state){
  if(state.phase==='release'||state.phase==='walk'||state.phase==='catch')return null
  return [state.buffered?'В очереди':state.phase==='hang'?'Подтянуться':'Ещё раз','pull']
}
export function doPull(state){
  if(state.phase==='pull'){
    // A single buffered input on the way down. Holding the key cannot
    // complete a set and the next rep always starts with extended arms.
    if(state.seconds>cycle(state.count)*.57)state.buffered=true
  }else if(state.phase==='hang'){
    if(state.grip<cost(state.count))return
    state.grip-=cost(state.count)
    state.phase='pull';state.seconds=0;state.buffered=false
  }
}
function done(g,a){
  delete g.player.pullUp
  g.input?.clear()
  const record=Math.max(g.workout?.best||0,a.count)
  const reward=a.count>=goal&&g.workout?.day!==g.day
  const gained=reward?Math.max(0,Math.min(6,100-g.player.hp)):0
  const beat=a.count>(g.workout?.best||0)
  g.workout={best:record,day:reward?g.day:g.workout?.day}
  g.player.hp+=gained
  if(a.count)g.hint('Подтягивания · '+a.count+(beat?' · Личный рекорд':'')+(gained?' · +'+Math.round(gained)+' здоровья':''),4100)
  g.save()
}
export function leaveBar(g){
  const a=g.player.pullUp
  if(!a||a.phase==='release')return
  if(a.phase==='walk'){g.player.speed=0;done(g,a);return}
  Object.assign(a,{phase:'release',seconds:0,startHeight:a.h,startWeight:a.weight,startHand:a.hand})
}
export function barStep(g,dt){
  const p=g.player,a=p.pullUp
  if(g.life.wanted||g.life.pending||g.life.yielding||p.ragdoll||p.hp<=0||g.enemies.length){
    delete p.pullUp;p.speed=0
    return
  }
  const elapsed=a.seconds+=dt
  const hang=a.bar.height-a.bar.ground-2.041
  if(a.phase==='walk'){
    const f=clamp(elapsed/a.walk,0,1)
    const side=wrap(a.from.view-a.to.yaw)<0?-1:1
    g.cameraYaw=a.from.view+wrap(a.to.yaw+side*.54-a.from.view)*ease(f)
    g.pitch=a.from.pitch+(.049-a.from.pitch)*ease(f)
    p.yaw=a.from.yaw+wrap(a.to.yaw-a.from.yaw)*ease(f*2.6)
    p.x=a.from.x+(a.to.x-a.from.x)*f
    p.z=a.from.z+(a.to.z-a.from.z)*f
    p.speed=a.span/a.walk
    if(f>=1){a.phase='catch';a.seconds=0;p.speed=0}
    return
  }
  // Keep the post on the far side of the player's shoulder. A long
  // sideways swipe otherwise places the camera directly behind the pole.
  g.cameraYaw=a.bar.yaw+clamp(wrap((g.cameraYaw??a.bar.yaw)-a.bar.yaw),-.965,.965)
  g.pitch=clamp(g.pitch||0,-.116,.259)
  if(a.phase==='release'){
    const fall=Math.sqrt(2*a.startHeight/9.81)
    a.hand=a.startHand*(1-ease(elapsed/.564))
    a.weight=a.startWeight*(1-ease(elapsed/.377))
    a.h=Math.max(0,a.startHeight-4.905*elapsed*elapsed)
    if(!a.landed&&elapsed>=fall){
      a.landed=true
      playJump(g,-9.81*fall)
    }
    a.knees=elapsed>fall?Math.sin(Math.PI*clamp((elapsed-fall)/.35,0,1)):0
    if(elapsed>=Math.max(.564,fall+.35))done(g,a)
    return
  }
  if(a.phase==='catch'){
    a.hand=ease(elapsed/.626)
    a.knees=Math.sin(Math.PI*clamp(elapsed/.396,0,1))
    a.h=hang*ease((elapsed-.365)/.261)
    if(elapsed>=.626){
      g.sound.fx('click')
      a.phase='hang';a.seconds=0
    }
    return
  }
  a.grip=Math.max(0,a.grip-dt*(a.phase==='hang'?.039:.009))
  if(a.phase==='pull'){
    const t=elapsed/cycle(a.count)
    a.weight=ease(t/.439)*(1-ease((t-.531)/.469))
    a.h=hang+a.weight*.533
    if(t>=1){
      a.phase='hang';a.count++;a.seconds=0
      if(a.count===goal)g.sound.fx('play')
      else g.sound.fx('click')
      if(a.buffered)doPull(a)
    }
  }
  if(a.phase==='hang'&&a.grip<cost(a.count))leaveBar(g)
}
export function workoutLabel(g){
  const a=g.player.pullUp
  const first=a.count<goal?'Цель '+goal:'Рекорд '+Math.max(g.workout?.best||0,a.count)
  return [a.phase==='walk'||a.phase==='catch'?'Берёмся за перекладину':
    a.phase==='release'?'Приземление':first+' · Хват '+Math.ceil(a.grip*100)+'%']
}
