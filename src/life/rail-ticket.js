import {panel} from '../panel.js'
import {icon,escape} from '../icons.js'
import {advanceTime} from '../stay.js'
import {boardingTime} from './rail-schedule.js'
import {dispatchTrain} from './trains.js'
import {waitAtRail} from './train-riders.js'
import {atPlatform,railFare,readyOnFoot,terminus,travelDir} from './rail-platform.js'

const {abs,min,max,round}=Math
function canWait(g){
  return !g.life.wanted&&!g.life.pending&&!g.life.inspection&&!g.life.yielding&&
    !g.chase?.active&&!g.dialogue&&!g.raid&&!g.cinema&&!g.room&&!g.searching&&
    !g.enemies?.length&&!g.combat&&!g.remaining
}
const directions=(t,s)=>!t.route.through?[1]:s.index===0?[1]:
  s.index===t.route.stations.length-1?[-1]:[-1,1]
const kilometre=(t,dir)=>!t.route.through?'Первый путь':
  dir<0?'92-й километр':'Лесная'
function arriving(t,s,dir){
  return !t.sleeping&&t.station===s&&abs(t.at-s.at)<348&&(!t.available||t.hold>4.1)&&
    (!t.route.through||travelDir(t,s)===dir)
}
function minutesTo(t,s,dir){
  if(arriving(t,s,dir))return 0
  if(!t.route.through)return 8
  const head=(t.at<s.at&&dir>0)||(t.at>s.at&&dir<0)
  return min(29,max(7,round(abs(t.at-s.at)/1025)+(head?5:12)))
}

export function railWaitTarget(g){
  if(!readyOnFoot(g)||!canWait(g))return null
  const spot=atPlatform(g)
  if(!spot)return null
  const {train:t,station:s}=spot
  if(t.manual)return null
  const list=directions(t,s)
  if(g.awaitRail?.train===t)return null
  if(t.available&&t.station===s&&list.length===1&&t.hold>4.1)return null
  const dir=list.length===1?list[0]:arriving(t,s,t.dir)?-t.dir:t.dir
  const label=t.route.through&&list.length===2?'Выбрать рейс':'Ждать поезд'
  return {kind:'waitRail',vehicle:t,car:t,station:s,dir,label}
}

function timeCut(g,minutes){
  if(minutes<=0)return
  // Only game time advances. No huge dt is delivered to traffic, fights,
  // or physics. This also ages overnight stays and recomputes the weather.
  advanceTime(g,minutes)
  g.life.minutes=g.minutes
  g.life.day=g.day
  g.canvas?.animate?.([{opacity:0},{opacity:0,offset:.24},{opacity:1}],{duration:571,easing:'ease-out'})
}

function request(g,target,dir){
  const {vehicle:t,station:s}=target
  if(!directions(t,s).includes(dir)||g.player.passenger||!canWait(g))return false
  const spot=atPlatform(g)
  if(spot?.train!==t||spot.station!==s)return false
  const eta=minutesTo(t,s,dir)
  const {minutes,at}=boardingTime(g,t,s,dir,eta)
  if((minutes||eta)&&!dispatchTrain(g.life,t,s,dir)){
    g.hint('Сейчас путь занят. Попробуйте чуть позже.',3300)
    return false
  }
  timeCut(g,minutes)
  if(minutes||eta)waitAtRail(g.life,t)
  g.awaitRail={train:t,station:s,dir,until:g.t+80,spoken:false}
  const place=t.route.through?'До '+(dir<0?'92-го км':'Лесной'):'Первый путь'
  g.hint(spot.edge&&!t.available?'Отойдите от края платформы':place+' · '+
    (at?'рейс в '+at:minutes?'прошло '+Math.round(minutes)+' мин':t.available?'посадка':'скоро прибудет'),3200)
  g.save()
  return true
}

function openBoard(g,target){
  const {vehicle:t,station:s}=target,ui=g.ui
  if(!ui?.open?.('waitRail'))return false
  const rows=directions(t,s).map(dir=>{
    const {minutes:time,at,tomorrow,label}=boardingTime(g,t,s,dir,minutesTo(t,s,dir))
    const eta=at?(tomorrow?'Завтра · ':'Ждать до ')+at:time?'Ждать '+time+' мин':t.available&&t.doors>.93?'Посадка':'Подходит'
    const stop=t.route.through?t.route.stations[s.index+dir]?.name:'Туда и обратно'
    const intro=t.route.through?'Далее · ':''
    const title=t.route.through?kilometre(t,dir):terminus(t,dir)
    return '<button class="item" data-rail-direction="'+dir+'">'+icon(!t.route.through?'repeat':dir<0?'left':'right')+
      '<span>'+escape(title)+'<small style="display:block;margin:2px 0 0;max-width:none">'+escape(intro+stop)+'<br>'+label+'</small></span><small>'+eta+'</small></button>'
  })
  const line=t.route.through&&s.index===2?'Вторая платформа':t.route.through?'Пригородный поезд':'Первая платформа'
  panel(ui.layer,s.name,'<p class="note">'+line+' · '+railFare(t)+' ₽ при посадке</p>'+rows.join('')+
    '<p class="note">Подойдите к любой открытой двери со стороны перрона.</p>',()=>ui.close())
  for(const button of ui.layer.querySelectorAll('[data-rail-direction]'))button.onclick=()=>{
    if(g.menu!=='waitRail')return
    const dir=Number(button.dataset.railDirection)
    ui.close()
    request(g,target,dir)
  }
  return true
}

export function waitRail(g,dir){
  const target=railWaitTarget(g)
  if(!target||g.paused)return false
  return dir===undefined?openBoard(g,target):request(g,target,dir)
}

export function railSkipTarget(g){
  if(g.net)return null
  const r=g.player?.rail
  if(!r||r.mode!=='passenger'||!canWait(g))return null
  const t=r.train
  if(!t.route.through||t.manual||t.available||!t.station||t.hold>0||abs(t.at-t.station.at)<=348)return null
  return {kind:'railSkip',station:t.station,vehicle:t,car:t,label:'До остановки · '+t.station.name}
}

export function shortenTrip(g){
  const target=railSkipTarget(g)
  if(!target||g.paused)return false
  const {station:s,vehicle:t}=target
  const before=abs(t.at-s.at)
  if(!dispatchTrain(g.life,t,s,t.dir,true)){
    g.hint('Путь занят. Продолжаем поездку.',2600)
    return false
  }
  const elapsed=max(1,round((before-abs(t.at-s.at))*.47/26.39))
  timeCut(g,elapsed)
  g.hint('Проехали '+((before-abs(t.at-s.at))/1000).toFixed(1).replace('.',',')+' км · '+s.name,3300)
  g.player.rail.offerTicket=0
  return true
}
