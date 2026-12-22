import {escape as esc,icon} from '../icons.js'
import {shortDate} from '../calendar.js'
import {taskView,followTask} from './task-view.js'
import {weapons} from '../activities.js'
import v from './data.json' with {type:'json'}
import {points} from './places.js'
import * as net from './network-play.js'
import './network.css'

const {gameplay_systems:systems,npc_schedules_and_contact_book:book,map_and_zones:zones}=v
const cash=m=>Math.floor(m).toLocaleString('ru')+' ₽'
const kk=m=>net.coins(m).toLocaleString('ru')+' КК'
const sum=(rub,coins)=>cash(rub)+(coins?' · '+kk(coins):'')
const distance=d=>d>=1000?(d/1000).toFixed(1).replace('.',',')+' км':Math.floor(d)+' м'
const zip=s=>s.replace(/[:;] /g,' · ').replace(/\s*\([^()]*\)$/,'')
const zoneName=id=>zones.find(z=>z.id===id)?.name||'За городом'
const factionName=id=>id==='fac_player'?'Ваш район':v.factions.find(f=>f.id===id)?.name||'Нейтральная территория'
const nameOf=id=>book.find(c=>c.char_id===id)?.name||'Неизвестный номер'
const device=id=>({
  wpn_wrench:'Гаечный ключ',key_basement_draft:'Черновик ключа от подвала',item_master_disk:'Мастер-диск',
  veh_motorboat_som_free_dock:'Лодка на причале'
})[id]||v.weapons_and_gadgets.find(e=>e.id===id)?.name||v.vehicles.find(e=>e.id===id)?.name||'Сюжетная находка'
const jobFor=s=>net.jobs.find(j=>j.robbery_target_ids?.includes(s.id))
const catJob=net.jobs.find(j=>j.type==='collectible_hunt')
const apps=[
  ['chat','mint'],['map','blue'],['bag','purple'],['battery','gold'],
  ['scan','blue'],['shop','red'],['bank','mint'],['radio','purple'],
  ['storylog','gold'],['siren','red'],['bell','blue'],['secret','purple'],
  ['rob','red'],['compass','mint'],['people','gold'],['car','blue']
].map(([icon,color],i)=>({icon,color,title:zip(v.smartphone_os_kokshaga.apps[i]?.name||'Бокс №47')}))
const section=t=>'<h3>'+esc(t)+'</h3>'
const hint=t=>'<p class="ks-note">'+esc(t)+'</p>'
const grid=rows=>'<div class="ks-grid">'+rows.join('')+'</div>'
const row=(title,body,actions='',extra='')=>'<article><div><strong>'+esc(title)+'</strong>'+(body?'<p>'+esc(body)+'</p>':'')+extra+'</div>'+(
  actions?'<div class="ks-act">'+actions+'</div>':'')+'</article>'
const meter=(num,color='mint')=>'<div class="ks-meter ks-'+color+'"><i style="width:'+net.clamp(Math.floor(num),0,100)+'%"></i></div>'
const caption=id=>({hacker_tech:'Связь',getaway_driver:'Водитель',muscle_crowd:'Поддержка',engineer:'Напарник'})[id]
const oneOff=['unique_side_quest','collectible_hunt','grand_heist']
const roles={driving:'Вождение',negotiation:'Переговоры',fpv_tech:'Техника и FPV',street_stealth:'Скрытность'}
const achievementText=a=>({
  ach_01:'Удержать Бокс №47.',ach_28:'Найти тайный выход.',ach_33:'Завершить дело «Камни на витрине».',
  ach_34:'Перехватить бронефургон инкассаторов.',ach_36:'Завершить большое дело у набережной.',
  ach_37:'Помочь брату вернуться домой.',ach_40:'Пройти все пять дополнительных историй.'
})[a.id]||a.desc
const categories=['Контракты','Гонки','Особые дела','Навыки','Награды']
const prizes={side_forest_range:'Пополнение патронов',side_collectibles_cats:'5 000 ₽ за тайник',side_karaoke_bar:'Доверие и слухи',
  side_pvz_express:'12 000–55 000 ₽',side_mining_raid:'15 000–45 000 ₽',side_fpv_drop:'20 000–38 000 ₽',
  side_chop_orders:'22 000–75 000 ₽',side_taxi_night_shift:'9 000–22 000 ₽'}
const prize=j=>j.prize_rub?cash(j.prize_rub)+' · взнос '+cash(j.entry_fee):prizes[j.id]||j.reward?.split(' ₽')[0]+' ₽'
const showTime=min=>[Math.floor(min/60),Math.floor(min%60)].map(n=>String(n).padStart(2,'0')).join(':')

