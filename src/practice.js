import {trackLocal,trackStart,parkingBay,garageBox,practiceStops,onDrivingPad,coursePrize} from './geo/training.js'
import {clamp,gap,angle,vehicleLength,vehicleWidth} from './life/math.js'
import {collision,canFit} from './life/road-space.js'
import {lesson} from './story/instructor.js'

const labels=['Змейка','Парковка','Разворот','Бокс']
const prompts=['Левее конуса','Правее конуса','Левее конуса','Правее конуса','До поворота','Слева за дугой',
  'Стоп у линии','Назад в карман','Выезд налево','В квадрат','Развернитесь','К воротам','Стоп напротив','Назад в бокс']
const voices={0:'start',4:'arc',7:'parallel',8:'turn',11:'reverse',13:'box'}
const chapter=i=>i<=3?0:i<=7?1:i<=10?2:3
const begin=[0,5,8,11]
const {sin,cos,abs,min,max}=Math
const parked=c=>abs(c.speed)<.25&&abs(c.slide||0)<.18
const practiceCar=c=>!!c&&c.hp>10&&!c.fire&&!c.transit&&!c.police&&!c.bus&&!c.waitForFares&&
  !c.busEvac&&vehicleLength(c)<=5.46&&vehicleWidth(c)<=2.24
const safe=g=>g.free&&!g.room&&!g.dialogue&&!g.goal&&!g.side&&!g.raid&&!g.cabJob&&!g.life.wanted&&!g.enemies.length&&
  !g.life.inspection&&!g.life.yielding&&!g.life.pending&&!g.player.ragdoll&&!g.player.scooter&&!g.player.boat&&
  !g.player.ride&&!g.player.passenger&&!g.player.swimming&&!g.player.pullUp&&!g.player.terrace&&!g.photo&&g.player.hp>0

export function saveLesson(g){
  if(!g.practice||g.player.car!==g.practice.car)return null
  const {index,time,cones,retries,reverse}=g.practice
  return {index,time,cones,retries,reverse}
}

export function resumeLesson(g,data){
  if(!data||!safe(g)||!practiceCar(g.player.car)||!onDrivingPad(g.world,g.player.x,g.player.z))return false
  const {index,time,cones,retries,reverse}=data
  if(!Number.isInteger(index)||!practiceStops[index]||![cones,retries].every(x=>Number.isSafeInteger(x)&&x>=0&&x<=1e5)||
     ![time,reverse].every(x=>Number.isFinite(x)&&x>=0&&x<=1e6))return false
  g.practice={index,time,cones,retries,reverse,car:g.player.car,started:g.t,idle:0,stop:false,overhead:index===7||index===13?1:0}
  g.pitch=g.inCabin?.118:.48
  return true
}

export function trackPrompt(g){
  const p=g.player
  if(!onDrivingPad(g.world,p.x,p.z)||!safe(g))return
  const c=p.car||g.car
  if(!c||!parked(c)&&p.car)return
  if(!practiceCar(c))return ['Нужна легковая машина','lesson-note']
  if(g.practice){
    if(g.t-g.practice.started<2.2||g.practice.idle<1.6||g.subtitle?.instructor)return
    return ['Повторить этап','lesson-retry']
  }
  return [p.car?'Начать заезд':'Подать авто и начать','autodrome']
}

function coach(g,key){
  if(g.settings.navigator===false||g.sound.speaking||g.subtitle?.end>g.t)return
  const line=lesson(key)
  if(!line)return
  const text=g.subtitle={...line,end:g.t+min(5.2,max(2.6,.062*line.text.length)),instructor:true}
  g.life.speakAt=max(g.life.speakAt||0,g.life.time+text.end-g.t+.35)
  if(g.settings.audio!==false&&g.settings.voice!==false)g.sound.speak?.(line,()=>g.subtitle===text&&!g.paused)
}

export function clipCone(g){
  const r=g.practice
  if(!r)return
  r.cones++
  if(r.cones===1)coach(g,'cone')
  g.hint('Сбит конус · +5 секунд',1650)
}

function startAt(g,c,point){
  const {life}=g
  if(!canFit(g.world,c,point,point.yaw)||
    life.cars.some(q=>q!==c&&gap(q,point)<11&&collision(c,point,point.yaw,q,.5))||
    life.people.some(n=>n.hp>0&&gap(n,point)<3.05)||
    life.scooters?.some(q=>gap(q,point)<3.05))return false
  Object.assign(c,{x:point.x,z:point.z,yaw:point.yaw,ground:0,grade:0,crossfall:0,
    speed:0,yawRate:0,slide:0,wheelAngle:0,driven:true,parked:false,rough:false,groundTimer:0})
  const p=g.player
  Object.assign(p,{car:c,x:c.x,z:c.z,yaw:c.yaw,ground:0,y:0,speed:0,vy:0,armed:false,blocking:false,dodge:0,swing:null})
  g.cameraYaw=c.yaw
  g.pitch=g.inCabin?.118:.44;g.lookAt=g.t
  g.weapon=g.reloadUntil=0;g.aiming=g.lockAim=g.cover=false
  g.input?.clear()
  g.canvas?.animate?.([{opacity:0},{opacity:1}],{duration:288,easing:'ease-out'})
  return true
}

