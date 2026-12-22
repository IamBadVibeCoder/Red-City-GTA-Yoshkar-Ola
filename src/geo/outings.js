import {practiceEntry} from './training.js'
import {slotsFor} from '../wardrobe.js'
import {stage,stageAt,rentalSlot} from './landing-stage.js'
import {wheelTicket} from './wheel.js'
import {matPoint} from '../pull-up.js'

// Avoid running the full city address search just to list the few outings.
// Fast travel arrives on the walkable side of the door or on the pontoon.
export const berth={
  ...stageAt(-19.973+rentalSlot*2.114,-8.705),
  ground:stage.floating,yaw:Math.atan2(-stage.s,-stage.c),y:.43
}
export function outdoors(w){
  if(!w.sites?.pier)return []
  return [
    {label:'Прокат катамаранов',point:berth,type:'pier',detail:'Причал · Патриаршая площадь',yaw:berth.yaw,
      info:'Правый трап, синий катамаран. Прогулка стоит 200 ₽. Возле причала можно начать гонку «Семь буёв».'},
    {label:'Пляж на Кокшаге',point:{x:1139.67,z:1622.13},type:'beach',detail:'Спуск у улицы Степана Разина',yaw:-.0698,
      info:'Пологий берег. Заходите в воду до глубины, герой поплывёт сам.'}
  ]
}
export function outings(w){
  const [pier,beach]=outdoors(w)
  const rows=[]
  if(pier)rows.push(pier)
  function hall(id,type,label,info){
    const d=w.doors[id]
    const tenant=d?.tenants.find(q=>q.type===type)
    if(!tenant)return
    rows.push({label,point:d,door:d,b:d.b,type,detail:tenant.addr||d.b.addr||'Набережная Брюгге',info,
      yaw:Math.atan2(-d.nx,d.nz)})
  }
  if(w.sites?.rides?.length)rows.push({label:wheelTicket.label,type:'wheel',point:wheelTicket,detail:'Центральный парк',
    info:'В кассе у входа купите билет за 350 ₽. Наверху откройте камеру телефона.',yaw:1.784})
  hall(1907,'gallery','Смотровые в «Башне»','В выставочном зале пройдите к дверям с выходом на крышу.')
  hall(479,'theatre','Спектакль «По счётчику»','Билет продаётся в кассе театра. В фойе наверху можно сыграть на рояле.')
  hall(2166,'cinema','Кинотеатр «Кинокомпас»','Выберите кинотеатр на входе. В зале показывают короткую «Утреннюю смену».')
  hall(64,'cinema','Кинотеатр «Октябрь»','Короткометражка «Последний троллейбус». Подойдите к кассе в фойе.')
  hall(2100,'theatre','Республиканский театр кукол','В зале идёт «Забытый зонт». Билет можно купить в театре.')
  hall(3,'theatre','Театр драмы им. М. Шкетана','«Забытый зонт» на большой сцене. Вход со стороны площади Ленина.')
  hall(1558,'museum','Музей истории и археологии','В музее три этажа. Подойдите к экспонату, чтобы узнать о нём больше.')
  hall(1844,'museum','Музей сыра','Заходите с набережной. Выберите музей, чтобы попробовать сыр и пройти мастер-класс.')
  hall(7536,'events_venue','Седьмое небо','Поднимитесь в зал на 17-м этаже. Рядом с окнами есть выход на смотровую площадку.')
  hall(445,'museum','Национальный музей им. Т. Е. Евсеева','Поверните направо от входа. На лесной диораме оживают два лося.')
  hall(1478,'museum','Историко-художественный музей в Медведеве','В зале местных ремёсел можно запустить старинный ткацкий станок.')
  hall(2286,'escape_game','Квест «Дом с тремя голосами»','Найдите шкатулку у правой стены, прочтите записку и повторите мелодию дома.')
  hall(196,'station','Катя у мольберта','На железнодорожном вокзале сверните к левому ряду кресел. Художница потеряла альбом.')
  hall(2054,'bus_station','Палыч с термосом','На автовокзале у левого прохода сидит бывший водитель. Спросите, что он ищет.')
  hall(306,'bus_station','Выставка «Два вокзала»','В старом здании ждут портрет и кассету. Ищите Катю на Яналова, Палыча на Ленинском.')
  hall(2027,'bar','Боулинг в «Мюллер Холл»','У четвёртой дорожки следите за шаром. Нажмите ещё раз, чтобы бросить. Два броска на десять кеглей.')
  hall(1839,'bar','Танцы «На Луне»','Поверните к сцене с кассетами. Попадите в ритм 16 раз. Спокойный темп, 100 ударов в минуту.')
  hall(0,'nightclub','Танцпол Stone club','На танцполе справа темп быстрее. Нажимайте в такт, когда метка между голубыми скобками.')
  const bar=w.sites.pullUps?.find(b=>b.kind==='park')
  if(bar)rows.push({label:'Турник в Семёновке',type:'workout',point:matPoint(bar),yaw:bar.yaw,
    detail:'Сквер у водонапорной башни',info:'Подойдите к перекладине. Цель на день — шесть подтягиваний за один подход.'})
  if(w.sites?.training)rows.push(practiceEntry)
  if(beach)rows.push(beach)
  return rows
}
export const filters=[
  ['Досуг','compass'],['Еда','shop',['cafe','bar','fast_food','bakery','restaurant','food','supermarket','dairy','butcher','convenience']],
  ['Банки','bank',['bank']],['Отели','home',['hotel','motel','guest_house']],['Аптеки','medic',['pharmacy']],['Транспорт','nav',['stop','station','bus_station','ticket']],
  ['Стрижка','user',['hairdresser']],
  ['Одежда','bag',['clothes','shoes','sports','second_hand','tailor'],entry=>slotsFor({type:entry.type,name:entry.label}).length],
  ['Ломбарды','rob',['pawnbroker']],
  ['АЗС','fuel',['fuel'],e=>!!e.door?.fuelPump],
  ['Мойки','rain',['car_wash'],e=>!!e.door?.carWash],
  ['Автосалоны','car',['car'],e=>!!e.door],
  ['Поезда','rail',['platform']],
  ['ПВЗ','shop',['outpost','logistics']],
  ['Кафе и бары','star',['cafe','bar','fast_food','restaurant','pub','nightclub']],
  ['Магазины','shop',['supermarket','dairy','butcher','convenience','mall','electronics','mobile_phone','shoes','clothes','hardware','books','gift','sports','jewelry','department_store']],
  ['Сервис','car',['car_parts','car_repair','tyres','motorcycle']],
  ['Памятники','storylog',['monument','memorial','artwork'],entry=>!!entry.card],
  ['Больницы','medic',['hospital','clinic']],
  ['ТЦ','shop',['mall','department_store']]
]
export function nearby(w,entries,choice,p,limit=28){
  if(!choice)return outings(w)
  const [,,types,accept]=filters[choice]||[]
  if(!types)return []
  const rows=[]
  for(const entry of entries){
    if(!types.includes(entry.type)||accept&&!accept(entry))continue
    rows.push({entry,distance:(entry.point.x-p.x)**2+(entry.point.z-p.z)**2})
  }
  rows.sort((a,b)=>a.distance-b.distance)
  return rows.slice(0,limit).map(a=>a.entry)
}
