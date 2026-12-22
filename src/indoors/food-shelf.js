import {boulevardMenu67,boulevardProducts67} from './boulevard-menu67.js'
import {barMenu66,barProducts66} from './bar-menu66.js'
import {drinkItems,drinkSelection} from './bottles62.js'
// Prices are integer roubles in Red City. A menu is a playable selection,
// not a live quote. Stable ids map to unique saved names. See docs/assortment.md.
export const shelf=[]
function group(section,art,rows,medical=false){
  for(const [id,title,unit,price,heal,draw=art] of rows)
    shelf.push({id,title,unit,price,heal,art:draw,section,medical})
}
group('Без алкоголя','mocktail',[
  ['rl-mango','Манго слинг','1 бокал',325,23],
  ['rl-pop','Кей-поп','1 бокал',325,23,'yuzu'],
])
group('Закуски','fries',[
  ['rl-nachos','Начос с тремя соусами','1 порция',390,26,'chips'],
  ['rl-batat','Батат фри с айоли','1 порция',350,24],
  ['rl-wings','Крылышки в глазури','1 порция',500,41,'strips'],
  ['rl-prawn','Хрустящие креветки','1 порция',600,38,'shell'],
  ['rl-dip','Фри с соусом','1 порция',270,21],
  ['rl-olive','Изумрудные оливки','1 порция',390,22,'olives'],
])
group('Горячее','burger',[
  ['rl-gyoza','Гёдза с цыплёнком','1 порция',320,32,'dumplings'],
  ['rl-burger','Бургер с мраморной говядиной','1 шт.',890,62],
  ['rl-pulled','Бургер с рваной говядиной','1 шт.',950,65],
  ['rl-club','Клаб-сэндвич','1 порция',750,46,'sandwich'],
  ['rl-beef','Тушёные щёчки и фри','1 порция',790,59,'mash'],
])
group('Супы','soup',[
  ['rl-yum','Том ям','1 порция',550,43,'pho'],
  ['rl-soup','Сырный суп с чипсами','1 порция',550,42],
])
group('Десерты','cream',[
  ['rl-mochi','Моти','1 шт.',160,15,'mochi'],
  ['rl-vanilla','Ванильно-апельсиновая панакота','1 порция',190,19],
])
export const relabIds=shelf.map(o=>o.id).join(' ')

group('Бургеры','burger',[
  ['most-bbq','Барбекю-бургер с хрустящим луком','1 шт.',790,61],
  ['most-hot','Острый бургер с халапеньо','1 шт.',750,56],
  ['most-mini','Мини-бургер с курицей','1 шт.',250,25],
])
group('Горячее','grill',[
  ['most-steak','Филе-миньон','100 г',1090,65],
  ['most-pasta','Чёрные спагетти с креветками','1 порция',790,54,'pho'],
  ['most-beef','Бефстроганов с пюре','1 порция',590,49,'mash'],
])
group('Салаты и супы','salad',[
  ['most-salad','Греческий салат с фетой','1 порция',490,36],
  ['most-beet','Борщ с бородинскими гренками','1 порция',490,43,'beet'],
  ['most-cream','Грибной крем-суп с сыром','1 порция',450,41,'soup'],
])
group('Закуски','fries',[
  ['most-rings','Луковые кольца с соусом барбекю','1 порция',220,22],
  ['most-wings','Крылышки терияки','1 порция',450,39,'strips'],
])
group('Десерты','cake',[
  ['most-cake','Чизкейк «Сан-Себастьян»','1 порция',560,30],
  ['most-apple','Яблочный штрудель с пломбиром','1 порция',400,26,'pie'],
])
const mostMenu=shelf.filter(o=>o.id.startsWith('most-')).map(o=>o.id).join(' ')+' espresso black lemon still'

// Петрова, 29. В открытом меню есть отдельные варианты дёнера и бургеров.
group('Дёнер','wrap',[
  ['lm-classic','Дёнер классический','1 шт.',200,32],
  ['lm-cheese','Дёнер сырный','1 шт.',220,39],
  ['lm-hot','Дёнер острый','1 шт.',220,36],
  ['lm-barbecue','Дёнер барбекю','1 шт.',220,38],
])
group('Бургеры','burger',[
  ['lm-caesar','Цезарь бургер','1 шт.',240,36],
  ['lm-cheeseburger','Бургер «Сочный с сыром»','1 шт.',250,42],
  ['lm-dragon','Бургер «Дракон»','1 шт.',250,41],
  ['lm-chef','Бургер «Шеф»','1 шт.',260,44],
])
group('Пицца','pizza',[
  ['bd-marg','Наша маргарита','1 шт.',610,50],
  ['bd-cheese','Пицца «Четыре сыра»','1 шт.',790,55],
  ['bd-hunt','Охотничья пицца','1 шт.',890,59],
  ['bd-meat','Пицца «Мясное ассорти»','1 шт.',980,67],
  ['bd-chick','Пицца с хрустящим цыплёнком','1 шт.',840,58],
])
group('Горячее','burger',[
  ['bd-classic','Классический бургер «Бульдог»','1 шт.',790,61],
  ['bd-shell','Мидии под сливочным соусом','1 порция',790,50,'shell'],
])
const bulldogMenu=shelf.filter(o=>o.id.startsWith('bd-')).map(o=>o.id).join(' ')+' fries onion strips wingsHot cheese berry cola still'
group('На бульваре','soup',[
  ['ct-ramen','Рамэн с яйцом и зеленью','1 порция',410,49,'pho'],
  ['ct-dumplings','Китайские пельмени на пару','1 порция',340,47,'dumplings'],
  ['ct-dim','Димсам с креветкой','1 порция',350,46,'dumplings'],
])
group('Бургеры','burger',[
  ['ct-premiere','Премьерный с чеддером','1 шт.',420,54],
])
group('Паста и закуски','pho',[
  ['di-pasta','Паста с рагу из говядины','1 порция',590,48],
  ['di-vitel','Вителло тоннато','1 порция',540,42,'salad'],
  ['di-eggplant','Баклажаны пармиджано','1 порция',440,39,'grill'],
])
const newHalls=new Map([
  ['Мука и Фартук','croissant croissantNut bunCinna omelette coffee latte cappucinoNut tea espresso tiramisu brownie cake'],
  ['Dito Italiano','di-eggplant di-pasta di-vitel bd-cheese bd-marg caesar tiramisu espresso coffee still'],
  ['Лайвер','sushi miso friedRice noodle burger fries tea green still lemon'],
  ['Театр Вкуса','ct-premiere fries beet coffee double strips onion still cake lemon cola'],
  ['Вася из Гуанчжоу','ct-dumplings ct-dim friedRice noodle pho cucumber tea green still lemon'],
  ['Yoma Izakaya','ct-ramen sushi miso cucumber friedRice noodle tea lemon green still'],
  ['Гастропаб ФрендЫ','beef caesar burger beet soup fries friedfish greek still coffee tea'],
  ['Шкаф','coffee cake curds croissant latte espresso cappucinoNut tiramisu brownie tea waffles'],
  ['Пивная Культура','grill burger fries wingsHot onion rustic cheese caesar lemon still tea cola'],
])

