import {inFullscreen,screenLabel} from './fullscreen.js'
import {keepPoint} from './storage.js'
import {taskView,followTask} from './blues/task-view.js'
import {openNetwork} from './blues/network.js'
import {venueHours,waitingBlocked} from './geo/opening-hours.js'
import {saveNow,loadPoints} from './save-points.js'
import {ridePhone} from './ride-phone.js'
import {pocket,packed} from './indoors/refreshment.js'
import {cargo} from './story/errands.js'
import {equipmentAction,toggleEquipment} from './equipment.js'
import {browseRetail} from './indoors/retail-desk.js'
import {localGoods} from './indoors/goods.js'
import {openParcels} from './indoors/parcel-orders.js'
import {motorTitle,useMotor} from './motor-stock.js'
import {openMotor} from './motor-shop.js'
import {pumpPanel} from './pump-panel.js'
import {localFeed} from './street-feed.js'
import {transitBoard} from './transit-board.js'
import {hirePhone} from './hire-phone.js'
import {cabPhone} from './cab-phone.js'
import {salon} from './salon.js'
import {atSalon} from './barber.js'
import {leftInRoom} from './stay.js'
import {wakeup} from './wakeup.js'
import {playPiano} from './ivory.js'
import {moviePrice} from './matinee.js'
import {atDrama,admission} from './show.js'
import {fittingRoom} from './fitting.js'
import {slotsFor} from './wardrobe.js'
import {motorPool} from './motor-pool.js'
import {stations,tracks} from './broadcast.js'
import {dist} from './geo/index.js'
import {categories} from './dispatch/index.js'
import {driverBeats,driverChapters,phones} from './story/driver.js'
import {readyEvidence} from './story/evidence.js'
import {shortDate} from './calendar.js'
import {Hud,rub,clockText,meters} from './hud.js'
import {panel,displaySettings,about} from './panel.js'
import {ammoLabel,canSelect} from './arms-picker.js'
import {weapons,isGun} from './activities.js'
import {venue} from './indoors/venues.js'
import {offersButton,openOffers,foodBagButton,openPocket,openStreetOffers} from './indoors/counter-offers.js'
import {competition} from './photo-club.js'
import {notebook,notebookStatus} from './station-notebook.js'
import {filled} from './postcards.js'
import {$,escape,icon} from './icons.js'
import './phone.css'

const apps=[
  ['nav','Карты','#329573'],['camera','Камера','#3b414d'],['gallery','Снимки','#8a59aa'],
  ['flag','Задания','#db6b29'],['message','Улица','#2c76be'],['bank','Банк','#128678'],
  ['car','Гараж','#cb3936'],['shop','Мои заказы','#9261ac'],['radio','Радио','#7e56b3']
]
const action=(id,key,title,detail='',disabled=false)=>
  '<button class="item" data-btn="'+id+'" '+(disabled?'disabled':'')+'>'+icon(key)+'<span>'+escape(title)+'</span>'+(detail?'<small>'+escape(detail)+'</small>':'')+'</button>'
function activeStory(g){
  const t=taskView(g)
  return '<article class="job"><h3>'+escape(t.label)+(t.title!==t.label?' · '+escape(t.title):'')+'</h3>'+
    '<p>'+escape(t.step)+'</p>'+(t.paused?'<p class="route-title">'+escape(t.paused)+'</p>':'')+
    (t.pin?'<p>Навигатор · '+escape(g.pin.label||'Своя метка')+'</p>':'')+'</article>'
}
const storyText=g=>g.blues?activeStory(g):'<article class="job"><h3>'+escape(g.chapter)+' · '+escape(g.title)+'</h3>'+
  (g.free||g.wedding||g.campaign.done?'':'<p class="route-title">'+escape(g.campaign.missionTitle)+' · '+g.campaign.mission+' / '+g.campaign.missions+'</p>')+'<p>'+escape(g.goal?.label||g.campaign.ending||'Выберите заказ')+'</p></article>'
