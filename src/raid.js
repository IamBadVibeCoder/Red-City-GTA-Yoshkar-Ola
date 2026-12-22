import {dropWeapon} from './weapon-drops.js'
import {roomFall,updateWitnesses} from './indoor-fight.js'
import {guardFire} from './indoor-response.js'
import {alarmLine} from './story/alarm.js'
import {bearing,clamp,wrap} from './render/mesh.js'
import {weapons,isGun} from './activities.js'
import {screened} from './indoor-sight.js'
import {dist} from './geo/index.js'

const active=n=>n&&!(n.hp<=0)&&!n.yielded&&!n.hidden&&!n.offstage
const atTill=g=>g.room.counter&&(g.player.ground||0)<.46&&dist(g.player,g.room.counter)<1.86&&
  !screened(g.room,g.player,1.42,g.room.counter,1.24)
export const unattended=r=>!active(r?.clerk)
const register=r=>r.shop.category==='bank'?'Вскрыть кассу банка':'Вскрыть кассу'
export function lootPrompt(g){
  const r=g.room
  if(!r?.shop?.loot||!r.clerk||g.raid||g.show||g.player.swing||g.player.ground>.46)return
  if((!r.brawl&&!r.cases?.length&&!unattended(r))||g.emptyTill)return
  if((unattended(r)||r.brawl)&&atTill(g))return [register(r),'force',r.counter]
  if(!r.cases?.length)return
  const c=nearestCase(g)
  if(!c||!r.brawl&&!c.broken&&Math.abs(wrap(bearing(g.player,c)-g.cameraYaw))>1.1)return
  return [c.broken?'Забрать с витрины':'Разбить витрину','case',c]
}

export function startForcedRaid(g){
  const item=lootPrompt(g)
  if(!item)return
  if(g.room.guards?.some(active))return g.hint('Сначала разберитесь с охраной')
  startRaid(g,g.till,g.room.shop,null,true)
  raidAction(g)
}