// In packets or sliced to order. A product sold for cooking is never treated
// as an instant consumable. The cooked result has its own persistent key.
export const cooked=new Map()
function prep(section,art,rows){
  for(const [id,title,unit,price,heal,ready,draw='mash'] of rows){
    const result={id:'dish-'+id,title:ready,unit:'1 порция',price:0,heal,section:'Готовые блюда',art:draw}
    cooked.set(id,result)
    shelf.push({id,title,unit,price,heal,art,section,prep:result.id})
  }
}
group('Молоко','carton',[
  ['s32','Молоко «Семол» 3,2%','900 мл',83,14],
  ['sselect','Отборное молоко «Семол»','3,4–6% · 900 мл',99,17],
  ['sbaked','Топлёное молоко «Семол»','2,5% · 900 мл',102,18],
  ['m25','Молоко 2,5%','930 мл',82,13],
  ['m32','Молоко 3,2%','930 мл',88,15],
  ['py-red','Молоко «Красная цена»','1,5% · 970 мл',75,13],
  ['mg-price','Молоко «Моя цена»','2,5% · 800 мл',69,12],
  ['pc-green','Молоко «Зелёная линия»','2,5% · 900 мл',89,15],
  ['ch-select','Молоко «Светаево» отборное','3,3–6% · 930 мл',89,17],
  ['ch-light','Молоко «Светаево» 2,5%','925 мл',79,13],
  ['ch-long','Молоко «Светаево» 1,5%','1 л',79,13],
])
group('Кисломолочное','milk',[
  ['kefir','Кефир 2,5%','900 мл',95,16],
  ['bioplus','Кефир «Бифидоплюс»','2,5% · 500 г',52,10],
  ['skefir','Кефир «Семол» 3,2%','900 мл',92,16],
  ['airan','Айран','500 мл',79,14],
  ['yogurt','Йогурт с черникой','170 г',62,11,'tub'],
  ['natural','Йогурт без добавок','150 г',55,10,'tub'],
  ['choco','Глазированный сырок','ваниль · 45 г',39,9,'chocolate'],
  ['quark','Творог 5%','180 г',88,15,'tub'],
  ['scurd','Творог «Семол» 5%','1 упаковка',97,17,'tub'],
  ['sour','Сметана 15%','300 г',98,14,'tub'],
  ['ssour','Сметана «Семол» 20%','250 г',65,13,'tub'],
  ['ssourBig','Сметана «Семол» семейная','20% · 500 г',110,19,'tub'],
])
group('Сыры','cheese',[
  ['mar','Мариджано','200 г',290,31],
  ['gruyere','Грюйер','200 г',649,38],
  ['ricotta','Сернурская рикотта 9%','200 г',96,17,'tub'],
  ['toffee','Рикотта с карамелью тоффи','9% · 200 г',96,17,'tub'],
  ['halu','Сернурский Халумис','250 г',261,30],
  ['basil','Халумис с базиликом','250 г',310,33],
  ['bambini','Бамбини','150 г',258,28],
  ['caciotta','Сернурская качотта','головка · 900 г',1514,65],
  ['camembert','Козий камамбер','130 г',233,24],
  ['tilsit','Тильзитер в слайсах','150 г',148,19],
  ['russian','Российский молодой','слайсы · 150 г',137,18],
  ['mars','Марсенталь Арабеск','слайсы · 150 г',238,24],
  ['soft','Мягкий сыр с зеленью','140 г',136,19,'tub'],
  ['pigtail','Копчёный сыр косичкой','100 г',115,15],
  ['creamCheese','Сырок плавленый','90 г',53,10,'tub'],
  ['gauda','Гауда','200 г',229,26],
])
group('Йола · Нарезки','sliced',[
  ['y-dok','Докторская «Йола»','нарезка · 100 г',92,16],
  ['y-finn','Сервелат «Финский»','нарезка · 100 г',124,19],
  ['y-ham','Ветчина «Для завтрака»','нарезка · 100 г',109,17],
  ['y-pork','Окорок «Тамбовский»','нарезка · 100 г',139,19],
  ['y-jub','Карбонад «Юбилейный»','нарезка · 100 г',155,20],
  ['y-south','Грудинка «Южная»','нарезка · 100 г',142,22],
  ['y-br','Брауншвейгская','нарезка · 100 г',180,21],
  ['y-mad','Мадера','нарезка · 100 г',157,19],
  ['y-grain','Колбаса «Зернистая»','нарезка · 100 г',144,20],
  ['y-mix','Сервелат и Московская','нарезка · 2 × 75 г',196,25],
  ['y-it','Дольче Вита и Тоскана','нарезка · 2 × 50 г',245,22],
])
group('Колбасы','sausage',[
  ['yola','«Йола» Докторская варёная','500 г',309,36],
  ['py-dok','Варёная «Папа может» Мясная','400 г',219,28],
  ['py-garlic','Чесночная «Папа может»','350 г',170,23],
  ['z-dok','Звениговская Докторская','на вес · 300 г',211,30],
  ['z-milk','Звениговская Молочная','на вес · 300 г',189,28],
  ['z-rus','Звениговская Русская','на вес · 300 г',186,26],
  ['z-stol','Звениговская Столичная','на вес · 300 г',210,27],
  ['z-grain','Сервелат «Зернистый»','на вес · 300 г',279,33],
  ['z-serv','Сервелат Звениговский','на вес · 300 г',249,32],
  ['salami','Салями в обсыпке','250 г',270,29],
  ['ham','Ветчина в оболочке','350 г',210,28],
  ['sausage','Колбаса варёная','400 г',185,25],
  ['sliced','Нарезка ветчины','120 г',119,18,'sliced'],
  ['bacon','Грудинка копчёная','200 г',225,28,'sliced'],
])
group('Акашево · Птица','poultry',[
  ['ak-pork','Буженинка «По-домашнему»','450 г',239,32,'sliced'],
  ['ak-bird','Куриная колбаса «Акашево»','500 г',188,26,'sausage'],
  ['ak-sov','Колбаса «Советская»','500 г',211,29,'sausage'],
  ['ak-family','Колбаса «Семейная»','1 кг',366,48,'sausage'],
  ['ak-moscow','Варёно-копчёная «Московская»','350 г',212,29,'sausage'],
  ['ak-reserve','Колбаса «Заповедная»','350 г',219,30,'sausage'],
  ['ak-jelly','Заливное с чесноком','из мяса птицы · 250 г',125,21,'tub'],
  ['breast','Копчёная куриная грудка','на вес · 300 г',219,30],
  ['smokeleg','Копчёный окорочок','на вес · 350 г',165,26],
])
prep('Птица и яйца','poultry',[
  ['egg','Яйца куриные С1','10 шт.',93,27,'Яичница на сковороде','egg'],
  ['roast','Курица охлаждённая','тушка · 1,6 кг',328,62,'Курица по-домашнему','poultry'],
  ['fillet','Филе цыплёнка','500 г',229,43,'Обжаренное филе','grill'],
  ['marinated','Бедро в маринаде «Южный»','1 кг',337,59,'Бедро по-южному','grill'],
  ['barbecue','Крыло в маринаде «Барбекю»','1 кг',292,52,'Куриные крылья барбекю','strips'],
  ['legs','Голень цыплёнка','на вес · 500 г',149,35,'Румяные голени','poultry'],
  ['thigh','Куриные бёдра','на вес · 500 г',156,36,'Бёдра на гриле','grill'],
  ['wings','Куриные крылья','на вес · 500 г',132,31,'Крылышки с корочкой','strips'],
])
prep('Мясо и фарш','meat',[
  ['pork','Свиной окорок','на вес · 500 г',195,36,'Отбивная из окорока','grill'],
  ['mince','Фарш домашний','500 г',228,44,'Домашние котлеты'],
  ['minceChick','Фарш куриный','500 г',154,33,'Паровые котлетки'],
  ['veal','Говядина для гуляша','на вес · 500 г',345,53,'Гуляш из говядины'],
  ['ribs','Свиные рёбра','на вес · 500 г',202,39,'Запечённые рёбра','grill'],
  ['z-sausage','Сосиски «Молочные»','на вес · 300 г',152,35,'Варёные молочные сосиски','sausage'],
  ['ak-sausage','Сосиски «Классические»','1,5 кг',338,62,'Сосиски на гриле','sausage'],
])
prep('Заморозка','dumplings',[
  ['f-pel','Пельмени домашние','450 г',248,47,'Пельмени с перцем','dumplings'],
  ['f-curd','Вареники с творогом','400 г',158,36,'Сладкие вареники','dumplings'],
  ['f-pod','Подкоголи замороженные','500 г',253,48,'Горячие подкоголи','dumplings'],
  ['f-pot','Вареники с картофелем','450 г',161,37,'Вареники с луком','dumplings'],
  ['f-pancake','Блинчики с начинкой','420 г',170,38,'Блинчики из пачки','wrap'],
  ['f-nugget','Наггетсы куриные','300 г',198,37,'Золотистые наггетсы','strips'],
])
group('Рыба','fish',[
  ['salmon','Лосось слабосолёный','150 г',370,33],
  ['sprat','Шпроты в масле','160 г',154,21,'tin'],
  ['tuna','Тунец в собственном соку','185 г',182,25,'tin'],
  ['herring','Сельдь в масле','филе · 250 г',162,24],
  ['mackerel','Скумбрия копчёная','на вес · 300 г',245,27],
  ['sardine','Сардина натуральная','240 г',135,21,'tin'],
])
prep('Рыба','fish',[
  ['pollock','Минтай замороженный','500 г',167,37,'Жареный минтай','fish'],
  ['cod','Филе трески','400 г',376,49,'Треска на пару','fish'],
  ['shrimps','Креветки замороженные','500 г',459,53,'Креветки отварные','shell'],
])
group('Овощи и фрукты','fruit',[
  ['banana','Бананы','связка · 500 г',79,13,'banana'],
  ['pear','Груши','на вес · 500 г',137,21,'apple'],
  ['grapes','Виноград','кисть · 400 г',119,18,'grape'],
  ['mandarin','Мандарины','сетка · 1 кг',180,25,'orange'],
  ['orange','Апельсины','на вес · 500 г',110,16,'orange'],
  ['tomato','Помидоры сливовидные','500 г',114,15,'tomato'],
  ['cukes','Огурцы короткоплодные','450 г',87,13,'cuke'],
  ['carrot','Морковь мытая','500 г',47,10,'carrot'],
  ['pepper','Перец сладкий','2 шт.',125,16,'tomato'],
  ['peanuts','Арахис солёный','100 г',77,12,'nuts'],
  ['prunes','Чернослив без косточек','150 г',120,17],
  ['almond','Миндаль','100 г',156,19,'nuts'],
])
prep('Овощи и фрукты','tater',[
  ['potatoes','Картофель','на вес · 1 кг',52,18,'Картофель в мундире','tater'],
  ['squash','Тыква нарезанная','упаковка · 450 г',97,24,'Каша из тыквы','soup'],
])
group('Бакалея','tin',[
  ['stew','Говядина тушёная','325 г',269,34],
  ['saute','Икра кабачковая','450 г',109,18],
  ['peas','Зелёный горошек','400 г',85,13],
  ['corn','Кукуруза сладкая','340 г',95,13],
  ['paste','Паштет из птицы','100 г',77,14],
  ['cracker','Хлебцы ржаные','100 г',58,10,'bag'],
  ['muesli','Мюсли с изюмом','300 г',147,20,'bag'],
])
prep('Бакалея','bag',[
  ['cereal','Гречка ядрица','800 г',76,22,'Гречневая каша'],
  ['rice','Рис круглозёрный','900 г',112,25,'Рассыпчатый рис'],
  ['oats','Овсяные хлопья','400 г',68,20,'Овсяная каша','soup'],
  ['pasta','Макароны рожки','450 г',63,20,'Горячие макароны'],
  ['noodles','Лапша быстрого приготовления','90 г',69,18,'Лапша в стаканчике','pho'],
])
group('Сладости','chocolate',[
  ['barMilk','Шоколад молочный','90 г',107,16],
  ['barBlack','Шоколад горький','80 г',136,18],
  ['chocoNut','Батончик с арахисом','50 г',58,11],
  ['cookies','Овсяное печенье','250 г',89,14,'cookie'],
  ['marsh','Зефир ванильный','250 г',139,18,'mochi'],
  ['ginger','Пряники мятные','300 г',114,18,'cookie'],
  ['wafer','Вафли сливочные','180 г',76,14,'waffles'],
  ['candy','Конфеты с вафлей','на вес · 200 г',162,20],
  ['applesauce','Пастила яблочная','100 г',143,19,'mochi'],
  ['honeyjar','Мёд цветочный','250 г',247,26,'tub'],
])
group('Снеки','chips',[
  ['crisps','Чипсы с солью','140 г',114,18],
  ['rusks','Сухарики ржаные','70 г',48,10],
  ['seeds','Семечки жареные','100 г',74,12,'nuts'],
  ['popcorn','Попкорн карамельный','100 г',90,14],
])
group('Безалкогольные напитки','water',[
  ['still','Вода без газа','500 мл',45,8],
  ['spring','Родниковая вода','1,5 л',62,11],
  ['mineral','Вода газированная','500 мл',53,9],
  ['cola','Кола','500 мл',88,14,'cola'],
  ['lemonade','Дюшес','1 л',95,16,'soda'],
  ['kvas','Квас хлебный','1 л',110,17,'cola'],
  ['applejuice','Яблочный сок','1 л',137,19,'carton'],
  ['orangejuice','Апельсиновый нектар','950 мл',141,19,'carton'],
  ['cherryjuice','Вишнёвый нектар','200 мл',52,9,'carton'],
  ['cranberry','Клюквенный морс','1 л',124,20,'carton'],
  ['bale','Тёмный солодовый напиток','0,0% · 450 мл',96,14,'cola'],
  ['minttea','Холодный чай','500 мл',86,14,'soda'],
])