const bind=(id,fn)=>{const a=$('[data-btn="'+id+'"]');if(a)a.onclick=fn}
export class UI extends Hud{
  layer=$('#dialogs')
  open(key){
    const g=this.g
    if(!g.started||g.photo||this.editing)return false
    if((g.drone||g.player.pullUp||g.dialogue||g.raid||g.cinema)&&key!=='pause')return false
    this.cleanup?.();this.cleanup=null
    $('#hint').hidden=true
    ridePhone(this,key)
    g.menu=key;g.input.release()
    g.sound.fx('click')
    this.layer.hidden=false
    this.layer.replaceChildren()
    return true
  }
  close(){
    this.cleanup?.();this.cleanup=null
    this.layer.replaceChildren();this.layer.hidden=true
    const g=this.g;g.menu=null;ridePhone(this,null)
    g.input.clear()
    g.input.capture?.()
    if(g.dialogue){g.sound.speak(g.dialogue);g.lineStart=g.t}
    g.save()
  }
  departures(platform){transitBoard(this,platform)}
  pump(station){pumpPanel(this,station)}
  pause(){
    const g=this.g
    if(!this.open('pause'))return
    g.sound.stopVoice();g.save()
    if(g.net){
      panel(this.layer,'Red City Online','<p class="note">Игра продолжается в меню. Вас могут ранить, а такси продолжит поездку.</p>'+
        action('resume','play','Вернуться в игру')+
        (!g.mobile?action('screenmode',inFullscreen()?'collapse':'expand',screenLabel(),'Alt + Enter'):'')+
        action('territories','flag','Захват районов')+action('ranking','people','Игроки и респект',g.mobile?'':'B')+
        action('online-chat','chat','Чат',g.mobile?'':'Y')+action('settings','settings','Настройки')+
        action('help','help','Управление')+action('title','home','Выйти из онлайна'),()=>this.close())
      bind('resume',()=>this.close())
      bind('screenmode',g.full)
      bind('territories',()=>g.net.ui.board('zones'))
      bind('ranking',()=>g.net.ui.board('rank'))
      bind('online-chat',()=>g.net.ui.chat())
      bind('settings',()=>displaySettings(this.layer,g.adjust,()=>this.pause(),g.full))
      bind('help',()=>this.help())
      bind('title',()=>g.net.leave())
      return
    }
    panel(this.layer,'Пауза',action('resume','play','Продолжить')+
      (!g.mobile?action('screenmode',inFullscreen()?'collapse':'expand',screenLabel(),'Alt + Enter'):'')+
      action('store','hard-drive','Сохранить сейчас',g.failedSave?'Проверьте хранилище':g.room?.suite||g.runs[g.phase]?.interior?g.tenant?.name:g.world.location(g.location.x,g.location.z).street)+
      action('load-point','undo','Загрузить игру')+
      (!g.player.pullUp&&!g.dialogue&&!g.raid&&!g.cinema? action('map','map','Карта','M')+action('jobs','flag','Задания','J'):'')+
      action('settings','settings','Настройки')+action('help','help','Управление')+
      (g.mobile&&!g.player.pullUp&&!g.dialogue&&!g.raid&&!g.cinema? action('edit','hand','Расположение кнопок'):'')+
      (g.player.pullUp?action('dropBar','feet','Спрыгнуть с турника'):g.cinema?action('endFilm','exit','Выйти из кинозала'):action('retry','refresh','Вернуться к контрольной точке'))+
      (!g.free?action('restart','undo','Начать историю заново'):'')+action('title','home','Главное меню')+action('about','info','Об игре'),()=>this.close())
    bind('resume',()=>this.close())
    bind('screenmode',g.full)
    $('[data-btn="screenmode"]')?.setAttribute('aria-keyshortcuts','Alt+Enter')
    bind('store',()=>saveNow(g,$('[data-btn=store]')))
    bind('load-point',()=>loadPoints(this,action))
    bind('settings',()=>displaySettings(this.layer,g.adjust,()=>this.pause(),g.full))
    bind('help',()=>this.help())
    bind('edit',()=>this.edit())
    bind('restart',()=>{
      const title=g.wedding?'Горько!':'Кокшага Блюз'
      panel(this.layer,'Начать заново?', '<p class="note">Сохранение «'+title+'» будет перезаписано. Прогресс в других режимах останется.</p>'+
        action('keep','back','Отмена')+action('reset','undo','Начать с первой главы'),()=>this.pause())
      bind('keep',()=>this.pause())
      bind('reset',()=>{this.close();delete g.runs[g.phase];g.load(false,g.runs,g.wedding)})
    })
    bind('title',()=>{g.save();location.reload()})
    bind('dropBar',()=>{this.close();g.ride()})
    bind('endFilm',()=>{this.close();g.action()})
    bind('retry',()=>{this.close();g.recover()})
    bind('about',()=>about(this.layer,()=>this.pause()))
    bind('map',()=>this.map());bind('jobs',()=>this.jobs())
  }
  help(){
    const touch=this.g.mobile
    const items=touch?[
      ['На двух колёсах','Тяните стик вперёд для разгона, в стороны для поворота, назад для торможения. Чтобы пятиться, после остановки снова потяните стик назад или удерживайте «Назад». На асфальте самокат разгоняется до 32 км/ч. На грунте он медленнее, в дождь тормозите заранее.'],
      ['Движение','Кнопка с глазом переключает вид от первого или третьего лица. Тяните левый стик. У края круга герой побежит. Водите другим пальцем по свободному месту справа, чтобы менять обзор.'],
      ['Машина','Рядом с дверью появится кнопка машины. Удерживайте «Газ», чтобы разогнаться. «Тормоз» останавливает машину. Отпустите педаль и удерживайте «R · Назад». В настройках «Задний ход отдельно» можно выбрать отдельную R или совмещённую педаль. Для резкого разворота зажмите «Ручник». Значок глаза переключает вид из салона. Схема руля меняется в настройках.'],
      ['Бой','«Удар» работает с кулаками, ножом и '+(this.g.blues?'гаечным ключом':'битой')+'. Для гранаты выберите «Прицел» и нажмите «Бросок». С огнестрельным оружием «Прицел» помогает повернуться к сопернику. Нажмите «Огонь» и ведите палец по этой кнопке, чтобы поправить прицел.'],
      ['Рюкзак','Коснитесь рюкзака вверху, чтобы открыть вещи. Удерживайте и ведите палец к нужному сектору для быстрого выбора.'],
      ['Оружие','Касание счётчика патронов перезаряжает оружие. Круговые стрелки меняют оружие по порядку. Для быстрого выбора зажмите их, проведите пальцем к нужному оружию и отпустите. Верните палец на кнопку для отмены.'],
      ['Защита','В рукопашной удерживайте щит для блока и ударьте сразу после атаки соперника. Во время боя прыжок превращается в уклонение. Кнопка «Укрытие» пригибает героя, «Прицел» поднимает из-за укрытия.'],
      ['Отдых','На карте выберите «Досуг». Подойдите к синему катамарану у правого трапа. Стрелка возврата завершает прогулку. На пляже зайдите в воду и тяните стик к краю для быстрого плавания.'],
      ['Поездки','Коснитесь радара и выберите точку. Машину можно вызвать из «Гаража» в телефоне.']
    ]:[
      ['WASD, Shift, пробел','Идти, бежать, прыгнуть. V переключает вид пешком и в транспорте. Двигайте мышью для обзора. L освобождает курсор и возвращает управление камерой.'],
      ['E, F, H, V','Действие или реплика, посадка и выход, гудок. В машине WASD управляют рулём и педалями, пробел — ручником. V переключает вид из салона. В настройках «Задний ход на R» оставляет S только для торможения. Остановитесь, отпустите S и удерживайте R.'],
      ['На двух колёсах','Тормозите клавишей S. Чтобы пятиться, после остановки отпустите S и снова зажмите её. Если включён «Задний ход на R», удерживайте R.'],
      ['Отдых на воде','Найдите прокат через «Досуг» на карте. E — сесть или начать гонку, W и S — педали, A и D — руль, V — обзор, F — причал. Для быстрого плавания на пляже зажмите Shift.'],
      ['T, P, M, J','Телефон, камера, карта, задания. Снимок — E, выход из камеры — Esc.'],
      ['I','Рюкзак. Зажмите I и выберите мышью одежду, еду или снаряжение.'],
      ['Q, 1–9, 0, R','Смена оружия, выбор слота, перезарядка. Для быстрого выбора зажмите Tab, поведите мышь и отпустите Tab. ПКМ — прицел, ЛКМ или Ctrl — удар, выстрел или бросок гранаты. Если освободили курсор, верните обзор клавишей L.'],
      ['ПКМ, пробел, C','В драке удерживайте ПКМ для блока. После блока нанесите контрудар. В бою пробел — уклонение. C — пригнуться за машиной, ПКМ — приподняться для выстрела.'],
      ['Esc, Alt + Enter',(this.g.net?'Esc открывает меню. Игра продолжается.':'Esc ставит игру на паузу.')+' Alt + Enter включает и выключает полный экран. В сценах E продолжает диалог, R повторяет фразу, цифры выбирают ответ.']
    ]
    items.splice(1,0,['Паркур','Подойдите к ограде или стоящей машине. Двигайтесь к ней и '+(touch?'нажмите «Барьер» или «Залезть» справа':'нажмите пробел')+'. Чтобы достать до крыши, подгоните машину боком к стене, заберитесь на неё и прыгните ещё раз в сторону края. Можно опереться и на низкий козырёк.'])
    items.push(['Общественный транспорт',touch?
      'Войдите на остановке через кнопку с ценой билета. У передней двери «Стоп» просит водителя замедлиться. «Угнать» позволяет занять место водителя. Подождите, пока выйдут пассажиры.':
      'На остановке E или F оплачивают проезд. У передней двери G останавливает автобус или троллейбус. Когда он остановится, G позволяет занять место водителя. Дождитесь высадки пассажиров.'])
    items.splice(touch?5:6,0,['Находки','Подойдите к оружию и нажмите '+(touch?'кнопку с его названием':'E')+
      '. Патроны и пачки денег со знаком ₽ герой подбирает сам. В рюкзаке можно пополнить боезапас огнестрельного оружия.'],
      ['Метки прицела','Красный прицел отмечает соперника. Жёлтый крест показывает преграду перед стволом. Голубой перечёркнутый круг предупреждает, что под ударом человек, который вам не угрожает.'])
    panel(this.layer,'Управление',items.map(([a,b])=>'<article class="job"><h3>'+a+'</h3><p>'+b+'</p></article>').join(''),()=>this.pause())
  }
  hire(spot){hirePhone(this,spot,{review:!!spot})}
  map(spot,forHire=false){
    const g=this.g
    if(g.room)return g.hint('Сначала выйдите на улицу')
    if(!this.open('map'))return
    const state={spot,net:g.net,awaitRail:g.awaitRail,player:g.player,money:g.money,cameraYaw:g.cameraYaw,life:g.life,car:g.car,goal:g.chase?{x:g.guidance.x,z:g.guidance.z,label:g.goal.label}:g.guidance,chase:g.chase,enemies:g.enemies,get pin(){return g.pin},get route(){return g.route},free:g.canTravel,
      day:g.day,minutes:g.minutes,practiceDay:g.practiceDay,practiceBest:g.practiceBest}
    this.cleanup=this.mapView.open(this.layer,state,{close:()=>forHire?this.hire():this.close(),
      forHire,hire:!g.hire&&!g.player.car&&!g.player.passenger&&!g.player.scooter&&!g.player.rail?point=>this.hire(point):null,
      read:card=>this.monument(card,true),
      pin:point=>{g.pin=point;g.plan();g.hint(point?'Маршрут построен':'Метка снята')},travel:q=>{this.radarAt=0;g.travel(q)}})
  }
  monument(card,fromMap=false){
    if(!card||!this.open('monument'))return
    const location=this.g.world.location(card.x,card.z)
    panel(this.layer,card.name,'<article class="rc-history"><small>'+icon('map-pin',15)+
      escape(location.street||location.city)+'</small><p>'+escape(card.text)+'</p>'+
      '<a href="'+escape(card.url)+'" target="_blank" rel="noopener noreferrer">'+icon('storylog',18)+
      escape(card.source)+'</a></article>'+action('onMap','map',fromMap?'Вернуться к карте':'На карте'),()=>this.close())
    bind('onMap',()=>this.map({label:card.name,point:card,type:card.type}))
  }
  closed(d,t,mode,info){
    if(!this.open('closed'))return
    const g=this.g,reason=waitingBlocked(g)
    const mins=Math.ceil(info.wait)
    const duration=(mins>=60?Math.floor(mins/60)+' ч ':'')+(mins%60?mins%60+' мин':'')
    panel(this.layer,t.name,'<article class="job"><h3>Сейчас закрыто</h3><p>'+
      escape(info.label)+'</p><p>'+escape(shortDate(g.day))+' · '+clockText(g.minutes)+'</p></article>'+
      action('untilOpen','time','Дождаться открытия',reason||duration,!!reason)+
      action('stayHere','back','Остаться здесь'),()=>this.close())
    bind('untilOpen',()=>{this.close();g.visit(d,t,mode,true)})
    bind('stayHere',()=>this.close())
  }
  directory(d){
    if(!this.open('directory'))return
    const g=this.g
    const hall=d.arcadeEntry?action('gallery','door',d.arcadeEntry.name+' · Галерея',venueHours(d.arcadeEntry,g).label):''
    panel(this.layer,d.b.addr||'Общий вход',hall+d.tenants.map((t,i)=>action('room'+i,'door',t.name,g.goal?.venue===t.name?'Цель':venueHours(t,g).label)).join(''),()=>this.close())
    if(hall)bind('gallery',()=>{this.close();g.visit(d,d.arcadeEntry)})
    d.tenants.forEach((t,i)=>bind('room'+i,()=>{this.close();g.visit(d,t)}))
  }
  insideDirectory(food=false){
    const g=this.g
    const all=g.room?.directory
    if(!all?.length||g.lobby)return
    const units=all.filter(u=>!food||['cafe','bar','bakery'].includes(venue(u.tenant).category))
      .sort((a,b)=>a.tenant.name.localeCompare(b.tenant.name,'ru'))
    if(!units.length||!this.open('directory'))return
    const title=food?'Фуд-корт':g.tenant.name+' · '+units.length
    panel(this.layer,title,units.map(({tenant:t},i)=>action('unit'+i,'door',t.name,venueHours(t,g).label)).join(''),()=>this.close())
    units.forEach((unit,i)=>bind('unit'+i,()=>{this.close();g.visit(unit.door,unit.tenant,'unit')}))
  }
  exits(){
    const g=this.g,to=g.otherExit
    if(!to||!this.open('exits'))return
    const doors=[g.door,to]
    panel(this.layer,'Куда выйти?',doors.map((d,i)=>action('exit'+i,'exit',d.exitLabel,i?'':'Входили здесь')).join(''),()=>this.close())
    doors.forEach((d,i)=>bind('exit'+i,()=>{this.close();g.leave(true,false,d)}))
  }
  piano(){playPiano(this)}
  streetFood(d){return openStreetOffers(this,d)}
  alarm(){wakeup(this)}
  counter(station){
    if(station?.station&&this.g.room?.objects?.includes(station))return openOffers(this,station)
    if(!this.open('counter'))return
    const g=this.g,t=g.tenant,o=venue(t)
    if(t.type==='residential'){
      const floors=Array.from({length:t.levels},(_,i)=>'<button data-floor="'+(i+1)+'" '+(t.floor===i+1?'disabled':'')+'>'+(i+1)+'</button>')
      panel(this.layer,g.door.b.addr||t.name,'<p class="note">Лифт · Этаж '+t.floor+'</p><div class="floors">'+floors.join('')+'</div>',()=>this.close())
      this.layer.querySelectorAll('[data-floor]').forEach(b=>b.onclick=()=>{this.close();g.floor(+b.dataset.floor)})
      return
    }
    const goods=localGoods(t)
    panel(this.layer,t.name,'<div class="job"><h3>'+escape(o.label)+'</h3><p>Наличными '+rub(g.money)+'</p></div>'+
      (g.room?.mirror&&slotsFor(t).length?action('fit','bag','Примерить одежду','Зеркало'):'')+
      offersButton(g,action)+
      (atSalon(g)?action('barber','user','Стрижка и борода','К зеркалу'):
        o.category==='hotel'?action('buy','door',leftInRoom(g)>0?'Вернуться в номер':'Номер на сутки',
        leftInRoom(g)>0?'До '+clockText((g.minutes+leftInRoom(g))%1440):rub(o.price)):
        g.room?.screen?action('buy','play','«'+g.room.screen.title+'» · 36 с',moviePrice(g)?rub(moviePrice(g)):'Билет куплен'):
        atDrama(g)?action('buy','shop','Спектакль «По счётчику»',admission(g)?rub(admission(g)):'Билет куплен'):
        o.label==='Выдача заказов'?action('buy','shop','Выдача заказов'):
        motorTitle(t)?action('buy','car',motorTitle(t)):
        goods.length?action('retail','shop','Каталог товаров','В наличии · '+goods.length):
        offersButton(g,action)&&['produce','deli','cafe','pharmacy','grocery','drinks','bar','dairy','bakery'].includes(o.category)?'':
        action('buy',o.category==='bank'?'bank':'shop',o.action,o.price?rub(o.price):''))+
      (o.loot&&!g.emptyTill&&g.highest?'<p class="note">'+(g.mobile?'Чтобы потребовать деньги, выберите оружие и наведите прицел на человека в зале.':'Выберите оружие. Удерживайте ПКМ, наведите на человека в зале и нажмите E.')+'</p>':'')+
      (g.room?.directory?.length&&!g.lobby?action('directory','door','Список заведений',g.room.directory.length):'')+
      action('leave','exit',g.lobby?'Вернуться в общий зал':g.otherExit?'Выбрать выход':'На улицу'),()=>this.close())
    bind('directory',()=>{this.close();this.insideDirectory()})
    bind('fit',()=>fittingRoom(this,true))
    bind('offers',()=>openOffers(this))
    bind('retail',()=>browseRetail(this))
    bind('barber',()=>salon(this,$('[data-btn=barber]')))
    bind('buy',()=>{if(o.label==='Выдача заказов')return openParcels(this,g.door,t);if(motorTitle(t))return openMotor(this);this.close();g.transaction()})
    bind('leave',()=>{if(g.otherExit)return this.exits();this.close();g.leave()})
  }
  jobs(){
    if(this.g.net){
      if(this.g.menu)this.close()
      return this.g.net.ui.board('zones')
    }
    if(!this.open('jobs'))return
    const g=this.g
    const pending=readyEvidence(g.evidence)
    const slots=[['story','Кокшага Блюз','car'],['wedding','Горько!','camera'],['explore','Свободная игра','compass']]
      .filter(([id])=>id!==g.phase)
    const free=()=>!g.life.wanted&&!g.life.inspection&&!g.room&&!g.enemies.length&&!g.player.passenger
    const task=g.blues&&taskView(g)
    panel(this.layer,'Задания',storyText(g)+
      (task.side?action('toMain','undo',task.cancel,task.blocked||'Отменить дополнительное задание',!!task.blocked):'')+
      (task.route?action('toGoal','nav',task.follow,task.blocked||(task.pin?'Убрать метку и вернуть маршрут':'Показать маршрут'),!!task.blocked):'')+
      (g.blues?action('recap','notes','Дневник Макса','Решения и новости'):'')+
      (g.blues&&g.campaign.done&&!g.campaign.questId?action('plus','play','Новая игра +','Сохранить награды и купе'):'')+
      (g.blues?action('network','phone','Кокшафон','Люди, дела и районы'):'')+
      (g.free&&!g.campaign.questId?action('taxi','car','Такси 12',g.cabJob?'Текущая поездка':'Выйти на линию')+action('orders','notes','Заказы в городе',g.completeJobs.length+' / '+g.jobs.length):'')+
      (g.findsPhones?action('callLog','phone','Найденные телефоны',pending?'Сверить улики · '+pending:g.campaign.thread):'')+
      action('nav','map','Открыть карту','',!!g.room)+
      (g.side?action('cancel','close','Отложить заказ'):'')+
      '<p class="note">Другие режимы · У каждого своё сохранение.</p>'+
      slots.map(([id,label,ico])=>action(id,ico,label,g.runs[id]?'Продолжить':'Начать')).join(''),()=>this.close())
    bind('toMain',()=>followTask(this,true))
    bind('toGoal',()=>followTask(this))
    bind('nav',()=>this.map())
    bind('recap',()=>this.recap())
    bind('plus',()=>{
      if(!free())return g.hint('Сначала выйдите на улицу и уйдите от погони')
      panel(this.layer,'Новая игра +','<p class="note">Вы начнёте историю с первой главы. Сохранятся награды, купе и открытая раскраска дрона. Текущее прохождение будет доступно через загрузку точки «До загрузки».</p>'+
        action('back','back','Отмена')+action('standard','play','Обычная осень')+
        action('crisis','money','Кризис','Выплаты за задания −30%')+
        action('hardcore','siren','Опасные улицы','Входящий урон +35%'),()=>this.jobs())
      bind('back',()=>this.jobs())
      for(const mode of ['standard','crisis','hardcore'])bind(mode,async()=>{
        const btn=this.layer.querySelector('[data-btn="'+mode+'"]')
        if(!btn||btn.disabled)return
        btn.disabled=true
        const menu=btn.parentNode
        if(!await keepPoint('story','before',g.runs.story)){
          btn.disabled=false
          return g.hint('Не удалось сохранить копию прохождения')
        }
        if(!menu.isConnected||!btn.isConnected)return
        this.close();g.newSeason(mode)
      })
    })
    bind('orders',()=>this.orders())
    bind('taxi',()=>g.hire?this.hire():cabPhone(this))
    bind('network',()=>openNetwork(this,g))
    bind('callLog',()=>this.calls())
    bind('cancel',()=>{
      if(g.cabJob&&g.player.car&&Math.abs(g.player.car.speed)>.61)return g.hint('Сначала остановитесь для высадки')
      if(!free())return g.hint('Завершите действие и выйдите на улицу')
      g.setSide(null);this.close()
    })
    for(const [id] of slots)bind(id,()=>{
      if(!free())return g.hint('Закончите текущее действие и выйдите на улицу')
      this.close();g.load(id==='explore',g.runs,id==='wedding');g.hint(g.title)
    })
  }
  recap(){
    const g=this.g,b=g.blues
    if(!b||!this.open('recap'))return
    const items=b.news||[]
    const ending=g.campaign.ending
    panel(this.layer,'Дневник Макса',storyText(g)+
      (ending?'<article class="job"><h3>'+escape(ending)+'</h3><p>'+escape(g.campaign.epilogue)+'</p></article>':'')+
      '<article class="job">'+b.chapter_recap_log.slice().reverse().map(t=>'<p>'+escape(t)+'</p>').join('')+'</article>'+
      items.map((n,i)=>action('bulletin'+i,'radio',n.text,'Послушать')).join('')+action('back','back','К заданиям'),()=>this.jobs())
    items.forEach((n,i)=>bind('bulletin'+i,()=>{this.close();g.line(null,n)}))
    bind('back',()=>this.jobs())
  }
  orders(filter=0){
    if(!this.open('orders'))return
    const g=this.g
    const types=['Все',...categories,'Поездки']
    const list=g.jobs.map((j,i)=>({i,j,d:dist(g.location,j.goals[0])}))
      .filter(({j})=>!filter||types[filter]===(j.category||'Поездки'))
      .sort((a,b)=>Number(b.i===g.side?.index)-Number(a.i===g.side?.index)||
        Number(g.completeJobs.includes(a.i))-Number(g.completeJobs.includes(b.i))||a.d-b.d)
    panel(this.layer,'Заказы по расстоянию',
      '<div class="order-types">'+types.map((n,i)=>'<button data-btn="type'+i+'" aria-pressed="'+(i===filter)+'">'+n+'</button>').join('')+'</div>'+
      list.map(({j,i,d})=>action('job'+i,g.side?.index===i?'play':g.completeJobs.includes(i)?'check':'flag',j.title,meters(d)+' · '+rub(j.pay))).join(''),()=>this.jobs())
    types.forEach((v,i)=>bind('type'+i,()=>this.orders(i)))
    for(const {j:job,i} of list)bind('job'+i,()=>{
      panel(this.layer,job.title,'<article class="job"><h3>'+escape(job.category||'Поездки')+' · '+rub(job.pay)+'</h3><p>'+escape(job.brief)+'</p></article>'+
        job.goals.map(q=>'<p class="note">'+escape(q.label)+'</p>').join('')+action('take','play',g.side?.index===i?'Продолжить':'Взять заказ'),()=>this.orders(filter))
      bind('take',()=>{
        if(g.room||g.life.wanted||g.life.inspection||g.enemies.length||g.player.passenger)return g.hint('Выйдите на улицу и снимите розыск')
        if(g.cabJob)return g.hint('Сначала завершите текущую поездку')
        g.setSide(i)
        this.close();g.hint(g.goal.label)
      })
    })
  }
  calls(id=this.g.campaign.phone){
    const g=this.g,line=phones[id],{choices}=g.campaign
    const history=[]
    for(const b of driverBeats){
      if(b.id===g.goal?.id)break
      if(!b.remote||(b.requires&&choices[b.requires[0]]!==b.requires[1]))continue
      if(driverChapters[b.number-1].phone===id)history.push(b)
    }
    const calls=history.slice(-24).reverse()
    const pending=readyEvidence(g.evidence)
    this.app('Связь · '+line.title,
      '<div class="handsets">'+phones.map(h=>'<button aria-label="'+h.title+'" data-btn="call'+h.id+'" style="color:'+h.color+'" aria-pressed="'+(h===line)+'">'+icon('phone',24)+'</button>').join('')+'</div>'+
      (g.evidence?action('evidence','scan','Улики',pending?'Сверить · '+pending:'Снимков · '+g.evidence.found.size):'')+
      '<article class="job"><h3 style="color:'+line.color+'">'+line.contact+(g.campaign.phone===id?' · на связи':'')+'</h3><p>'+escape(line.description)+'</p></article>'+
      (g.campaign.phone===id?storyText(g):'')+
      (calls.length?'<p class="note">Последние звонки</p>'+calls.map((b,i)=>action('listen'+i,'volume',b.text,b.speaker)).join(''):'<p class="note">Пока звонков нет</p>'))
    phones.forEach(h=>bind('call'+h.id,()=>this.calls(h.id)))
    bind('evidence',async e=>{
      const source=e.currentTarget
      try{
        const {evidenceList}=await import('./evidence-app.js')
        if(source.isConnected)evidenceList(this,id)
      }catch{if(source.isConnected)g.hint('Не удалось открыть снимки. Попробуйте ещё раз.')}
    })
    calls.forEach((b,i)=>bind('listen'+i,()=>g.sound.speak(b)))
    this.cleanup=()=>g.sound.stopVoice()
  }
  phone(){
    const g=this.g
    if(g.blues)return openNetwork(this,g)
    if(!this.open('phone'))return
    const callbacks=[()=>this.map(),()=>{this.close();g.openCamera()},()=>this.album(),()=>this.jobs(),()=>this.feed(),()=>this.bank(),()=>this.garage(),()=>openParcels(this),()=>this.radio()]
    const city=g.world.location(g.location.x,g.location.z).city
    const unread=g.posts.filter(a=>a.fresh).length
    const pending=readyEvidence(g.evidence)
    const badge=pending?' data-pairs="'+pending+'" aria-label="Четыре телефона. Пар улик для сверки — '+pending+'"':''
    this.layer.innerHTML='<section id="device"><header><b>12 · Марий Эл · '+shortDate(g.day)+'</b><div>'+icon('signal',16)+icon('battery',19)+'</div><button id="closePhone" aria-label="Закрыть телефон">'+icon('close',17)+'</button></header>'+
      '<div class="forecast taxi-access"><strong>'+clockText(g.minutes)+'</strong><span>'+icon(g.rain>.26?'rain':g.weather.cloud>.46?'cloud':'sky',20)+escape(city)+'</span><small>'+g.weather.label+'</small>'+'<button class="call-log cab-chip" data-btn="hire">'+icon('car',17)+(g.hire?'Моя поездка':'Вызвать такси')+'</button>'+(g.free&&!g.hire?'<button class="call-log" data-btn="taxi">'+icon('money',17)+'Работа в такси</button>':g.findsPhones?'<button class="call-log" data-btn="callLog"'+badge+'>'+icon('phone',17)+'Четыре телефона</button>':'')+'</div>'+
      '<div class="apps">'+apps.map(([s,name,bg],i)=>'<button data-btn="app'+i+'"><i class="local-app" style="background:'+bg+'">'+icon(s,26)+(i===4&&unread?'<em>'+unread+'</em>':'')+'</i>'+name+'</button>').join('')+'</div></section>'
    bind('hire',()=>this.hire())
    bind('callLog',()=>this.calls())
    bind('taxi',()=>g.hire?this.hire():cabPhone(this))
    $('#closePhone').onclick=()=>this.close()
    callbacks.forEach((fn,i)=>bind('app'+i,fn))
  }
  parcels(){openParcels(this)}
  app(title,html){
    if(!this.open('app'))return
    panel(this.layer,title,html+action('back','back','К приложениям'),()=>this.close())
    bind('back',()=>this.phone())
  }
  bank(){
    const g=this.g
    this.app('Банк','<article class="job"><h3>На счёте '+rub(g.bank)+'</h3><p>Наличные '+rub(g.money)+'</p></article>'+
      action('in','bank','Внести 500 ₽','',g.money<500)+action('out','money','Снять 500 ₽','',g.bank<500)+
      (g.fines.length?'<article class="job"><h3>Квитанции патруля</h3>'+g.fines.map(f=>
        '<p>'+shortDate(f.day)+' '+clockText(f.at)+' · '+escape(f.reason)+' · '+(f.amount?rub(f.amount):'Предупреждение')+'</p>').join('')+'</article>':''))
    for(const [id,n] of [['in',500],['out',-500]])bind(id,()=>{g.bank+=n;g.money-=n;g.sound.fx('cash');g.save();this.bank()})
  }
  garage(point){motorPool(this,point)}
  quickBag(id){
    if(id===0)return fittingRoom(this,false)
    if(id===1&&packed(this.g))return openPocket(this)
    this.bag(id===3?'arms':id===1?'food':'main')
  }
  bag(tab='main'){
    if(!this.open('bag'))return
    const g=this.g,hp=Math.ceil(g.player.hp),gear=[]
    const actions=foodBagButton(g,action)+
      (g.inventory['Вода']?action('drink','heart','Выпить воды','+12 здоровья',g.player.hp>=100):'')
    const gearButtons=[],other=[],snacks=new Set(pocket(g).map(q=>q.title))
    for(const [key,n] of Object.entries(g.inventory)){
      if(!(n>0)||key==='Вода'||snacks.has(key))continue
      const use=useMotor(g,key),device=equipmentAction(g,key)
      if(device){
        const id=gear.push(key)-1
        gearButtons.push(action('part'+id,device.art,key,device.label))
      }else if(use){
        const id=gear.push(key)-1
        gearButtons.push('<div class="gear-part">'+action('part'+id,'car',key+(n>1?' × '+n:''),use.label,!use.enabled)+
          (!use.enabled?'<small>'+escape(use.message)+'</small>':'')+'</div>')
      }else other.push('<li>'+escape(key)+(n>1?'<b>× '+n+'</b>':'')+'</li>')
    }
    const order=cargo(g.goal?.id)
    const items=(order?'<p class="note">По заданию · '+escape(order)+'</p>':'')+gearButtons.join('')+(other.length?'<ul class="gear-items">'+other.join('')+'</ul>':'')
    const arms=(g.highest?action('ammo','bag','По два магазина на каждый ствол',rub(400),g.money<400):'')+
      '<div class="gear-arms">'+weapons.map((w,i)=>g.owned[i]?action('w'+i,i===g.weapon?'check':'target',
        g.blues&&i===5?'Гаечный ключ':w.name,canSelect(g,i)?ammoLabel(g,i):'На улице',!canSelect(g,i)):'').join('')+'</div>'
    const tabButton=(key,title,symbol)=>'<button data-gear="'+key+'" aria-pressed="'+(key===tab)+'">'+icon(symbol,17)+title+'</button>'
    const head='<nav class="gear-tabs">'+tabButton('main','Вещи','bag')+tabButton('food','В дорогу','heart')+tabButton('arms','Снаряжение','target')+'</nav>'
    const body=tab==='arms'?arms:tab==='food'?actions||'<p class="note">Здесь будет еда и вода. В кафе или магазине выберите «С собой».</p>':
      action('closet','user','Гардероб','Сменить одежду')+actions+items+
      '<article class="job"><h3>Тайники со снаряжением · '+g.found.length+' / '+g.stashes.length+'</h3><p>Заглядывайте во дворы и скверы. Не всё видно с дороги.</p></article>'
    panel(this.layer,'Рюкзак',head+'<div class="gear-state"><span>'+icon('heart',15)+hp+' / 100</span><span>'+rub(g.money)+'</span></div>'+body,()=>this.close())
    this.layer.querySelector('.pane').classList.add('gear-menu')
    if(tab==='arms')this.layer.querySelector('[data-btn="w'+g.weapon+'"]')?.setAttribute('aria-current','true')
    for(const btn of this.layer.querySelectorAll('[data-gear]'))btn.onclick=()=>this.bag(btn.dataset.gear)
    gear.forEach((key,i)=>bind('part'+i,()=>{
      const message=toggleEquipment(g,key)
      if(message){
        this.close()
        g.hint(message,2600)
        return
      }
      const result=useMotor(g,key,true)
      if(!result)return
      this.close()
      g.hint(result.message,2600)
    }))
    bind('packed',()=>openPocket(this))
    bind('drink',()=>{
      if(!g.inventory['Вода']||g.player.hp>=100)return
      if(!--g.inventory['Вода'])delete g.inventory['Вода']
      g.player.hp=Math.min(100,g.player.hp+12)
      g.sound.fx('click');g.save();this.bag(tab)
    })
    bind('closet',()=>fittingRoom(this,false))
    weapons.forEach((_,i)=>bind('w'+i,()=>{this.close();g.switchTo(i)}))
    bind('ammo',()=>{
      if(!g.highest||g.money<400)return
      g.money-=400
      weapons.forEach((w,i)=>{if(isGun(i)&&g.owned[i])g.rounds[i]+=w.clip*2})
      g.save();g.sound.fx('cash');this.bag(tab)
    })
  }
  radio(){
    const g=this.g
    this.app(g.equipment?.stereo?'Радио · Наушники':'Радио в машине',stations.map((a,i)=>action('r'+i,g.sound.radio===i?'check':'radio',a,tracks[i])).join(''))
    for(let i=0;i<3;i++)bind('r'+i,()=>{g.settings.music=!!i;g.sound.radio=i;g.settings.station=i;g.adjust();this.radio()})
  }
  album(){
    const g=this.g
    this.app('Снимки',action('camera','camera','Открыть камеру')+
    action('press','flag',g.blues?'В объективе 12':'Между рейсами','Фотоконкурс · '+filled(g)+' / 12')+
    action('station-book','gallery','Путевые заметки',notebookStatus(g))+
    (g.photos.length?g.photos.map((a,i)=>'<article class="job"><img alt="Игровой снимок" src="'+escape(a.pic)+'"><p>'+escape(a.label)+' · '+clockText(a.at)+'</p>'+action('share'+i,'send','Поделиться в «Улице»')+'</article>').join(''):'<p class="note">Здесь хранятся восемь последних снимков.</p>'))
    bind('camera',()=>{this.close();g.openCamera()})
    bind('press',()=>competition(this))
    bind('station-book',()=>notebook(this))
    g.photos.forEach((a,i)=>bind('share'+i,()=>{g.post('Мой кадр · '+a.label);g.posts[0].photo=a.at;g.save();this.feed()}))
  }
  feed(){localFeed(this)}
}
