import {delivery} from './garage.js'
import {readyOnFoot} from './life/rail-platform.js'
import {landing} from './life/car-access.js'
import {aheadOn,roadCourse,RoadDriver} from './life/road-driver.js'
import {linkCar,redDistance,canFit,collision} from './life/traffic.js'
import {gap,clamp,insideCar,clear} from './life/math.js'
import {matchDeck,aboveStreet} from './vehicles/deck.js'
import {advanceTime} from './stay.js'
import {cancelTrip} from './life/journey.js'

const {min,max,sin,cos,abs}=Math
export const expressFee=90
export const skipPrice=ride=>ride?.freeSkip?0:expressFee
export const ridePrice=meters=>Math.ceil((85+meters*.032)/5)*5
const shape={variant:0,cab:true,hired:true,color:0xffbb29}
const xy=p=>({x:p.x,z:p.z})
const valid=p=>Number.isFinite(p?.x)&&Number.isFinite(p?.z)
const onRoad=(w,p)=>w.nearest(p.x,p.z,375,s=>s.r.drive&&!s.r.bridge&&!s.r.passage&&
  s.r.width>=3.5&&w.network.component[s.a.id]===w.network.main)
const cab=(pos)=>({...shape,...pos,hp:100,parked:false,driven:false,turn:0,brake:true,speed:0,passengers:0})
const shift=(c,along,side=0)=>({x:c.x+sin(c.yaw)*along+cos(c.yaw)*side,z:c.z-cos(c.yaw)*along+sin(c.yaw)*side})
export function hireBlock(g){
  if(g.life.wanted||g.life.pending||g.life.inspection||g.enemies.length||g.combat)return 'Сначала уйдите от погони или закончите бой'
  if(g.remaining>0||g.chase||g.searching||g.passengers||g.cabJob||g.practice||g.awaitRail)return 'Завершите срочное задание или поездку'
  if(!readyOnFoot(g)||aboveStreet(g.world,g.player))return 'Для посадки выйдите на улицу пешком'
}

export function quotation(g,dest){
  const block=hireBlock(g)
  if(block)return {error:block}
  if(!valid(dest))return {error:'Отметьте адрес на карте'}
  const from=delivery(g,shape)
  if(!from)return {error:'Для подачи подойдите ближе к дороге'}
  const to=onRoad(g.world,dest)
  if(!to)return {error:'В этом месте нет подъезда. Укажите точку у дороги'}
  const course=roadCourse(g.world,[from,to])
  if(!course||course.length<42||gap(from,dest)<37)return {error:'Это совсем рядом. Выберите другой адрес'}
  const target={...xy(dest),label:dest.label||dest.name||g.world.location(dest.x,dest.z).street||'Метка на карте'}
  const pick={...xy(from),yaw:course.links[0].yaw}
  // delivery checks the kerb heading. An angled first leg may point into
  // another car even when the checked parallel position is still free.
  if(!open(g,cab(pick),pick))pick.yaw=from.yaw
  const end=aheadOn(course,course.length,course.links.length-1)
  return {from:pick,to:xy(to),target,course,end,price:ridePrice(course.length)}
}

const open=(g,c,pos)=>canFit(g.world,c,pos,pos.yaw??c.yaw)&&!g.life.cars.some(o=>o!==c&&collision(c,pos,pos.yaw??c.yaw,o))&&
  !g.life.people.some(n=>insideCar(n,{...c,...pos},.45))&&!insideCar(g.player,{...c,...pos},.53)

export function requestCab(g,quote){
  if(g.hire||quote?.error||!quote?.course||hireBlock(g)||g.money<quote.price)return false
  const {from,to,target,price,course,end}=quote
  const car=cab(from)
  // Pull up along the last unobstructed stretch. In tight yards start
  // at the kerb itself instead of driving through parked cars or walls.
  if(!open(g,car,from))return false
  let approach=0
  for(let m=1;m<=19;m++){
    const pose=shift(from,-m)
    if(!open(g,car,pose))break
    approach=m
  }
  Object.assign(car,shift(from,-approach))
  cancelTrip(g.life)
  g.life.requested=null
  g.hireDraft=null
  g.hire={from,to,target,price,end,car,driver:new RoadDriver(course),approach,paid:false,previous:g.pin}
  g.life.cars.push(car)
  g.weapon=0;g.aiming=g.lockAim=false
  g.pin={...xy(from),vehicle:true,label:'Посадка в такси'}
  g.plan();g.save()
  g.hint((approach?'Такси вызвано':'Такси у дороги')+' · '+target.label+' · '+price+' ₽ при посадке',3900)
  return true
}

export function atCab(g){
  const h=g.hire
  return !!(h&&!h.paid&&h.approach===0&&gap(g.player,h.car)<4.4&&clear(g.world,g.player,h.car,.17))
}