// Non-prescription supplies only. The coloured heart is an arcade effect
// and is intentionally not tied to any medicine, dose or treatment.
group('Перевязка','roll',[
  ['gauze5','Бинт стерильный','10 см × 5 м',54,12],
  ['gauze7','Бинт марлевый широкий','14 см × 7 м',75,15],
  ['elastic','Эластичный бинт','8 см × 4 м',186,25],
  ['sterile10','Салфетки марлевые','16 × 14 см · 10 шт.',69,13,'napkin'],
  ['sterile7','Стерильные салфетки','7,5 × 7,5 см · 10 шт.',65,12,'napkin'],
  ['wrapnet','Сетчатая повязка','1 шт.',88,15],
  ['cotton','Вата гигроскопическая','100 г',89,14,'cotton'],
],true)
group('Пластыри','patch',[
  ['sensitive','Мастер Юни Sensitive','20 шт.',165,24],
  ['travel20','Мастер Юни Travel Kit','20 шт.',173,25],
  ['fixing','Мастер Юни на полимерной основе','5 см × 5 м',138,19,'roll'],
  ['pure2','Pureplast на тканевой основе','2 см × 5 м',118,19,'roll'],
  ['pure3','Pureplast широкий','3 см × 5 м',147,20,'roll'],
  ['pure25','Pureplast телесный','2,5 см × 5 м',130,19,'roll'],
  ['plaster','Лейкопластырь рулонный','2 см × 5 м',88,15,'roll'],
  ['clearPatch','Прозрачные пластыри','10 шт.',109,18],
  ['sportPatch','Спортивный пластырь','1 рулон',244,31],
],true)
group('В дорогу','kit',[
  ['kitCar','Автомобильная аптечка','футляр · 1 шт.',590,62],
  ['kitHike','Походная аптечка','1 комплект',380,47],
  ['cool','Охлаждающий пакет','1 шт.',90,16,'pack'],
  ['case','Органайзер для аптечки','1 шт.',158,19],
],true)
group('Гигиена','napkin',[
  ['wet','Влажные салфетки','20 шт.',66,11],
  ['handkerchief','Платки бумажные','10 шт.',39,7],
  ['pads','Ватные диски','80 шт.',99,15,'cotton'],
  ['mask','Маски одноразовые','10 шт.',83,12,'mask'],
  ['earplugs','Беруши в футляре','1 пара',132,16,'earplugs'],
  ['sanitary','Салфетки индивидуальные','50 шт.',149,19],
],true)
group('Хлеб','loaf',[
  ['white','Батон нарезной','400 г',49,11],
  ['village','Ржаная буханка','500 г',69,14],
  ['seeded','Цельнозерновой с семечками','350 г',95,17],
  ['baguetteLoaf','Багет пшеничный','220 г',73,14],
  ['ln-fresh','Багет французский «Лента Fresh»','200 г',69,14],
  ['butter','Булочка сдобная','80 г',42,9,'bun'],
  ['flatbread','Лаваш тонкий','2 шт.',80,12,'wrap'],
])
group('Из печи','bun',[
  ['openPotato','Шаньга с картошкой','1 шт. · 100 г',73,14,'pie'],
  ['kurnik','Курник','1 шт. · 145 г',98,17,'pie'],
  ['bunPotato','Пирожок с картофелем','1 шт. · 90 г',53,11,'pie'],
  ['bunEgg','Пирожок с яйцом и луком','1 шт. · 90 г',65,12,'pie'],
  ['bunCherry','Слойка с вишней','1 шт. · 95 г',78,14],
  ['bunCurd','Ватрушка творожная','1 шт. · 100 г',71,12],
  ['bunCinna','Улитка с корицей','1 шт. · 110 г',92,15],
  ['bunMeat','Беляш','1 шт. · 120 г',95,17,'bagel'],
  ['bunDog','Сосиска в тесте','1 шт. · 110 г',89,15,'dog'],
  ['samsa','Самса с говядиной','1 шт. · 130 г',135,21,'pie'],
  ['croissant','Круассан сливочный','1 шт. · 75 г',95,15,'crescent'],
  ['croissantNut','Круассан с ореховой пастой','1 шт. · 110 г',159,22,'crescent'],
  ['cherryPie','Пирог вишнёвый','на вес · 300 г',240,31,'pie'],
  ['pieMeat','Пирог с мясом и картофелем','на вес · 500 г',380,45,'pie'],
  ['elBrioche','Перемеч','1 шт.',96,16,'bun'],
])
group('Кофе','coffee',[
  ['espresso','Эспрессо','30 мл',85,12],
  ['americano','Американо','200 мл',99,15],
  ['cap3','Капучино средний','300 мл',155,20],
  ['cap4','Капучино большой','400 мл',189,24],
  ['latte','Латте','300 мл',168,21,'latte'],
  ['flatwhite','Флэт уайт','200 мл',174,22],
  ['raf','Ванильный раф','300 мл',195,24,'latte'],
  ['glam','Капучино Глэм','300 мл',215,26,'latte'],
  ['frappe','Лайкфраппе','1 стакан',239,27,'yuzu'],
  ['cappucinoNut','Капучино с ореховым сиропом','300 мл',176,22],
])
group('Чай в пачках','herbs',[
  ['tl-pear','Гринфилд Гурмэ Пэа','25 пакетиков',95,16],
  ['tl-lime','Гринфилд Ориентал Лайм','25 пакетиков',95,16],
  ['tl-citrus','Гринфилд Цитрус Бриз','25 пакетиков',95,16],
  ['tl-tess','Тесс Ассорти','12 вкусов · 60 пакетиков',318,25],
  ['tl-winter','Майский Зимнее ассорти','20 саше',179,20],
  ['tl-santar','Сантар Классик Индия','250 г',195,24],
  ['tl-richard','Ричард Роял Цейлон','100 пакетиков',250,25],
])
group('К чаю','waffles',[
  ['tl-roll','Бисквитный рулет «Бамболео»','145 г',56,18,'cake'],
  ['tl-night','Вафельный торт «Тёмная ночь»','200 г',112,21],
  ['tl-bag','Конфеты «Десерт Трепет»','500 г',210,27,'chocolate'],
])
group('Чай и морс','herbs',[
  ['tea-shu','Шу пуэр','чайник · 350 мл',230,19],
  ['tea-shen','Шэн пуэр','чайник · 350 мл',250,20],
  ['tea-oolong','Улун','чайник · 350 мл',210,18],
  ['black','Чёрный чай','250 мл',52,9],
  ['green','Зелёный чай','250 мл',52,9],
  ['honeytea','Чай с мёдом','300 мл',87,14],
  ['sbiten','Пряный сбитень','250 мл',118,19],
  ['kompot','Компот из сухофруктов','200 мл',56,10,'berry'],
  ['juice','Морс из смородины','250 мл',75,12,'berry'],
])
group('Десерты','cake',[
  ['velvetR','Красный бархат с клубникой','1 кусок · 130 г',189,24],
  ['layerS','Слоёный торт с заварным кремом','1 кусок · 120 г',168,22],
  ['ch-trifle','Шоколадно-арахисовый трайфл','140 г',107,20],
  ['eclair','Эклер с заварным кремом','1 шт.',126,19,'loaf'],
  ['tiramisu','Тирамису','120 г',249,29],
  ['brownie','Шоколадный брауни','100 г',157,21,'chocolate'],
  ['truffle','Пирожное «Картошка»','1 шт.',82,13,'cookie'],
  ['scoop','Пломбир с ягодным сиропом','2 шарика',148,18,'mochi'],
  ['iceCoffee','Кофейный рожок','1 шт.',123,18,'cone'],
  ['iceFruit','Фруктовый лёд','80 г',68,10,'sundae'],
  ['iceCake','Мороженое в вафле','1 шт.',122,16,'waffles'],
  ['honeyBall','Чак-чак','150 г',149,21,'sweet'],
])
group('Обеды','mash',[
  ['liver','Печень с картофельным пюре','250 г',229,34],
  ['buckwheat','Гречка с паровой котлетой','270 г',228,36],
  ['riceChicken','Рис с курицей','250 г',214,34],
  ['meatballs','Тефтели с гарниром','250 г',229,37],
  ['goulash','Гуляш с макаронами','300 г',279,41],
  ['kasha','Рисовая каша на молоке','230 г',119,18,'soup'],
  ['omelette','Омлет с овощами','180 г',146,23,'egg'],
  ['rassolnik','Рассольник','300 г',149,22,'soup'],
  ['shchi','Щи из свежей капусты','300 г',145,22,'soup'],
  ['potage','Суп-пюре из шампиньонов','250 г',215,33,'soup'],
  ['fishPie','Расстегай с рыбой','130 г',151,24,'pie'],
  ['friedfish','Судак с овощами','250 г',367,47,'fish'],
])
group('Салаты','salad',[
  ['olivier','Оливье','150 г',134,22],
  ['vinaigrette','Винегрет','150 г',93,16,'beet'],
  ['cole','Капустный салат','100 г',79,12],
  ['greek','Греческий салат','200 г',300,31],
  ['caesar','Цезарь с курицей','170 г',272,33],
  ['garden','Свежие овощи с зеленью','150 г',147,21],
])
group('Марийская кухня','dumplings',[
  ['koz','Подкоголи с капустой','250 г',235,35],
  ['forest','Подкоголи с грибами','250 г',295,41],
  ['tuvyr','Подкоголи с картошкой и творогом','250 г',265,39],
  ['salma','Суп с дичью и лапшой','300 г',237,33,'soup'],
  ['kok','Картофельные лепёшки','2 шт.',160,23,'cakes'],
  ['mariBlin','Коман-мелна с ягодами','1 порция',270,37,'cakes'],
  ['soupPod','Суп с подкоголями','300 г',250,34,'soup'],
])
group('Блины','wrap',[
  ['blinHam','Блин с ветчиной и сыром','220 г',217,33],
  ['blinTender','Блин «Нежная куриная грудка»','280 г',264,38],
  ['blinIlya','Блин «Илья Муромец»','273 г',274,39],
  ['blinPlain','Блин с маслом','158 г',112,17,'cakes'],
  ['blinCream','Блин с творожным кремом','200 г',182,26,'cakes'],
  ['blinBanana','Блин с бананом и шоколадом','200 г',192,27,'cakes'],
])
group('Мангал и казан','grill',[
  ['lagman','Лагман','300 г',275,35,'pho'],
  ['lagmanL','Лагман большой','500 г',400,46,'pho'],
  ['shurpa','Шурпа с говядиной','300 г',255,32,'soup'],
  ['mastoba','Мастоба','300 г',265,34,'soup'],
  ['sitoraRice','Плов из говядины','150 г',185,25,'pilaf'],
  ['manty','Манты с говядиной','4 шт. · 300 г',420,47,'knots'],
  ['manta','Манты с говядиной малые','2 шт. · 150 г',210,27,'knots'],
  ['lula','Люля-кебаб из говядины','с соусом и луком',430,49],
  ['kebabChick','Шашлык из курицы','200 г',268,36],
  ['skewer','Шашлык из свинины','200 г',320,40],
  ['wrapChicken','Шаурма с курицей','320 г',219,34,'wrap'],
  ['wrapBig','Шаурма с сыром','390 г',279,41,'wrap'],
  ['kharcho','Харчо с говядиной','300 г',318,37,'beet'],
  ['lobio','Лобио','220 г',249,32,'soup'],
])
group('Фастфуд','burger',[
  ['big-hit','Биг Хит','1 шт.',236,35],
  ['big-special','Биг Спешиал','1 шт.',369,43],
  ['hamburger','Гамбургер','1 шт.',99,16],
  ['double','Двойной чизбургер','1 шт.',254,39],
  ['whopper','Воппер','1 шт.',285,40],
  ['whopperJr','Воппер Джуниор','1 шт.',187,27],
  ['chickBurger','Чикенбургер','1 шт.',149,24],
  ['twister','Твистер оригинальный','1 шт.',223,33,'wrap'],
  ['chef','Шефбургер','1 шт.',234,34],
  ['boxmaster','Боксмастер','1 шт.',295,40,'wrap'],
  ['wingsHot','Крылышки острые','5 шт.',255,36,'strips'],
  ['nuggets','Наггетсы','6 шт.',148,22,'strips'],
  ['rustic','Картофель по-деревенски','1 порция',139,19,'fries'],
  ['onion','Луковые кольца','6 шт.',149,20,'bagel'],
  ['shake','Молочный коктейль','300 мл',149,18,'milk'],
  ['hotdogCheese','Хот-дог с сыром','1 шт.',218,32,'dog'],
  ['croissantHam','Круассан с ветчиной','1 шт.',186,26,'crescent'],
  ['panini','Панини с цыплёнком','1 шт.',208,29,'baguette'],
])
group('Пицца','pizza',[
  ['pep','Пепперони','25 см',429,49],
  ['margarita','Маргарита','25 см',389,45],
  ['four','Четыре сыра','25 см',499,54],
  ['hawaii','Гавайская','25 см',475,52],
  ['dodo-pep','Пепперони фреш','25 см',299,42],
  ['dodo-chick','Чесночный цыплёнок','25 см',349,45],
  ['dodo-pocket','Покет-пицца с ветчиной и сыром','1 шт.',215,31,'crescent'],
  ['dodo-wrap','Додстер','1 шт.',205,30,'wrap'],
])
group('Паназия','sushi',[
  ['phil','Филадельфия','8 шт.',439,46],
  ['cali','Калифорния','8 шт.',360,39],
  ['eel','Роллы с угрём','8 шт.',395,43],
  ['avocado','Маки с авокадо','6 шт.',197,26],
  ['noodle','Удон с курицей','250 г',268,36,'pho'],
  ['miso','Мисо-суп','250 мл',169,23,'soup'],
  ['friedRice','Жареный рис','250 г',226,32,'pilaf'],
  ['bunbo','Бун бо','450 г',385,43,'pho'],
  ['viet','Кофе по-вьетнамски','180 мл',165,19,'coffee'],
])

