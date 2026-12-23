import {listedBranches} from './branches.js'

const upper=new Set(['Super8','Slavia','Familia','ДНС','Твое','Acoola','Befree','Книга+','Kari','Яблоко',
  '21shop','Сплав','Incanto','Palmetta','Соренто',"Rostic's",'БлинБери','Бургер Кинг','Мушу','Zarina',
  'Сербия','Мидийное место','Детский мир','Империя сумок','SportPlace','Ninel','Спортмастер','Kalnaus',
  'Milavitsa','Noskoff','Dzintars','VR Zone','Остров Сокровищ','Стрижинка','Subjoy'])
// The arcade follows the operator's posted hours. The grocery shop and
// the cinema have their own sessions. Last film time varies, so its closing
// hour is an estimate based on the public cinema card.
const schedules={
  'Эссен':'10:00-22:00','Перекрёсток':'09:00-23:00','Super8':'10:00-23:00',
  'МТС':'10:00-21:45','Бургер Кинг':'09:30-22:00','Zarina':'10:00-21:00'
}
const checked=new Set(['Мегафон','Детский мир','Zolla','Kari','Яхонт','Спортмастер','Теле2',"Л'Этуаль",
  'Наше Золото','Ninel','Calzedonia','Сербия','Мушу','Книга+','Sunlight','Планета здоровья','Суши-Маркет'])
const additional=[['VR Zone','indoor_playground'],['Остров Сокровищ','indoor_playground'],
  ['Стрижинка','hairdresser'],['Subjoy','fast_food']]

export function essenShops54(w,contains){
  const b=w.buildings[29040],d=w.doors[2040]
  if(!w.sites.angling53||!b||d?.b!==b||!d.tenants.some(t=>t.name==='Эссен'))return []
  // The Kirova entrance has its own shop list. Add the same gallery as
  // a choice without duplicating tenants or renumbering saved shop slots.
  const front=w.doors[2042]
  if(front?.b===b)front.arcadeEntry=d.tenants.find(t=>t.name==='Эссен')
  const list=listedBranches(w,contains,additional.map(([name,type])=>[name,type,'essen54',[[29040,'улица Кирова, 6',2040]]]))
  for(const t of list)t.branchHours='10:00-22:00'
  // Preserve the original street entrances and room keys, even for stores on
  // level 2. Interior doors in the arcade refer to these very same tenants.
  for(const door of b.doors)for(const t of door.tenants){
    if(Object.hasOwn(schedules,t.name))t.branchHours=schedules[t.name]
    else if(checked.has(t.name)&&t.type!=='pawnbroker')t.branchHours='10:00-22:00'
    if(t.type!=='mall')t.level=upper.has(t.name)?2:1
  }
  return list
}
