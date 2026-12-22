// Stock and prices belong to the game. Only broad product families are
// inferred from a sign or catalogue. See docs/vehicles-motor.md.
const goods={}
function section(section){
  return (id,title,unit,price,art,effect,note,fit=false,amount=0)=>{
    goods[id]={id,title,unit,price,section,art,effect,note,fit,amount}
  }
}

const road=section('В дорогу')
road('kit','Ремкомплект','набор',550,'case','hp','Восстановит до 35 ед. прочности. Стёкла и колёса отдельно.',false,35)
road('plug','Жгуты для шин','комплект',110,'plug','patch','Закрывают один прокол.')
road('seal','Герметик для бака','тюбик',185,'seal','tank','Устранит течь на заглушённой машине.')
road('lamp','Комплект автоламп','2 шт.',125,'bulb','lamp','Включит одну повреждённую фару или фонарь.')
road('fuse','Автопредохранители','10 шт.',85,'fuse','lamp','Вернут свет в один блок оптики.')
road('gas','Канистра АИ-92','5 л',350,'gas','regular','Для бензиновых машин на АИ-92.')
road('premium','Канистра АИ-95','5 л',375,'premium','premium','Для бензиновых машин на АИ-95.')
road('diesel','Канистра ДТ','5 л',395,'diesel','diesel','Запас для машины с дизелем.')

const motor=section('Сервис')
motor('oil','Моторное масло','4 л',225,'oil','hp','Восстановит до 10 ед. прочности.',false,10)
motor('tractor','Масло для спецтехники','10 л',370,'tractor','hp','Для грузовика. До 20 ед. прочности.',true,20)
motor('coolant','Антифриз','5 л',160,'coolant','hp','Восстановит до 7 ед. прочности.',false,7)
motor('filter','Масляный фильтр','1 шт.',105,'filter','hp','Восстановит до 5 ед. прочности.',true,5)
motor('battery','Аккумулятор','1 шт.',480,'battery','hp','Восстановит до 28 ед. прочности.',true,28)
motor('belts','Приводные ремни','комплект',180,'belt','hp','Восстановят до 10 ед. прочности.',true,10)
motor('filterSet','Комплект фильтров','3 шт.',240,'filter','hp','Восстановит до 13 ед. прочности.',true,13)
motor('atf','Трансмиссионное масло','1 л',175,'atf','hp','Восстановит до 8 ед. прочности.',false,8)

const wheel=section('Колёса')
wheel('spare','Запасное колесо','1 шт.',165,'spare','patch','Заменит одну пробитую шину.',true)
wheel('hub','Стальной диск','1 шт.',190,'rim','patch','Заменит одно повреждённое колесо.',true)
wheel('city','Городские шины','комплект',290,'city','city','Для асфальта. Заменят все шины.',true)
wheel('rain','Дождевые шины','комплект',540,'rain','rain','Лучше в дождь, хуже на грунте. Заменят все шины.',true)
wheel('trail','Внедорожные шины','комплект',640,'trail','trail','Лучше на грунте, хуже на асфальте. Заменят все шины.',true)

const body=section('Кузов')
body('windshield','Лобовое стекло','1 шт.',330,'glass','front','Заменит разбитое лобовое стекло.',true)
body('side','Боковое стекло','1 шт.',140,'side','side','Заменит одно стекло в двери.',true)
body('rear','Заднее стекло','1 шт.',250,'rear','rear','Заменит разбитое заднее стекло.',true)
body('head','Блок-фара','1 шт.',145,'head','head','Заменит одну разбитую фару.',true)
body('tail','Задний фонарь','1 шт.',115,'tail','tail','Заменит один разбитый фонарь.',true)
body('trailer','Фонарь прицепа','1 шт.',90,'tail','tail','Подходит и для ремонта задней оптики.')
body('bumper','Бампер в цвет','1 шт.',315,'bumper','bumper','Заменит повреждённый бампер.',true)
body('door','Дверь в сборе','1 шт.',385,'door','door','Уберёт вмятину и заменит стекло в одной двери.',true)
body('usedDoor','Дверь с разбора','1 шт.',265,'used','door','Уберёт вмятину и заменит стекло в одной двери.',true)