group('Молоко','carton',[
  ['ln25','Молоко «365 дней» 2,5%','925 мл',76,13],
  ['ln32','Молоко «365 дней» 3,2%','925 мл',84,14],
  ['vv-32','Молоко в бутылке 3,2%','900 мл',112,15,'milk'],
])

group('Из козьего молока','milk',[
  ['vv-milk','Козье молоко цельное','2,8–5,6% · 200 г',106,12,'carton'],
  ['vv-curd','Мягкий козий творог','4% · 100 г',147,14,'tub'],
  ['vv-kefir','Кефир из козьего молока','3% · 200 г',118,13],
])
group('Кисломолочное','tub',[
  ['vv-tvorog','Творог для сырников 9%','350 г',247,24],
  ['vv-yog','Йогурт «Ириска» 5,6%','180 г',91,13],
  ['vv-sour','Сметана 20% в стакане','200 г',108,15],
])
group('Хлеб','loaf',[
  ['vv-bread','Хлеб «Гречневый» на закваске','300 г',126,20],
])
group('Бакалея','tin',[
  ['vv-tuna','Тунец салатный натуральный','185 г',214,23],
  ['fp-peas','Зелёный горошек Frau Marta','450 г',89,15],
  ['fp-corn','Кукуруза «Соленья-Варенья»','300 г',79,13],
])
group('Сладости','chocolate',[
  ['fp-oats','Овсяное печенье «Хлебный Спас»','230 г',69,14,'cookie'],
  ['fp-cocoa','Конфеты «Картошка»','230 г',99,17],
  ['vv-buck','Белый шоколад «Гречишный»','25 г',81,8],
  ['vv-oats','Овсяное печенье с шоколадом','250 г',174,18,'cookie'],
  ['vv-ginger','Имбирный пряник на палочке','1 шт.',85,11,'cookie'],
  ['ak-kr','Конфеты «Слимо»','на вес · 200 г',165,19],
  ['ak-wafer','Конфеты «Отломи»','на вес · 200 г',185,21],
  ['ak-lady','Конфеты «Леди День»','на вес · 200 г',175,18],
  ['ak-nuts','Печенье «Добрянка» с фундуком','на вес · 200 г',153,17,'cookie'],
  ['al-bar','Шоколад «Алёнка» молочный','1 плитка',149,17],
  ['al-air','Шоколад «Алёнка» пористый','1 плитка',134,16],
  ['al-nut','Шоколад «Алёнка» с миндалём','1 плитка',163,18],
  ['al-mish','Конфеты «Мишка косолапый»','на вес · 200 г',232,22],
])
group('Безалкогольные напитки','soda',[
  ['vv-juice','Гранатовый сок прямого отжима','1 л',329,23,'carton'],
  ['vv-tar','Лимонад «Тархуновый»','500 мл',124,16],
])
group('Квас из Медведева','cola',[
  ['med-mari','Марийский квас','1,4 л',108,18],
  ['med-local','Медведевский квас','1,4 л',104,18],
  ['med-classic','Наш квас классический','1,4 л',99,17],
  ['med-bread','Наш квас хлебный','1,4 л',102,17],
])
group('Лимонады из Медведева','soda',[
  ['med-pear','Дюшес из Медведева','1,5 л',94,16],
  ['med-mint','Газировка «Мохито»','1,5 л',94,16],
  ['med-lime','Лимонад из Медведева','1,5 л',92,17],
  ['med-tar','Газировка «Тархун»','1,5 л',94,16],
  ['med-cola','Кола из Медведева','1,5 л',99,16,'cola'],
  ['med-lemon','Газировка «Буратино»','1,5 л',96,17],
])

