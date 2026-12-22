import {retailDrinks} from './bottles62.js'
import {parcelBrand} from '../geo/parcels.js'
import {hardwareTypes,supplyAction} from './hardware-profile.js'
import {decorTypes,decorService} from './decor-profile.js'
// The map tags describe an activity. Prices and stock belong to the game.
const categories = new Map()
function register(types, category, label, action, price, heal, item, loot, weight = 1) {
  const spec = Object.freeze({ category, label, action, price, heal, item, loot, weight })
  for (const tag of types.split(' ')) categories.set(tag, spec)
}

register('residential','residential','Подъезд','Выбрать этаж',0,0,null,0)
register('convenience food deli farm', 'grocery', 'Продукты', 'Купить продукты', 170, 24, 'Продукты', 1400)
register('supermarket', 'grocery', 'Супермаркет', 'Купить продукты', 230, 34, 'Продукты', 3100, 4)
register('greengrocer health_food', 'produce', 'Овощи и фрукты', 'Купить яблоки', 105, 17, 'Яблоки', 900)
register('butcher seafood', 'deli', 'Свежие продукты', 'Купить нарезку', 210, 26, 'Нарезка', 1600)
register('dairy cheese', 'dairy', 'Молочная лавка', 'Купить сыр', 190, 25, 'Сыр', 1300)
register('beverages alcohol tea', 'drinks', 'Напитки', 'Выбрать напитки', 105, 12, 'Лимонад', 1550)
register('bakery pastry confectionery ice_cream beekeeper', 'bakery', 'Булочная', 'Взять десерт', 95, 15, 'Выпечка', 980)
register('cafe fast_food', 'cafe', 'Кафе', 'Заказать обед', 290, 42, null, 1800, 1.4)
register('restaurant events_venue', 'cafe', 'Ресторан', 'Заказать ужин', 510, 68, null, 2900, 2.5)
register('bar pub hookah_lounge nightclub', 'bar', 'Бар', 'Заказать морс', 160, 20, null, 3100, 2)
register('mall department_store', 'mall', 'Торговый центр', 'Взять карту этажей', 0, 0, 'Карта ТЦ', 2350, 6)
register('marketplace', 'produce', 'Рынок', 'Взять корзину ягод', 260, 30, 'Ягоды', 1750, 7)
register('pharmacy', 'pharmacy', 'Аптека', 'Купить аптечку', 490, 65, 'Аптечка', 2100)
register('hospital doctors doctor blood_donation dentist clinic health_post healthcare centre laboratory optometrist', 'medical', 'Регистратура', 'Пройти осмотр', 440, 100, null, 0, 3.5)
register('veterinary veterinary_pharmacy pet_grooming', 'medical', 'Ветеринария', 'Купить лакомство', 95, 0, 'Лакомство', 0)
register('medical_supply hearing_aids', 'medical', 'Медтехника', 'Купить бинт', 95, 16, 'Бинт', 740)
register('optician', 'medical', 'Салон оптики', 'Купить футляр', 95, 0, 'Футляр для очков', 740)
register('bank financial money_lender', 'bank', 'Банк', 'Операции со счётом', 0, 0, null, 7900, 2)
register('clothes second_hand tailor fashion_accessories bag dry_cleaning', 'clothes', 'Одежда', 'Купить шарф', 450, 0, 'Шарф', 1900)
register('shoes shoemaker shoe_repair', 'clothes', 'Обувь', 'Купить шнурки', 150, 0, 'Шнурки', 1150)
register('gift craft charity', 'gift', 'Сувениры', 'Купить магнит', 120, 0, 'Магнит с котом', 930)
register('baby_goods toys indoor_play', 'toys', 'Детский мир', 'Купить мяч', 330, 0, 'Мяч', 1350)
register('pawnbroker', 'pawn', 'Ломбард', 'Купить часы', 1450, 0, 'Часы', 4450)
register('jewelry watchmaker', 'jewelry', 'Украшения', 'Купить браслет', 1100, 0, 'Браслет', 5900)
register('outpost logistics', 'parcel', 'Выдача заказов', 'Забрать заказ', 210, 0, 'Посылка', 750)
register('post_office', 'parcel', 'Почта', 'Купить открытку', 50, 0, 'Открытка', 850)
register('car_repair vehicle_inspection repair', 'garage', 'Автосервис', 'Ремонт машины', 850, 0, null, 1750, 2)
register('car_wash', 'garage', 'Автомойка', 'Купить автошампунь', 125, 0, 'Автошампунь', 1750, 2)
register('car_parts car vehicle truck motorcycle tyres trailer car_rental', 'garage', 'Автотовары', 'Купить ремкомплект', 550, 0, 'Ремкомплект', 2700, 2)
register('fuel', 'fuel', 'АЗС', 'Взять дорожный набор', 210, 24, 'Кофе', 2150)
register('electronics electronics_repair computer mobile_phone telecommunication radiotechnics hifi vacuum_cleaner internet_cafe', 'electronics', 'Техника', 'Купить наушники', 620, 0, 'Наушники', 3000)
register('stationery books newsagent', 'books', 'Книги и пресса', 'Купить путеводитель', 250, 0, 'Путеводитель', 980)
register('library', 'books', 'Библиотека', 'Читать в зале', 0, 5, null, 0, 2)
register('florist garden_centre gardener groundskeeping agrarian', 'florist', 'Цветы и сад', 'Купить букет', 590, 0, 'Букет', 1200)
register('shop variety_store kiosk tobacco e-cigarette lottery bookmaker pyrotechnics erotic', 'retail', 'Магазин', 'Купить мелочи', 135, 0, 'Покупки', 940)
register('pet zoo', 'retail', 'Зоотовары', 'Купить корм', 190, 0, 'Корм', 1100)
register('cosmetics chemist perfumery', 'cosmetics', 'Косметика', 'Купить мыло', 115, 0, 'Мыло', 1800)
register('sports outdoor bicycle boat_rental', 'sports', 'Спорт и отдых', 'Купить термос', 690, 0, 'Термос', 1750)
register(hardwareTypes, 'hardware', 'Дом и ремонт', 'Купить фонарик', 380, 0, 'Фонарик', 1800, 1.6)
register(decorTypes, 'furniture', 'Интерьер', 'Купить плед', 650, 0, 'Плед', 1550, 2)
register('photo', 'photo', 'Фотостудия', 'Печать снимка', 65, 0, 'Фотокарточка', 1150)
register('copyshop', 'photo', 'Полиграфия', 'Сделать копию', 65, 0, 'Копия документа', 1150)
register('advertising_agency', 'photo', 'Рекламная мастерская', 'Заказать наклейки', 65, 0, 'Наклейки', 1150)
register('studio', 'photo', 'Радиостудия', 'Взять афишу', 65, 0, 'Афиша эфира', 1150)
register('hairdresser', 'salon', 'Парикмахерская', 'Записаться к мастеру', 360, 12, null, 1200)
register('tattoo', 'salon', 'Тату-студия', 'Выбрать эскиз', 360, 12, 'Эскиз татуировки', 1200)
register('massage', 'salon', 'Студия массажа', 'Записаться на массаж', 360, 12, null, 1200)
register('beauty', 'salon', 'Салон красоты', 'Записаться к мастеру', 360, 12, null, 1200)
register('hotel guest_house resort hostel motel apartment', 'hotel', 'Размещение', 'Снять номер', 730, 100, null, 2750, 3)
register('dormitory', 'government', 'Вахта', 'Обратиться к вахтёру', 0, 0, null, 0, 3)
register('public_bath sauna', 'sauna', 'Баня', 'Сходить в парную', 440, 80, null, 1280, 2.3)
register('sports_hall dance fitness_centre sports_centre stadium', 'gym', 'Спортивный зал', 'Купить абонемент', 520, 20, 'Абонемент', 1200, 3)
register('station bus_station ticket', 'station', 'Билетные кассы', 'Купить билет', 150, 0, 'Билет', 1650, 3)
register('information', 'office', 'Туристический центр', 'Взять путеводитель', 0, 0, 'Путеводитель', 0)
register('police prison security rescue_station fire_station', 'police', 'Дежурная часть', 'Задать вопрос', 0, 0, null, 0, 3)
register('infant_swimming', 'education', 'Школа раннего плавания', 'Узнать расписание', 0, 0, null, 0)
register('school childcare kindergarten college music_school language_school university training driver_training driving_school educational_institution summer_camp', 'education', 'Учебный корпус', 'Узнать расписание', 0, 0, null, 0, 3)
register('cinema community_centre theatre escape_game musical_instrument', 'theatre', 'Зрительный зал', 'Купить билет', 340, 12, 'Билет', 1500, 3)
register('museum gallery arts_centre', 'gallery', 'Выставка', 'Заказать экскурсию', 310, 5, null, 1350, 3)
register('indoor_playground', 'gallery', 'Интерактивный зал', 'Купить светящийся брелок', 130, 0, 'Светящийся брелок', 0, 2)
register('place_of_worship monastery', 'temple', 'Тихий зал', 'Остановиться в тишине', 0, 4, null, 0, 3)
register('government townhall courthouse public_building social_facility charity_office ngo funeral_directors mortuary', 'government', 'Приёмная', 'Получить справку', 0, 0, null, 0, 2)
register('office company private_investigator estate_agent construction_company travel_agent travel_agency lawyer trade insurance translator accountant architect it', 'office', 'Офис', 'Взять визитку', 0, 0, 'Визитка', 520)

