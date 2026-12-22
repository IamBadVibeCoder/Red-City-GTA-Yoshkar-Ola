import {settlement} from './settlements63.js'
import {practiceEntry} from './training.js'
import {monuments,monumentTarget} from './monuments.js'
import {bridgeMap} from './bridge-map.js'
import {platforms} from './rail-map.js'
import {stopRow} from './stop-map.js'
import stopNames from './stop-aliases41.json' with {type:'json'}
const stopAliases=new Map(stopNames.map(([x,z,...names])=>[x+','+z,names.map(normalize).join(' ')]))
import {parcelTags} from './parcels.js'
import {servicePin} from './service-route.js'
import {outdoors} from './outings.js'
import {wheelTicket} from './wheel.js'
import { dist } from './index.js'

const labels = {
  clinic:'Поликлиника',doctors:'Врач',department_store:'Универмаг',
  monument:'Монумент',artwork:'Арт-объект',
  bridge:'Пешеходный мост',
  autodrome:'Автодром',platform:'Железнодорожная платформа',bus_station:'Автовокзал',ticket:'Билетная касса',
  furniture:'Мебель',retail:'Магазин',shop:'Магазин',clothes:'Одежда',events_venue:'Видовой зал',university:'Институт',government:'Учреждение',office:'Офис',lighting:'Освещение',bathroom_furnishing:'Сантехника',
  chemist:'Бытовая химия',beverages:'Напитки',cheese:'Сырная лавка',
  wheel:'Аттракцион',gallery:'Галерея',pier:'Катамараны · Понтон · Семь буёв',beach:'Пляж · Плавание',
  dairy:'Молочная лавка',food:'Продукты',butcher:'Мясная лавка',motel:'Мотель',guest_house:'Гостевой дом',
  optician:'Оптика',beauty:'Салон красоты',library:'Библиотека', castle:'Крепость',
  alcohol:'Напитки',hairdresser:'Парикмахерская',bank: 'Банк', pawnbroker: 'Ломбард', pharmacy: 'Аптека', cinema: 'Кинотеатр', theatre: 'Театр', hospital: 'Больница',
  cafe: 'Кафе', restaurant: 'Ресторан', fast_food: 'Быстрая еда', bakery: 'Пекарня', bar: 'Бар',
  supermarket: 'Супермаркет', convenience: 'Продукты', outpost: 'Пункт выдачи', post_office:'Почта', hotel: 'Отель',
  station: 'Вокзал', school: 'Школа', kindergarten: 'Детский сад', fuel: 'АЗС', car_wash:'Автомойка',car_repair: 'Автосервис',
  mall: 'Торговый центр', marketplace: 'Рынок', florist: 'Цветы', police: 'Полиция', museum: 'Музей',
  city: 'Город', town: 'Посёлок', village: 'Населённый пункт', hamlet: 'Деревня', park: 'Парк',
  sports_centre: 'Спортивный центр', memorial: 'Памятник', square: 'Площадь', stop: 'Остановка',
  street: 'Улица', building: 'Адрес', residential: 'Подъезд', car: 'Автомобиль', goal: 'Задание', pin: 'Метка',
}
export const category = t => labels[t] || 'Место'

export const formatDistance = d => d < 1000 ? Math.round(d) + ' м'
  : (d/1000).toFixed(d < 10000 ? 1 : 0).replace('.', ',') + ' км'

export function normalize(text) {
  return text.toLowerCase().replace(/ё/g, 'е')
    .replace(/(^|\s)(ул|улица|проспект|просп|пр-т|дом|д|бульвар|б-р|пл|площадь|набережная|наб)(?=\s|[.,]|$)/g, ' ')
    .replace(/[\s.«»,:–—-]+/g, '')
}

function hub(w, point) {
  let nearest, cost = Infinity
  for (const q of w.places) {
    const d = (point.x-q.x)**2 + (point.z-q.z)**2
    if (d<cost) {
      nearest=q
      cost=d
    }
  }
  return nearest?.name
}

function entrance(d) {
  const offset=d.foodTruck?1.23:d.stairs?Math.min(1.34,Math.max(.63,d.stairs.start-.117)):2
  // A door marker may be on the landing, ahead of the actual wall.
  const at=d.stairs&&d.retailEntry?.p||d
  return {x:at.x+offset*d.nx,z:at.z+offset*d.nz}
}