function seat(g,h){
  const c=h.car
  h.paid=true;h.previous=null
  c.passengers=1;c.fares=[0]
  Object.assign(g.player,{passenger:c,x:c.x,z:c.z,yaw:c.yaw,ground:c.ground||0,speed:0,y:0,vy:0})
  g.weapon=0;g.aiming=g.lockAim=false
  g.cameraYaw=c.yaw;g.pitch=g.inCabin?.118:.206
  g.input?.clear()
}
export function boardCab(g){
  if(!atCab(g))return false
  const h=g.hire,block=hireBlock(g)
  if(block||g.money<h.price){g.hint(block||'Не хватает наличных · '+h.price+' ₽');return false}
  g.money-=h.price
  seat(g,h)
  g.pin=h.target
  g.plan();g.sound.fx('enter');g.save()
  g.hint('Поездка оплачена · −'+h.price+' ₽')
  return true
}

export const remainingRide=h=>max(0,h.driver.course.length-h.driver.at)
export function saveHire(g){
  const h=g.hire
  if(!h)return
  const {from,to,target,paid,price,approach,car,driver}=h
  return {from,to,target,paid,price,approach,stop:h.stop,previous:h.previous,freeSkip:h.freeSkip,at:driver.at,pose:{...xy(car),yaw:car.yaw,ground:car.ground||0}}
}
export function restoreHire(g,s){
  if(!s||![s.from,s.to,s.pose,s.target].every(valid)||!Number.isFinite(s.pose.yaw)||
    !Number.isSafeInteger(s.price)||s.price<=0||!Number.isFinite(s.at)||!Number.isFinite(s.approach)||
    g.player.passenger||g.player.car||g.player.scooter||g.player.boat||g.room||g.cabJob||g.player.rail)return
  const course=roadCourse(g.world,[s.from,s.to])
  if(!course)return
  const driver=new RoadDriver(course)
  driver.at=driver.best=clamp(s.at,0,course.length)
  while(driver.edge+1<course.links.length&&course.links[driver.edge+1].at<driver.at)driver.edge++
  const car=cab(s.pose)
  g.hire={from:s.from,to:s.to,target:s.target,price:s.price,approach:clamp(s.approach,0,19),paid:false,
    driver,car,stop:!!s.stop,freeSkip:!!s.paid&&s.freeSkip===true,previous:s.previous,end:aheadOn(course,course.length,course.links.length-1)}
  g.life.cars.push(car)
  if(s.paid)seat(g,g.hire)
  g.plan()
}

// After drop-off the same vehicle rejoins traffic as a normal taxi.
function release(g,h){
  const c=h.car
  g.hire=null
  c.hired=false;c.passengers=0;c.fares=[];c.speed=0;c.brake=true
  const q=g.world.nearest(c.x,c.z,25,s=>s.r.drive)
  if(q&&c.hp>0){
    linkCar(g.life,c,q.s,q.s.r.oneway||q.s.dx*sin(c.yaw)-q.s.dz*cos(c.yaw)>0?1:-1)
    c.holdExit=1.2
  }else c.parked=true
}
export function cancelCab(g){
  const h=g.hire
  if(!h||h.paid)return false
  release(g,h)
  if(g.pin?.vehicle&&gap(g.pin,h.from)<1)g.pin=h.previous||null
  g.plan();g.save();g.hint('Вызов отменён · бесплатно')
  return true
}

// Prefer the pavement on the passenger side, checking the level, street
// objects and current traffic also after the clock has advanced.
function dropPoint(g,car){
  const world=g.world
  const road=world.nearest(car.x,car.z,15,s=>s.r.drive)
  const width=road?.s.r.width||6
  const shoulder=clamp(width*.5-(road?.d||0)+.95,1.9,7)
  for(const side of [shoulder,2,3.8,5.6,-2,-4,-6,8,-8,12,-12]){
    for(const dir of [0,2,-2,4,-4]){
      const q=shift(car,dir,side)
      if(!landing(g.life,q,.42)||world.wet?.(q.x,q.z))continue
      return {...q,ground:world.floor(q.x,q.z,0)}
    }
  }
}
function finish(g,skip=false,early=false){
  const h=g.hire
  const fee=skip?skipPrice(h):0
  if(!h?.paid||skip&&(g.money<fee||h.stop))return false
  const {car,target}=h
  let pos
  if(skip){
    const {course}=h.driver
    // Resolve both bodies before the charge. Never jump onto a parked
    // car if the last few metres at the destination are occupied.
    let pose
    for(let d=0;d<min(60,remainingRide(h));d+=3){
      const q=d?aheadOn(course,course.length-d):h.end
      if(!open(g,car,q))continue
      pos=dropPoint(g,q)
      if(pos){pose=q;break}
    }
    if(!pose){g.hint('У места высадки нет прохода. Оплата не списана');return false}
    const minutes=Math.max(1,Math.round(remainingRide(h)*.47/10))
    advanceTime(g,minutes);g.life.day=g.day;g.life.minutes=g.minutes
    g.money-=fee
    Object.assign(car,pose)
    matchDeck(g.world,car)
    g.canvas?.animate?.([{opacity:0},{opacity:1}],{duration:480})
  }
  pos??=dropPoint(g,car)
  if(!pos){g.hint('Здесь не выйти. Подождите до следующей обочины');return false}
  release(g,h)
  const p=g.player,distance=gap(pos,target)
  Object.assign(p,pos,{passenger:null,speed:0,y:0,vy:0,yaw:Math.atan2(target.x-pos.x,pos.z-target.z)})
  g.cameraYaw=p.yaw;g.pitch=.16
  g.fixtures.refresh(p)
  g.pin=distance>8&&(!g.goal||gap(g.goal,target)>3)?target:null
  g.plan();g.input?.clear();g.sound.fx('enter')
  if(g.phoneOnRide)g.ui?.close()
  g.save()
  g.hint((early?'Поездка завершена':'Приехали')+(fee?' · −'+fee+' ₽':'')+(distance>8?' · пешком '+Math.round(distance)+' м':''),3200)
  return true
}

