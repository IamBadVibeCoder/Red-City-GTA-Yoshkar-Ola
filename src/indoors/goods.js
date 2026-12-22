// Stable ids are shared by shop counters, orders and the player's bag.
// Prices are integer roubles in the game economy. No stock or customer
// data from the external stores is retrieved by the game client.
import {venue} from './venues.js'
import {icon} from '../icons.js'

const items=new Map()
function group(section,art,rows){
  for(const [id,title,unit,price,effect] of rows){
    if(items.has(id))throw Error('Repeated item '+id)
    items.set(id,{id,title,unit,price,art,section,effect})
  }
}
group('Аксессуары','bag',[
  ['lighter-case','Зажигалка','1 шт.',120],
  ['pocket-box','Металлический футляр','1 шт.',320],
  ['mouth-piece','Индивидуальный мундштук','1 шт.',170],
])
group('Спортивное питание','bag',[
  ['protein-bar','Протеиновый батончик','60 г',114],
  ['whey','Сывороточный протеин','900 г',2730],
  ['gainer','Гейнер','1 кг',1530],
  ['isotonic','Изотоник','500 мл',124],
  ['peanut-paste','Арахисовая паста','300 г',269],
])
group('Питьевая вода','bag',[
  ['spring-small','Питьевая вода','500 мл',53],
  ['spring-sparkling','Газированная вода','1,5 л',75],
  ['spring-large','Бутыль для кулера','19 л',286],
])
group('Зоотовары','heart',[
  ['cat-treat','Лакомство для кошек','50 г',115],
  ['dog-treat','Лакомство для собак','95 г',149],
  ['pet-ball','Мяч с пищалкой','6 см',229],
  ['pet-bowl','Стальная миска','400 мл',239],
  ['pet-leash','Поводок','2 м',440],
  ['fish-food','Хлопья для рыб','50 г',130],
  ['pet-net','Сачок для аквариума','10 см',135],
])
group('Для детей','bag',[
  ['kid-hood','Детская толстовка','хлопок',810],
  ['kid-scarf','Детский снуд','вязаный',290],
])
group('Коллекции','star',[
  ['enamel-mark','Значок с эмалью','1 шт.',140],
  ['glass-vase','Ваза из хрусталя','1 шт.',930],
  ['tea-pair','Фарфоровая чайная пара','чашка с блюдцем',450],
  ['retro-bio','Книга из букиниста','твёрдый переплёт',220],
])
group('Печать','map',[
  ['photo-print','Фотография на матовой бумаге','10 × 15 см',29],
  ['photo-magnet','Магнит с фотографией','1 шт.',130],
  ['photo-shirt','Футболка с печатью','1 шт.',950],
  ['copy-a4','Копия документа','А4 · чёрно-белая',12],
  ['print-colour','Цветная распечатка','А4 · один лист',39],
  ['file-a4','Файл для документов','А4',7],
])
group('Церковная лавка','star',[
  ['candle','Восковая свеча','одна штука',25],
  ['calendar','Православный календарь','настенный',185],
  ['icon-small','Дорожная икона','деревянная рамка',335],
])
group('Электроника','phone',[
  ['usb-c','Кабель USB-C • 60 Вт','1 м',119],
  ['battery','Внешний аккумулятор','20 000 мА·ч',3890],
  ['phones','Беспроводные наушники','с зарядным кейсом',1490,'stereo'],
  ['power','Сетевой адаптер','20 Вт',690],
  ['phone-case','Прозрачный чехол','силикон',390],
  ['glass','Защитное стекло','салфетки в комплекте',490],
])
group('Автозвук','phone',[
  ['bass-wire','Акустический кабель','2 м',220],
  ['bass-pair','Коаксиальные динамики','16 см · пара',2150],
  ['bass-amp','Четырёхканальный усилитель','4 × 60 Вт',6800],
  ['bass-sub','Сабвуфер','12 дюймов',5400],
])
group('Климат','home',[
  ['climate-remote','Универсальный пульт','для кондиционера',730],
  ['climate-filter','Сменный фильтр','комплект',850],
  ['climate-wash','Очиститель сплит-систем','400 мл',445],
])
group('Для дома','home',[
  ['gloves','Перчатки хозяйственные','1 пара',99],
  ['mop','Салфетки из микрофибры','3 шт.',149],
  ['thermos','Термокружка','450 мл',699],
  ['lamp','Налобный фонарь','на аккумуляторе',890,'light'],
  ['umbrella','Складной зонт','3 сложения',790,'umbrella'],
])
group('Рюкзаки и сумки','bag',[
  ['pack-day','Городской рюкзак','20 л',1690,'space'],
  ['waist','Поясная сумка','2 л',749],
  ['wallet','Бумажник','искусственная кожа',590],
  ['shopper','Сумка-шопер','плотный хлопок',349],
])
group('Аксессуары','user',[
  ['hat','Вязаная шапка','тёмно-синяя',549],
  ['scarf','Шарф в клетку','шерсть и акрил',799],
  ['mittens','Перчатки для сенсорного экрана','1 пара',349],
  ['belt','Брючный ремень','кожа',990],
  ['socks','Носки спортивные','3 пары',399],
])
group('Туризм','compass',[['camp-stove','Походная плитка','в кейсе',1270,'stove']])
group('Спорт','bike',[
  ['cycle-pump','Велонасос Stern CP-5','ручной',499],
  ['cycle-bottle','Велофляга','650 мл',399],
  ['cycle-lock','Велозамок','с тросом',779],
  ['ball','Футбольный мяч','размер 5',899],
])
group('Для школы','notes',[
  ['pen','Шариковые ручки','синие, 3 шт.',79],
  ['pencils','Цветные карандаши','12 цветов',169],
  ['sketch','Альбом для рисования','40 листов',119],
  ['notebook','Тетрадь в клетку','48 листов',59],
])
group('Городские сувениры','star',[
  ['cat','Магнит с котом','керамика',120],
  ['trinket','Брелок «Йошка»','береста',180],
  ['mug','Кружка с городом','330 мл',390],
  ['doll','Расписная матрёшка','5 кукол',1490],
  ['linen','Салфетка с марийской вышивкой','лён',690],
  ['card','Открытка «Брюгге»','10 × 15 см',59],
  ['album','Альбом о Марий Эл','твёрдый переплёт',1150],
])
group('Книги и пресса','storylog',[
  ['guide','Путеводитель','Йошкар-Ола и окрестности',250],
  ['stories','Марийские сказки','с иллюстрациями',549],
  ['paper','Городская газета','свежий выпуск',49],
  ['cross','Сборник сканвордов','64 страницы',89],
  ['envelope','Папка на кнопке','формат А4',61],
])
group('Букеты','heart',[
  ['rose','Красные розы','5 шт. · 50 см',1090],
  ['gerbera','Герберы','3 шт. в крафте',590],
  ['autumn','Кустовые хризантемы','5 веток',1490],
  ['lily','Ветка лилии','70 см',540],
])
group('Инструменты','settings',[
  ['tape','Рулетка','5 м',319],
  ['drill','Аккумуляторная дрель','12 В · в кейсе',3990],
  ['bits','Набор бит','10 шт.',329],
  ['screwdriver','Отвёртка','крестовая PH2',159],
  ['grip','Рабочие перчатки','с покрытием',115],
  ['bulb','Светодиодная лампа','цоколь E27 · 9 Вт',170],
  ['lead','Удлинитель','3 розетки · 3 м',449],
  ['socket','Розетка','двойная',259],
  ['dir','Уровень','40 см',449],
])
group('Кондитерские насадки','bag',[
  ['multi-drop5','Насадка «Толстая капля»','5 шт.',280],
  ['multi-drop10','Мультикон «Толстая капля»','10 шт.',560],
  ['multi-thin','Адаптер «Тонкая капля»','9 шт.',693],
  ['multi-x-yellow','Конус-Х жёлтый','с адаптером',148],
  ['multi-x-green','Конус-Х зелёный','с адаптером',148]
])
group('Для сада','sun',[
  ['packet-carrot','Семена моркови','пакетик',42],
  ['packet-tomato','Семена томатов','пакетик',53],
  ['compost','Грунт для рассады','5 л',119],
  ['prune','Секатор','20 см',569],
  ['trowel','Садовый совок','узкий',199],
  ['seed','Семена укропа','3 г',29],
])
group('Рыбалка','tour',[
  ['float','Поплавок','3 г',75],
  ['line','Леска','100 м',229],
  ['spoon','Блесна','вращающаяся',199],
  ['lure','Воблер','90 мм',399],
  ['jig','Джиг-головка','12 г',69],
  ['hooks','Рыболовные крючки','10 штук',109],
  ['bait','Прикормка для леща','1 кг',259],
  ['leader','Рыболовный поводок','25 см',79],
  ['reel','Катушка','безынерционная',1490],
  ['box-bait','Коробка для приманок','12 ячеек',319],
])
group('Уход','secret',[
  ['brush','Зубная щётка','средняя жёсткость',99],
  ['soap','Туалетное мыло','90 г',79],
  ['cream','Крем для рук','75 мл',159],
  ['foam','Пенка для умывания','150 мл',399],
  ['balm','Бальзам для губ','4 г',189],
  ['scent','Миниатюра духов','5 мл',590],
  ['perfume','Туалетная вода','50 мл',1690],
  ['mascara','Тушь для ресниц','9 мл',379],
  ['hair-ties','Резинки для волос','6 шт.',89],
  ['paste','Зубная паста','100 мл',143],
  ['shampoo','Шампунь','400 мл',239],
])
group('Бытовая химия','home',[
  ['wash-gel','Гель для стирки','1 л',329],
  ['dishes','Средство для мытья посуды','450 мл',96],
])
group('Для интерьера','home',[
  ['sofa-pillow','Диванная подушка','40 × 40 см',620],
  ['sleep-pillow','Подушка для сна','50 × 70 см',790],
  ['pillow-pair','Комплект наволочек','хлопок · 2 шт.',490],
  ['light-sheet','Простыня','150 × 215 см',689],
  ['hand-towel','Махровое полотенце','50 × 90 см',329],
  ['stemware','Комплект бокалов','стекло · 6 шт.',1790],
  ['tea-pot','Заварочный чайник','стекло · 750 мл',760],
  ['crystal-vase','Хрустальная ваза','22 см',2690],
  ['cabinet-knob','Мебельная ручка','128 мм',97],
  ['seat-pad','Подушка на стул','38 × 38 см',490],
])
group('Часы и украшения','time',[
  ['cell-watch','Батарейка для часов','таблетка · 1 шт.',179],
  ['quartz','Кварцевые часы','стальной корпус',1450],
  ['strap','Ремешок для часов','20 мм',570],
  ['pearls','Серьги-пусеты','серебро',1690],
  ['wrist','Браслет','красная нить и серебро',1190],
  ['pendant','Кулон','серебро',990],
])
group('Для праздника','star',[
  ['party-kit','Набор воздушных шаров','10 шт.',120],
  ['silver-number','Фольгированная цифра','86 см',239],
  ['blue-star','Голубая звезда с гелием','45 см',249],
  ['party-light','Свечи для торта','12 шт.',89],
  ['party-wrap','Подарочная упаковка','1 лист',78],
  ['party-tube','Коробка-тубус','1 шт.',179],
  ['party-bag','Пакет для подарка','1 шт.',96],
])
group('Игрушки','star',[
  ['plush-key','Мягкая игрушка-брелок','1 шт.',20],
  ['bear','Плюшевый мишка','30 см',849],
  ['blocks','Конструктор «Город»','140 деталей',1090],
  ['bus','Модель городского автобуса','1 к 64',449],
  ['puzzle','Пазл «Осенний парк»','260 деталей',390],
])
group('Компьютеры','hard-drive',[
  ['mouse','Мышь USB','оптическая',379],
  ['drive','Флешка USB 3.0','64 ГБ',649],
  ['keyboard','Клавиатура','проводная',819],
  ['lan','Сетевой кабель','RJ-45 · 3 м',199],
  ['router','Маршрутизатор','двухдиапазонный',2490],
  ['adapter','Сетевой адаптер USB','гигабитный',799],
])
group('Обувь','feet',[
  ['lace','Шнурки','120 см · чёрные',150],
  ['insole','Стельки','войлок',189],
  ['boot','Крем для обуви','чёрный · 50 мл',219],
])
group('Рукоделие','bag',[
  ['skein','Пряжа','моток 100 г',217],
  ['thread','Швейные нитки','катушка 200 м',49],
  ['zipper','Молния для куртки','60 см',184],
  ['knitting','Спицы для вязания','пара 4 мм',235],
])
const pick=keys=>keys?keys.split(' ').map(id=>{
  const item=items.get(id)
  if(!item)throw Error('Missing product '+id)
  return item
}):[]
export function deliveryGoods(tenant){
  const n=tenant?.name||''
  if(/ламода|lamoda/iu.test(n))return pick('hat scarf mittens belt socks pack-day waist wallet shopper umbrella')
  if(/детский мир/iu.test(n))return pick('pen pencils notebook sketch ball pack-day')
  if(/dns|днс|ситилинк/iu.test(n))return pick('usb-c battery phones power phone-case glass')
  return pick('usb-c battery phones power lamp gloves mop umbrella thermos pack-day waist shopper hat scarf mittens cycle-pump cycle-bottle ball camp-stove')
}
export const goodsIcon=item=>icon(item.art,29)
export const getGoods=id=>items.get(id)
export function receiveGoods(g,id){
  const item=getGoods(id)
  if(!item||!g.inventory)return false
  const n=g.inventory[item.title]||0
  if(!Number.isSafeInteger(n)||n<0||n>=(item.effect?1:24))return false
  g.inventory[item.title]=n+1
  return true
}

