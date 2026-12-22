import {berth} from './geo/outings.js'
import {otherVessel,boatClear} from './river-life.js'
import {tourTarget,leaveTour,stepTour,restoreTour} from './life/river-trip.js'
export {tourTarget,boardTour} from './life/river-trip.js'
export {boatClear} from './river-life.js'
import {atSeat,boardingStep,shiftWeight,getBack,pullIn} from './embark.js'
import {stage,stageAt,rentalSlot,byLanding} from './geo/landing-stage.js'
import {surfaceY,navigable} from './geo/water.js'
import {advanceTime} from './stay.js'
const {cos,sin,abs,min,max,hypot}=Math
const wrap=a=>Math.atan2(sin(a),cos(a))
const clamp=x=>min(1,max(-1,x))
const distance=(a,b)=>hypot(a.x-b.x,a.z-b.z)
const u=-19.973+rentalSlot*2.114
const facing=Math.atan2(-stage.s,-stage.c)
export const mooring={...stageAt(u,-11.388),yaw:facing}
export const boarding=berth
const office=stageAt(20.5,1.52)
const start={...stageAt(u,-17.01),yaw:facing}
export const boatCourse=[[943,-247],[910,-218],[926,-177],[977,-145],[1034,-165],[1001,-206],[957,-240]].map(([x,z])=>({x,z,y:-2.36}))
export const price=200
const prize=675
const duration=131
const delivery=g=>g.campaign?.questId==='side_river_smuggle'&&g.goal?.kind==='river'
const limit=b=>b.delivery?165:duration
export function boatPrompt(g){
  const p=g.player,b=p.boat
  if(p.swimming){
    const target=tourTarget(g)
    return target?[target.label,'tour']:null
  }
  if(b){
    if(b.tour)return b.change?null:['В воду','land']
    if(b.returning||b.launch<1||b.race)return null
    if(b.confirm>g.t)return ['Вернуться на причал','land']
    if(!b.played&&distance(p,start)<18)return ['Гонка вокруг буёв','course']
    if(distance(p,start)<10)return ['Причалить','land']
    return null
  }
  if(!g.world.sites.pier||!byLanding(p.x,p.z)||p.ground> -1.87)return null
  if(delivery(g)){
    if(p.ground< -2.63&&distance(p,boarding)<2.06)return ['На катамаран · заказ оплачен','pedal']
    return null
  }
  if(distance(p,office)<3.29&&!g.boatPass)return ['Прокат · '+price+' ₽','ticket']
  if(p.ground< -2.63&&distance(p,boarding)<2.06)return [g.boatPass?'На катамаран':'Катамаран · '+price+' ₽','pedal']
  return null
}
export function boatMark(g){
  const {player:p}=g,b=p.boat
  if(!b)return (g.boatPass||delivery(g))&&!g.room&&distance(p,boarding)<65?boarding:null
  if(b.tour)return null
  if(b.race)return boatCourse[b.race.gate]
  if(b.returning)return null
  return distance(p,start)>14?{...start,y:-2.467}:null
}
export function boatTask(g){
  const p=g.player,b=p.boat
  if(!b)return ['Место у правого трапа',distance(p,boarding)]
  if(b.tour){
    if(b.change)return [b.change.mode==='leave'?'Спускаемся в воду':b.guest?'Посадка':'Перехват руля']
    if(b.guest)return [g.mobile?'Прогулка с туристом':'Пассажир · F выйти · G за руль']
    return [g.mobile?'Педали справа · Поворот слева':'Малая Кокшага · За рулём']
  }
  if(b.transfer)return [b.returning?'Выходим на понтон':'Посадка']
  if(b.returning)return [b.approach?'К причалу':'Швартовка']
  if(b.race){
    const t=Math.max(0,Math.ceil(limit(b)-b.race.seconds))
    return ['Буй '+(b.race.gate+1)+' из '+boatCourse.length+' · '+t+' с',distance(p,boatCourse[b.race.gate])]
  }
  if(b.confirm>g.t)return ['Ещё раз для возврата на причал']
  if(b.launch<1)return ['Отходим от причала']
  return [g.mobile?'Педали справа · Поворот слева':'Малая Кокшага · Прогулка']
}
export function rent(g,ticket=false){
  const p=g.player
  if(g.life.pending||g.life.wanted||g.remaining>0||g.passengers||g.chase||g.enemies.length)
    return g.hint('Сначала завершите срочное дело')
  const cargo=delivery(g)
  if(!g.boatPass&&!cargo){
    if(g.money<price)return g.hint('Прокат стоит '+price+' ₽')
    g.money-=price;g.sound.fx('cash');g.boatPass=true
  }
  if(ticket){
    g.hint('Синий катамаран у правого трапа',2700)
  }else{
    g.boatPass=false
    g.cover=g.aiming=g.lockAim=false
    g.weapon=g.searching=g.reloadUntil=0
    p.shoreHint=null
    const boat=p.boat={...mooring,launch:0,crank:0,speed:0,helm:0,yawSpeed:0,inside:false,transfer:boardingStep(g,mooring,p)}
    if(cargo)boat.delivery=true
    Object.assign(p,{...mooring,speed:0,vy:0,y:0,ground:surfaceY,crouch:0,swing:null,focus:false,armed:false})
    g.cameraYaw=boat.yaw;g.pitch=.212;g.lookAt=g.t;g.route=[]
    g.sound.fx('enter')
  }
  g.save()
}
export function launchRace(g){
  const b=g.player.boat
  if(!b||b.played||b.returning||b.launch<1||distance(b,start)>=18)return
  b.played=true;b.race={gate:0,seconds:0}
  g.sound.fx('play')
  g.hint('Семь буёв за '+limit(b)+' с · Подплывайте к флагу',3000)
  g.save()
}
function raceStep(g,b,dt){
  const a=b.race
  a.seconds+=dt
  if(a.seconds>limit(b)){
    b.race=null
    if(b.delivery){
      disembark(g,true)
      g.hint('Время вышло · новый старт у правого трапа')
      return
    }
    g.hint('Время вышло · Можно продолжить прогулку')
    g.save()
    return
  }
  if(distance(b,boatCourse[a.gate])>7.5)return
  if(++a.gate<boatCourse.length){
    g.sound.fx('click')
    return
  }
  const time=Math.round(a.seconds*10)/10
  // Race progress and the return animation both survive save/load. Commit
  // the delivery only after the player is on the pontoon again.
  if(b.delivery){
    b.delivered=true
    g.sound.fx('click')
    g.hint('Все буи пройдены · '+time+' с · возвращаемся на причал',4000)
    disembark(g,true)
    return
  }
  const best=!g.boatBest||g.boatBest>time
  if(best)g.boatBest=time
  b.race=null
  g.money+=prize
  g.sound.fx('cash')
  g.post('На педалях по Кокшаге · '+time+' с. '+(best?'Новый рекорд. ':'')+'Приз '+prize+' ₽.')
  g.hint((best?'Рекорд':'Финиш')+' · '+time+' с · +'+prize+' ₽',4100)
  g.save()
}
export function disembark(g,confirm=false){
  const p=g.player,b=p.boat
  if(!b||b.returning||b.launch<1)return
  if(b.tour)return leaveTour(g,b)
  const gap=distance(b,start)
  if((b.race||gap>=10)&&!confirm&&!(b.confirm>g.t)){
    b.confirm=g.t+3.45
    return g.hint(b.race?'Закончить гонку и вернуться?':'Завершить прогулку?',2100)
  }
  getBack(g,b,start,gap)
  Object.assign(b,{race:null,inside:false,returning:true,launch:1,speed:0,helm:0,yawSpeed:0})
  g.pitch=.216
  movePlayer(p)
  g.save()
}
function movePlayer(p){
  const b=p.boat
  p.x=b.x;p.z=b.z;p.yaw=b.yaw;p.ground=surfaceY;p.speed=b.speed
}
function tie(g){
  const p=g.player,delivered=p.boat.delivered&&delivery(g)
  p.boat=null
  Object.assign(p,boarding,{y:0,yaw:facing+Math.PI,speed:0,vy:0,hidden:false})
  g.cameraYaw=facing;g.pitch=.17
  g.sound.fx('enter')
  if(delivered)return g.advance()
  g.plan();g.save()
}
export function fromWater(g,data){
  g.boatPass=!!data.boatPass
  g.boatBest=data.boatBest>0?data.boatBest:0
  const b=data.boat&&structuredClone(data.boat),p=g.player
  if(!b||p.car||p.swimming||!g.world.sites.pier||data.riding||data.terrace||data.suite||data.wheel)return
  if(![b.x,b.z,b.crank,b.yaw,b.launch].every(Number.isFinite)||b.launch<0||b.launch>1)return
  if(b.tour)return restoreTour(g,b)
  if((b.launch<1||b.returning)&&!b.approach){
    const pos=stageAt(u,-11.388-5.622*b.launch)
    Object.assign(b,pos,{yaw:facing})
  }else if(!b.approach&&!boatClear(g.world,b.x,b.z,b.yaw)){
    Object.assign(b,start)
  }
  p.boat={...b,confirm:0,speed:0,helm:0,yawSpeed:0}
  if(b.race&&(!boatCourse[b.race.gate]||!Number.isFinite(b.race.seconds)))p.boat.race=null
  g.boatPass=false;g.weapon=0;g.pitch=b.inside?.116:.212
  movePlayer(p)
}
export function steerBoat(w,b,dt,{steer=0,gas=0,handbrake=false},boats=null){
  gas=clamp(gas);steer=clamp(steer)
  const speed=b.speed
  b.helm+=(steer-b.helm)*(1-Math.exp(-dt*5.2))
  const thrust=gas*(gas>0?2.12:1.55)
  const drag=speed*(.266+abs(speed)*.132+(handbrake?3.7:0)+(gas*speed<-.01?.92:0))
  const v=b.speed=handbrake?speed*Math.exp(-dt*3.94):speed+dt*(thrust-drag)
  const yawRate=b.helm*(.671+min(.523,abs(v)*.185))*(v<-.327?-1:1)
  b.yawSpeed+=(yawRate-b.yawSpeed)*(1-Math.exp(-dt*4.85))
  const yaw=b.yaw+b.yawSpeed*dt
  const x=b.x+sin(yaw)*v*dt,z=b.z-cos(yaw)*v*dt
  // Reserve the climber's side while steering a tour craft. The
  // regular rental is boarded and returned from a fixed berth.
  const accessible=(x,z)=>!b.tour||navigable(w,x-1.234*cos(yaw),z-1.234*sin(yaw),.245,.77)
  if(!otherVessel(boats,x,z,false,b)&&boatClear(w,x,z,yaw)&&accessible(x,z)){
    b.x=x;b.z=z;b.yaw=yaw
  }else{
    // Allow a turn away from a wall at zero throttle. Reverse is
    // always available when the bow touches the quay.
    if(boatClear(w,b.x,b.z,yaw)&&accessible(b.x,b.z))b.yaw=yaw
    else b.yawSpeed*=.2
    b.speed=-.14*v
  }
  b.crank+=dt*(2.73*b.speed+1.66*gas)
}
export function pedal(g,dt,keys){
  const p=g.player,b=p.boat
  // Transient effort for the audio mixer. Do not persist input on the craft.
  g.pedalPower=b.guest||b.returning||b.launch<1?.55:keys.handbrake?0:abs(keys.gas||0)
  if(b.tour){
    stepTour(g,b,dt,keys,steerBoat)
    if(!p.boat||b.change)return
  }else if(b.transfer){
    if(!shiftWeight(g,b,dt))return tie(g)
  }else if(b.approach){
    pullIn(g,b,dt,start,advanceTime)
  }else if(b.launch<1||b.returning){
    const dir=b.returning?-1:1
    b.launch=max(0,min(1,b.launch+dir*dt*.419))
    const pos=stageAt(u,-11.388-5.622*b.launch)
    if(!b.launch&&b.returning){
      const o=b.transfer=boardingStep(g,mooring,boarding)
      o.age=o.walk+atSeat;o.camera=0;o.pitch=.17
      Object.assign(b,mooring,{speed:0,crank:0})
      movePlayer(p)
      return
    }
    Object.assign(b,pos,{yaw:facing,speed:dir*2.355})
    b.crank+=dt*dir*4.25
  }else{
    if(b.delivery){
      if(!delivery(g)||!b.race&&b.played)return disembark(g,true)
      if(!b.race)launchRace(g)
    }
    steerBoat(g.world,b,dt,keys,g.boats)
    if(b.race)raceStep(g,b,dt)
  }
  if(!b.tour)movePlayer(p)
  if(g.t-g.lookAt>.95){
    g.cameraYaw+=wrap(b.yaw-g.cameraYaw)*(1-Math.exp(-dt*(b.inside?4.6:2.26)))
    g.pitch+=((b.inside?.067:.212)-g.pitch)*min(1,dt*2.9)
  }
}
