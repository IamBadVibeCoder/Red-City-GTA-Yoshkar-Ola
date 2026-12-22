// Named beats are resolved once per run. A road stop and its pedestrian
// approach use separate positions, including on opposite sides of a block.
import {points,roads,van,tower} from './places.js'
import {berth} from '../geo/outings.js'

const point=k=>k==='van'?van:points['poi_'+k],road=k=>roads['poi_'+k]
const at=(k,label,action='Осмотреть',prop='paper',duration=1.05)=>({...point(k),site:k,kind:'inspect',radius:3.85,label,action,prop,duration})
const meet=(k,label,person)=>({...at(k,label,'Поговорить',null,0),kind:'talk',person})
const stop=(k,label,fields)=>({...road(k),site:k,kind:'stop',radius:19,label,action:'Остановиться',...fields})
const drive=(k,label,fields)=>({...road(k),site:k,kind:'drive',radius:27,label,...fields})
const race=(a,b,title,limit=1)=>[stop(a,'К старту · '+title),drive(b,'Финиш · '+title,{sprint:a,limit})]
// Reserve an actual approach along the same carriageway. In the courtyards
// the closest marker on the map can be a cul-de-sac behind the driver.
const pursuitStarts={
  chav_yard:{x:325,z:-131,from:{x:260,z:-155},color:0xe2b239},
  rem_crane:{from:{x:3226.49,z:-322.48},color:0x426486},
  gom_garage:{speed:11.4,x:-1074.03,z:-1471.17,from:{x:-1074.17,z:-1512.4},color:0x874936},
  pat_terrace:{x:1105.4,z:-386.6,from:{x:1085.6,z:-333.4},radius:29,color:0x242528,
    destination:{toward:'в Семёновку',remaining:'до Семёновки',arrival:'Вы в Семёновке'},ammo:12},
  kaz_gas:{from:{x:5168.67,z:4276.09},color:0x616d5e},
  kaz_depot:{x:4917.57,z:3315.79,yaw:2.98,from:{x:4927.51,z:3376.94},color:0x455f5b},
}
const chase=(a,b,label,mode='intercept',variant=2)=>({...road(a),site:a,kind:'chase',radius:49,label,mode,route:[road(b)],variant,speed:mode==='tail'?10.4:14,...pursuitStarts[a]})
const evade=(wanted=1)=>({kind:'escape',wanted,label:'Уйдите от погони'})
const kit=(k,label,action,task='pulse',difficulty=3)=>({...at(k,label,action,'key',0),task,difficulty})
const fpv=(k,label,n=3)=>({...at(k,label,'Запустить дрон','chips',0),task:'fpv',difficulty:n})
const scan=(k,label,action='Проверить пломбу')=>kit(k,label,action,'match')
const fight=(k,label,...groups)=>({...point(k),site:k,kind:'fight',label,radius:14,count:groups[0].length,groups})
const hide=(k,label)=>kit(k,label,'Пройти тихо','stealth')
const pick=(i,goal)=>({...goal,pick:i})
const ally=(flag,goal)=>({...goal,unless:flag})
const paid=(k,label,task='pulse')=>kit(k,label,'Забрать выручку',task,4)
const approach=(label,quiet,loud,drone)=>({plan:label,paths:[quiet,loud,...(drone?[drone]:[])]})
const catPlaces=['chav_cat','krem_wall','pat_clock','bruges_pier','ruem_diner','somb_pool','9th_ring','rem_substation','zvezd_field','ros_glade','kaz_weigh','twr_shaft']
const main={
  '1_01':()=>['intro',at('van','Загляните за сгоревший фургон','Осмотреть фургон','plate',1.8),
    at('van','Проверьте, что осталось под обшивкой','Забрать бирку и диск','chips',1.25),
    meet('ruem_diner','Встретьтесь у «Тракт-12»','char_dymar'),'mid',
    {...at('ruem_garage','Двое у ворот гаража','Выйти к воротам','plate',0),gate:true,z:206.4,radius:2.55},'choose',
    pick(1,{...fight('ruem_garage','Оттесните коллекторов от ворот',[0,0]),collectors:true}),'outro'],
  '1_02':()=>[meet('gom_hub','Войдите на сортировочную площадку','char_nina_pvz'),'intro',
    kit('gom_hub','Сверьте три коробки по маркировке','Сверить накладную','match',3),'mid',
    stop('med_pvz_flag','Доставьте коробки целыми',{fragile:true}),stop('med_cafe','Вторая посылка у кафе',{fragile:true}),
    stop('med_dealership','Последняя коробка у автосалона',{fragile:true}),'choose',evade(),'outro'],
  '1_03':()=>[meet('zvezd_lab','Паша ждёт в мастерской','char_pasha_drone'),'intro',fpv('zvezd_field','Тестовый полёт на пустыре',2),
    fpv('somb_bunker','Осмотрите вентиляцию с воздуха'),'mid',scan('somb_bunker','Отберите шесть блоков для Игоря','Сверить номера'),
    stop('somb_pool','Вывезите груз из двора'),'choose','outro'],
  '1_04':()=>[meet('chav_cat','Найдите Катю у Йошкиного кота','char_katya_stream'),'intro',
    chase('chav_yard','pat_parking','Проследите за курьером','tail',1),'mid',
    approach('Как попасть в паркинг?',hide('pat_parking','Пройдите мимо охраны паркинга'),fight('pat_parking','Прорвитесь через пост',[0,0]),fpv('pat_parking','Найдите слепую зону камер')),scan('pat_parking','Скопируйте реестр','Считать данные'),'choose','outro'],
  '1_05':()=>[meet('mkt_shaurma','Зайдите за торговые ряды','char_bashnya'),'intro',at('mkt_bus','Найдите ключ у павильона','Забрать ключ','tickets'),'mid',
    approach('На воротах свежая пломба',hide('ruem_garage','Закройте ворота за чужаками'),fight('ruem_garage','Отбейте мастерскую',[0,5,0]),fpv('ruem_garage','Снимите чужаков на видео')),
    at('ruem_garage','Сравните клеймо с биркой','Сверить бирку','plate'),'choose','outro'],
  '2_01':()=>[meet('kaz_depot','Найдите Радика на терминале','char_radik'),'intro',
    scan('kaz_weigh','Сверьте вес партии по журналу'),stop('rem_chop','Доставьте партию на Ремзавод',{fragile:true}),'mid',
    kit('rem_chop','Помогите Сане в мастерской','Сменить номер'),'choose','outro'],
  '2_02':()=>[stop('9th_ring','Остановитесь на старте у кольца'),'intro',drive('sem_strip','Обойдите Костю до черты',{sprint:'9th_ring',limit:1.04}),'choose',
    meet('9th_boxing','Зайдите к клубу «Ударный»','char_voron'),'mid',evade(2),'outro'],
  '2_03':()=>['intro',chase('rem_crane','ber_yard','Перехватите фургон у крана'),at('ber_yard','Отыщите номер контейнера','Забрать обломок','plate'),'mid',
    approach('Кейс у дальнего выхода',hide('ber_yard','Заберите кейс с мостков'),fight('ber_yard','Прикройте кейс',[1,5,1]),fpv('ber_yard','Остановите погрузчик с воздуха')),'choose',pick(0,stop('kaz_depot','Доставьте кейс на терминал')),pick(1,stop('zvezd_lab','Отвезите кейс в мастерскую')),'outro'],
  '2_04':()=>[at('9th_pvz','Осмотрите опустевший сервис','Проверить следы','plate'),'intro',
    chase('gom_garage','rem_chop','Остановите автовоз'),approach('Как забрать машину?',hide('rem_chop','Проберитесь к водителю'),fight('rem_chop','Верните машину из гаражей',[0,5,4]),fpv('rem_chop','Найдите силовой кабель ворот')),'mid',
    at('rem_chop','Проверьте бардачок','Взять кассету','tickets'),'choose',pick(0,stop('ruem_garage','Верните машину в Руэм')),'outro'],
  '2_05':()=>[meet('shir_bar','Найдите знакомого в «Тихом омуте»','char_uncle_vova'),'intro',
    approach('У вокзала патруль',hide('rail_buffet','Пройдите через буфет'),fight('rail_deadend','Отвлеките охрану',[1,1]),fpv('rail_deadend','Отвлеките патруль')),
    kit('rail_locker','Найдите ячейку в ряду В','Открыть ячейку','pulse',4),at('rail_locker','Рассмотрите конверт','Прочитать записку'),'mid',
    'choose',fight('rail_deadend','Пробейтесь к тупику №4',[1,6,5]),stop('shir_boathouse','К эллингу у дамбы'),'outro'],
  '3_01':()=>[drive('ros_trail','Сверните на просеку за Дубками'),'intro',fpv('kok_tower','Перехватите сигнал двух разведчиков',2),
    meet('kok_camp','Пройдите проверку у костра','char_sveta_buh'),'mid',scan('kok_camp','Сопоставьте квитанции','Сверить подписи'),'choose','outro'],
  '3_02':()=>['intro',kit('zvezd_bunker','Переключите три контейнера','Подать питание'),approach('Мастерская на виду',hide('zvezd_lab','Отведите тепло от мастерской'),fight('zvezd_lab','Остановите рейд у мастерской',[1,5]),fpv('zvezd_lab','Уведите тепловизор на ложный след')),
    meet('zvezd_bunker','Покажите Ольге счета','char_olga_energy'),'mid','choose','outro'],
  '3_03':()=>[stop('kok_camp','Встаньте в хвост колонны'),'intro',drive('kok_river','Проведите груз через брод',{fragile:true}),
    fight('kok_river','Защитите груз у моста',[1,1,6],[1,2]),'mid',kit('kok_tower','Верните связь с водителями','Включить ретранслятор'),
    'choose',stop('kaz_weigh','Доставьте резервный сервер'),'outro'],
  '3_04':()=>['intro',approach('Подвал «Ударного»',hide('9th_boxing','Выведите Игоря через подсобку'),fight('9th_boxing','Защитите Игоря',[0,4,5]),fpv('9th_boxing','Снимите встречу через окно')),
    paid('9th_boxing','Заберите запись из сейфа','match'),'mid',stop('somb_pool','Верните Игоря домой'),'choose','outro'],
  '3_05':()=>[meet('krem_gate','Найдите Кирилла у ворот','char_kirill_lawyer'),'intro',approach('Портфель у стены',hide('krem_wall','Пройдите с курьерами'),fight('krem_wall','Отбейте портфель у охраны',[1,5]),fpv('krem_wall','Отвлеките охрану от стены')),'mid',
    'choose',chase('pat_terrace','sem_strip','Уведите преследователей','escape',1),stop('sem_house','Дом под синей крышей'),'outro'],
  '4_01':()=>['intro',fight('mkt_bus','Защитите павильоны',[6,1,2],[6,1]),kit('mkt_shaurma','Окажите первую помощь','Перевязать раненого','pulse',2),'mid',
    ally('kostya_ally',fight('mkt_pawn','Остановите вторую группу',[1,2,1])),meet('mkt_pawn','Вызовите Ворона на разговор','char_voron'),'choose','outro'],
  '4_02':()=>[meet('gom_hub','Получите список у Нины','char_nina_pvz'),'intro',scan('gom_hub','Первый узел · сортировка'),
    kit('gom_market','Второй узел · рынок','Перезапустить'),kit('med_pvz_flag','Третий узел · Медведево','Открыть заказы'),
    'choose',at('bruges_office','Подайте знак курьерам','Начать акцию','tickets'),'mid',fpv('bruges_pier','Запишите происходящее для Кати',2),'outro'],
  '4_03':()=>[meet('bruges_coffee','Приходите на встречу без оружия','char_markel'),'intro','mid','choose','outro'],
  '4_04':()=>[meet('krem_wall','Встретьтесь с майором в Кремле','char_mayor_strizh'),'intro',approach('Люди у подстанции',hide('rem_substation','Незаметно пройдите через ангар'),fight('rem_substation','Перехватите подставную группу',[1,6,2]),fpv('rem_substation','Разведайте крышу ангара')),'mid',
    scan('rem_substation','Заберите запись для следствия','Сопоставить время'),'choose',stop('pat_clock','Пройдите проверку на выезде'),'outro'],
  '4_05':()=>[at('twr_shaft','Доберитесь до стройки','Осмотреть вход','plate'),'intro',
    approach('Вход в серверную',hide('twr_shaft','Спуститесь через шахту'),fight('twr_basement','Зачистите вход в паркинг',[6,2,3],[6,1,3]),fpv('twr_shaft','Обойдите помехи и найдите люк',5)),
    kit('twr_basement','Снимите блокировку серверной','Подать ключ','pulse',5),scan('twr_basement','Расшифруйте папку на диске','Прочесть раздел'),'mid','choose',
    fight('twr_shaft','Вырвитесь из оцепления',[1,6,3]),evade(4),'outro'],
  '5_01':()=>[meet('kaz_depot','Встретьтесь с Радиком на терминале','char_radik'),'intro',
    chase('kaz_gas','kaz_weigh','Перехватите бронефургон'),kit('kaz_weigh','Заклинило створки фургона','Открыть кузов','pulse',4),'mid',
    evade(3),stop('shir_dam','Отвезите кассу к дамбе'),'choose','outro'],
  '5_02':()=>[meet('ruem_diner','Сверьте план с командой','char_pasha_drone'),'intro','choose',
    ally('olga_turned_ally',kit('zvezd_lab','Отключите резервное питание','Разомкнуть цепь')),
    fpv('twr_shaft','Проверьте помехи над стройкой',4),'mid',
    pick(0,hide('twr_basement','Проскользните мимо оцепления')),pick(1,fight('twr_basement','Отвлеките внешнее оцепление',[6,2,7],[1,3])),
    fpv('twr_roof','Проведите дрон к крану',3),'outro'],
  '5_03':()=>[at('twr_shaft','Доберитесь до верхней площадки','Поднять платформу','key',2),'intro',
    approach('На пути охрана',kit('twr_roof','Отвлеките охрану краном','Сместить стрелу','pulse',4),fight('twr_roof','Освободите площадку',[2,6,7],[3,7,8]),fpv('twr_roof','Отключите прожекторы на кране',4)),
    meet('twr_roof','Поговорите с Маркеловым','char_markel'),'mid','choose',
    at('twr_roof','Дайте сигнал своим','Позвонить','tickets'),at('twr_shaft','Уходите через стройку','Спуститься','plate'),'outro'],
  '5_04':()=>['depart',stop('ruem_garage','Вернитесь в Руэм'),'intro',
    meet('ruem_diner','Соберите тех, кто откликнулся','char_max'),
    approach('Дальний рубеж обороны',kit('ruem_pvz','Установите помехи у водонапорки','Настроить передатчик','pulse',5),fight('ruem_pvz','Защитите улицу у водонапорки',[1,2,6],[6,3,7]),fpv('ruem_pvz','Прикройте улицу с воздуха',6)),
    fight('ruem_garage','Удержите сорок седьмой',[2,6,7],[7,8,3]),'mid','choose','outro'],
  '5_05':()=>['intro',drive('bruges_pier','Последний проезд по набережной'),'mid',at('chav_cat','Задержитесь у памятника','Остановиться','tickets'),'outro'],
}
const optional={
  m_int_01:()=>[drive('zvezd_field','Доберитесь до пустыря'),'intro',hide('zvezd_lab','Достаньте старую антенну'),'mid',meet('ruem_diner','Зайдите на чай к Дымарю','char_dymar'),'outro'],
  m_int_02:()=>[at('kaz_gas','Возьмите трос и две канистры','Забрать трос','tickets'),'intro',fight('kaz_weigh','Защитите водителя',[0,5,4]),'mid',stop('ber_yard','Доставьте груз в Берёзово',{fragile:true}),'outro'],
  m_int_03:()=>[hide('rem_substation','Дождитесь обхода'),'intro',scan('rem_substation','Сверьте номер пломбы'),'mid',meet('somb_clinic','Передайте протокол Ольге','char_olga_energy'),'outro'],
  m_int_04:()=>[fpv('chav_yard','Найдите источник помех'),'intro',kit('gom_hub','Восстановите ретранслятор','Настроить частоту'),'mid',meet('chav_vinyl','Включите прямой эфир','char_zhora_dj'),'outro'],
  m_int_05:()=>[at('shir_boathouse','Доберитесь до эллинга','Заглянуть под настил','tickets'),'intro',at('kok_river','Найдите тубус у воды','Открыть тубус','chips'),'mid',at('kok_camp','Возьмите трубку','Ответить на звонок','tickets'),'outro'],
  pvz_express:()=>[scan('gom_hub','Проверьте маркировку посылок'),stop('med_pvz_flag','Доставьте хрупкую посылку',{fragile:true}),stop('ruem_pvz','Отвезите заказ в Руэм',{fragile:true})],
  race_north_arc:()=>race('9th_ring','sem_strip','Северная дуга'),
  race_medvedevo_loop:()=>[...race('med_cafe','ruem_pvz','Западный поворот'),drive('med_dealership','Обратно к финишу',{sprint:'ruem_pvz'})],
  race_kazan_drag:()=>race('kaz_gas','kaz_weigh','Южный бетон',.83),
  race_forest_rally:()=>race('ros_glade','kok_camp','Сосновый брод',1.22),
  mining_raid:()=>[hide('somb_bunker','Обойдите пост'),kit('zvezd_bunker','Снимите блок','Демонтировать'),stop('rem_chop','Доставьте груз в мастерскую')],
  fpv_drop:()=>[fpv('zvezd_field','Проверьте крепления',2),fpv('bruges_pier','Доставьте посылку на причал',5)],
  fpv_roof_race:()=>[fpv('rem_crane','Гонка над цехом',8)],
  chop_orders:()=>[stop('ber_wash','Остановите чужую машину',{stolen:true}),stop('med_dealership','Отвезите её приёмщику',{stolen:true,fragile:true})],
  river_smuggle:()=>[at('shir_boathouse','Возьмите свёрток у эллинга','Забрать свёрток','tickets'),
    {...berth,kind:'river',radius:2.06,label:'Правый трап · пройдите семь буёв на катамаране',action:'Сесть на катамаран'},
    hide('bruges_pier','Доставьте свёрток к причалу')],
  save_katya:()=>[meet('chav_vinyl','Найдите Катю','char_katya_stream'),fight('ber_hostel','Выручите съёмочную группу',[0,0,4]),evade()],
  olga_audit:()=>[fpv('rem_substation','Найдите утечку'),scan('ruem_garage','Проверьте показания')],
  doc_urgent:()=>[at('somb_clinic','Получите укладку врача','Забрать укладку','tickets'),...race('somb_clinic','mkt_bus','Вызов на рынок',1.24),stop('ruem_diner','Привезите врача в Руэм')],
  timur_shortcuts:()=>[...race('gom_market','chav_yard','Курьерская дуга'),drive('med_cafe','К финишу во дворах',{sprint:'chav_yard'})],
  karaoke_bar:()=>[kit('shir_bar','Поймайте ритм песни','Выйти на сцену','rhythm',6)],
  forest_range:()=>[kit('kok_camp','Попадите по шести мишеням','Начать тренировку','range',6)],
  debt_collector:()=>[meet('mkt_pawn','Узнайте сумму долга','char_bashnya'),fight('ber_hostel','Удержитесь на ногах',[0,5]),at('somb_pool','Верните расписку','Отдать конверт')],
  collectibles_cats:()=>catPlaces.map((key,i)=>({...at(key,'Тайник кота · '+(i+1)+' из 12','Открыть тайник','chips'),cat:'cat_'+(i+1)})),
  taxi_night_shift:()=>[stop('ruem_diner','Заберите ночного пассажира',{passengers:1}),stop('chav_vinyl','У музыкального магазина',{passengers:0}),
    stop('somb_pool','Второй пассажир',{passengers:1}),stop('rail_buffet','Остановитесь на вокзале',{passengers:0})],
  rob_cit_convoy:()=>[chase('kaz_depot','9th_ring','Перехватите инкассаторов'),fight('9th_ring','Отбейте машину',[1,6,2]),paid('9th_ring','Проверьте сейф'),evade(3)],
  heist_bruges_bank_finale:()=>['intro',fpv('bruges_office','Разведайте территорию банка'),scan('pat_parking','Получите пропуск «Брюгге-Финанс»','Сверить пропуск'),'mid',
    approach('Вход в хранилище',hide('bruges_coffee','Пройдите через служебный вход'),fight('bruges_office','Удержите главный вход',[6,2,7],[3,7,2])),
    paid('bruges_office','Снимите блокировку сейфа'),evade(4),stop('shir_boathouse','Доберитесь до эллинга'),'outro'],
}
const robberyPoints={ruem:'ruem_pvz',gomzovo:'gom_market',ninth_district:'9th_pvz',kazan_tract:'kaz_gas',
  sombatkhey:'somb_clinic',chavayn_boulevard:'chav_vinyl',patriarch_square:'pat_parking',rail_station:'rail_buffet',
  medvedevo:'med_pvz_flag',central_market:'mkt_pawn',bruges_embankment:'bruges_office',remzavod:'rem_chop',
  berezovo:'ber_hostel',kokshaysk_tract:'kok_camp'}
export function itinerary(m,site){
  const key=m.id.replace(/^(side_|m_(?=\d))/,'')
  const create=main[key]||optional[key]
  if(create){
    const steps=create()
    if(key==='5_03'){
      for(const q of steps.flatMap(s=>s.paths||[s])){
        if(q.site==='twr_roof')Object.assign(q,tower.pad,{label:q.label})
        if(q.action==='Поднять платформу')q.transfer=tower.lift
        if(q.action==='Спуститься')Object.assign(q,tower.lift,{label:q.label,transfer:tower.exit})
      }
    }
    return steps
  }
  if(!key.startsWith('rob_'))throw Error(m.id)
  const k=robberyPoints[(site?.loc_id||m.location_ids[0]).slice(4)]
  const stars=site?.heat||2
  return [scan(k,site?.name||m.name,'Осмотреть объект'),
    approach('Как действуем?',hide(k,'Дождитесь смены охраны'),fight(k,'Отбейте охрану',stars>2?[6,1,2]:[0,5]),fpv(k,'Отвлеките охрану')),
    paid(k,'Заберите выручку',key==='rob_atm_rip'?'match':'pulse'),evade(stars)]
}