const wash=section('Уход')
wash('shampoo','Автошампунь','флакон',125,'shampoo','wash','На мойке со своим средством платите 130 ₽ вместо 290 ₽.')
wash('foam','Активная пена','1 л',160,'foam','clean','Смоет до половины шкалы загрязнения.',false,.5)
wash('cloth','Микрофибра','2 шт.',65,'cloth','clean','Снизит загрязнение на 15 делений из 100.',false,.15)
wash('spray','Очиститель стёкол','500 мл',85,'spray','clean','Снизит загрязнение на 20 делений из 100.',false,.20)
wash('wax','Быстрый воск','500 мл',195,'wax','clean','Снизит загрязнение на 60 делений из 100.',false,.6)
wash('fluid','Стеклоомыватель','4 л',105,'fluid','clean','Снизит загрязнение на 25 делений из 100.',false,.25)
wash('jet','Минимойка','1 шт.',1950,'jet','jet','Многоразовая. Смоет грязь у личной машины.')

const sound=section('Электроника')
sound('locator','Брелок поиска','1 шт.',720,'remote','beacon','Метка на карте и вспышки поворотников личной машины.')
sound('tag','Поисковая метка','1 шт.',480,'tag','tag','Покажет на карте, где личная машина.')
sound('stereo','Автомагнитола','1 шт.',950,'radio','stereo','Добавит чёткости музыке в машине.')
sound('bass','Коаксиальная акустика','2 шт.',750,'bass','bass','Усилит басы в музыке. Голоса не изменятся.')

const kit=section('Мотоэкипировка')
for(const [i,tone] of ['Алый','Слоновая кость','Индиго'].entries()){
  kit('helmet'+(i+1),'Мотошлем «'+tone+'»','1 шт.',480+70*i,'helmet'+(i+1),'helmet',
    'Свой цвет шлема на мотоцикле. Нажмите повторно для возврата к базовому.',false,i+1)
}

const job=section('Работы')
job('full','Ремонт под ключ','все узлы',850,'lift','full','Вернёт прочность, выправит кузов и починит все узлы.')
job('tank','Ремонт бака','работа',260,'tank','tank','Полностью устранит утечку.')
job('vulc','Ремонт шин','за колесо',130,'plug','allTyres','В мастерской устранят все проколы.')
job('polish','Полировка кузова','работа',245,'polish','polish','Смоет грязь и уберёт мелкие следы столкновений.')
job('panels','Кузовной ремонт','работа',485,'door','panels','Мастер выправит все вмятины.')
job('glazing','Замена стёкол','работа',350,'glass','windows','Мастер заменит все разбитые стёкла.')
job('light','Ремонт оптики','работа',210,'head','lights','Мастер восстановит все фары и фонари.')
job('service','Замена масла и фильтров','работа',375,'oil','hp','Восстановит до 25 ед. прочности.',false,25)
job('check','Диагностика','осмотр',0,'check','check','Проверить техническое состояние личной машины.')
job('expert','Оценка автомобиля','осмотр',0,'check','appraisal','Посмотреть состояние машины и её оценку в игре.')

export const motorGoods=Object.freeze(goods)
export const isService=item=>item.section==='Работы'

// The same counter can be listed under different OSM shop tags. Match
// names only within the automotive categories so a generic store or
// clothes shop never acquires an automotive menu.
const counters={
  car_parts:'Запчасти',car_repair:'Мастерская',tyres:'Шины и диски',vehicle_inspection:'Техосмотр',
  fuel:'Автотовары',car_wash:'Уход за машиной',car:'Салон',vehicle:'Салон',truck:'Грузовая техника',
  motorcycle:'Мототовары',trailer:'Для прицепов',car_rental:'Перед поездкой'
}
export function motorTitle(t){
  if(!Object.hasOwn(counters,t?.type))return null
  const n=t.name||''
  if(t.type==='car'&&/автозалог/iu.test(n))return 'Оценка машины'
  if(t.type==='car'&&/бош сервис/iu.test(n))return 'Приёмка в сервис'
  if(t.type==='car_parts'&&/studia/iu.test(n))return 'Автозвук'
  if(t.type==='car_parts'&&/starline/iu.test(n))return 'Охрана автомобиля'
  if(/шиномонтаж|[0-9]+ кол[её]с/iu.test(n))return 'Шиномонтаж'
  return counters[t.type]
}