export function skipCab(g){
  if(g.net)return false
  if(!g.hire?.paid)return false
  if(g.money<skipPrice(g.hire)){g.hint('Не хватает наличных · поездка продолжается');return false}
  return finish(g,true)
}
export function stopCab(g){
  const h=g.hire
  if(!h?.paid)return
  h.stop=true
  g.hint('Водитель остановится у обочины')
}

export function stepCab(g,dt){
  const h=g.hire
  if(!h)return
  const {car:c,driver,from}=h,p=g.player
  if(!h.paid){
    if(!g.life.cars.includes(c)||c.hp<20||c.fire||p.car||p.scooter||p.boat||p.passenger||p.swimming||g.room||g.life.wanted||
      gap(p,from)>320||g.cabJob||g.passengers||g.enemies.length)return cancelCab(g)
    if(!h.approach)return
    const d=min(h.approach,dt*min(5,Math.sqrt(h.approach*7)))
    const q=shift(from,-h.approach+d)
    if(!open(g,c,q)){
      h.blocked=(h.blocked||0)+dt
      if(h.blocked<1.6)return
      Object.assign(from,xy(c));h.approach=0
      const course=roadCourse(g.world,[from,h.to])
      if(course)h.driver=new RoadDriver(course)
      g.pin={...xy(c),vehicle:true,label:'Посадка в такси'};g.plan()
    }else{
      h.blocked=0
      h.approach-=d
      Object.assign(c,q)
      matchDeck(g.world,c)
    }
    c.speed=h.approach?d/dt:0;c.brake=c.speed<4
    if(!h.approach){g.hint('Жёлтый Спутник подан · подойдите к машине');g.save()}
    return
  }
  if(g.life.wanted||c.hp<20||c.fire||g.enemies.length)h.stop=true
  const end=remainingRide(h)<5.4||gap(c,h.end)<5.6
  const stop=h.stop&&!aboveStreet(g.world,c)&&!g.world.roadDeck?.(c.x,c.z,c.ground,c.yaw)
  if(stop||end){
    c.speed=Math.sign(c.speed)*max(0,abs(c.speed)-dt*6.4);c.brake=true
    if(abs(c.speed)<.28&&finish(g,false,!end))return
  }
  const red=redDistance(g.life,c)
  // Driver replanning resets its stall timer. Measure actual displacement
  // across retries, excluding signals. The passenger still chooses to skip.
  if(!g.net&&!h.freeSkip&&!h.stop&&!end){
    if(!h.waitPoint||gap(c,h.waitPoint)>10){
      h.waitPoint=xy(c)
      h.waitTime=0
    }else if(!Number.isFinite(red)){
      h.waitTime+=dt
      if(h.waitTime>=35){
        h.freeSkip=true
        g.hint('Такси задержалось · теперь можно пропустить поездку бесплатно',5200)
        g.save()
      }
    }
  }
  const hold=stop||end||red<1.5
  const limit=min(g.rain>.44?12:14,Math.sqrt(10*red))
  driver.step(g.life,c,p,dt,limit,hold)
  if(hold){driver.stall=0;driver.reverse=0}
  if(driver.stall>10&&gap(c,h.end)>9){
    driver.stall=0
    const course=roadCourse(g.world,[c,h.to])
    if(course){
      h.from={...xy(c),yaw:c.yaw}
      h.driver=new RoadDriver(course)
      h.end=aheadOn(course,course.length,course.links.length-1)
      g.plan()
    }
  }
}
