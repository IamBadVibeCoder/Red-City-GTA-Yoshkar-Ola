import {cancelTrip} from './journey.js'
import {gap,clamp} from './math.js'
import {claimTrain,releaseTrain,restoreTrain,trainExits} from './trains.js'
import {boardingPose,entryAt,isTrainStop,landing,railFare,readyOnFoot} from './rail-platform.js'
import {approachSpeech,rideSpeech,stopRailSpeech} from './rail-voice.js'
import {shortenTrip} from './rail-ticket.js'
import {tickConductor,saveConductor,restoreConductor} from './rail-conductor.js'
export {railWaitTarget,waitRail,railSkipTarget} from './rail-ticket.js'

const command=(t,label)=>({kind:'rail',vehicle:t,car:t,label})
const rideAt=(t,c,door)=>({train:t,coach:c,door,station:t.station,platform:door,
  driver:false,mode:'passenger',progress:1,side:door.side,exit:door.exit})
export function railTarget(g,driver=false){
  const r=g.player?.rail
  if(r){
    const t=r.train
    if(r.mode==='boarding'||r.mode==='exit')return null
    if(driver)return r.driver?null:command(t,'За пульт')
    if(r.driver?t.speed>.025:!isTrainStop(t))return null
    return command(t,'Выйти'+(t.station?' · '+t.station.name:' у пути'))
  }
  if(!readyOnFoot(g))return null
  const option=entryAt(g,driver)
  if(!option)return null
  const {train:t}=option
  if(driver)return command(t,'За пульт')
  return command(t,(t.route.through?'Поезд':'Прогулка')+' · '+railFare(t)+' ₽')
}

function board(g,driver){
  if(g.paused||!readyOnFoot(g))return false
  const point=entryAt(g,driver)
  if(!point)return false
  const {train:t,coach,door}=point,p=g.player
  const price=driver?0:railFare(t)
  if(g.money<price){g.hint('Билет стоит '+price+' ₽. Не хватает наличных.');return false}
  g.money-=price
  g.awaitRail=null
  cancelTrip(g.life)
  g.life.requested=null
  const r=rideAt(t,coach,door)
  r.pendingDriver=driver
  r.from={x:p.x,z:p.z,ground:p.ground||0}
  r.duration=1.12+Math.min(.52,gap(r.from,door)/3.2)
  r.progress=0
  r.mode='boarding'
  r.stopVoice=t.cycle
  Object.assign(p,{passenger:t,rail:r,y:0,speed:0,vy:0,blocking:false,dodge:0,swing:null})
  t.hold=Math.max(t.hold,4.84)
  g.input?.clear()
  g.weapon=g.reloadUntil=0
  g.aiming=g.cover=g.lockAim=false
  g.cameraYaw=coach.yaw
  g.lookAt=g.t;g.pitch=.163
  g.sound.fx(price?'cash':'enter')
  g.save()
  return true
}

export function boardRail(g){return board(g,false)}

function occupy(g,r){
  const t=r.train
  if(!claimTrain(t))return false
  stopRailSpeech(g)
  r.pendingDriver=false
  r.driver=true;r.mode='driver'
  r.coach=t.coaches[t.dir>0?0:1]
  r.alert=t.riders.length?'protest':'alert'
  r.alertUntil=g.t+8
  g.life.report('theft',g.player,2,true)
  g.cameraYaw=t.yaw;g.lookAt=g.t;g.pitch=.175
  g.input?.clear()
  g.sound.fx('alert')
  g.hint('Вы заняли кабину · движение по рельсам',3200)
  boardingPose(g.player,r)
  g.save()
  return true
}

export function driveRail(g){
  if(g.paused)return false
  const r=g.player?.rail
  if(!r)return board(g,true)
  if(r.driver||r.mode!=='passenger'||g.dialogue||g.photo||g.combat||g.raid)return false
  return occupy(g,r)
}

function markDoor(r,door){
  r.door=r.platform=door
  r.coach=r.train.coaches[door.coach]
  r.side=door.side
  r.exit=door.exit
}

export function railExit(g){
  const r=g.player?.rail
  if(!r||g.paused||r.mode==='boarding'||r.mode==='exit')return false
  const t=r.train
  if(t.speed>.025||!r.driver&&!isTrainStop(t)){
    g.hint(r.driver?'Полностью остановите поезд':'Дождитесь открытия дверей на станции')
    return false
  }
  const dest=landing(g,r)
  if(!dest){
    const text=!r.driver?'Дверь занята. Дайте людям выйти.':
      r.coach.ground>1.3?'Высоко над землёй. Доезжайте до конца спуска.':
        'Выход занят. Подъедьте к свободной площадке.'
    g.hint(text,3050)
    return false
  }
  markDoor(r,dest)
  r.from=null;r.mode='exit';r.progress=0;r.duration=1.27
  if(r.driver){
    t.doorSide=r.side*r.coach.side
    t.manualDoor=true
    t.command=0
  }else t.hold=Math.max(t.hold,4.84)
  g.input?.clear()
  g.sound.fx('enter')
  return true
}