const tread='city rain trail spare hub plug'
const care='shampoo cloth foam spray wax fluid'
const garage='check full vulc tank panels glazing light service'
const spares='kit filter oil battery coolant belts filterSet atf lamp fuse plug seal'
const panels='head tail bumper windshield side rear door'
const travel='fluid spray cloth lamp fuse oil coolant plug kit'
const hub='stereo bass locator tag fuse'
function selection({name:n='',type}){
  if(type==='fuel'){
    const fluids=' gas premium diesel'
    if(/медгаз/iu.test(n))return 'cloth fluid oil plug coolant lamp fuse'
    if(/лукойл|teboil/iu.test(n))return 'oil atf fluid coolant spray cloth lamp fuse kit plug'+fluids
    if(/татнефть/iu.test(n))return 'fluid cloth spray lamp fuse oil coolant atf kit plug seal'+fluids
    return travel+fluids
  }
  if(type==='car_wash')return /лератон|s7/iu.test(n)?care+' polish':'shampoo cloth spray wax foam'
  if(type==='vehicle_inspection')return 'check'
  if(type==='car_rental')return 'check'
  if(type==='motorcycle')return /скутер/iu.test(n)?'helmet3 helmet2 plug lamp fuse cloth spray kit':'helmet1 helmet2 helmet3 plug lamp spray cloth kit fuse'
  if(type==='trailer')return 'trailer fuse lamp plug kit cloth'
  if(type==='tyres'||/63 колеса/iu.test(n)){
    if(/kolobox|колёса даром/iu.test(n))return tread+' vulc battery oil filter kit lamp fluid'
    if(/63 колеса/iu.test(n))return tread+' vulc oil service'
    if(/шиномонтаж/iu.test(n))return 'vulc plug spare city rain trail'
    return tread+' vulc'
  }
  if(type==='car_parts'){
    if(/starline/iu.test(n))return 'locator tag fuse'
    if(/studia/iu.test(n))return hub
    if(/kärcher|для автомойки/iu.test(n))return 'jet '+care
    if(/разбор/iu.test(n))return 'usedDoor head tail bumper side rear windshield spare'
    if(/трактор/iu.test(n))return 'tractor filter battery belts lamp coolant atf'
    if(/лада деталь|^лада$/iu.test(n))return spares+' '+panels+' fluid cloth spare'
    if(/exist|rossko|auto-euro/iu.test(n))return spares+' '+panels+' '+tread.replace(' plug','')+' '+care
    if(/автокорея/iu.test(n))return 'filter belts head tail battery coolant oil atf lamp'
    if(/кардан/iu.test(n))return 'belts atf oil filter kit lamp plug coolant'
    return spares+' head tail fluid spare'
  }
  if(type==='car_repair'||/бош сервис/iu.test(n)){
    if(/шиномонтаж|100 колёс/iu.test(n)&&!/замена масла/iu.test(n))return 'vulc plug spare city rain trail'
    if(/detail|детейл|restovrator/iu.test(n))return 'polish '+care
    if(/разбор/iu.test(n))return 'usedDoor head tail bumper side rear windshield spare'
    if(/акпп|замены масла|техцентр двс/iu.test(n))return 'check service atf oil filter filterSet coolant'
    if(/yo-gaz/iu.test(n))return 'check tank filter'
    if(/truck/iu.test(n))return 'check full tank vulc service tractor belts battery'
    if(/fit service|бош сервис|лада деталь/iu.test(n))return garage+' '+spares
    return garage+' kit oil lamp'
  }
  if(/автозалог/iu.test(n))return 'expert'
  if(type==='truck')return 'battery filter oil belts head tail lamp kit'
  return 'kit filter oil battery head tail spare cloth lamp'
}
export function inventoryFor(t){
  return motorTitle(t)?selection(t).split(' ').map(k=>goods[k]):[]
}