export function doorOccupant(d){
  // Keep the map pointed at the hall. Preserve tenant order for saved rooms.
  return d.tenants.find(t=>t.type==='mall'||t.type==='department_store')??d.tenants[0]??{name:d.label||d.b.addr||'Подъезд',type:d.theme||'residential'}
}

export function targetFor(w, entry, player) {
  if(entry.card)return monumentTarget(w,entry.card)
  const driving=servicePin(entry,player)
  if(driving)return driving
  if(entry.type==='pin'&&entry.point?.service)return {...entry.point}
  let point = entry.point
  if (entry.b?.wheel) point=wheelTicket
  else if (entry.door) point = entrance(entry.door)
  else if (entry.b) {
    const b = entry.b
    const d = b.doors[0] || b.porches[0]
    if (d) point = entrance(d)
    else {
      const street = b.addr?.split(',')[0]
      point = (street && w.nearest(b.x,b.z,80,s=>s.r.name===street)) || w.nearest(b.x,b.z,50) || b
    }
  } else if (entry.options) {
    point = entry.options.reduce((a,b)=> dist(a, player)<dist(b,player)?a:b)
  }
  const selection={...w.safe(point.x,point.z,.55),label:entry.label}
  if(entry.type==='stop')selection.stop=true
  if(entry.type==='platform')selection.platform=entry.platform
  if(entry.type==='archway'&&Number.isInteger(entry.gate))selection.gate=entry.gate
  if(Number.isFinite(entry.yaw))selection.yaw=entry.yaw
  else if(entry.door)selection.yaw=Math.atan2(-entry.door.nx,entry.door.nz)
  return selection
}

// Short names refer to a destination, even when the bus stop has the
// identical name. Explicit stop queries still select a boarding platform.
function destinationNames(type,b,key){
  if(type==='hospital'){
    if(b?.id===29916)return ['дгб','йодгб','детская городская больница','городская детская больница',
      'детская больница','детская больница на волкова','больница соколовой','имени л и соколовой','соматический стационар']
    if(b?.id===2055)return ['дркб','детская республиканская клиническая больница','республиканская детская больница',
      'детская больница на медицинской']
  }
  if((type==='mall'||type==='department_store')&&key.startsWith('быта'))return ['дом быта',...(b?.id===29876?['смена']:[])]
  if(type==='clinic'&&key.startsWith('детскаяполиклиника№')){
    const num=key.split('№')[1]
    return ['детская поликлиника '+num,'детская поликлиника номер '+num,'дп'+num]
  }
}