// Existing save keys come first at the sites where the counter already
// shows a printed price. Their unit and shelf labels are display metadata.
const classic=new Map()
function labels(section,unit,ids){
  for(const id of ids.split(' '))classic.set(id,{section,unit})
}
labels('Кофе','200 мл','coffee')
labels('Кофе','300 мл','pumpkin cocoa')
labels('Чай и морс','250 мл','herbs tea berry')
labels('Безалкогольные напитки','300 мл','lemon citrus')
labels('Овощи и фрукты','на вес · 500 г','apple')
labels('Овощи и фрукты','100 г','fruit nuts')
labels('Хлеб','400 г','loaf')
labels('Хлеб','1 шт.','flat bagel')
labels('Из печи','1 шт.','poppy bun cheburek pocket')
labels('Из печи','на вес · 250 г','pie')
labels('Десерты','1 порция','honey waffles cake curds')
labels('Десерты','1 шт.','cream cone sundae')
labels('Десерты','2 шт.','donut')
labels('Сладости','банка · 200 г','jam')
labels('Марийская кухня','1 порция','sweet local beef curd potato')
labels('Блины','1 шт.','berryPie chicken')
labels('Салаты','150 г','salad')
labels('Фастфуд','1 шт.','burger dog baguette sandwich')
labels('Фастфуд','1 порция','fries strips')
labels('Мангал и казан','1 порция','kebab grill pilaf manti knots boat')
labels('Закуски','1 порция','cheese')
labels('Кисломолочное','500 мл','milk')
labels('Пицца','1 порция','pizza roman')
labels('Паназия','8 шт.','sushi cucumber')
labels('Паназия','1 порция','pho nem')
labels('Обеды','300 г','ear soup beet mash')
labels('Горячее','1 порция','shell')
labels('В дорогу','1 комплект','kit')
labels('Перевязка','1 шт.','pack')
labels('Пластыри','10 шт.','patch')
export const foodLabel=id=>classic.get(id)