const speak=(g,n,event)=>g.line(n,alarmLine(event,n.voiceIndex??(n.variant&1)))
function follow(g,n,dt){
  const yaw=bearing(g.player,n)
  g.player.yaw+=wrap(yaw-g.player.yaw)*Math.min(1,dt*13)
  g.cameraYaw+=wrap(yaw-g.cameraYaw)*(1-Math.exp(-dt*5.7))
  g.pitch+=clamp(.06-g.pitch,-.8,.8)*Math.min(1,dt*6)
}
export function startRaid(g,id,offer,subject,manual=false){
  const {room:r,player:p}=g,guards=(r.guards||[]).filter(active),cases=r.cases||[]
  const secured=!!r.guards?.length
  const target=guards.includes(subject)?subject:guards[0]
  const warned=r.guardWarnedAt>g.t-4
  const wanted=secured?3:2,seed=((r.door?.id??g.door.id)+r.clerk.variant)%3
  const duration=manual?24:secured||cases.length?17:5.12
  const cash=cases.length?Math.round(offer.loot*.34):offer.loot
  const a=g.raid={id,amount:0,total:offer.loot,cash,progress:0,taken:0,wanted,started:g.t,
    deadline:g.t+duration,beep:.57,guards,cases,target,ready:false,manual,secured,halt:warned,
    // A previous fight has already stopped the clerk's normal animation clock.
    handover:r.brawl&&!manual?g.t+2.7:Infinity}
  g.reloadUntil=0
  if(!manual){
    if(!subject)g.weapon=g.highest
    g.pitch=.079
    p.yaw=g.cameraYaw=bearing(p,subject||r.clerk)
  }
  p.swing=null;p.punch=0;p.blocking=false
  g.input?.clear()
  g.lockAim=g.aiming=false
  r.react('rob')
  for(const n of guards){
    // A demand during a confrontation must not reset a guard's shot timer.
    if(!n.hostile)n.fireAt=g.t+3.85-(r.guardPressure||0)+(n===target?0:1.35)
    n.hostile=true
  }
  if(a.target){
    if(!warned)speak(g,a.target,'warn')
  }else if(!manual&&!unattended(r)){
    const role=g.tenant.type==='pawnbroker'?'pawn':'jewel'
    speak(g,r.clerk,cases.length?role:seed?'freeze':'comply')
  }
  if(g.life.alarm&&g.life.wanted<wanted)g.life.report('robbery',g.life.alarm.site,wanted,true)
  a.sent=g.life.alarmAt(g.outside,wanted,g.lobby?.door||g.door)
  g.save()
}
function nearestCase(g){
  let nearest,d=1.64
  for(const c of g.room.cases){
    if(c.taken)continue
    const gap=dist(g.player,c)
    if(gap<d&&!screened(g.room,g.player,1.43,c,1.24)){nearest=c;d=gap}
  }
  return nearest
}
export function raidPrompt(g){
  const a=g.raid
  if(a.busyUntil>g.t||!a.manual&&g.t-a.started<.38)return null
  if(a.target){
    if(a.command)return null
    return ['Приказать сдаться','command',a.target]
  }
  if(a.manual&&!a.ready&&atTill(g))return [register(g.room),'force',g.room.counter]
  if(a.cases.length){
    const c=nearestCase(g)
    if(c)return [c.broken?'Забрать с витрины':'Разбить витрину','smash',c]
  }
  return null
}
export function raidTask(g){
  const a=g.raid
  if(a.target){
    const left=a.guards.filter(active).length
    return a.command?'Охранник опускает оружие…':'Охрана в зале · '+left
  }
  if(a.manual&&!a.ready){
    if(a.forceUntil)return 'Вскрываем кассу · '+Math.floor(100*(1-(a.forceUntil-g.t)/a.forceTime))+' %'
    if(!a.cases.length||a.taken===a.cases.length||atTill(g))return 'Подойдите к кассе или уходите'
  }
  if(a.cases.length&&a.taken<a.cases.length){
    const c=a.cases.filter(c=>!c.taken).sort((a,b)=>dist(g.player,a)-dist(g.player,b))[0]
    const angle=wrap(bearing(g.player,c)-g.cameraYaw)
    return 'Витрины '+a.taken+' из '+a.cases.length+' · '+(Math.abs(angle)<.57?'впереди':Math.abs(angle)>2.47?'сзади':angle<0?'слева':'справа')
  }
  return a.progress<1?a.manual?'Забираем деньги…':'Кассир собирает деньги…':'Пора уходить'
}
export function raidAction(g){
  const a=g.raid,item=raidPrompt(g)
  if(!item)return
  const [,type,n]=item
  if(type==='force'){
    a.forceTime=a.secured?4.6:2.1
    a.busyUntil=a.forceUntil=g.t+a.forceTime
    a.click=g.t+.55
    g.player.yaw=bearing(g.player,{x:n.x,z:n.z-1})
    g.sound.fx('click')
  }else if(type==='command'){
    a.command=n
    a.busyUntil=g.t+1.31
    g.sound.fx('click')
  }else if(type==='smash'){
    const p=g.player
    const x=n.x+clamp(p.x-n.x,-.302,.302),z=n.z+clamp(p.z-n.z,-.672,.672)
    const gap=Math.hypot(p.x-x,p.z-z)
    const approach=Math.max(0,(gap-.644)/3.46)
    const contact=approach+(n.broken?.145:.23)
    const height=n.broken?.905:g.room.profile?.jewel?1.187:1.28
    p.caseReach={x,z,height,hit:g.t+contact,until:g.t+contact+(n.broken?.245:.339),distance:gap,
      start:g.t,walk:approach,open:n.broken}
    p.yaw=bearing(p,p.caseReach)
    a.smash=n
    a.breakAt=p.caseReach.hit
    a.busyUntil=p.caseReach.until+.045
    g.sound.fx(n.broken?'click':'swing')
  }
}
function disarm(g,n){
  const a=g.raid
  dropWeapon(g,n,n.weapon||1,g.room)
  n.weapon=0;n.hostile=n.focus=false;n.yielded=true
  a.target=a.guards.find(active);a.command=null;a.busyUntil=g.t+.39
  if(!a.target&&n.hp>0&&!unattended(g.room))speak(g,g.room.clerk,'bank')
}
// Keep the interactive display separate from a witness or a clerk.
export function sightCase(g){
  if(g.raid?.busyUntil>g.t||g.raid?.smash||g.player.ground>.46)return
  const p=g.player
  let best=Infinity,visible
  for(const item of g.raid?.cases||g.room?.cases||[]){
    if(item.taken||item.broken)continue
    const a=wrap(bearing(p,item)-g.cameraYaw)
    const range=dist(p,item)
    if(Math.abs(a)>Math.min(.949,Math.atan2(.448,range)+(g.settings?.aim ? .27:.041)))continue
    if(!g.raid&&Math.abs((g.pitch||0)-Math.atan2(.343,range))>Math.atan2(.53,range)+.084)continue
    if(g.room&&screened(g.room,p,1.5,item,1.16))continue
    const score=Math.abs(a)+range*.015
    if(score<best){visible=item;best=score}
  }
  return visible
}