export function directory(w) {
  const entries = [], linked = new Set(), districts=new Map()
  function district(p) {
    const name=w.cityBoundary&&settlement(p.x,p.z)
    if(name)return name
    const k = Math.round(p.x/250)*10000+Math.round(p.z/250)
    if (!districts.has(k)) districts.set(k, hub(w,p))
    return districts.get(k)
  }
  function add(label, type, point, detail='', b=null, door=null, options=null, former='', alias='') {
    if (!label) return
    const key = normalize(label)
    const where = district(point) || ''
    const extra = normalize(detail || '')
    const locality = normalize(where)
    const tags=type==='autodrome'?'занятия инструктор змейка автодром джек12 вождение автошкола':type==='platform'?'рельсы поезд электричка перрон станция жд вокзал':type==='outpost'?parcelTags(label)+(former?' '+parcelTags(former):''):type==='fuel'?'заправка бензин топливо дизель шины':type==='car_wash'?'мойка мойки помыть шампунь':type==='car'&&door?'автосалон дилер машины':''
    const search = [key, extra, locality, normalize(category(type)),tags].join(' ')+(alias?' '+normalize(alias):'')+
      (key==='relab'?' релаб':key==='мкосметик'?' магниткосметик':key==='моидокументы'?' мфц':'')
    const row={label,type,point,b,door,detail,options,where,key,search}
    const names=door&&destinationNames(type,b,key)
    if(names){
      row.titles=names.map(normalize)
      row.search+=' '+row.titles.join(' ')
    }
    entries.push(row)
  }
  for (const p of w.places) add(p.name,p.type,p)
  for(const card of monuments(w)){
    linked.add(card.poi)
    add(card.name,card.type,card.poi,card.detail||'')
    const row=entries.at(-1)
    row.card=card
    row.search+=' памятник история '+normalize(card.poi.name)
  }
  const spans=bridgeMap(w).entries
  for(const entry of [...outdoors(w),...platforms(w),...spans,...(w.sites?.training?[practiceEntry]:[])]){
    add(entry.label,entry.type,entry.point,entry.detail)
    Object.assign(entries.at(-1),entry)
  }
  for(const p of w.sites?.rides||[])if(p.ref){
    const q={x:p.x-p.s*(p.B+1.23),z:p.z+p.c*(p.B+1.23)}
    add(p.name,'park',p,'Центральный парк',null,null,[q])
  }
  for (const d of w.doors) for (const t of d.tenants) {
    if((d.liebRow64||d.family66)&&d.alternate!=null&&linked.has(t))continue
    linked.add(t)
    const entrance=d.b.mainHall?.retailEntry?.tenant===t?d.b.mainHall:d
    const address=t.addr&&(t.addr===d.b.otherAddress||t.type==='clinic'||t.type==='hospital')?t.addr:d.b.addr
    const detail=t.source==='restobarmost'?address+' · Рестобар · '+t.level+' этаж':
      t.chavayna76==='ram'?address+' · 2 этаж':address
    add(t.name,t.type,entrance,detail,d.b,entrance,null,t.formerParcel,t.searchAlias)
    if(t.name&&address&&d.b.addr&&address!==d.b.addr)entries.at(-1).search+=' '+normalize(d.b.addr)
  }
  for (const d of w.doors) if (d.sign) add(d.label,d.theme,d,d.b.addr,d.b,d)
  for (const d of w.doors) if ((d.porch?.ref||d.porch?.stairNo) && d.b.addr){
    const side=d.opposite?(d.porch.side==='street'?' · с улицы':' · со двора'):''
    const address=d.porch.lobbyAddress||d.b.addr,number=', подъезд '+(d.porch.ref||d.porch.stairNo)+side
    add(address+number,'residential',d,'',d.b,d,null,'',address===d.b.addr?'':d.b.addr+number)
  }
  for (const p of w.pois) if (!linked.has(p)) add(p.name,p.type,p,p.addr)
  for (const a of w.areas) if (a.name && a.name !== 'Набережная' && ['square','park'].includes(a.type))
    add(a.name,a.type,a)
  for(const p of w.stops){
    const row=stopRow(w,p)
    add(row.label,'stop',p,row.detail)
    const aliases=stopAliases.get(p.x+','+p.z)
    if(aliases)entries.at(-1).search+=' '+aliases
  }
  const streets = new Map()
  const bridgeNames=new Set(spans.map(r=>r.label))
  for (const r of w.roads) {
    if (!r.name||bridgeNames.has(r.name)) continue
    const point = {x:r.p[0],z:r.p[1]}
    const key = r.name + ' ' + district(point)
    if (!streets.has(key)) streets.set(key,{name:r.name,point,options:[]})
    if(r.ref==='88К-002')streets.get(key).tract=true
    streets.get(key).options.push(point)
  }
  for (const r of streets.values()){
    add(r.name,'street',r.point,'',null,null,r.options)
    if(r.tract)entries.at(-1).search+=' 88к002 88k002 козьмодемьянскийтракт'
  }
  for (const b of w.buildings) {
    if (b.addr || b.name) add(b.addr || b.name,'building',b,b.addr ? b.name : '',b)
    if (b.otherAddress) add(b.otherAddress,'building',b,b.addr,b)
  }
  return entries
}

// Rank exact house numbers and business titles before fuzzy matches. A search
// can contain locality, street and business in any order, with or without ул.
export function search(entries, query, origin, limit=32) {
  const text = normalize(query)
  const terms = query.split(/[\s,]+/).map(normalize).filter(Boolean)
  const found = []
  if (!text) return found
  for (const row of entries) {
    if (!row.search.includes(text) && !terms.every(t=>row.search.includes(t))) continue
    const locality = ['town','city','village','hamlet'].includes(row.type)
    const score = row.key===text ? (locality ? -2 : row.type==='stop' ? .5 : 0) :
      row.titles?.includes(text) ? .25 : row.key.startsWith(text) ? 1 :
      row.key.includes(text) ? 2 : row.door&&terms.includes(row.key)?2.5:
      row.door&&terms.every(t=>row.key.includes(t))?2.75:row.type==='building' ? 3 : 4
    found.push({row,score, d:dist(origin,row.point)})
  }
  found.sort((a,b)=>a.score-b.score||a.d-b.d)
  const unique = new Map()
  for (const {row} of found) {
    const key = row.type==='stop'?row.point:row.type+'|'+row.label+'|'+(row.where || '')+'|'+(row.detail || '')
    if (!unique.has(key)) unique.set(key,row)
    if (unique.size>=limit) break
  }
  return [...unique.values()]
}