export function practiceAction(g,type){
  if(!type||g.paused||trackPrompt(g)?.[1]!==type)return false
  if(type==='lesson-note'){
    g.hint('Выберите исправную легковую машину в гараже',2400)
    return false
  }
  const car=g.player.car||g.car
  const previous=type==='lesson-retry'?g.practice:null
  const index=previous?begin[chapter(previous.index)]:0
  if(!startAt(g,car,index?practiceStops[index]:trackStart)){
    g.hint('Кто-то на старте. Подождите немного.',2300)
    return false
  }
  const retries=previous?previous.retries+1:0
  const r=g.practice={car,index,started:g.t,time:previous?.time||0,cones:previous?.cones||0,retries,
    reverse:0,stop:false,idle:0,overhead:0}
  g.pin=null;g.plan()
  g.fixtures.refresh(car)
  g.fixtures.resetCones()
  g.sound.fx('click')
  if(!previous)coach(g,'start')
  else g.hint(labels[chapter(index)]+' · ещё попытка',2100)
  g.save()
  return true
}

// On this small lot a held pedal works as a low gear. Short taps and
// partial stick deflections are still passed through the normal chassis.
export function practiceInput(g,keys){
  const r=g.practice,c=g.player.car
  if(!r||c!==r.car||!keys.gas)return keys
  const v=c.speed*Math.sign(keys.gas)
  if(v<0)return keys
  const limit=keys.gas<0?2.36:r.index<5?4.7:3.47
  const gas=Math.sign(keys.gas)*min(abs(keys.gas),clamp(.092+(limit-v)*.55,0,.68))
  return {...keys,gas}
}

function parkedIn(c,box,goal,p){
  const a=angle(c.yaw-goal.yaw),u=abs(cos(a)),v=abs(sin(a))
  const halfL=vehicleLength(c)*.5,halfW=vehicleWidth(c)*.5
  const cross=abs(box===garageBox?p.u-box.u:p.d-box.d)
  const along=abs(box===garageBox?p.d-box.d:p.u-box.u)
  return u>.913&&cross+v*halfL+u*halfW<=box.w*.5+.13&&along+u*halfL+v*halfW<=box.l*.5+.13
}

export function trainingLabel(g){
  const r=g.practice
  if(!r)return
  const i=r.index
  const text=r.stop?'Остановитесь':r.align?'Выровняйте авто':prompts[i]
  return [text,gap(r.car,practiceStops[i])]
}
export function trainingTitle(r){
  const j=chapter(r.index)
  return (j+1)+'/4 · '+labels[j]
}

function finish(g){
  const r=g.practice
  g.practice=null
  const score=Math.round((r.time+5*r.cones+10*r.retries)*10)/10
  const record=score<(g.practiceBest||Infinity)
  if(record)g.practiceBest=score
  const clean=!r.cones&&!r.retries
  const bonus=clean&&g.practiceDay!==g.day
  if(bonus){g.practiceDay=g.day;g.money+=coursePrize}
  g.sound.fx(bonus?'cash':'click')
  const mark=clean?'чисто':'штраф '+(5*r.cones+10*r.retries)+' с'
  g.hint((record?'Рекорд':'Зачёт')+' · '+String(score).replace('.',',')+' с · '+mark+(bonus?' · +'+coursePrize+' ₽':''),5000)
  coach(g,clean?'clean':'passed')
  g.save()
}

export function practiceStep(g,dt){
  const r=g.practice
  if(!r)return
  const c=g.player.car
  if(c!==r.car||!safe(g)||!practiceCar(c)||!onDrivingPad(g.world,c.x,c.z)){
    g.practice=null
    if(g.subtitle?.instructor){g.subtitle=null;g.sound.stopVoice?.(.12)}
    if(!g.life.wanted)g.hint('Заезд прерван',1500)
    return
  }
  r.time+=dt
  r.idle=parked(c)?r.idle+dt:0
  // Follow the rear clearance during both reverse exercises. In the
  // turning square wait for reverse motion to avoid changing view on taps.
  const backwards=r.index===7||r.index===13||c.speed<-.31
  r.overhead+=(Number(backwards)-r.overhead)*(1-Math.exp(-dt*3.76))
  const i=r.index,p=trackLocal(c.x,c.z),goal=practiceStops[i]
  const near=gap(c,goal),turn=abs(angle(c.yaw-goal.yaw))
  r.stop=r.align=false
  if(i<4){
    // Crossing on the correct side matters more than a perfect line.
    const side=(37-p.d)*(i%2?-1:1)
    if(p.u<goal.u-.8||p.u>goal.u+3.46||side<.72||side>6.56||turn>1.17)return
  }else if(i===6||i===12){
    if(near>(i===6?3.4:2.74))return
    if(turn>.61){r.align=true;return}
    if(!parked(c)){r.stop=true;return}
  }else if(i===7||i===13){
    if(c.speed<0)r.reverse-=c.speed*dt
    if(near>3.1)return
    if(r.reverse<1.6)return
    if(!parkedIn(c,i===7?parkingBay:garageBox,goal,p)){r.align=true;return}
    if(!parked(c)){r.stop=true;return}
  }else if(i===10){
    if(p.u<4.5||p.u>23.5||p.d<10.1||p.d>25.9||turn>.79)return
  }else if(near>(i===4?5.9:i===5?5.66:4.71)||turn>1.08)return
  r.index++;r.stop=r.align=false;r.reverse=0
  if(r.index===practiceStops.length){finish(g);return}
  if(voices[r.index])coach(g,voices[r.index])
  g.sound.fx('click')
}