const serviceOffers={
  'Взгляд':['Редакция газеты','Купить свежий номер',40,'Газета «Взгляд»'],
  'Сфера':['Правовое агентство','Взять визитку юриста',0,'Визитка юриста'],
  'Центр бизнеса':['Деловой центр','Уточнить часы приёма',0],
  'Marina Ralovetss':['Кабинет массажа','Сеанс массажа',480],
  'Рай':['Туристическое агентство','Взять каталог туров',0,'Каталог туров'],
  'Магазин черенков и саженцев винограда':['Саженцы','Купить черенок',160,'Черенок винограда'],
  'Мастерская по заточке':['Заточка инструмента','Заточить ножницы',180],
  'Сервис дом':['Изготовление ключей','Заказать дубликат',150,'Дубликат ключа'],
  'Студия гравировки':['Гравировка','Заказать жетон',420,'Жетон с гравировкой'],
  'MobiRound':['Запчасти и аксессуары','Выбрать аксессуары',190,'Чехол'],
  'Rafa Service':['Ремонт техники','Выбрать запчасти',250,'Переходник']
}
export function venue(tenant = {}) {
  // A tenant restored independently can still carry the old OSM tag.
  if((tenant.type==='post_office'||tenant.type==='convenience')&&parcelBrand(tenant))return categories.get('outpost')
  if(retailDrinks(tenant))return categories.get('alcohol')
  const spec = categories.get(tenant.type) || categories.get('office')
  if(tenant.coliseum62){
    if(tenant.name==='Стежок')return {...spec,label:'Швейная фурнитура',action:'Выбрать нитки',item:'Швейные нитки',price:49}
    if(tenant.name==='Ремонт часов')return {...spec,label:'Часовая мастерская',action:'Купить батарейку',item:'Батарейка для часов',price:179}
    if(tenant.name==='Богемия')return {...spec,label:'Посуда и стекло',action:'Купить бокалы',item:'Комплект бокалов',price:1790}
  }
  if(tenant.century61==='main'){
    if(tenant.name==='Геркулес')return {...spec,label:'Спортивное питание',action:'Выбрать спортивное питание',item:'Протеиновый батончик',price:114}
    if(tenant.name==='Царица')return {...spec,label:'Отдел продаж воды',action:'Купить воду',item:'Питьевая вода',price:53}
  }
  if(tenant.torg58&&tenant.name==='Лайк Парк')
    return {...spec,label:'Батутный парк',action:'Купить входной билет',item:null,price:420,heal:0}
  if(tenant.medCentres57){
    if(tenant.name==='Чудотворец')return {...spec,label:'Ремонт обуви и ключи',action:'Заменить шнурки',item:'Шнурки',price:150}
    if(tenant.name==='Забава')return {...spec,label:'Игровая комната',action:'Купить входной билет',item:null,price:370,heal:0}
    if(tenant.name==='Рукодельница')return {...spec,label:'Пряжа и фурнитура',action:'Выбрать пряжу',item:'Пряжа',price:217}
    if(tenant.name==='Экономка')return {...spec,label:'Мобильные аксессуары',action:'Подобрать чехол',item:'Чехол',price:420}
    if(tenant.name==='Студия загара')return {...spec,label:'Солярий',action:'Записаться на сеанс',item:null,price:270,heal:0}
  }
  if(tenant.service55){
    const data=serviceOffers[tenant.name]
    if(data){
      const [label,action,price,item=null]=data
      return {...spec,label,action,item,price}
    }
    if(tenant.type==='tailor')return {...spec,label:'Ателье',action:'Зашить куртку',item:null,price:250}
  }
  if(tenant.sverdlova51==='coop')return {...spec,label:'Кредитный кооператив',action:'Получить консультацию',item:null,price:0}
  if(tenant.sverdlova51==='english')return {...spec,label:'Языковая студия',action:'Узнать расписание занятий'}
  if(tenant.sverdlova51==='tasty')return {...spec,label:'Аксессуары',action:'Купить зажигалку',item:'Зажигалка',price:120}
  if(tenant.sverdlova51==='mend')return {...spec,label:'Обувная мастерская',action:'Заменить шнурки'}
  if(tenant.sverdlova51==='passage'&&tenant.type==='tailor')return {...spec,label:'Ателье',action:'Зашить куртку',item:null,price:250}
  if((tenant.nagorny50==='services'||tenant.eshkinina76==='indigo')&&tenant.type==='shoe_repair')
    return {...spec,label:'Обувная мастерская',action:'Заменить шнурки'}
  if(tenant.kitchen52==='simple'||tenant.market59==='food'&&tenant.type==='bakery')return {...spec,label:'Кулинармаркет',action:'Выбрать готовое блюдо'}
  if(tenant.publicBath49&&tenant.type==='sauna')return {...spec,price:720,action:'Взять билет на 2 часа'}
  if(tenant.type==='supermarket'&&tenant.name==='Лента')return {...spec,label:'Гипермаркет'}
  if(tenant.source==='essen54'&&tenant.name==='VR Zone')return {...spec,label:'Клуб виртуальной реальности',action:'Купить сертификат',price:500,item:'Сертификат VR Zone'}
  if(tenant.source==='essen54'&&tenant.name==='Остров Сокровищ')return {...spec,label:'Игропарк',action:'Билет на час в будни',price:700,item:'Билет в Остров Сокровищ'}
  if(tenant.source==='mall46'&&tenant.type==='laundry')return {...spec,label:'Прачечная самообслуживания',action:'Постирать вещи',price:250,item:null}
  if(tenant.source==='mall46'&&tenant.name==='Warpoint')return {...spec,label:'Клуб виртуальной реальности',action:'Купить игровой жетон',price:450,item:'Жетон Warpoint'}
  if(tenant.source==='mall46'&&tenant.name==='Фан Кидс')return {...spec,label:'Активити-парк',action:'Купить входной браслет',price:350,item:'Браслет Фан Кидс'}
  if(tenant.petrovaUnit==='fav29')return {...spec,label:'Строительство домов',action:'Забрать каталог',item:'Каталог проектов'}
  if(tenant.petrovaUnit==='house29')return {...spec,label:'Агентство недвижимости',action:'Взять визитку агента'}
  if(tenant.petrovaUnit==='bass')return {...spec,label:'Автозвук',action:'Купить кабель',item:'Акустический кабель',price:220}
  if(tenant.petrovaUnit==='cool')return {...spec,label:'Климатическая техника',action:'Купить фильтр',item:'Сменный фильтр',price:850}
  if(tenant.poleUnit==='tailor'||tenant.petrovaUnit==='sew')return {...spec,label:'Ателье',action:'Зашить куртку',item:null,price:250}
  if(tenant.poleUnit==='arts')return {...spec,label:'Дом творчества',action:'Узнать расписание кружков'}
  if(tenant.type==='tea')return {...spec,label:'Чайная',action:'Выбрать чай',item:'Чайный сбор'}
  if(tenant.type==='confectionery'||/^(акконд|алёнка|сладкий мир)$/iu.test(tenant.name))
    return {...spec,label:'Кондитерская',action:'Выбрать сладости'}
  if(tenant.type==='bakery'&&/любим/iu.test(tenant.name))return {...spec,label:'Пекарня',action:'Выбрать выпечку'}
  if(tenant.name==='Народная столовая')return {...spec,label:'Столовая'}
  if(tenant.type==='car'&&!/бош сервис|автозалог/iu.test(tenant.name))return {...spec,label:'Автосалон'}
  if(tenant.type==='bus_station'&&tenant.name==='Старый Автовокзал')
    return {...spec,label:'Выставка «Два вокзала»',action:'Спросить смотрителя',price:0,heal:0,item:null,loot:0}
  if(tenant.type==='station'&&tenant.name==='Ключевая')
    return {...spec,label:'Путевой павильон',action:'Поставить штамп',price:0,heal:0,item:null,loot:0}
  if(tenant.type==='truck')return {...spec,label:'Салон грузовиков'}
  if(tenant.type==='trailer')return {...spec,label:'Прицепы'}
  if(tenant.type==='motorcycle')return {...spec,label:'Мотосалон'}
  if(tenant.type==='car_rental')return {...spec,label:'Прокат автомобилей'}
  if(spec.category==='hardware')return supplyAction(tenant,spec)
  if(tenant.druzhby68==='multi')return {...spec,label:'Кондитерские насадки',action:'Выбрать насадки',price:280,item:'Насадка «Толстая капля»'}
  if(tenant.druzhby68==='zven'&&tenant.type==='garden_centre')
    return {...spec,label:'Семена и сад',action:'Выбрать семена',price:29,item:'Семена укропа'}
  if(spec.category==='furniture')return decorService(tenant,spec)
  if(tenant.type==='craft')
    return {...spec,label:'Для творчества',action:'Выбрать карандаши',item:'Цветные карандаши'}
  if(tenant.type==='gift'){
    if(tenant.source==='zatey'||tenant.mashin63==='balloons'||tenant.begemot77&&tenant.name==='Праздник Проказник')return {...spec,label:'Товары для праздника',action:'Выбрать шары',item:'Набор воздушных шаров'}
    if(tenant.name==='Le Parfum')return {...spec,label:'Парфюмерия',action:'Взять миниатюру',item:'Миниатюра духов'}
    if(tenant.name==='Вкусные сувениры из Марий Эл')return {...spec,action:'Взять баночку мёда',item:'Луговой мёд'}
    if(tenant.name==='Индустрия')return {...spec,action:'Выбрать кружку',item:'Кружка с городом'}
    if(tenant.name==='Йошки-матрёшки')return {...spec,action:'Выбрать матрёшку',item:'Расписная матрёшка'}
  }
  if(tenant.type==='events_venue'&&tenant.name==='Седьмое небо'&&tenant.source==='sky17')
    return {...categories.get('gallery'),label:'Видовой зал',action:'Взять путеводитель',price:0,heal:0,item:'Путеводитель'}
  if(tenant.type==='museum'&&['Музей сыра','Сырный комплекс'].includes(tenant.name))
    return {...spec,label:'Музей сыра',action:'Выбрать дегустацию',heal:15,item:'Сырная тарелка'}
  if(tenant.type==='escape_game')
    return {...spec,label:'Квест',action:'Взять афишу',heal:0,price:0,item:'Афиша квеста'}
  if(tenant.type==='musical_instrument')
    return {...spec,label:'Музыкальные инструменты',action:'Купить медиатор',price:120,heal:0,item:'Медиатор'}
  if(tenant.type==='arts_centre'&&tenant.name==='Детская школа искусств № 5')
    return {...spec,label:'Школа искусств',action:'Узнать расписание',price:0,heal:0,item:null}
  if(tenant.type==='studio'&&tenant.name==='Дело вкуса')
    return {...spec,label:'Кулинарная студия',action:'Взять сборник рецептов',item:'Рецепты'}
  if(tenant.type==='studio'&&tenant.name==='ГТРК "Марий Эл"')
    return {...spec,label:'Телестудия',action:'Взять программу передач',item:'Программа передач'}
  if(tenant.name==='Лютеранский приход')return categories.get('place_of_worship')
  if (tenant.name === 'Слобода' && tenant.type === 'shop')
    return {...spec,category:'sports',label:'Лодки и моторы',action:'Купить спасжилет',item:'Спасжилет',price:940}
  if (tenant.name === 'Мир свадьбы')
    return { ...spec, category: 'bridal', label: 'Свадебный салон', action: 'Купить бутоньерку', item: 'Бутоньерка', price: 250 }
  if (tenant.name === 'Подкогольная')
    return { ...spec, action: 'Заказать подкоголи', price: 280, heal: 45 }
  if(tenant.type==='bar'&&tenant.name==='ReLab')
    return {...spec,label:'Коктейльный бар',action:'Взять «Манго слинг»',price:325,heal:23}
  if(tenant.type==='bar'&&tenant.source==='restobarmost')
    return {...spec,label:'Рестобар · 2 этаж',action:'Заказать барбекю-бургер',price:790,heal:61}
  return spec
}