// Local navigation lives only for the lifetime of this screen. Each redraw
// replaces its handlers, without leaving any listeners on #dialogs or window.
export function openNetwork(ui,g=ui.g){
  if(!g.blues||!ui.open('phone'))return
  const b=g.blues,p=b.player,n=net.networkState(g)
  net.syncGear(g)
  const root=document.createElement('section')
  root.id='ks'
  root.setAttribute('aria-label','Кокшафон')
  ui.layer.replaceChildren(root)
  let page=-1,tab=0,detail='',actions=[],noticeTime,pending
  const trail=[]
  const button=(label,fn,key='',disabled=false,style='',html='',attrs='')=>{
    const i=actions.push(fn)-1
    return '<button type="button" '+attrs+' class="'+style+'" data-ks="'+i+'" aria-label="'+esc(label)+'"'+(disabled?' disabled':'')+'>'+
      (html||(key?icon(key,18):'')+esc(label))+'</button>'
  }
  const go=(index,next=0,id='')=>{
    trail.push({page,tab,detail,y:root.querySelector('main')?.scrollTop||0})
    page=index;tab=next;detail=id;render()
  }
  function back(){
    const prev=trail.pop()
    if(!prev)return ui.close()
    page=prev.page;tab=prev.tab;detail=prev.detail;render(prev.y)
  }
  function toast(text,ok=false){
    const t=root.querySelector('output')
    if(!t)return
    clearTimeout(noticeTime)
    t.textContent=text;t.dataset.ok=ok;t.hidden=false
    noticeTime=setTimeout(()=>{t.hidden=true},2600)
  }
  function commit(fn,done,fail='Действие сейчас недоступно'){
    const y=root.querySelector('main').scrollTop
    if(!fn())return toast(fail)
    net.earn(g)
    g.save()
    if(root.isConnected){render(y);toast(done,true)}
  }
  const act=(title,fn,done,blocked=false,fail,key='',style='')=>button(title,()=>commit(fn,done,fail),key,blocked,style)
  const link=(title,index,next=0,key='next',style='')=>button(title,()=>go(index,next),key,false,style)
  const tabs=items=>'<nav>'+items.map((s,i)=>button(s,()=>{tab=i;detail='';render()},'',false,i===tab?'sel':'')).join('')+'</nav>'
  const where=id=>{
    const to=points[id]
    return to?button(distance(net.km(g.room?g.outside:g.player,to)),()=>{
      g.pin={x:to.x,z:to.z,label:to.label};g.plan();ui.close();g.hint('Маршрут · '+to.label)
    },'nav',!!g.room||!!g.player.passenger):''
  }
  const openJob=(j,site)=>{
    if(g.campaign?.questId)return toast('Сначала завершите текущее дело')
    const reason=net.lockReason(g,j,site)
    if(reason)return toast(reason)
    n.raidTarget=site?.id
    if(!g.startQuest(j.id)){
      n.raidTarget=null
      return toast('Освободитесь от текущей задачи и попробуйте снова')
    }
    if(root.isConnected)ui.close()
    g.save()
  }
  const start=(j,site)=>{
    const reason=net.lockReason(g,j,site)||(j.entry_fee>g.money?'Не хватает денег':'')
    return button(reason||'Начать',()=>{
      if(!g.campaign.main)return openJob(j,site)
      pending={j,site}
      go(17)
    },'play',!!reason||!!g.campaign?.questId||!!g.player.passenger,'primary')
  }
  function confirmJob(){
    const {j,site}=pending
    const name=zip(j.title||j.name)
    return '<div class="ks-confirm">'+section('Сейчас в сюжете')+
      row(g.campaign.mainTitle,g.goal?.label||'Текущий этап')+
      section('Дополнительное задание')+row(name,site?.name||(j.title?'Дополнительное задание':prize(j)))+
      hint('Сюжет встанет на паузу. После завершения дела вы вернётесь к этому же этапу. Чтобы отменить дело раньше, откройте «Задания» или главный экран телефона.')+
      (j.entry_fee?hint('Взнос '+cash(j.entry_fee)+' спишется при старте и не вернётся при отмене.'):'')+
      '<div>'+button('Остаться в сюжете',back,'back')+button('Взять задание',()=>openJob(j,site),'play',false,'primary')+'</div></div>'
  }
  function activeJob(){
    const t=taskView(g)
    if(!t.side)return ''
    return row(t.title,t.blocked||t.paused||'Дополнительное задание',
      button(t.cancel,()=>followTask(ui,true),'undo',!!t.blocked))
  }
  function updates(){
    const count=g.posts?.filter(post=>post.fresh).length
    return count?'<sup>'+count+'</sup>':''
  }
  function services(){
    const items=[
      ['map','Карты',()=>ui.map(),'blue'],['camera','Камера',()=>{ui.close();g.openCamera()},'mint'],
      ['gallery','Снимки',()=>ui.album(),'purple'],['flag','Задания',()=>ui.jobs(),'gold'],
      ['message','Улица',()=>ui.feed(),'blue'],['bank','Банк',()=>ui.bank(),'mint'],
      ['car','Гараж',()=>ui.garage(),'red'],['shop','Мои посылки',()=>ui.parcels(),'purple'],
      ['radio','Музыка',()=>ui.radio(),'gold']
    ]
    return '<div class="ks-services">'+items.map(([ico,label,fn,color],i)=>button(label,fn,ico,i===0&&!!g.room,
      'ks-'+color,'<i>'+icon(ico,24)+(i===4?updates():'')+'</i>'+esc(label),'data-btn="app'+i+'"')).join('')+'</div>'
  }
  function home(){
    const messages=g.free?[]:net.messageThreads(b),unread=messages.filter(m=>!n.read?.includes(m.id)).length
    const event=net.activeEvent(g),progress=net.skillPoints(b)
    const icons=apps.map((app,i)=>{
      const count=[unread,0,0,0,0,0,0,0,progress,0,event?1:0][i]
      return button(app.title,()=>go(i),'',false,'ks-app ks-'+app.color,
        '<i>'+icon(app.icon,24)+(count?'<sup>'+count+'</sup>':'')+'</i><span>'+esc(app.title)+'</span>')
    })
    const t=taskView(g)
    const focus=t.side||t.pin&&t.route
    const resume=focus?button(t.side?t.cancel:t.follow,()=>followTask(ui,t.side),'undo',!!t.blocked,'ks-resume'):''
    const line=t.blocked&&focus?t.blocked:t.paused||(t.pin?'Метка · '+(g.pin.label||'На карте'):t.step)
    const info='<div class="ks-task"><small>'+esc(t.label)+'</small><b>'+esc(t.title)+'</b>'+
      '<span>'+esc(line)+'</span></div>'
    return '<div class="ks-home"><aside><div class="ks-place">'+icon('map-pin',15)+esc(zoneName(net.currentDistrict(g)))+'</div>'+
      '<div class="ks-today"><time class="ks-clock">'+showTime(g.minutes)+'</time><span class="ks-date">'+shortDate(g.day)+'</span></div><div class="ks-weather">'+icon(g.rain>.26?'rain':'sky',16)+esc(g.weather?.label||'Осень')+'</div>'+
      info+resume+button('Задания',()=>ui.jobs(),'flag',false,'ks-jobs')+
      '</aside><div class="ks-apps">'+icons.join('')+'</div></div>'
  }
  function chat(){
    const messages=g.free?[]:net.messageThreads(b)
    if(!g.free)n.read=messages.map(m=>m.id)
    return row('Личная переписка','Новые сообщения приходят по мере прохождения.',link('Контакты',14))+
      (messages.length?messages.reverse().map(m=>row(nameOf(m.from),m.text)).join(''):hint('Личных сообщений нет. Свежие наводки появятся в «Новостях 12».'))
  }
  function atlas(){
    const list=zones.slice().sort((a,b)=>net.km(g.player,points[a.pois[0].id])-net.km(g.player,points[b.pois[0].id]))
    if(detail){
      const region=zones.find(z=>z.id===detail)
      return section(region.name)+hint(region.description)+region.pois.map(q=>row(q.name,'',where(q.id))).join('')
    }
    return row('Справочник города',n.visited.length+' из '+zones.length+' районов посещено',button('Карта',()=>ui.map(),'map',!!g.room))+
      grid(list.map(z=>row(z.name,z.pois[0].name,button('Места',()=>go(1,0,z.id),'next'))))
  }
  function jobRow(j){
    const count=b.missions_state[j.id]?.count||0
    const description=j.title?'Дополнительное задание':prize(j)
    const loc=j.location_ids?.[0]
    return row(zip(j.name||j.title),[loc&&zoneName(loc),description,count?'Пройдено '+count+' раз':''].filter(Boolean).join(' · '),start(j))
  }
  function pvz(){
    const j=net.jobs[0],counter=b.missions_state[j.id]?.count||0
    return jobRow(j)+section('Посылки')+j.tiers.map(t=>row(t.title,cash(t.payout_rub)+' · риск '+t.heat_risk+' из 3',
      t.tier===Math.min(counter+1,3)?'<small>Следующая</small>':'')).join('')+
      section('Выдача')+zones.flatMap(z=>z.pois.filter(q=>q.id.includes('pvz')||q.id==='poi_gom_hub').map(q=>row(q.name,z.name,where(q.id)))).join('')
  }
  function farm(){
    const units=net.economy.businesses.filter(e=>e.income_per_day_kk&&p.owned_businesses.includes(e.id))
    return row('Курс · '+cash(net.dayRate(g)),'На кошельке '+kk(p.koksha_coin),link('Обменять',6))+
      jobRow(net.jobs.find(j=>j.id==='side_mining_raid'))+section('Площадки')+
      units.map(e=>{const amount=net.income(g,e),cool=n.upgraded.includes(e.id)
        return row(e.name,sum(amount.cash,amount.kk)+' в сутки · '+(cool?'охлаждение установлено':'повышенный расход'))}).join('')+
      row(units.length?'Управление':'У вас нет ферм','Контейнер в Звёздном и сауна на Сомбатхее приносят КК.',link('Предприятия',6,1))
  }
  function fpv(){
    const packs=b.consumables.svc_fpv_battery_pack||0
    const range=net.radius(g),price=net.perk(b,'pk_tec_1')?1500:2000
    const own=net.drone(b)
    const nearby=net.sites.map(s=>({s,poi:zones.find(z=>z.id===s.loc_id).pois[0]}))
      .map(x=>({...x,d:net.km(g.player,points[x.poi.id])})).sort((a,b)=>a.d-b.d)
    return row('Радиус связи · '+distance(range),'Батареи 6S · '+packs+'/10',
      act('Зарядить · '+cash(price),()=>net.charge(g),'Батарея готова',packs>=10||g.money<price))+
      (own?hint('Разведка стоит одну батарею. Предварительный облёт повышает минимальную добычу.'):row('Подключите дрон','Для разведки нужен модуль FPV.',link('Купить',5,1)))+
      net.jobs.filter(j=>j.id.startsWith('side_fpv')).map(jobRow).join('')+section('Ближайшие районы')+
      nearby.slice(0,5).map(({s,poi,d})=>row(zoneName(s.loc_id),n.scanned===s.id?s.name+' · камер '+s.cameras_count+' · охрана '+s.guards_count:s.name,
        where(poi.id)+act('Осмотреть',()=>net.scan(g,s),'Разведка завершена',!own||!packs||d>range||n.scanned===s.id||!!g.room))).join('')
  }
  function market(){
    const stock=v.weapons_and_gadgets.filter(i=>i.price_rub>0&&i.id.startsWith(tab?'gdg_':'wpn_'))
    const head=tabs(['Оружие','Снаряжение','Получено'])
    if(tab===2){
      const bag=p.inventory.map(id=>{
        const slot=net.gunSlot[id]
        const ready=slot&&g.owned[slot]&&!g.room&&!g.player.car&&!g.player.passenger&&!g.player.scooter&&!g.player.swimming&&!g.player.boat
        const title=device(id)
        const subtitle=slot===5?'Ближний бой':slot?'Патроны · '+(g.rounds[slot]+g.clip[slot]):
          id.startsWith('gdg_')?'Снаряжение':'По заданию'
        return row(title,subtitle,slot?button(g.weapon===slot?'В руках':'Взять',()=>{ui.close();g.switchTo(slot)},'hand',!ready||g.weapon===slot):'')
      })
      return head+grid(bag)+section('Транспорт по сюжету')+grid(p.garage_vehicles.map(id=>row(device(id),'По заданию')))
    }
    return head+hint('Покупки за наличные. Во время розыска торговцы не отвечают.')+stock.map(item=>{
      const id=item.id,slot=net.gunSlot[id],price=net.itemPrice(g,item)
      const locked=!net.chapterAccess(g,item.unlock_chapter)
      const owned=id==='gdg_armor_plate'?p.armor>=60:net.owns(b,id)
      const sub=slot===5?'Ускоряет вскрытие замков в заданиях':slot?weapons[slot].name+' · с боезапасом':
        id==='gdg_medkit_field'?'В рюкзаке '+(g.inventory['Аптечка']||0):id==='gdg_armor_plate'?'Броня '+Math.ceil(p.armor)+'/60':
          id.startsWith('gdg_fpv')?'Доступ к разведке района':'Снаряжение для заданий'
      return row(item.name,sub,act(owned?'Есть':locked?'Глава '+item.unlock_chapter:cash(price),
        ()=>net.shop(g,id),'Покупка получена',locked||owned||g.money<price||!!g.life.wanted))
    }).join('')
  }
  function wallet(){
    const head=tabs(['Кошелёк','Предприятия'])
    if(!tab){
      const rate=net.dayRate(g)
      return head+row('На счёте · '+cash(g.bank),'Наличные · '+cash(g.money),
        act('Внести всё',()=>net.transfer(g,g.money),'Счёт пополнен',!g.money)+
        act('Снять всё',()=>net.transfer(g,-g.bank),'Деньги получены',!g.bank))+
        row('Кокша-койн · '+kk(p.koksha_coin),'За 1 КК · '+cash(rate)+' · комиссия при продаже 3 %')+
        [1,.1].map(amount=>row(kk(amount),'Покупка · '+cash(Math.ceil(rate*amount))+' · продажа · '+cash(Math.floor(rate*amount*.97)),
          act('Купить',()=>net.exchange(g,amount),'КК зачислены',g.money<Math.ceil(rate*amount))+
          act('Продать',()=>net.exchange(g,-amount),'КК проданы',p.koksha_coin<amount))).join('')+
        (n.statement?row('Сводка за '+n.statement.days+' дн.',sum(n.statement.cash,n.statement.kk),link('Бизнес',6,1)):'')
    }
    return head+(net.epilogue(b)==='end_clean_dawn'?hint('Скидка 25 % на приобретение и улучшение легальных предприятий.'):'')+hint('Доход с учётом расходов поступает на счёт в полночь. Улучшение повышает выручку на 50 %.')+
      net.economy.businesses.map(e=>{
        const mine=p.owned_businesses.includes(e.id),max=n.upgraded.includes(e.id),price=net.businessPrice(g,e,mine)
        const {cash:rub,kk:coins,closure}=net.income(g,e),late=e.id==='biz_bruges_coffee_share'&&!net.chapterAccess(g,4)
        const label=late?'Глава 4':closure?'Закрыто':max?'Улучшено':(mine?'Улучшить':'Купить')+' · '+cash(price)
        return row(e.name,(mine?'Ваш бизнес · ':'')+zoneName(e.loc)+' · '+sum(rub,coins)+' в день',
          act(label,()=>net.business(g,e.id,mine),mine?'Предприятие улучшено':'Бизнес приобретён',max||closure||late||price>g.money))
      }).join('')
  }
  function radio(){
    const news=b.robbery_stats.banks_robbed?'after_bank_heist':net.chapter(b)===5?'black_ice':g.rain>.3?'drizzle':''
    return hint('Шесть городских редакций · текстовые выпуски и две музыкальные волны.')+
      v.radio_stations.map((station,i)=>{
        const active=station.id===p.active_radio_id&&g.settings.music
        return row(station.name,station.dj+' · '+station.genre,act(active?'В эфире':'Включить',()=>{
          g.settings.music=true;g.sound.radio=g.settings.station=1+i%2;g.adjust()
          p.active_radio_id=station.id
          if(!b.radio_visited.includes(station.id))b.radio_visited.push(station.id)
          return true
        },'Станция выбрана',active,undefined,active?'check':'radio'),
        active?hint(station.dynamic_reactions[news]||station.talk_show_script[g.day%station.talk_show_script.length]):'')
      }).join('')+button('Музыкальные волны',()=>ui.radio(),'music')
  }
  function registry(){
    const head=tabs(categories)
    if(tab===3){
      const points=net.skillPoints(b)
      return head+hint('Свободные очки · '+points+'. За каждое впервые пройденное дело даётся одно очко.')+
        Object.entries(systems.skill_tree_and_perks).map(([id,tier])=>section(roles[id])+tier.map((item,k)=>{
          const owned=net.perk(b,item.id),locked=k>0&&!net.perk(b,tier[k-1].id)
          return row(item.name,zip(item.effect),act(owned?'Открыто':locked?'Закрыто':'Изучить',()=>net.learn(g,item.id),'Навык изучен',owned||locked||!points))
        }).join('')).join('')
    }
    if(tab===4){
      const list=v.achievements.filter(a=>b.achievements_unlocked.includes(a.id))
      return head+row('Награды · '+list.length+' из '+v.achievements.length,'Неизвестные награды скрыты до получения.','',meter(100*list.length/v.achievements.length,'gold'))+
        grid(list.map(a=>row(a.title,achievementText(a))))
    }
    if(tab===2){
      const extra=v.interlude_missions.filter(j=>!g.free&&(b.interludes_state?.[j.id]?.status==='available'||net.seen(b,j.id)))
      return head+row('Хроника',g.free?'Свободная игра':'Глава '+net.chapter(b),button('Дневник',()=>ui.jobs(),'notes'))+
        extra.map(jobRow).join('')+(extra.length||g.free?'':hint('Новые встречи откроются по мере прохождения.'))+
        net.jobs.filter(j=>oneOff.includes(j.type)&&!j.robbery_target_ids&&(!g.free||j!==catJob)).map(jobRow).join('')
    }
    const list=net.jobs.filter(j=>!j.robbery_target_ids&&!oneOff.includes(j.type)&&Number(j.id.startsWith('side_race_'))===tab)
    return head+(tab?hint('Взнос снимается при старте. За отменённый заезд деньги не возвращаются.'):
      row('Налёты','Кассы, склады, банки и инкассация',link('Касса-12',12)))+list.map(jobRow).join('')
  }
  function radar(){
    const stars=g.life.wanted
    const patrol=(g.life.cars||[]).filter(c=>c.police&&c.hp>0).map(c=>net.km(g.player,c)).sort((a,b)=>a-b)
    const corridor=net.has(b,'strizhov_alliance')&&!net.has(b,'betrayed_strizhov')
    const cost=net.washPrice(g)
    const gear=['cr_smoke_pack','cr_spike_strip'].filter(id=>b.consumables[id]>0).map(id=>{
      const smoke=id==='cr_smoke_pack'
      return row((smoke?'Дымовая завеса':'Шипы')+' · '+b.consumables[id],
        smoke?'Ускоряет уход от погони вне поля зрения полиции.':'Замедляет ближайший патруль в радиусе 35 м, когда вы за рулём.',
        act('Применить',()=>net.countermeasure(g,id),'Готово',!stars||!!g.player.passenger))
    }).join('')
    return row('Шум · '+('★'.repeat(stars)+'☆'.repeat(5-stars)),systems.heat_and_law_system.levels[stars].label+
      (patrol.length?' · ближайший патруль в '+distance(patrol[0]):' · поблизости нет патрулей'))+
      row('Перекид-24','Сброс до трёх звёзд вне поля зрения полиции. Подъезжайте к мойке на машине.',
        where('poi_ber_wash')+act('Сменить номера · '+cash(cost),()=>net.wash(g),'Погоня окончена',!net.nextTo(g,'poi_ber_wash')||!stars||stars>3||!g.player.car))+
      (corridor?row('Зелёный коридор','Доступен один раз в день вне боя.',act('Запросить',()=>net.greenLight(g),'Коридор открыт',!stars||n.patrolDay===g.day)):'')+
      gear+row('Патрули и помехи','Оцените риск поездки в каждый район.',link('Сектора',13))
  }
  function news(){
    const e=net.activeEvent(g),score=b.robbery_stats
    const local=net.currentDistrict(g)
    return (e?section('Рядом · '+zoneName(e.loc))+row(e.title,e.prompt,e.choices.map((choice,i)=>button(zip(choice),()=>{
      if(!net.eventChoice(g,i))return toast('Проверьте снаряжение, средства и район')
      g.save()
      if(g.life.wanted||g.campaign?.questId){if(root.isConnected)ui.close();return}
      render();toast('Решение принято',true)
    },'',!!g.player.passenger,'event')).join('')):hint('Заезжайте в разные районы. Когда что-то случится поблизости, здесь появятся варианты действий.'))+
      section('Сводка · день '+(g.day+1))+
      row(zoneName(local),net.chapter(b)===5?'На дорогах чёрный лёд. На шиномонтаже очередь с пяти утра.':
        g.rain>.3?'Дождь. Маршрутчики опять зовут Кокшагу самой длинной остановкой.':'Город ждёт солнца. У кофейни уже заняли все места под навесом.')+
      row('Финансы','Сегодня за КК дают '+cash(net.dayRate(g))+'. На рынке пока принимают и рубли.')+
      (score.total_loot_rub?row('Происшествия','Ущерб от налётов на торговые точки достиг '+cash(score.total_loot_rub)+'.'):'')+
      row('Уличные встречи','Встречено событий · '+n.met.length+' из '+v.random_events.length)+
      (b.news||[]).slice(0,8).map(news=>row('Из эфира',news.text)).join('')
  }
  function secrets(){
    const found=p.collectibles_found,stashes=catJob.stashes.filter(s=>!found.includes('cat_'+s.num))
    return row('Заказы без трека','Ночная работа в городе и за его пределами.',link('Заказы',8))+
      (g.free?'':row('Тайники · '+found.length+' из 12','За каждую находку · 5 000 ₽',start(catJob),meter(100*found.length/12,'gold'))+
      grid(stashes.slice(0,3).map(s=>row(zoneName(s.loc),s.hint))))+
      row('Бронзовый кот','Подойдите к памятнику. Удача поможет наладить отношения с людьми.',
        where('poi_chav_cat')+act('Погладить',()=>net.pet(g),'Кот на удачу',!net.nextTo(g,'poi_chav_cat',12)))
  }
  function heists(){
    if(detail){
      const site=net.sites.find(s=>s.id===detail),j=jobFor(site)
      const hired=net.crewFor(b,j),cuts=hired.reduce((n,c)=>n+c.cut_pct,0)
      const [min,max]=site.payout_rub,gear=j.recommended_gear||[]
      return row(site.name,zoneName(site.loc_id)+' · '+site.heat+'★',start(j,site))+
        row('Оценка добычи',cash(min)+' — '+cash(max)+' · без выстрелов +20 %'+(n.scanned===site.id?' · разведано':''))+
        (j.crew_slots||hired.length?row('Команда · доля '+cuts+' %',hired.length?hired.map(c=>nameOf(c.char_id)).join(', '):'Пока никто не приглашён',link('Подобрать',14,1)):'')+
        row('Охрана · '+site.guards_count,'Камеры · '+site.cameras_count+' · риск '+site.security_rating+'/10',link('Разведка',4))+
        row('Рекомендуемое снаряжение',gear.map(i=>(net.owns(b,i)?'✓ ':'')+device(i)).join(' · '),link('Магазин',5,1))+
        hint('Товары продаются автоматически. За электронику и украшения скупщики платят 78–85 % от оценки.')
    }
    const stats=b.robbery_stats
    return tabs(['Цели','Итоги'])+(!tab?hint('Выберите место, проверьте риски и назначьте доли. Крупные дела требуют подготовки.')+
      grid(net.sites.map(s=>{
        const why=net.lockReason(g,jobFor(s),s)
        const subtitle=[zoneName(s.loc_id),s.heat+'★',why||n.finished.includes(s.id)&&'Пройдено'].filter(Boolean).join(' · ')
        return row(zip(s.name),subtitle,button('Детали',()=>go(12,0,s.id),'next'))
      })):row('Общая добыча · '+cash(stats.total_loot_rub),'Целей · '+n.finished.length+' из 15 · тихих налётов '+stats.clean_no_kill_robberies,'',meter(n.finished.length/15*100))+
      row('Магазины · '+stats.stores_robbed+'   /   банки · '+stats.banks_robbed,'Банкоматы · '+stats.atms_cracked+'   /   фургоны · '+stats.cit_vans_hit)+
      (n.lastHaul?row(n.lastHaul.name,cash(n.lastHaul.cash)+' · команда '+n.lastHaul.cuts+' %'+(n.lastHaul.clean?' · без стрельбы':'')):''))
  }
  function turf(){
    const head=tabs(['Районы','Группировки'])
    if(tab)return head+grid(v.factions.map(f=>{
      const rep=b.reputation[f.id],status=net.treatment(rep)
      return row(f.name,'Репутация '+rep+' · '+zip(status.label)+' · цены '+Math.round(status.markup*100)+' %','',meter((rep+100)/2,rep<0?'red':'mint'))
    }))
    const here=net.currentDistrict(g)
    return head+hint('Союзники дают скидки местным торговцам. Враждебность снижает доходы предприятий.')+
      grid(net.districts.map(z=>{
        const id=z.loc_id,rec=zones.find(z=>z.id===id),rep=net.localRep(b,id)
        return row((here===id?'● ':'')+z.name,factionName(b.territory_state[id])+(rep>=40?' · союз':rep<=-30?' · опасно':'')+
          ' · риск '+net.risk(g,z)+'/5 · камеры '+Math.round(rec.camera_density*100)+' % · помехи '+Math.round(z.rf_jamming*100)+' %',
          button('Места',()=>go(1,0,id),'next'))
      }))
  }
  function people(){
    const head=tabs(['Контакты','Команда'])
    if(tab){
      return head+hint('Один человек на каждую роль. За участие в налёте команда повышает минимальную добычу и получает долю.')+
        net.crewRoles(b).map(r=>section(caption(r.role))+r.options.map(c=>{
          const id=c.char_id,chosen=b.active_crew.includes(id),ok=net.available(b,id)
          return row(nameOf(id),'Доля '+c.cut_pct+' % · доверие '+b.npc_trust[id]+'/100',
            act(!ok?'Вне сети':chosen?'Убрать':'Позвать',()=>net.recruit(g,id),'Состав обновлён',!ok||!!g.campaign?.questId,undefined,chosen?'check':'people'))
        }).join('')).join('')
    }
    return head+hint('Раз в день можно написать знакомому. Ответы повышают доверие и дают наводки на события.')+
      grid(book.map(c=>{
        const id=c.char_id,trust=b.npc_trust[id]||0,ok=net.phoneable(b,c)&&net.available(b,id),read=n.partnerDay[id]===g.day
        return row(c.name,zoneName(c.home_loc)+' · '+trust+'/100',
          act(!ok?'Вне сети':read?'Написали':'Написать',()=>net.callContact(g,id),'Доверие выросло',!ok||read||!!g.life.wanted),meter(trust,trust<15?'red':'mint'))
      }))
  }
  function garage(){
    const head=tabs(['Машина','Мастерская','Здоровье'])
    if(tab===2)return head+row('Здоровье · '+Math.ceil(g.player.hp)+'/100','Броня · '+Math.ceil(p.armor)+'/60',link('Снаряжение',5,1))+
      row('Кабинет доктора','Подойдите к клинике для лечения.',where('poi_somb_clinic')+
        act('Лечиться · '+cash(net.seen(b,'side_doc_urgent')?0:net.shopPrice(g,1800)),()=>net.clinic(g),'Здоровье восстановлено',!net.nextTo(g,'poi_somb_clinic')||g.player.hp>=100))
    if(tab===1)return head+row('Верстак в Руэме','Подойдите к Боксу №47. Материалы включены в стоимость.',where('poi_ruem_garage'))+
      systems.crafting_and_upgrades.map(item=>{
        const price=net.craftCost(g,item.id),ready=net.nextTo(g,'poi_ruem_garage')&&g.money>=price[0]&&p.koksha_coin>=price[1]
        return row(item.name,net.networkState(g).crafts.includes(item.id)?'Уже собирали':'Доступно на верстаке',
          act(sum(...price),()=>net.craft(g,item.id),'Готово',!ready))
      }).join('')
    if(!g.car)return head+hint('Сначала получите личный автомобиль.')
    const kit=net.vehicleTuning(g)
    return head+row('Личный автомобиль · '+Math.ceil(g.car.hp)+' %','Припаркуйтесь и дождитесь окончания погони.',
      button('Гараж',()=>ui.garage(),'car')+act('Ремонт · '+cash(net.repairCost(g)),()=>net.repair(g),'Машина отремонтирована',!!g.life.wanted))+
      [net.workshops.tire_sets,net.workshops.upgrades].map((parts,i)=>section(i?'Улучшения':'Шины')+parts.map(item=>{
        const installed=kit.tires===item.id||kit.upgrades.includes(item.id)
        const first=item.id==='tun_engine_2'&&!kit.upgrades.includes('tun_engine_1')
        return row(item.name,zip(item.effect),act(installed?'Установлено':first?'Нужна Stage 1':cash(item.cost_rub),()=>net.tune(g,item.id),'Установлено',
          installed||first||g.money<item.cost_rub||!!g.life.wanted))
      }).join('')).join('')
  }
  const screens=[chat,atlas,pvz,farm,fpv,market,wallet,radio,registry,radar,news,secrets,heists,turf,people,garage,services,confirmJob]
  function render(y=0){
    actions=[]
    const title=page<0?'Кокшафон':page===16?'Сервисы':page===17?'Сменить задание?':apps[page].title
    const backButton=page<0?'':button('Назад',back,'',false,'ks-round',icon('back'))
    const status='<span class="ks-wallet">'+esc(cash(g.money))+'</span>'
    const close=button('Закрыть',()=>ui.close(),'',false,'ks-round',icon('close'),'id="closePhone"')
    const quick=page<0?button('Карта',()=>ui.map(),'',!!g.room,'ks-round',icon('map',20))+
      button('Сервисы',()=>go(16),'',false,'ks-more',icon('menu',18)+'Сервисы'+updates(),'data-btn="services"')+
      button(g.hire?'Моя поездка':'Вызвать такси',()=>ui.hire(),'car',false,'ks-cab','','data-btn="hire"'):''
    const top=page<0?'':button('Все приложения',()=>{trail.length=0;page=-1;tab=0;detail='';render()},'',false,'ks-round',icon('home',19))
    const content=page<0?home():([2,4,8,11,12].includes(page)?activeJob():'')+screens[page]()
    root.innerHTML='<header>'+backButton+top+'<h2>'+esc(title)+'</h2>'+status+quick+close+'</header>'+
      '<main'+(page<0?' class="ks-start"':'')+'>'+content+'</main><output role="status" hidden></output>'
    root.querySelector('main').scrollTop=y
  }
  root.onclick=e=>{
    const button=e.target.closest('button[data-ks]')
    if(button&&!button.disabled)actions[Number(button.dataset.ks)]?.()
  }
  ui.cleanup=()=>clearTimeout(noticeTime)
  render()
}
