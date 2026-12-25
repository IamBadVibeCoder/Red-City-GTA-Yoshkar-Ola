import {land} from './blues/drone.js'
import {remainingRide} from './hire.js'
import {trainingLabel,trainingTitle} from './practice.js'
import {climbHint} from './parkour.js'
import {indoorPads,paintActions,paintPedals} from './touch-actions.js'
import {journeyPrompt,journeyBearing} from './life/journey.js'
import {level,tank} from './vehicles/fuel.js'
import {manualTrolley} from './vehicles/trolley-power.js'
import {updateSights} from './sights.js'
import {washLength} from './vehicles/wash.js'
import {guidance} from './directions.js'
import {workoutLabel} from './pull-up.js'
import {cabCar} from './cab-desk.js'
import {boatCurtain} from './embark.js'
import {boatTask} from './boating.js'
import {leftInRoom} from './stay.js'
import {taxiDialogue} from './render/taxi-film.js'
import {shotStatus,photoHint,photoSpot} from './photo.js'
import {frameStatus} from './postcards.js'
import {trainFrame,cameraPlatform,stationCall} from './station-frame.js'
import {briefs} from './story/cards.js'
import {sightPerson} from './hold-up.js'
import {raidTask,sightCase,unattended} from './raid.js'
import {icon,$,escape} from './icons.js'
import {escapeHint,shopHint} from './story/pursuit-hints.js'
import {ammoLabel,hasWeapon} from './arms-picker.js'
import {weapons,isMelee,isGun,isThrowable} from './activities.js'
import {bearing,wrap} from './render/mesh.js'
import {dist} from './geo/index.js'
import './hud.css'
import './station-shot.css'
import './arms-picker.css'
const pad=(key,ico,label)=>'<button data-pad="'+key+'" class="pad" aria-label="'+label+'">'+icon(ico)+'</button>'
const tool=(key,ico,label)=>'<button id="'+key+'" class="hud-tool" title="'+label+'" aria-label="'+label+'">'+icon(ico,20)+'</button>'
const txt=(id,text)=>{const a=$(id);if(a.textContent!==text)a.textContent=text}
const setHidden=(node,value)=>{if(node.hidden!==value)node.hidden=value}
export const clockText=m=>String(Math.floor(m/60)).padStart(2,'0')+':'+String(Math.floor(m%60)).padStart(2,'0')
export const rub=m=>Math.floor(m).toLocaleString('ru')+' ₽'
export const meters=d=>d>999?(d/1000).toFixed(1).replace('.',',')+' км':Math.floor(d)+' м'
function railwayTask(r){
  const t=r.train
  if(r.mode==='boarding')return ['Посадка в вагон']
  if(r.mode==='exit')return ['Выход из вагона']
  if(r.driver){
    if(t.doors>.01)return ['Двери закрываются']
    if(t.end)return ['Конец пути · смените кабину']
    if(t.restricted)return ['Препятствие · торможение']
    if(t.station&&t.speed<.04)return [t.station.name+' · стоянка']
    const stations=t.route.stations
    for(let i=0;i<stations.length;i++){
      const s=stations[t.dir>0?i:stations.length-1-i]
      const d=(s.at-t.at)*t.dir
      if(d>0)return [s.name,d]
    }
    return ['До конца пути',t.dir>0?t.route.west-t.at:t.at-t.route.east]
  }
  if(t.hold&&t.station)return [t.station.name+' · '+Math.ceil(t.hold)+' с']
  if(!t.station)return [t.hold?'Смена направления':'Маневровый путь']
  return ['Далее · '+t.station.name,Math.abs(t.at-t.station.at)]
}
function closestTill(g){
  if(!g.room?.profile?.hyper||g.atMissionShop||g.goal)return
  let best,distance=Infinity
  for(const o of g.room.objects||[]){
    if(o.menu!=='supermarket'||o.sections)continue
    const gap=dist(g.player,o)
    if(gap<distance){distance=gap;best=o}
  }
  return best
}
// A store fight temporarily replaces the indoor guide, never the active
// quest or its map pin. Upstairs, lead to the stair opening on this floor.
function brawlExit(g){
  if(!g.room?.brawl||g.raid||g.aiming)return
  const {player:p,room:r}=g,y=p.ground||0,b=r.balcony
  let point=r.exit,label=g.lobby&&!g.life.alarm?'Выйдите в холл':'Выйдите из здания',near=1.32
  if(b?.basement&&y<-.46){
    const f=b.basement
    point=y>f.from+.001?{x:f.x,z:f.end,ground:0}:{x:f.x,z:f.start,ground:f.from}
    label='Поднимитесь по лестнице'
    near=1
  }else if(b&&y>.46){
    const flight=b.flights?.find(f=>y>f.from&&y<=f.to)||b
    const top=flight.to??b.rise
    point=y<top-.001?{x:flight.x,z:flight.start,ground:flight.from||0}:
      {x:flight.x,z:flight.end,ground:top}
    label='Спуститесь по лестнице'
    near=1
  }
  if(Math.abs(y)<.46&&r.shop?.loot&&unattended(r)&&!g.emptyTill&&dist(p,r.exit)>1.32){
    point=r.counter;label='Вскройте кассу или уходите';near=1.86
  }
  const gap=Math.hypot(p.x-point.x,p.z-point.z,y-(point.ground||0))
  return {point,label,gap,near}
}
function missionHeading(g){
  const c=g.campaign
  if(!g.blues)return g.free||g.wedding||c.done?g.title:c.missionTitle
  if(!c.questId&&(g.free||c.done))return g.side?'Доп. · '+g.title:g.title
  // The full contract names include catalogue descriptions and race types.
  // Leave them in the journal so the HUD keeps the actionable text visible.
  const title=c.missionTitle.split(' (')[0].replace(/^(Ночная гонка|Спринт|Дрэг-ночь|Ралли): /,'')
  return (c.questId?'Доп. · ':'Сюжет · ')+title
}
const exploreLabel=g=>g.blues?'Исследуйте город или выберите дело':'Исследуйте город или выберите заказ'
function objective(g){
  if(g.aiming&&g.canAimInside){
    const target=sightPerson(g)
    if(target)return ['На прицеле · '+target.label]
    if(g.room.cases?.length&&sightCase(g))return ['На прицеле · Витрина']
    if(unattended(g.room)&&!g.emptyTill)return ['Подойдите к кассе']
    return [g.room.brawl?'Наведите на цель':'Наведите на сотрудника']
  }
  if(g.practice)return trainingLabel(g)
  if(g.player.rail)return railwayTask(g.player.rail)
  if(g.awaitRail)return [g.awaitRail.station.name+' · прибытие',Math.abs(g.awaitRail.station.at-g.awaitRail.train.at)]
  if(g.player.pullUp)return workoutLabel(g)
  const check=g.life.inspection
  if(check){
    if(check.phase==='stop')return [g.player.car?'Остановитесь у патруля':'Остановитесь для проверки']
    if(check.phase==='approach')return ['Дождитесь инспектора']
    if(check.phase==='offer')return [g.mobile&&innerWidth<740?check.reason:g.money>0?'Предъявите документы и оплатите штраф':'Предъявите документы']
    return ['Инспектор проверяет документы']
  }
  if(g.player.car?.waitForFares>0)return [g.passengers===1?'Пассажир садится':'Пассажиры садятся']
  const q=g.goal,p=g.player
  if(p.boat||g.boatPass&&g.waterTarget)return boatTask(g)
  if(p.swimming&&g.driverTarget?.kind==='tour')return [g.rideTarget?.kind==='tour'?'Катамаран · Есть место':'Катамаран · Мест нет']
  if(p.shoreHint)return [p.swimming?'Пологий выход из воды':'Подъём на берег',dist(p,p.shoreHint)]
  if(p.swimming&&!q)return [p.swimMix<.5||!g.mobile?'Выйдите на пологий берег':'Для ускорения сдвиньте стик до края']
  if(p.terrace)return [dist(p,p.terrace.entry)<1.07?'Идите к ограде для съёмки':p.terrace.door===7536?'Город с высоты · 56 м':'Город с высоты · 11 м']
  if(p.wheelPass){
    const pass=p.wheelPass
    if(!pass.aboard)return ['Посадка через '+Math.ceil(pass.start-g.t)+' с']
    return [Math.round(p.ground)+' м над парком · до выхода '+Math.ceil(pass.end-g.t)+' с']
  }
  if(!g.room&&!g.raid&&!g.combat&&g.life.journey){
    const trip=journeyPrompt(g)
    if(trip)return trip
  }
  if(g.hire){
    const h=g.hire
    return h.paid?[h.stop?'Водитель останавливается':h.target.label,remainingRide(h)]:
      [h.approach?'Такси подъезжает':'Сядьте в жёлтое такси',dist(p,h.from)]
  }
  if(p.passenger){
    const c=p.passenger
    if(c.netRide)return ['Вместе с '+c.driverName]
    return c.doorsOpen?['Остановка · '+(c.lastPlatform?.name||'Вынужденная')]:['Далее · '+c.next.name,dist(p,c.next)]
  }
  if(g.raid)return [raidTask(g)]
  if(g.room){
    if(g.canAimInside&&isGun(g.weapon)&&!g.emptyTill){
      return [g.mobile?'Прицел на кассира → Потребовать деньги':'ПКМ на кассира · E потребовать деньги']
    }
    if(g.room.suite){
      const minutes=Math.ceil(leftInRoom(g))
      return ['Выезд через '+(minutes>=60?Math.floor(minutes/60)+' ч ':'')+(minutes%60?minutes%60+' мин':'')+' · Будильник у кровати']
    }
    if(g.room.balcony){
      const b=g.room.balcony
      if(Math.abs(p.ground)>b.rise-.05)return [b.labels?.[1]||'Верхнее фойе · Рояль',dist(p,b.upstairs||b.piano)]
      return [b.labels?.[0]||'Драмтеатр · Касса',dist(p,g.room.counter)]
    }
    if(g.room.terraces)return [g.door?.b?.seventh?'К смотровой площадке через зал':'Две смотровые площадки по бокам зала']
    if(g.room.home){
      const h=g.room.home,guide=h.guide(p,!!q)
      return ['Этаж '+h.level+' из '+h.levels+' · '+guide.label,guide.point&&dist(p,guide.point)]
    }
    const guide=g.room.station?.guide
    if(guide)return [guide.label,dist(p,guide.point)]
    if(q&&!g.atMissionShop)return ['Выйдите на улицу · '+q.label,dist(p,g.room.exit)]
    const till=closestTill(g)
    if(till)return [till.prompt,dist(p,till)]
    return [g.atMissionShop?q.label:'У стойки · '+g.tenant.name,dist(p,g.room.counter)]
  }
  if(g.combat){
    const c=g.combat
    const stage=c.waves.length>1?' · Волна '+(c.index+1)+'/'+c.waves.length:''
    if(c.moreAt)return ['Следующая группа через '+Math.ceil(c.moreAt-g.t)+' с']
    return [(g.counterUntil>g.t&&isMelee(g.weapon)?'Контратакуйте!':(g.mobile&&innerWidth<710?'Осталось ':'Соперников осталось · ')+g.enemies.filter(n=>n.hp>0).length)+stage]
  }
  if(g.vehicleTurn)return ['К машине · идите по маршруту',dist(p,g.vehicleTurn)]
  if(!q&&!g.life.wanted&&g.stationStories?.forKate){
    const train=cameraPlatform(g)
    if(train)return [stationCall(train)]
  }
  if(g.pin){
    const d=dist(p,g.pin)
    if(g.blues&&!g.pin.vehicle&&!g.pin.service){
      const label=g.pin.label
      const name=label&&!/^(Моя метка|Метка|Точка маршрута)$/i.test(label)?' · '+label:''
      return [q?.label||'',null,'Моя метка'+name+' · '+meters(d)]
    }
    return [g.pin.label||'Точка маршрута',d]
  }
  if(!q&&g.life.wanted){
    if(g.life.arrest>.05)return ['Полиция рядом · задержание']
    if(g.life.search)return ['Оставайтесь вне поля зрения']
    return [g.life.seen?'Скройтесь из виду':'Уходите от погони']
  }
  if(!q)return [g.free?exploreLabel(g):'Финал · '+g.campaign.ending]
  if(q.kind==='escape')return [escapeHint(g,q)]
  if(g.chase){
    if(g.chase.active)return [g.chase.hint]
    return [(p.car?'':'Сядьте за руль · ')+q.label,dist(p,g.chase.target)]
  }
  const d=dist(photoSpot(q),p)
  if(q.kind==='enter'&&(g.life.wanted||g.life.pending))return [shopHint(g,d)||q.label,d]
  if(q.kind==='drive'||q.kind==='stop'){
    if(!p.car)return ['Сядьте в автомобиль · '+q.label,d]
    if(g.cabJob){
      if(!cabCar(g))return ['Нужна своя легковая машина · телефон → гараж',d]
      if(p.car.pendingSeats||p.car.waitingPassengers)return ['Дождитесь посадки пассажира']
      if(d<q.radius)return [g.side.step?'Остановитесь для высадки':'Остановитесь у пассажира']
    }
    if(g.shortOfSeats)return ['Группе нужна легковая машина · телефон → гараж',d]
    if(d<q.radius&&q.kind==='stop')return [g.blues?'Остановитесь · '+q.label:'Полностью остановите автомобиль']
  }else if(d<12&&p.car)return [g.blues?'Выйдите · '+q.label:'Выйдите из автомобиля',d]
  return [q.label,d]
}
export class Hud {
  constructor(game,map){
    this.g=game;this.mapView=map
    const el=this.root=$('#hud')
    el.classList.toggle('touch',game.mobile)
    el.innerHTML=`
      <div id="play">
       <div id="scope" hidden aria-hidden="true">
        <svg viewBox="0 0 400 400" fill="none" stroke="#11161a">
         <circle cx="200" cy="200" r="199" stroke-width="4"/>
         <path stroke-width="5" d="M1 200H108M292 200H399M200 292V399"/>
         <path d="M1 200H193M207 200H399M200 1V193M200 207V399"/>
         <path stroke-width="1.5" d="M120 193V207M140 196V204M160 193V207M180 196V204M220 196V204M240 193V207M260 196V204M280 193V207
           M196 180H204M193 160H207M196 140H204M193 120H207M196 220H204M193 240H207M196 260H204M193 280H207"/>
        </svg>
       </div>
       <div id="hurt"></div><div id="boatCurtain" hidden></div><div id="incoming" hidden></div>
       <button id="mission" title="Задания · J">
        <b style="align-items:flex-start;flex-wrap:wrap;gap:2px 6px">
         <span id="chapter" style="white-space:normal;overflow-wrap:anywhere;letter-spacing:.035em;flex:1 1 7em"></span>
         <span id="distance"></span><span id="deadline" hidden></span>
        </b>
        <span id="task"></span><span id="missionPin" hidden style="color:#9fe1ed;font:650 .96em/1.2 var(--cond)"></span>
       </button>
       <div id="instruments">
        <div id="hotbar">${tool('carView','eye','Вид от первого лица · V')}${tool('openBag','bag','Рюкзак · I · удерживайте для выбора')}${tool('openPhone','phone','Телефон · T')}${tool('openMap','map','Карта · M')}${tool('openFull','expand','На весь экран')}${tool('openPause','pause','Пауза · Esc')}</div>
        <div id="wallet"><span id="time"></span><b id="money"></b></div>
        <div id="vitals">${icon('heart',14)}<span><i></i></span><b></b></div>
        <div id="stars" hidden><span></span><b>★★★★★</b></div>
       </div>
       <button id="radar" aria-label="Открыть карту"><canvas></canvas>
        <span id="turn" hidden><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path/></svg><b></b></span></button>
       <div id="street"></div>
       <div id="bearing" hidden>${icon('flag',22)}${icon('up',24)}<b></b></div>
       <div id="reticle" hidden><i></i><i></i></div><i id="impactMark" hidden></i>
       <div id="speed" hidden><span></span><small> км/ч</small><em id="fuelBar" hidden></em><i></i></div>
       <div id="prompt"><button data-pad="act" class="act"><kbd>E</kbd><span></span></button></div>
       <button id="raidLeave" hidden><kbd>F</kbd> Уйти</button>
       <div id="subtitle" hidden></div>
       <div id="kb"><span></span></div>
       <button id="ammo" hidden></button>
       <div id="pads" hidden>
        <div id="stick" data-pad="stick"><i></i></div>
        ${pad('jump','up','Прыжок')}${pad('car','car','В машину или выйти')}${pad('aim','aim','Прицел')}${pad('cover','shield','Пригнуться за укрытием')}${pad('fire','hand','Удар кулаком')}${pad('cycle','repeat','Смена оружия')}
        ${pad('left','left','Налево')}${pad('right','right','Направо')}${pad('gas','up','Газ')}${pad('brake','down','Тормоз')}${pad('reverse','repeat','Задний ход')}${pad('handbrake','circle','Ручник')}
       </div>
       <div id="adjust" hidden><button id="resetPad">Сбросить</button><button id="savePad">Готово</button></div>
      </div>
      <section id="screening" hidden>
        ${tool('pauseFilm','pause','Пауза')}
        <button id="leaveFilm"><kbd>E</kbd>Встать<span></span></button>
      </section>
      <section id="fpv" hidden><div><b>FPV</b><span></span></div><i></i><button>Посадить</button></section>
      <section id="movie" hidden>
        <div class="take"><span></span><div>${tool('repeatLine','repeat','Повторить реплику')}${tool('pauseLine','pause','Пауза')}</div></div>
        <section><div id="dialogtext"></div><div id="answers"></div></section>
      </section>
      <section id="photo-view" hidden>
        <div id="viewfinder"></div><div id="shootLabel"></div>
        ${tool('endPhoto','close','Закрыть камеру')}
        <div id="cameraRail">${tool('zoomIn','in','Приблизить')}${tool('shutter','aperture','Сделать снимок')}${tool('zoomOut','out','Отдалить')}</div>
      </section>`
    this.stick=$('#stick i')
    this.pads=Object.fromEntries([...el.querySelectorAll('[data-pad]')].map(e=>[e.dataset.pad,e]))
    $('#pads').hidden=!game.mobile
    $('#radar').onclick=$('#openMap').onclick=()=>this.map()
    $('#raidLeave').onclick=()=>game.finishRaid()
    $('#mission').onclick=()=>this.jobs()
    // These controls move on rotation and when the mission wraps to a
    // new line. Read bounds after layout, never during the animation loop.
    const corners=[$('#mission'),$('#instruments'),$('#radar')]
    this.measureCorners=()=>{this.corners=corners.map(e=>e.getBoundingClientRect())}
    const bounds=new ResizeObserver(this.measureCorners)
    for(const node of [...corners,el])bounds.observe(node)
    $('#openBag').onclick=e=>{if(!e.detail&&!this.g.menu)this.bag()}
    $('#openPhone').onclick=()=>this.phone()
    this.eye=$('#carView')
    this.eye.hidden=true
    this.eye.onclick=()=>game.changeView()
    $('#leaveFilm').onclick=()=>{if(game.cinema)game.action()}
    $('#pauseFilm').onclick=$('#openPause').onclick=$('#pauseLine').onclick=()=>game.pause()
    $('#openFull').onclick=game.full
    $('#shutter').onclick=()=>game.shootPhoto()
    $('#zoomIn').onclick=()=>game.zoom=Math.max(22,game.zoom-6)
    $('#zoomOut').onclick=()=>game.zoom=Math.min(70,game.zoom+6)
    $('#endPhoto').onclick=()=>game.photo=false
    $('#fpv button').onclick=()=>land(game)
    $('#repeatLine').onclick=()=>{game.lineStart=game.t;game.sound.speak(game.dialogue)}
    $('#ammo').onclick=()=>{if(isGun(game.weapon))game.reload()}
    $('#savePad').onclick=()=>this.endEdit()
    $('#resetPad').onclick=()=>{game.settings.layout={};game.adjust();game.input.layout()}
  }
  edit(){
    this.close();this.editing=true
    this.g.input.clear()
    this.root.classList.add('editing')
    $('#adjust').hidden=false
    this.g.hint('Перетащите кнопки. Настройки сохранятся на устройстве.',2100)
    this.previousPad=''
  }
  endEdit(){
    this.editing=false
    this.root.classList.remove('editing')
    this.g.input.clear()
    $('#adjust').hidden=true
    this.previousPad=''
  }
  scene(d){
    if(d===this.prevDialog)return
    this.prevDialog=d
    $('#movie').classList.toggle('story-film',!!d?.sceneKey)
    $('#movie').hidden=!d
    if(!d){this.g.input.capture?.();return}
    this.g.input.release()
    $('#repeatLine').hidden=!!d.options&&!d.voice
    txt('.take span',d.sceneKey&&this.g.blues?missionHeading(this.g):d.sceneKey?this.g.chapter+'  /  '+this.g.campaign.missionTitle:this.g.show?'Драмтеатр  /  По счётчику':this.g.chapter+'  /  '+this.g.title)
    $('#dialogtext').innerHTML='<b>'+escape(d.speaker)+(d.remote&&!taxiDialogue(this.g)?' · телефон':'')+'</b> '+escape(d.text)
    const buttons=$('#answers')
    buttons.replaceChildren()
    const labels=d.options||['Дальше']
    buttons.className=d.options?'answers':'advance'
    for(let i=0;i<labels.length;i++){
      const b=document.createElement('button')
      b.innerHTML=(this.g.mobile?'':'<kbd>'+(d.options?i+1:'E')+'</kbd>')+escape(labels[i])
      b.onclick=()=>{if(d===this.g.dialogue)this.g.advance(d.options?i:undefined)}
      buttons.append(b)
    }
  }
  controls(interaction){
    const g=this.g,p=g.player,drive=!!(p.boat||p.car||p.scooter),room=!!g.room
    const gun=weapons[g.weapon],firearm=isGun(g.weapon),throwing=isThrowable(g.weapon),canCycle=hasWeapon(g)
    const brawl=room&&isMelee(g.weapon)&&g.canBrawlInside
    const tying=p.boat?.transfer||p.boat?.returning||p.boat?.change||p.rail?.mode==='boarding'||p.rail?.mode==='exit'
    const transport=g.rideTarget,driver=g.driverTarget
    const canRide=!tying&&!g.life.yielding&&transport?.host?.canBoard!==false&&!!(p.pullUp||p.boat||p.terrace||p.wheelPass||transport||driver||p.scooter||p.car||p.passenger)
    const aboard=!tying&&!p.ride?.hero&&!!(p.boat||p.car||p.passenger)
    const canLook=aboard&&!p.passenger?.netRide||g.eyeAllowed
    if(this.eye.hidden===canLook)this.eye.hidden=!canLook
    this.root.classList.toggle('aboard',aboard)
    const activeView=g.eyeActive||g.inCabin||!!p.boat?.inside
    if(canLook&&this.eye.ariaPressed!==String(activeView)){
      this.eye.ariaPressed=String(activeView)
      this.eye.title=activeView?'Вид от третьего лица · V':'Вид от первого лица · V'
      this.eye.setAttribute('aria-label',this.eye.title)
    }
    const display=firearm&&(g.raid||g.aiming)&&g.room?.cases?.some(c=>!c.taken&&!c.broken)
    const responding=g.raid&&!g.raid.target&&firearm&&g.room?.responders?.some(n=>n.hp>0)
    const obstacle=this.editing?'':climbHint(g)
    const pads=['act']
    // Resolve the most specific keyboard prompt before touching the DOM.
    let keyboard
    if(g.mobile){
      if(!tying&&!p.pullUp&&!p.wheelPass&&!p.passenger&&!p.boat?.guest&&!g.life.yielding){
        if(!g.raid?.target&&(!drive||!g.settings.steering))pads.push('stick')
        if(g.raid&&(g.raid.target||display||responding))pads.push('fire')
        if(responding)pads.push('aim')
        if(room)indoorPads(pads,g,canCycle)
        if(drive)pads.push('gas','brake','handbrake')
        if((p.car||p.scooter)&&g.settings.separateReverse&&!p.rail)pads.push('reverse')
        if(drive&&g.settings.steering)pads.push('left','right')
        if(!p.swimming&&!drive&&!room&&!p.terrace&&!p.ride?.hero)pads.push('fire','jump')
        if(!p.swimming&&!drive&&!room&&!p.terrace&&!p.ride?.hero)pads.push('aim')
        if(!p.swimming&&!drive&&!room&&(firearm||this.editing))pads.push('cover')
        if(!p.swimming&&!drive&&!room&&!p.terrace&&!p.ride?.hero&&(canCycle||this.editing))pads.push('cycle')
      }
      if(p.rail?.mode==='driver')pads.push('gas','brake','handbrake','left','right')
      if(canRide&&!(p.boat?.tour&&!p.boat.guest)&&!p.rail?.driver||this.editing)pads.push('car')
      const signature=obstacle+'-'+Number(!!p.pullUp)+'-'+Number(!!p.boat)+'-'+Number(!!p.terrace)+'-'+Number(!!p.wheelPass)+'-'+pads.join(':')+Number(this.editing)+'-'+g.weapon+'-'+Number(!!g.combat)+'-'+(transport?.label||'')+'-'+(driver?.label||'')+Number(!!driver?.car.seized)+'-'+Number(!!p.scooter)+'-'+Number(!!p.passenger)
      if(this.previousPad!==signature){
        this.previousPad=signature
        this.root.classList.toggle('splitReverse',pads.includes('reverse'))
        paintActions(this.pads,g,transport,driver,obstacle)
        for(const [key,e] of Object.entries(this.pads))e.hidden=!pads.includes(key)
        g.input.layout()
      }
      if(p.car||p.scooter)paintPedals(this.pads,g)
      this.pads.aim.classList.toggle('pressed',!!g.aiming||!!p.blocking)
      this.pads.cover.classList.toggle('pressed',!!g.cover)
    }else{
      const attack=throwing?'ПКМ  Прицел    ·    Ctrl  Бросок':firearm?'ПКМ  Прицел    ·    ЛКМ  Огонь    ·    R  Зарядить':'ПКМ  Блок    ·    Ctrl  Удар'
      const phone=g.blues?'Кокшафон':'Телефон'
      const leap=obstacle==='vault'?'Перелезть':obstacle==='car'?'На машину':'Зацепиться за край'
      const text=obstacle?'Пробел  '+leap+(transport?'    ·    F  '+transport.label:''):g.hire?.paid?'E  Пропуск поездки    ·    V  Вид    ·    F  Попросить остановить':p.rail?.driver?'W S  Тяга и тормоз    ·    Пробел  Стоп    ·    R  Смена кабины    ·    H  Гудок    ·    V  Вид    ·    F  Выход':
        p.rail?'G  За пульт    ·    V  Вид    ·    F  Выйти на станции':
        transport?.kind==='rail'?'F  '+transport.label+(driver?'    ·    G  За пульт':''):
        p.boat?.tour?(p.boat.guest?'G  За руль    ·    V  Вид    ·    F  В воду':'W S  Педали    ·    A D  Руль    ·    V  Вид    ·    F  В воду'):
        p.swimming&&driver?'G  '+driver.label+(transport?'    ·    F  Пассажир':''):
        p.pullUp?'E или пробел  Подтянуться    ·    F  Спрыгнуть':p.boat?'W S  Педали    ·    A D  Руль    ·    V  Вид    ·    F  К причалу':p.swimming?'WASD  Плыть    ·    Shift  Быстрее    ·    Мышь  Обзор':p.terrace?'WASD  Идти    ·    P  Камера    ·    F  В зал':p.wheelPass?'Мышь  Обзор    ·    E  Камера    ·    F  Закончить круг':driver?'G  '+driver.label+(transport?.kind==='bus'?'    ·    F  Пассажир · 40 ₽':''):p.scooter?'W  Вперёд    ·    S  Тормоз    ·    '+(g.settings.keyboardReverse?'R':'S повторно')+'  Назад    ·    A D  Руль    ·    F  Сойти':transport?'F  '+transport.label:drive?(g.settings.keyboardReverse?'W  Газ    ·    S  Тормоз    ·    R  Назад':'W S  Газ и тормоз')+'    ·    Пробел  Ручник    ·    V  Вид    ·    F  Выйти':canRide?'F  '+(p.passenger?'Выйти на остановке    ·    V  Вид':'Сесть в машину'):room?'WASD  Движение    ·    E  Действие':g.t<36?'WASD  Идти    ·    Shift  Бег    ·    Мышь  Обзор    ·    L  Курсор    ·    T  '+phone:canCycle?'Tab  Оружие    ·    '+attack:'M  Карта    ·    T  '+phone+'    ·    J  Задания'
      keyboard=g.combat&&!p.swimming?attack+(firearm?'    ·    C  Укрытие':'')+'    ·    Пробел  Уклониться':text
      if(p.passenger?.netRide)keyboard='F  Выйти    ·    Мышь  Обзор    ·    T  '+phone
      else if(transport?.host)keyboard=(transport.host.canBoard?'F  ':'')+transport.label+(transport.host.canSeize?'    ·    G  Угнать':'')
      else if(g.net&&g.hire?.paid)keyboard='V  Вид    ·    F  Попросить остановить    ·    T  '+phone
    }
    if(!g.mobile&&room){
      if(brawl)keyboard='ЛКМ / Ctrl  Удар    ·    ПКМ  Блок'+(canCycle?'    ·    Q / Tab  Оружие':'')+'    ·    E  Действие'
      else if(g.canAimInside&&canCycle)keyboard=firearm?'ПКМ  Прицел    ·    E  Требовать деньги    ·    ЛКМ  Огонь':'Q или Tab   Выбрать оружие    ·    E   Действие'
    }
    setHidden($('#raidLeave'),!g.raid)
    if(g.raid&&!g.mobile)keyboard=g.raid.target?'ЛКМ  Огонь  ·  E  Приказать сдаться  ·  R  Зарядить':
      responding?'ПКМ  Прицел  ·  ЛКМ  Огонь  ·  F  Уйти':display?'ЛКМ  Выстрел  ·  E  Действие  ·  F  Уйти':'WASD  Движение  ·  E  Действие  ·  F  Уйти'
    const service=!this.editing&&(interaction?.[1]?.startsWith('wash-')||interaction?.[1]?.startsWith('pump'))
    this.root.classList.toggle('carService',!!service)
    const active=this.root.classList.toggle('carWash',!!(service&&(g.wash||g.filling)))
    this.root.classList.toggle('pumpOrder',!!(active&&g.filling&&g.subtitle?.id?.startsWith('street-refuel-')))
    if(active){
      this.pads.act.style.setProperty('--cleaned',Math.floor(100*(g.wash?g.wash.time/washLength:g.filling.time/g.filling.duration))+'%')
      if(!g.mobile)keyboard='V  Вид   ·   Газ или E  Отмена'
    }
    if(!g.mobile)txt('#kb span',keyboard)
    const show=interaction||this.editing
    const pickup=interaction?.[1]==='pickup'&&weapons[interaction[2].id]
    this.root.classList.toggle('hasPickup',!!pickup)
    setHidden($('#prompt'),!show)
    if(show)txt('#prompt span',pickup&&g.mobile&&innerWidth<760?'Подобрать · '+pickup.short:interaction?.[0]||'Действие')
    const ammo=$('#ammo')
    setHidden(ammo,!g.weapon||drive||!!p.passenger||p.swimming||room&&!brawl&&(!firearm||!g.canAimInside&&!g.raid?.target&&!display&&!responding))
    if(g.weapon){
      const loading=firearm&&!!g.reloadUntil
      const low=firearm?g.clip[g.weapon]<=Math.max(1,Math.floor(gun.clip*.2)):throwing&&!g.clip[g.weapon]&&!g.rounds[g.weapon]
      const count=ammoLabel(g,g.weapon)
      if(ammo.disabled===firearm)ammo.disabled=!firearm
      txt('#ammo',loading?'Перезарядка':g.blues&&g.weapon===5?'Гаечный ключ':gun.short+(count?'  '+count:''))
      ammo.classList.toggle('loading',loading)
      ammo.classList.toggle('low',!loading&&low)
      if(loading)ammo.style.setProperty('--ammo-loaded',Math.round(100*(p.loadProgress||0))+'%')
    }
    const reticle=$('#reticle'),target=display&&sightCase(g)
    const person=room&&g.aiming?sightPerson(g)?.n:null
    const aim=person?g.graphics.project({x:person.x,z:person.z,ground:person.ground},person.seated||person.sitting?.97:1.324):
      target&&g.graphics.project(target,1.108)
    const demanding=room&&g.aiming&&(g.canAimInside||responding)
    const canAim=!drive&&!p.passenger&&!p.swimming&&!p.ragdoll&&!p.ride?.hero&&!g.input.arms.open&&!this.editing
    const scope=$('#scope'),scoped=canAim&&g.weapon===8&&g.aiming&&!room
    if(scope.hidden===scoped)scope.hidden=!scoped
    if(g.aiming&&canAim){
      const notice=$('#hint')
      if(!notice.hidden&&notice.textContent===gun.name)notice.hidden=true
    }
    setHidden(reticle,!canAim||!firearm||room&&!aim?.visible&&!demanding)
    if(aim?.visible){
      reticle.style.left=aim.x+'px'
      reticle.style.top=aim.y+'px'
    }else if(reticle.style.left)reticle.style.left=reticle.style.top=''
    updateSights(this,g,reticle,$('#impactMark'))
    // A thrown grenade follows an arc. A gun's straight-line hit marker would mislead.
    if(throwing&&canAim&&!room)reticle.hidden=false
    if(demanding){
      reticle.classList.add('aim')
      reticle.classList.toggle('screened',!!person)
      reticle.style.setProperty('--sight-gap','5px')
    }
  }
  update(){
    const g=this.g,d=g.dialogue,p=g.player,life=g.life
    this.scene(d)
    setHidden($('#fpv'),!g.drone)
    this.root.classList.toggle('flying',!!g.drone)
    if(g.drone){const f=g.drone;txt('#fpv span','6S '+(22.4-2.6*f.time/f.limit).toFixed(1)+' В  ·  Ворота '+(f.index+1)+' / '+f.path.length+' · '+Math.ceil(f.limit-f.time)+' с  ·  '+(g.mobile?'Двигайте стик':'W A S D'))}
    setHidden($('#play'),!!d||g.photo||!!g.cinema)
    setHidden($('#photo-view'),!g.photo)
    setHidden($('#screening'),!g.cinema)
    if(g.cinema){
      txt('#leaveFilm span',Math.ceil(g.cinema.screen.remaining)+' с')
      return
    }
    if(d)return
    if(g.photo){
      const main=shotStatus(g),card=(!main||main==='far')&&frameStatus(g)
      const platform=(!main||main==='far')&&!card&&cameraPlatform(g)
      const train=platform&&trainFrame(g)
      const status=card?.status||train||main,on=status==='ready'
      const subject=card?briefs[card.id][0]:train?'Первый путь':g.goal?.label
      const wait=platform&&!train?stationCall(platform):''
      txt('#shootLabel',on?'В кадре · '+subject:wait||(status?photoHint[status]:'Камера · '+Math.round(50/g.zoom*10)/10+'×'))
      $('#viewfinder').classList.toggle('locked',on)
      return
    }
    this.root.classList.toggle('inCombat',!!g.combat)
    this.controls(g.interaction)
    this.root.classList.toggle('alarm',!!g.raid)
    this.root.classList.toggle('hotel',!!g.room?.suite)
    this.root.classList.toggle('stationShot',!!g.room?.station?.framed)
    const shade=boatCurtain(p.boat)
    if(shade||this.pickup){
      const curtain=$('#boatCurtain')
      curtain.hidden=!shade;curtain.style.opacity=shade
      this.pickup=shade
    }
    const hurt=Math.max(0,Math.min(1,(g.hurtUntil-g.t)*3))||0
    if(this.lastHurt!==hurt){
      $('#hurt').style.opacity=hurt
      this.lastHurt=hurt
    }
    const cash=Math.floor(g.money),minute=Math.floor(g.minutes)
    if(this.lastCash!==cash){
      txt('#money',rub(cash))
      this.lastCash=cash
    }
    if(this.lastMinute!==minute){
      txt('#time',clockText(g.minutes))
      this.lastMinute=minute
    }
    if(this.lastHp!==p.hp){
      txt('#vitals b',''+Math.ceil(p.hp))
      $('#vitals i').style.transform='scaleX('+p.hp/100+')'
      this.lastHp=p.hp
    }
    const wanted=Math.max(g.net?.wanted||0,life.wanted||0)
    setHidden($('#stars'),!wanted)
    if(wanted){
      const search=!g.net?.wanted&&life.search>0
      const arrest=life.arrest>.15
      $('#stars').classList.toggle('lost',search)
      txt('#stars span',arrest?'Задержание '+Math.round(life.arrest*100)+'%':search?'Поиск '+Math.ceil(life.search)+' с':'Розыск')
      if(this.lastStars!==wanted){
        this.lastStars=wanted
        $('#stars b').style.setProperty('--level',wanted*20+'%')
        $('#stars').ariaLabel='Уровень розыска '+wanted+' из пяти'
      }
    }
    const arc=$('#incoming')
    setHidden(arc,!(g.underFire>g.t))
    if(!arc.hidden){
      arc.style.transform='translate(-50%, -50%) rotate('+wrap(g.hitFrom-g.cameraYaw)+'rad)'
      arc.style.opacity=Math.min(1,(g.underFire-g.t)*2)
    }
    const exit=brawlExit(g)
    const [label,distance,pin]=exit?[exit.label,exit.gap<exit.near?0:exit.gap]:objective(g)
    if(this.bluesUI!==!!g.blues){
      this.bluesUI=!!g.blues
      const phone=$('#openPhone')
      phone.title=g.blues?'Кокшафон · T':'Телефон · T'
      phone.setAttribute('aria-label',phone.title)
    }
    const inspection=life.inspection
    this.root.classList.toggle('inspection',!!inspection)
    this.root.classList.toggle('workout',!!p.pullUp)
    this.root.classList.toggle('practicing',!!g.practice)
    const r=g.practice
    const timer=r?Math.max(1,Math.floor(r.time+r.cones*5+r.retries*10)):Math.ceil(inspection?.phase==='offer'?inspection.left:g.raid?Math.max(0,g.raid.deadline-g.t):g.remaining)
    setHidden($('#deadline'),!timer)
    if(timer){
      txt('#deadline',Math.floor(timer/60)+':'+String(timer%60).padStart(2,'0'))
      $('#deadline').classList.toggle('urgent',!r&&timer<=15)
    }
    const compact=g.mobile&&innerWidth<=654
    const chapter=g.practice?trainingTitle(g.practice):p.rail?(p.rail.driver?'Кабина · '+(p.rail.train.dir===1?'запад':'восток'):p.rail.train.route.through?(compact?'Пригородный':'Пригородный поезд'):(compact?'Прогулочный':'Прогулочный поезд')):
      p.passenger?.netRide?(p.passenger.routeNumber?'Маршрут № '+p.passenger.routeNumber:'Пассажир'):
      g.hire?'Такси 12 · '+rub(g.hire.price):g.awaitRail?(compact?'Ждём поезд':'Ожидание поезда'):p.pullUp?'Турник · '+p.pullUp.count:inspection?(g.mobile&&innerWidth<740?'Патруль':inspection.reason):g.cabJob&&g.mobile&&innerWidth<=714?g.cabJob.client.name+' · '+rub(g.cabJob.pay):p.boat?(p.boat.race?'Семь буёв':'Катамаран'):g.boatPass&&g.waterTarget?'Прокат':p.swimming?(p.swimMix<.5?'Мелководье':'Вплавь'):g.room?.suite?g.room.suite.label:p.terrace?.door===7536?'Седьмое небо · смотровая':p.terrace?'Башня · смотровая № '+(p.terrace.side<0?'1':'2'):g.room?.terraces?(g.door?.b?.seventh?'Седьмое небо · 17-й этаж':'Башня · 3-й этаж'):p.wheelPass?'Колесо обозрения':p.passenger?(compact?'№ ':p.passenger.bus?(/К$/.test(p.passenger.routeNumber)?'Маршрутка ':'Автобус '):'Троллейбус ')+p.passenger.routeNumber:g.raid?'Добыча · '+rub(g.raid.amount):g.free&&!g.goal&&life.wanted?(life.search?'Поиск':'Погоня'):missionHeading(g)
    const idle=g.mobile&&label===exploreLabel(g)
    this.root.classList.toggle('atEase',idle)
    txt('#chapter',idle?(g.blues?'Задания':'Заказы'):chapter)
    const pinLine=$('#missionPin'),task=$('#task')
    if(pinLine.hidden===!!pin)pinLine.hidden=!pin
    if(pin)txt('#missionPin',pin)
    if(task.hidden===!!label)task.hidden=!label
    setHidden($('#distance'),!distance)
    txt('#task',label)
    txt('#distance',distance?meters(distance):'')
    const car=p.boat||p.car||p.passenger||p.scooter
    setHidden($('#speed'),!car||!!(g.mobile&&inspection?.phase==='offer'))
    if(car){
      const displayFuel=!!(p.car&&g.settings.fuel)
      const meter=$('#fuelBar')
      const trolley=manualTrolley(p.car)
      setHidden(meter,!displayFuel&&!trolley)
      if(trolley){
        txt('#fuelBar',!p.car.wireContact?'Нет питания':p.car.wireRaise?'Подъём штанг':'Подключён')
        meter.classList.toggle('low',!p.car.wireContact||p.car.wireRaise>0)
      }else if(displayFuel){
        const litres=level(p.car),leak=p.car.tankDamage>0
        txt('#fuelBar',litres>0?(leak?'Течь · ':'Бак · ')+Math.ceil(litres)+' л':'Резерв')
        meter.classList.toggle('low',leak||litres<tank(p.car)*.12)
      }
      txt('#speed span',Math.round(Math.abs(p.passenger?.speed??p.speed)*3.6)+'')
      const showHealth=!p.boat&&!p.scooter&&!p.rail&&!car.netRide
      setHidden($('#speed i'),!showHealth)
      if(showHealth)$('#speed i').style.transform='scaleX('+car.hp/100+')'
      txt('#speed small',p.scooter&&p.scooter.speed<-.12?' км/ч · назад':p.car&&p.car.speed<-.12?' км/ч · R':' км/ч')
    }
    this.root.classList.toggle('isDriving',!!car)
    this.root.classList.toggle('afloat',!!p.boat)
    this.root.classList.toggle('twoWheels',!!(p.scooter||p.boat))
    this.root.classList.toggle('inCabin',!!g.inCabin)
    this.root.classList.toggle('inTaxi',!!g.hire?.paid)
    this.root.classList.toggle('onRide',!!(p.passenger&&g.inCabin))
    this.root.classList.toggle('busFare',!!(p.passenger&&!g.inCabin))
    this.root.classList.toggle('byRail',!!p.rail)
    setHidden($('#radar'),!!g.room)
    this.root.classList.toggle('indoors',!!g.room)
    if(!g.room&&(this.radarOwner!==p||!this.radarAt||g.t>this.radarAt||this.radarAt>g.t+1)){
      this.radarOwner=p
      this.radarAt=g.t+(g.mobile?.084:.052)
      this.mapView.radar($('#radar canvas'),g)
      const turn=$('#turn'),cue=guidance(g)
      setHidden(turn,!cue)
      if(cue){
        const {key,meters}=cue
        if(turn.dataset.key!==key){
          turn.dataset.key=key
          const path=key==='around'?'M5 21V10a7 7 0 0 1 14 0v8m-4-4 4 4 4-4':
            key==='arrival'?'M5 22V3h14l-3 5 3 5H5':
            key.endsWith('Slight')?'M6 21v-6L18 3m-8 0h8v8':'M5 21v-8a5 5 0 0 1 5-5h11m-5-5 5 5-5 5'
          turn.querySelector('path').setAttribute('d',path)
        }
        txt('#turn b',Math.max(1,Math.round(meters/(meters>36?5:1))*(meters>36?5:1))+' м')
      }
      const location=g.world.location(p.x,p.z)
      txt('#street',location.street+(location.city!=='Йошкар-Ола'?' · '+location.city:''))
    }
    if(g.room)txt('#street',g.tenant.name)
    const mark=$('#bearing')
    const enemy=!exit&&g.enemies.reduce((prev,e)=>e.hp>0&&(!prev||dist(p,e)<dist(p,prev))?e:prev,null)
    const to=exit?.point||g.waterTarget||p.shoreHint||enemy||g.vehicleTurn||(g.room?.home?g.room.home.guide(p,!!g.goal).point:
      g.room?.balcony&&Math.abs(p.ground)>g.room.balcony.rise-.05?g.room.balcony.upstairs||g.room.balcony.piano:
      g.room?closestTill(g)||g.room.station?.guide?.point||(g.goal&&!g.atMissionShop&&!g.room.suite?g.room.exit:g.room.counter):journeyBearing(g))
    const gap=exit?exit.gap:to?dist(p,to):0
    const behind=enemy&&Math.abs(wrap(bearing(p,enemy)-g.cameraYaw))>1.63
    setHidden(mark,!!(g.graphics.examining||life.inspection||p.terrace||g.room?.terraces&&!exit||g.raid)||!to||gap<(exit?exit.near:p.shoreHint ? .72 : enemy?behind?.12:1.4:g.room?1.8:2.6))
    if(!mark.hidden){
      const at=g.graphics.project(to,g.room?1.4:enemy?1.986:2.34)
      const off=!at.visible||at.x<30||at.x>innerWidth-30||at.y<64||at.y>innerHeight-30
      // The exit marker otherwise covers an officer's face and upper body
      // as they come through that same door. Keep off-screen guidance.
      if(!off&&g.room?.responders?.some(n=>{
        if(n.hp<=0)return false
        const face=g.graphics.project({x:n.x,z:n.z,ground:n.ground},1.58-(n.crouch||0)*.51)
        return face.visible&&Math.abs(at.x-face.x)<42&&Math.abs(at.y-face.y)<56
      }))mark.hidden=true
      mark.classList.toggle('edge',off)
      mark.classList.toggle('enemy',!!enemy)
      if(off){
        const angle=wrap(bearing(p,to)-g.cameraYaw)
        const side=Math.abs(angle)<.1?(at.x-innerWidth/2>0?1:-1):Math.sign(angle)
        const r=Math.min(1,Math.abs(angle)*1.75)
        at.x=innerWidth*.5+side*r*(innerWidth*.5-35)
        at.y=innerHeight*(.54-Math.cos(angle)*.095)
        mark.style.setProperty('--angle',angle+'rad')
      }
      if(this.corners)for(const r of this.corners){
        if(!r.width||at.x+25<r.left||at.x-25>r.right||at.y-53>r.bottom||at.y<=r.top)continue
        if(!off&&!enemy&&gap<18)mark.hidden=true
        else if(r.top<innerHeight*.45)at.y=Math.min(innerHeight-24,r.bottom+57)
        else at.y=Math.max(65,r.top-3)
      }
      mark.style.left=at.x+'px';mark.style.top=at.y+'px'
      txt('#bearing b',meters(gap))
    }
    setHidden($('#subtitle'),!g.subtitle)
    if(g.subtitle)txt('#subtitle',g.subtitle.speaker+' · '+g.subtitle.text)
  }
}