export function releaseRail(g){
  g.awaitRail=null
  const p=g.player,r=p?.rail
  if(!r)return
  if(r.train.manual)releaseTrain(r.train)
  stopRailSpeech(g)
  p.rail=p.passenger=null
  p.speed=p.y=p.vy=0
}

function finishExit(g,r){
  const door=landing(g,r,true)
  if(!door){
    r.mode=r.driver?'driver':'passenger'
    r.train.manualDoor=false
    boardingPose(g.player,r)
    g.hint('Выход перекрыт. Попробуйте ещё раз.',3100)
    return
  }
  const p=g.player
  releaseRail(g)
  Object.assign(p,{x:door.x,z:door.z,yaw:Math.atan2(door.dx,-door.dz),ground:door.ground||0})
  // Look along the platform after stepping off. A straight behind-the-back
  // view here would place the camera inside a stationary railcar.
  g.cameraYaw=r.coach.yaw;g.pitch=.157;g.lookAt=g.t
  g.input?.clear()
  g.plan?.()
  g.save()
}

export function stepRail(g,dt){
  if(g.awaitRail)approachSpeech(g)
  const p=g.player,r=p?.rail
  if(!r)return
  const t=r.train
  r.station=t.station
  if(!g.life.trains.includes(t)||p.hp<=0){releaseRail(g);return}
  if(r.mode==='boarding'||r.mode==='exit'){
    if(!r.driver)t.hold=Math.max(t.hold,4.84)
    if(t.doors<.94)return
    r.progress=clamp(r.progress+dt/r.duration,0,1)
    if(r.progress===1){
      if(r.mode==='exit'){finishExit(g,r);return}
      r.from=null
      r.mode='passenger'
      if(r.pendingDriver)occupy(g,r)
      else{
        r.offerTicket=g.t+5
        g.hint('Билет · −'+railFare(t)+' ₽',1900)
      }
    }
  }
  if(r.mode==='driver')r.coach=t.coaches[t.dir>0?0:1]
  boardingPose(p,r)
  rideSpeech(g,r)
  tickConductor(g,r,dt)
}

export function skipRail(g){
  if(!shortenTrip(g))return false
  const p=g.player
  boardingPose(p,p.rail)
  g.input?.clear()
  g.save()
  return true
}

export function saveRail(g){
  const r=g.player?.rail
  if(!r)return null
  const t=r.train
  // Exclude the route, coaches and their cyclic references. A reload
  // resumes from a seat instead of trying to recreate a half-open door.
  return {version:1,through:!!t.route.through,coach:t.coaches.indexOf(r.coach),exit:r.exit,side:r.side,
    driver:!!r.driver,pendingDriver:!!r.pendingDriver,at:t.at,dir:t.dir,stage:t.stage,speed:t.speed,
    hold:t.hold,pause:t.pause,doors:t.doors,available:!!t.available,manual:!!t.manual,cycle:t.cycle,
    announced:!!t.announced,departing:!!t.departing,brake:!!t.brake,doorSide:t.doorSide,
    companion:saveConductor(r),
    riders:t.riders.slice(0,8).map((n,i)=>[n.variant,n.coach??i%2])}
}

export function restoreRail(g,data){
  const p=g.player
  if(!p||!data||data.version!==1||typeof data.through!=='boolean'||p.car||p.passenger||p.boat||
    p.swimming||p.scooter||p.terrace||p.pullUp||g.room||!Number.isInteger(data.coach)||
    data.coach<0||data.coach>1||!trainExits.includes(data.exit)||![1,-1].includes(data.side))return false
  const t=g.life.trains.find(t=>!!t.route.through===data.through)
  if(!t||!restoreTrain(t,{...data,manual:!!data.driver}))return false
  if(Array.isArray(data.riders))t.riders=data.riders.slice(0,8).flatMap((record,i)=>{
    const [variant,coach]=Array.isArray(record)?record:[record,i%2]
    return Number.isInteger(variant)&&variant>=0&&variant<64?[{variant,coach:coach===1?1:0,hp:100}]:[]
  })
  const coach=t.coaches[data.coach],door={side:data.side,exit:data.exit,coach:data.coach}
  const r=rideAt(t,coach,door)
  r.stopVoice=t.cycle
  if(!t.available)r.nextVoice=t.cycle
  p.rail=r
  p.passenger=t
  p.y=p.speed=p.vy=0
  g.weapon=0;g.aiming=g.cover=false
  if(data.driver){
    t.doorSide=t.station?.side||(data.doorSide===-1?-1:1)
    r.driver=true;r.mode='driver';r.coach=t.coaches[t.dir>0?0:1]
  }else if(data.pendingDriver&&t.available&&t.doors>.82){
    r.mode='boarding';r.pendingDriver=true
    r.progress=.95;r.duration=1.22
    markDoor(r,t.station.platforms.find(d=>d.coach===data.coach&&d.exit===data.exit))
  }
  restoreConductor(g,r,data.companion)
  boardingPose(p,r)
  return true
}