const dairy='m25 m32 milk natural kefir yogurt scurd quark choco sour creamCheese russian soft gauda'
const semol='s32 sselect sbaked bioplus skefir ssour ssourBig scurd'
const sernur='mar ricotta halu basil bambini gruyere toffee caciotta camembert mars russian tilsit'
const butcher='ham bacon sausage salami sliced mince ribs pork veal z-sausage f-pel f-pod stew paste'
const bird='breast smokeleg fillet legs thigh wings roast minceChick egg f-nugget'
const yola='yola y-dok y-ham y-finn y-br y-jub y-grain y-south y-mix y-it y-mad y-pork'
const zven='z-dok z-stol z-milk z-rus z-serv z-grain z-sausage'
const akash='ak-bird ak-family ak-moscow ak-reserve ak-sov ak-pork ak-jelly ak-sausage barbecue marinated'
const fish='salmon herring mackerel cod pollock shrimps sprat sardine tuna'
const vegetables='apple banana pear orange tomato cukes carrot pepper potatoes'
const bakery='white loaf village seeded baguetteLoaf butter flatbread bunCherry poppy bun'
const freezer='f-pel f-curd f-pot f-pod f-pancake f-nugget cream cone sundae'
const sweets='cookies barMilk barBlack chocoNut candy ginger marsh wafer applesauce'
const pantry='stew corn peas saute tuna sprat cracker muesli cereal rice oats pasta noodles'
const snacks='crisps peanuts rusks seeds popcorn nuts chocoNut'
const soda='still spring mineral cola lemonade cherryjuice kvas applejuice orangejuice'
const grocer='white village bun milk m32 kefir yogurt sour quark gauda ham sausage sliced egg mince f-pel cream apple banana tomato carrot potatoes cereal corn oats rice pasta stew tuna noodles cookies barMilk candy still spring kvas cola applejuice nuts'
const chilled='olivier vinaigrette beet riceChicken mash buckwheat sandwich caesar roman'
const supermart=[vegetables,bakery,dairy,'egg fillet legs ham sausage bacon sliced mince pork ribs salmon herring pollock',
  freezer,pantry,chilled,sweets,snacks,soda,'grapes mandarin prunes orangejuice juice cranberry airan'].join(' ')
const hyper=[supermart,'grapes mandarin fruit almond prunes squash',fish,bird,butcher,yola,sernur,semol,
  'salad omelette shchi rassolnik meatballs kasha soup goulash friedfish','hotdogCheese panini croissant bunCinna bunEgg bunPotato pieMeat bunCurd kurnik pie',
  'eclair truffle honey cake donut brownie sundae honeyjar jam iceFruit minttea orangejuice coffee'].join(' ')