function fire(g,n){
  const {t,weapon:id,player:p,raid:a}=g
  if(!isGun(id)||g.reloadUntil||g.nextShot>t||screened(g.room,p,1.5,n,1.26))return
  if(!g.clip[id]){g.reload();return}
  if(!a.fired){
    a.fired=true;a.wanted++
    g.life.report('shot',g.life.alarm?.site||g.outside,a.wanted,true)
  }
  p.yaw=bearing(p,n)
  g.clip[id]--;g.nextShot=t+weapons[id].delay
  p.trigger=.134
  g.sound.fx('shot'+id)
  g.effects.push({at:{x:n.x,y:1.26,z:n.z},shooter:p,when:t})
  n.hp=Math.max(0,n.hp-weapons[id].damage)
  n.hitReaction=.23;n.fireAt=Math.max(n.fireAt,t+.68)
  g.hitUntil=t+.24
  if(!a.hitLine&&n.hp){a.hitLine=true;speak(g,n,'hit')}
  if(!n.hp){n.gesture='down';roomFall(g.room,n);disarm(g,n)}
}
function respond(g,keys,dt,age){
  const {raid:a,player:p,t}=g
  if(a.target&&age>.12){
    if(g.lookAt<t-.42||a.command||keys.fire)follow(g,a.target,dt)
    if(keys.fire)fire(g,a.target)
    if(a.command&&t>=a.busyUntil)disarm(g,a.command)
  }
  for(const n of a.guards){
    if(n.speaksUntil<t)n.speaking=false
    n.trigger=Math.max(0,(n.trigger||0)-dt)
    n.hitReaction=Math.max(0,(n.hitReaction||0)-dt)
    if(n.hp<=0)continue
    n.yaw+=wrap(bearing(n,p)-n.yaw)*Math.min(1,dt*5)
    if(n.yielded){
      n.handsUp=Math.min(1,(n.handsUp||0)+dt*3)
      n.crouch=Math.min(.93,(n.crouch||0)+dt)
      continue
    }
    if(age<.8&&!a.halt)continue
    n.weapon=1;n.focus=true
    if(a.command===n)continue
    if(age>2.21&&!a.halt){a.halt=true;speak(g,n,'halt')}
    guardFire(g,n,dt)
  }
}
export function reachStep(g,dt){
  const p=g.player,f=p.caseReach
  if(!f)return false
  if(!g.raid||g.t>=f.until){p.caseReach=null;return false}
  const angle=bearing(p,f)
  const move=clamp((dist(p,f)-.644)/(3.46*dt),0,1)
  g.go(dt,{side:move*Math.sin(angle-g.cameraYaw),forward:move*Math.cos(angle-g.cameraYaw)})
  f.distance=dist(p,f)
  p.yaw=bearing(p,f)
  return true
}
export function tickRaid(g,dt,keys,event){
  const a=g.raid,age=g.t-a.started,r=g.room
  const p=g.player
  if(r.brawl){
    updateWitnesses(g,dt)
    if(g.raid!==a)return
  }
  p.trigger=Math.max(0,(p.trigger||0)-dt)
  p.hitReaction=Math.max(0,(p.hitReaction||0)-dt)
  if(a.cases.length&&!p.caseReach){
    const c=sightCase(g)
    const yaw=c?bearing(p,c):g.cameraYaw
    p.yaw+=wrap(yaw-p.yaw)*Math.min(1,dt*14)
    p.aimPitch=c?Math.atan2(.343,Math.max(.7,dist(p,c))):g.pitch
  }
  if(age>a.beep){g.sound.fx('alert');a.beep+=1.29}
  if(!a.manual&&unattended(r)&&a.progress<1){
    a.manual=true;a.ready=false
    a.deadline=Math.max(a.deadline,g.t+12)
  }
  if(!a.manual&&(event?.leave||g.t>=a.handover))a.ready=true
  if(a.forceUntil){
    if(!atTill(g)||keys.fire||g.aiming){
      a.busyUntil=a.forceUntil=0
      g.hint('Вскрытие прервано')
    }else if(g.t>=a.forceUntil){
      a.ready=true;a.forceUntil=0
      g.sound.fx('cash')
    }else{
      const front={x:r.counter.x,z:r.counter.z-.59}
      p.yaw=bearing(p,front)
      p.focus=false
      if(!p.tillReach||g.t>a.click){
        const open=a.forceUntil-g.t<.71
        if(p.tillReach)g.sound.fx('click')
        p.tillReach={height:1.074,distance:Math.min(.73,dist(p,front)),start:g.t,
          hit:g.t+.24,until:g.t+.58,walk:0,open}
        a.click=g.t+.61
      }
    }
  }
  if(!a.forceUntil)p.tillReach=null
  if(a.guards.length)respond(g,keys,dt,age)
  if(!a.guards.length&&age>2.16&&!a.called&&r.visitors?.length){
    a.called=true
    const witness=r.visitors.find(active)
    if(witness)speak(g,witness,'witness')
  }
  if(g.player.hp<=0){g.recover('Госпитализация');return}
  if(a.smash&&g.t>=a.breakAt){
    const c=a.smash
    const prebroken=c.broken
    const f=p.caseReach
    if(!prebroken&&f)g.effects.push({at:{x:f.x,y:f.height,z:f.z},shooter:p,when:g.t,impact:true,secondary:true})
    c.breakOpen(g.player)
    g.sound.fx(prebroken?'cash':'glass')
    a.smash=null;a.taken++
  }
  if(!a.target&&a.ready)a.progress=Math.min(1,a.progress+dt/(a.manual?.52:a.secured?2.36:.97))
  a.amount=Math.round(a.cash*a.progress+(a.cases.length?(a.total-a.cash)*a.taken/a.cases.length:0))
  if(a.amount===a.total&&!a.doneAt)a.doneAt=g.t+.36
  if(g.t>=a.deadline||g.t>=a.doneAt)g.finishRaid()
}
export function raidExit(g){
  const n=g.raid.guards.find(active)
  if(n)speak(g,n,'escape')
  g.raid=null;g.input?.clear()
  g.player.tillReach=g.player.caseReach=null
  g.player.trigger=g.player.punch=0
  g.player.focus=g.aiming=g.lockAim=false
  g.weapon=g.reloadUntil=0
  g.effects.length=0
}