const mobile='phones usb-c glass phone-case power battery'
const computer='mouse keyboard drive lan adapter router usb-c phones'
const school='notebook pen envelope sketch pencils'
const gift='cat trinket mug card linen doll album'
const cleaner='soap cream brush foam balm'
const home='gloves mop thermos bulb shopper'
const outdoors='lamp thermos camp-stove pack-day mittens'
const angling='float line spoon lamp thermos'
const tools='screwdriver grip tape dir bits drill lamp'
const wire='bulb socket lead'
const bouquet='rose gerbera autumn lily card'
const sports='cycle-pump cycle-bottle cycle-lock ball socks pack-day waist'
const toys='blocks bus bear puzzle ball'
const precious='pearls wrist pendant'
const assortment={
  mobile_phone:mobile,electronics:mobile+' '+computer.split(' ').slice(0,6).join(' ')+' lead',
  computer,hifi:'phones usb-c lead',radiotechnics:'usb-c power lead screwdriver',
  variety_store:home+' cream soap pen notebook pencils sketch',
  electronics_repair:'usb-c glass power',telecommunication:'lan router adapter',
  sports,outdoor:outdoors,fishing:angling,bicycle:'cycle-pump cycle-lock cycle-bottle',
  clothes:'hat scarf mittens belt socks',second_hand:'scarf belt wallet hat',
  shoes:'lace insole boot socks',fashion_accessories:'scarf belt wallet umbrella',
  bag:'pack-day waist wallet shopper umbrella',pawnbroker:'quartz '+precious,
  jewelry:precious,watchmaker:'quartz strap',
  books:'guide stories album card '+school,newsagent:'paper cross pen',
  stationery:school,craft:'pencils sketch pen notebook',
  florist:bouquet,garden_centre:'grip seed prune trowel',agrarian:'seed grip trowel',
  toys,baby_goods:'bear puzzle ball',gift,
  cosmetics:'balm cream foam scent perfume',perfumery:'scent perfume',chemist:cleaner+' gloves mop',
}
const hardware={
  'Дом и ремонт':tools,'Хозтовары':home,'Товары для дома':home+' umbrella lamp',
  'Салон света':wire,'Рыбалка':angling,'Садовая техника':'prune grip trowel lamp',
}
function selection(t,offer){
  if(t.arcade71==='arcade'&&t.name==='Головные уборы')return 'hat scarf mittens kid-scarf'
  if(t.druzhby68==='multi')return 'multi-drop5 multi-drop10 multi-thin multi-x-yellow multi-x-green'
  if(t.druzhby68==='zven'&&t.type==='garden_centre')return 'seed packet-carrot packet-tomato compost grip trowel prune'
  if(t.begemot77&&t.type==='clothes')return 'kid-hood kid-scarf hat mittens'
  if((t.mashin63==='balloons'||t.begemot77&&t.name==='Праздник Проказник')&&t.type==='gift')return 'party-kit silver-number blue-star party-light party-wrap party-tube party-bag card'
  if(t.coliseum62){
    if(t.name==='Стежок')return 'thread zipper skein knitting'
    if(t.name==='Душечка-подушечка')return 'sleep-pillow pillow-pair light-sheet hand-towel'
    if(t.name==='Европейский текстиль')return 'light-sheet hand-towel pillow-pair sleep-pillow'
    if(t.name==='Богемия')return 'stemware tea-pot crystal-vase'
    if(t.name==='Салон копировальных услуг')return 'copy-a4 print-colour file-a4 envelope photo-print'
    if(t.name==='Ремонт часов')return 'cell-watch strap'
    if(t.name==='Индийская лавка')return 'scent candle perfume'
    if(t.name==='Глянец')return 'scent perfume balm mascara cream wallet'
    if(t.name==='Книга+')return school+' stories album'
    if(t.name==='Дом книги')return 'stories guide album pencils sketch '+school.split(' ').slice(0,3).join(' ')
  }
  if(t.century61==='main'){
    if(t.name==='Геркулес')return 'protein-bar whey gainer isotonic peanut-paste'
    if(t.name==='Царица')return 'spring-small spring-sparkling spring-large'
  }
  if(t.medCentres57){
    if(t.name==='Экономка')return 'phone-case glass usb-c battery phones power'
    if(t.name==='Чудотворец')return 'lace insole boot'
    if(t.name==='Непоседа')return 'kid-hood kid-scarf'
    if(t.name==='ФотоMania')return 'photo-print photo-magnet photo-shirt print-colour copy-a4 file-a4'
    if(t.name==='Рукодельница')return 'skein thread zipper knitting'
  }
  if(t.service55){
    if(['craft','tailor','garden_centre'].includes(t.type))return
    if(t.name==='MobiRound')return 'phone-case glass usb-c battery power'
    if(t.name==='Rafa Service')return 'adapter mouse drive usb-c glass'
  }
  if(t.sverdlova51==='mend')return 'lace insole boot'
  if(t.sverdlova51==='passage'&&t.type==='veterinary_pharmacy')return 'cat-treat dog-treat pet-bowl pet-leash'
  if(t.sverdlova51==='tasty')return 'lighter-case pocket-box mouth-piece'
  if(t.trade48==='tomas')return 'cat-treat dog-treat pet-ball pet-bowl pet-leash fish-food pet-net'
  if(t.building===6324&&t.name==='Love Clip'&&t.type==='toys')return 'plush-key'
  if(t.building===6324&&t.name==='Панда'&&t.type==='toys')return toys+' kid-hood kid-scarf'
  if(t.trade48==='corner'&&t.type==='baby_goods')return toys+' kid-hood kid-scarf'
  if(t.trade48==='rainbow'||t.market59==='rainbow')return 'perfume scent hair-ties mascara shampoo cream foam balm brush paste soap wash-gel dishes'
  if(t.retail47==='arcade'&&t.name==='СССР')return 'retro-bio enamel-mark tea-pair glass-vase album card stories'
  if((t.retail47==='plus'||t.trade48==='farmari'||t.market59==='arcade')&&t.type==='photo')return 'photo-print photo-magnet photo-shirt print-colour copy-a4 file-a4'
  if(t.retail47==='print'&&t.type==='copyshop')return 'copy-a4 print-colour file-a4 envelope'
  if(t.peledysh==='copy')return 'copy-a4 print-colour file-a4 envelope'
  if(t.peledysh==='church')return 'candle calendar icon-small'
  if(t.peledysh==='elena')return 'soap cream foam balm shampoo hair-ties mascara paste wash-gel dishes'
  if(t.peledysh==='toys'||t.market59==='food'&&t.type==='toys')return school+' '+toys
  if(t.petrovaUnit==='bass')return 'bass-wire bass-pair bass-amp bass-sub'
  if(t.petrovaUnit==='cool')return 'climate-remote climate-filter climate-wash'
  const n=t.name||''
  if(t.villageUnit==='ples'||t.petrovaUnit==='ples26')return 'perfume scent hair-ties mascara shampoo cream foam balm brush paste soap wash-gel dishes'
  if(t.beautyBranch)return 'mascara balm cream foam perfume scent hair-ties shampoo brush paste soap wash-gel dishes gloves mop'
  if(t.source==='mebelgrad41')return 'sofa-pillow seat-pad cabinet-knob'
  if(/рубль бум/iu.test(n)&&t.type==='variety_store')return assortment.chemist+' perfume'
  if(t.type==='gift'){
    if(n==='Le Parfum')return assortment.perfumery
    if(t.source==='zatey'||/вкусные|сладост|праздник/iu.test(n))return
    if(n==='Йошки-матрёшки')return 'doll cat trinket card'
  }
  if(offer.category==='hardware'){
    if(t.angling53){
      const stock={may:'lure leader reel bait',tour:'camp-stove pack-day reel',vetluga:'bait hooks camp-stove',
        sudachok:'hooks bait leader',fresh:'lure jig reel box-bait',peledysh:'hooks jig box-bait'}
      return angling+' '+stock[t.angling53]
    }
    if(n==='Мегастрой')return tools+' '+wire+' '+home.split(' ').slice(0,3).join(' ')+' trowel prune'
    return hardware[offer.label]
  }
  if(offer.category==='bridal'||offer.category==='parcel')return
  if(offer.category==='electronics'){
    if(/(^|\s)мтс|билайн|мегафон|^t2$|теле2/iu.test(n))return mobile
    if(/сервис|ремонт/iu.test(n))return assortment.electronics_repair
    if(/днс|^dns|м\.видео/iu.test(n))return assortment.electronics
    if(/л[её]д и плам(я|ень)/iu.test(n))return
  }
  if(offer.category==='sports'&&/рыболов|марлин|лодк/iu.test(n))return angling
  if(t.type==='baby_goods'&&/детский мир/iu.test(n))return toys+' '+school
  if(t.type==='kiosk'&&n==='Пресса')return assortment.newsagent
  if(t.type==='chemist'&&/магнит|рубль бум/iu.test(n))return assortment.chemist+' perfume'
  if(t.type==='shop'&&/fix price|фикс прайс/iu.test(n))return assortment.variety_store
  return Object.hasOwn(assortment,t.type)?assortment[t.type]:undefined
}
export const hasLocalGoods=(t,v)=>!!(t&&selection(t,v))
export function localGoods(tenant){
  return tenant?pick(selection(tenant,venue(tenant))):[]
}