const home='kurnik bunDog bunCherry bunEgg bunPotato bunCinna bunMeat bunCurd croissant pieMeat cherryPie elBrioche'
const breakfast='omelette curds kasha blinCream'
const lunch='buckwheat goulash riceChicken meatballs liver shchi rassolnik olivier vinaigrette cole kompot black'
const coffee='americano cap3 cap4 espresso latte flatwhite raf cappucinoNut'
const tea='tea herbs black green honeytea sbiten'
const pastry='brownie eclair croissant croissantNut bunCherry bunCinna cookies truffle'
const desserts='cake waffles honey scoop tiramisu'
const pancakes='blinHam blinPlain blinTender blinIlya blinCream blinBanana'
const mari='potato curd koz forest tuvyr kok local mariBlin salma soupPod sweet sbiten juice'
const grill='wrapChicken wrapBig skewer kebabChick lula greek garden flat airan'
const pizzas='pep margarita four hawaii'
const sushi='phil cali eel avocado noodle miso friedRice'
const fast='hamburger double chickBurger nuggets rustic onion shake cola still coffee'
const bandages='gauze5 gauze7 sterile10 wrapnet cotton plaster clearPatch sportPatch kitCar kitHike cool case wet handkerchief pads mask earplugs'
const extensions={
  relab:'',
  bar:'cola bale kvas still crisps peanuts rusks pigtail onion wingsHot dog panini rl-olive',
  drinks:[soda,snacks,'minttea cranberry bale pigtail'].join(' '),
  tea:[tea,'jam honeyjar applesauce honeyBall cookies ginger'].join(' '),
  ice:'iceCoffee iceCake iceFruit scoop shake',
  sweet:'cone sundae iceCoffee iceFruit iceCake scoop shake brownie',
  dairy:[dairy,'yogurt quark sour airan tilsit'].join(' '),
  cheese:[sernur,'russian pigtail soft gauda'].join(' '),
  market:grocer,stall:[vegetables,'mandarin grapes prunes nuts almond fruit squash honeyjar'].join(' '),
  fresh:butcher,fish,
  vegetables:[vegetables,'mandarin grapes prunes almond'].join(' '),
  fuel:'dog baguette croissantHam pie '+snacks+' '+soda,
  road:'hotdogCheese croissantHam panini donut '+snacks+' '+soda,
  driver:'croissantHam sandwich bun '+snacks+' '+soda,
  stand:coffee+' tea croissant eclair',
  machine:'',
  blin:pancakes+' curds coffee black berry',
  crepes:pancakes+' curds cocoa coffee tea',
  bread:bakery+' '+home+' milk',
  bakes:home+' '+bakery,
  house:home+' '+bakery+' tea coffee cocoa',
  loaves:'white village seeded butter bunEgg bunPotato bunCherry',
  cakes:pastry+' '+desserts+' cocoa latte tea',
  coffee:coffee+' '+pastry+' cake tea lemon',
  deep:coffee+' '+pastry+' '+desserts,
  waffles:coffee+' iceCoffee iceFruit '+desserts,
  pod:mari+' herbs tea',
  local:mari+' beef beet garden black',
  riverbank:mari+' beef kompot black',
  simple:lunch+' '+breakfast+' '+pastry+' bunEgg kurnik berry lemonade greek',
  canteen:lunch+' '+breakfast+' mash salad soup berry',
  bistro:lunch+' '+breakfast+' coffee tea pie',
  takeaway:chilled+' '+breakfast+' kurnik bunCherry shchi kompot sandwich',
  dining:'friedfish skewer fishPie caesar greek shchi goulash juice tea cake honey coffee',
  supper:'friedfish lula greek garden potage caesar espresso black sbiten tiramisu',
  pizza:pizzas+' cola still fries strips coffee tea',
  sushi:sushi+' green tea juice',
  fusion:sushi+' '+pizzas+' green cola',
  grill:grill+' manti pilaf cola',
  cheburek:'bunMeat samsa flat airan milk black',
  fast:fast+' strips dog',
  chick:'twister chef boxmaster wingsHot nuggets shake cola coffee',
  sub:'panini croissantHam wrapChicken chicken brownie cookies coffee still',
  rings:'eclair bunCinna cap3 latte sundae cream americano still',
  silk:'sitoraRice lagman lagmanL shurpa mastoba manty manta lula garden greek samsa black airan',
  georgia:'kharcho lobio skewer lula kebabChick garden flat cola tea',
  sea:'salmon friedfish salad caesar cheese lemon tea miso',
  hanoi:'bunbo viet friedRice noodle miso cucumber green',
  pharmacy:bandages,
}
group('Орехи и сухофрукты','nuts',[
  ['dried-date','Финики вяленые','на вес · 150 г',128,15,'fruit'],
  ['dried-apricot','Курага','на вес · 100 г',135,16,'fruit'],
  ['pecans','Пекан очищенный','на вес · 100 г',276,20],
  ['walnut','Ядро грецкого ореха','на вес · 100 г',159,19],
  ['cashew','Кешью жареный','на вес · 100 г',203,20],
  ['hazelnut','Ядра фундука','на вес · 100 г',179,19],
  ['almond-gift','Подарочная корзина с орехами','набор · 450 г',795,36],
  ['almond-case','Орехи и конфеты в коробке','набор · 320 г',541,32,'chocolate']
])
const shopSets=new Map()
const remember=(name,groups)=>shopSets.set(name,groups.join(' '))
remember('Йола-маркет',[yola,butcher,'breast fillet egg f-pot f-curd stew',semol,bakery,'apple tomato cookies still kvas'])
remember('Тандыр Хаус',['wrapChicken wrapBig fries flat samsa kebab still cola black airan'])
remember('Орешечкин',['almond cashew pecans hazelnut walnut nuts dried-date dried-apricot prunes barBlack barMilk candy tea'])
// The photographed price board at the Medvedevo branch distinguishes
// standard wraps from the larger «Сочная» portions. Keep separate item IDs.
group('Шаурма','wrap',[
  ['sh-classic','Шаурма классическая','1 шт.',175,31],
  ['sh-cheese','Шаурма сырная','1 шт.',195,34],
  ['sh-hot','Шаурма острая','1 шт.',195,33],
  ['sh-donar','Донар','1 шт.',205,34],
  ['sh-dog','Хот-дог классический','1 шт.',140,24,'dog'],
  ['sh-pie','Чебурек','1 шт.',50,13,'pie']
])
group('Сочная шаурма','wrap',[
  ['sh-rich-hot','Сочная с халапеньо','1 шт.',225,35],
  ['sh-rich-cheese','Сочная с плавленым сыром','1 шт.',225,36],
  ['sh-rich-bbq','Сочная барбекю','1 шт.',265,39],
  ['sh-rich-sour','Сочная кисло-сладкая','1 шт.',255,38],
  ['sh-rich-fries','Сочная с картошкой фри','1 шт.',225,41]
])
group('Гарниры','fries',[
  ['sh-fries','Картошка фри','1 порция',120,17],
  ['sh-rustic','Картофель по-деревенски с корочкой','1 порция',130,19],
  ['sh-nuggets','Куриные наггетсы','1 порция',140,24,'strips']
])
group('Горячие напитки','coffee',[
  ['sh-tea','Чёрный чай в стакане','1 стакан',35,8,'herbs'],
  ['sh-green','Зелёный чай в стакане','1 стакан',35,8,'herbs'],
  ['sh-coffee','Чёрный кофе в стакане','1 стакан',40,10],
  ['sh-mix','Кофе 3 в 1','1 стакан',45,11]
])
remember('Шаурма Хаус',['sh-classic sh-cheese sh-hot sh-donar sh-dog sh-pie',
  'sh-rich-hot sh-rich-cheese sh-rich-bbq sh-rich-sour sh-rich-fries',
  'sh-fries sh-rustic sh-nuggets sh-tea sh-green sh-coffee sh-mix'])
remember('Миндальница',['almond-gift almond-case dried-date dried-apricot walnut cashew pecans hazelnut almond nuts fruit prunes barBlack barMilk candy tea green'])
remember('Йола',[yola,butcher])
remember('Звениговский',[zven,butcher,'egg ham fillet f-curd f-pot f-pancake'])
remember('Акашево',[akash,bird])
remember('Семол',[semol,'milk yogurt natural sour russian creamCheese'])
remember('Шокта',[dairy,'milk yogurt quark natural sour russian creamCheese'])
remember('Сернурский сырзавод',[sernur,'m25 m32 milk natural yogurt sour quark'])
remember('Сырная лавка',[sernur,'cheese berry honeyjar'])
remember('Вита Экспресс',['pure2 pure25 pure3 kit patch elastic sterile7 sanitary pack',bandages])
remember('Максавит',['travel20 sensitive fixing kit patch pack elastic sterile10',bandages])
remember('Пятёрочка',['py-red py-dok py-garlic coffee americano latte',supermart])
remember('Магнит',['mg-price s32',supermart])
remember('Перекрёсток',['pc-green s32',supermart,'mar halu ricotta salami ricotta honeyjar minttea salmon'])
remember('Чижик',['ch-select ch-light ch-long ch-trifle',grocer,'f-curd f-pancake noodles creamCheese rusks crisps'])
remember('Лента',['ln25 ln32 ln-fresh',hyper])
remember('Eurospar',['sselect sbaked',hyper])
remember('Spar',['s32',supermart])
remember('Спар',['s32',supermart])
remember('Победа',[vegetables,sweets,dairy,pantry,butcher,soda,'egg white loaf sliced crisps pollock'])
remember('ВкусВилл',['vv-milk vv-kefir vv-curd vv-32 vv-yog vv-sour vv-tvorog quark natural kefir yogurt choco',
  'vv-bread white seeded baguetteLoaf bunCherry vv-ginger vv-buck vv-oats ginger marsh applesauce barBlack honeyjar',
  vegetables,'vv-juice vv-tar still spring mineral cranberry orangejuice tuna vv-tuna peas saute pasta cereal egg mince fillet f-curd f-pot',
  'soft gauda ricotta salmon cod herring',chilled,'curds kasha'])
remember('Fix Price',['fp-corn fp-peas fp-oats fp-cocoa cracker cereal pasta noodles tuna sprat',snacks,
  'barMilk barBlack candy marsh ginger wafer coffee tea still spring cola applejuice orangejuice cherryjuice'])
remember('Медведевское',['med-mari med-local med-classic med-bread med-pear med-mint med-lime med-tar med-cola med-lemon',
  'spring mineral pigtail herring',snacks])
remember('Пивоман',['bale kvas still mineral cola lemonade pigtail herring salami bacon',snacks])
remember('Тилэнд',['tl-pear tl-lime tl-citrus tl-tess tl-winter tl-santar tl-richard tl-roll tl-night tl-bag cherryjuice'])
remember('Чайный Йети',['tea-shu tea-shen tea-oolong',tea,'nuts fruit ginger jam'])
remember('ЧайКоффский',['tl-santar tl-pear tl-lime tl-richard tl-tess tl-winter tl-citrus coffee espresso tl-night tl-roll honey jam'])
remember('Фасоль',[grocer,bakery,coffee,snacks,'kefir honeyjar'])
remember('Smart',[supermart,bird])
remember('Красное&Белое',['bale mineral still kvas cola',soda,snacks,'pigtail bacon salami cookies candy barMilk milk white natural'])
remember('Бристоль',['minttea spring peanuts bale',soda,snacks,'pigtail barBlack candy lemon coffee'])
remember('Coffee Like',['coffee pumpkin cocoa bun glam frappe',coffee,'tea croissant brownie cookies'])
remember('Славица',['cream cone sundae iceCoffee iceFruit iceCake scoop shake'])
remember('Додо Пицца',['pizza dodo-pep dodo-chick dodo-wrap dodo-pocket',pizzas,'crisps fries nuggets cola orangejuice still brownie'])
remember('Вкусно — и точка',['burger fries big-hit big-special hamburger double chickBurger nuggets rustic shake cola still coffee tea'])
remember('Бургер Кинг',['burger fries whopper whopperJr double nuggets onion wingsHot cola shake coffee still'])
remember('Доброланч',['beet mash salad berry',lunch,breakfast,'soup tea bunEgg'])
remember('Ситора',['pilaf manti flat tea',extensions.silk])
remember('Акконд',['ak-wafer ak-kr ak-lady ak-nuts candy',sweets,'truffle honey wafer barMilk ginger honeyBall'])
remember('Алёнка',['al-bar al-air al-nut al-mish',sweets,'truffle honey'])
remember('Народная столовая',['beet mash shchi friedfish',lunch,'pieMeat tea bunPotato bunEgg croissant'])
remember('Три шоколада',['espresso coffee latte cocoa tea green cake eclair truffle brownie honey candy barMilk barBlack'])
remember('Пирожкофф',['bunPotato bunEgg pieMeat kurnik croissant tea kompot coffee lemonade still'])
remember('Сладкий мир',[sweets,'truffle candy honey cake ginger donut'])
remember('Хлебница',['bun poppy loaf herbs',extensions.house])
remember('Африка',['coffee honey cocoa bun',coffee,pastry,desserts,'lemon tea green'])
remember('Подкогольная',['beef potato curd berry',extensions.pod])

const suburbs={
  bulko:'kurnik bunCurd poppy bunCherry pie pieMeat olivier vinaigrette honey eclair latte coffee black',
  plies:'openPotato bunCurd bunEgg cherryPie pieMeat velvetR olivier vinaigrette beet riceChicken mash lemonade still tea',
  kuyar:'soup bunEgg bunPotato pieMeat salad beet mash goulash buckwheat black kompot',
  buns:'layerS bunCurd bunDog bunCinna bunCherry bunEgg bunPotato kurnik baguetteLoaf coffee latte black'
}

// Each counter in a food court uses the name and format of its own tenant.
export function productIds(t,menu,featured,window=false){
  if(!featured)return []
  const title=t?.name||''
  const key=/^сладкий мир$/iu.test(title)?'Сладкий мир':
    /звениговский/iu.test(title)?'Звениговский':/акашев/iu.test(title)?'Акашево':
    /красное.?(?:и)?\s?белое/iu.test(title)?'Красное&Белое':
    /вита(?: экспресс)?$/iu.test(title)&&t.type==='pharmacy'?'Вита Экспресс':title
  let ids=shopSets.get(key)
  if(t?.trade48==='deli')ids='pie pieMeat kurnik bunCurd bunEgg bunPotato olivier mash beet honey eclair tea kompot'
  if(t?.trade48==='lunch')ids='olivier vinaigrette beet riceChicken mash goulash buckwheat kurnik sandwich kompot tea'
  if(t?.peledysh==='meat')ids=butcher
  if(t?.peledysh==='tea')ids=tea+' tea-oolong tea-shen tea-shu honey jam'
  if(t?.villageUnit&&suburbs[t.villageUnit])ids=suburbs[t.villageUnit]
  // The coffee shop and the hypermarket at 10 Loginova share a name.
  if(key==='Лента'&&menu!=='market')ids=null
  if(key==='Победа'&&menu!=='market')ids=null
  if(window||menu==='stand'||menu==='machine'){
    // A fuel station's coffee nook is intentionally smaller than its till.
    if(key!=='Coffee Like')ids=null
  }else if(!ids&&menu==='market'){
    if(/мясо|колбас/iu.test(key))ids=butcher
    else if(/птиц/iu.test(key))ids=bird
    else if(/пироги|пекар|хлеб/iu.test(key))ids=extensions.bread
    else if(/шоколад|конфет|ал[её]нка/iu.test(key))ids=sweets
    else if(/чайный/iu.test(key))ids=extensions.tea
    else if(t.type==='supermarket')ids=supermart
  }else if(!ids&&menu==='fresh'){
    if(/птиц|марийское/iu.test(key))ids=bird
    if(/рыба|морей/iu.test(key))ids=fish
  }
  if(menu==='pharmacy'&&!['Вита Экспресс','Максавит'].includes(key))ids=null
  if(menu==='bar'&&['Токио','Серая зебра','Зебра'].includes(title))ids='sushi cucumber tea lemon '+extensions.sushi
  if(menu==='bar'&&t?.source==='restobarmost')ids=mostMenu
  if(menu==='bar'&&title==='Бульдог'&&t.building===879)ids=bulldogMenu
  if(menu==='bar'&&t?.bar66&&!window)ids=barMenu66(t)
  if(t?.boulevard67&&!window)ids=boulevardMenu67(t)||ids
  if(t?.petrovaUnit==='lavash29'&&!window)
    ids='lm-classic lm-cheese lm-hot lm-barbecue lm-caesar lm-cheeseburger lm-dragon lm-chef fries rustic onion nuggets still cola'
  if(menu==='grill'&&title==='Честер паб'&&t.building===5336)
    ids='grill burger wingsHot fries onion friedfish caesar greek still lemonade tea'
  if(menu==='georgia'&&title==='Наири'&&t.building===28858)
    ids='grill lula skewer kebabChick garden flat herbs potage greek tea'
  if((t?.source==='dining41'||t?.retail47)&&!window&&newHalls.has(title))ids=newHalls.get(title)
  if(!window&&t?.medvedevo74==='fish45'&&t.type==='seafood')ids=fish
  if(!window&&t?.mashin63==='seafood'&&t.type==='seafood')
    ids=fish+' fish-dried fish-jerky squid-rings beer-light beer-dark beer-zero lemonade mineral kvas'
  if(!window&&menu==='drinks')ids=drinkSelection(t,ids)
  if(t?.festival70==='festival'&&menu==='local'&&!window)
    ids='festival70-berry festival70-tea shchi rustic festival70-dog festival70-bread berry tea'
  if(menu==='machine')ids=featured
  const list=ids||featured+' '+(extensions[menu]||'')
  return [...new Set(list.split(/\s+/).filter(Boolean))]
}

shelf.push(...drinkItems,...barProducts66,...boulevardProducts67)
group('Обеды','mash',[
  ['festival70-berry','Комплексный обед с морсом','щи, картофель, сарделька, хлеб',250,44],
  ['festival70-tea','Комплексный обед с чаем','щи, картофель, сарделька, хлеб',250,44],
  ['festival70-dog','Сарделька паровая','90 г',85,13,'dog'],
  ['festival70-bread','Хлеб к обеду','2 кусочка',18,4,'loaf']
])
