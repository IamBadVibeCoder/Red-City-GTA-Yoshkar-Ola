// Address evidence describes the public décor only, never dimensions, today's
// prices or the number of seats. A second branch cannot inherit "hall".
const dining=(house,menu,w,d,h,color,accent,upholstery,ceiling,evidence='hall',more={})=>({
  family:'food',code:house,house,menu,route:'table',w,d,h,color,accent,upholstery,
  grid:1.72,rib:ceiling,ceiling,linear:true,wood:true,evidence,...more
})
const restaurant=new Map([
  ['Фестиваль|Фестивальная улица, 68',dining('festival70','local',10.833,13.423,3.634,0xeedbc4,0x862d37,0x9a2c31,0xf5ead9,'hall',
    {wood:false,tiles:0xca9364,grid:.722})],
  ['Ситора|Архангельская слобода, 8',dining('silk','silk',15.84,12.27,4.27,0xebd4ad,0x21494c,0x4c4141,0x242321,'hall',{wood:false,tiles:0x326163})],
  ['Ситора|улица Яна Крастыня, 4',dining('mountain','silk',16.28,12.47,3.8,0xf2debb,0x9a5836,0x594e49,0xead6b9)],
  ['Ситора|бульвар Чавайна, 13',dining('china','silk',15.65,14.73,3.34,0xe9dcba,0x464044,0x373238,0xe8e8db,'hall',{grid:.615,linear:false,rib:0xb7b7ad,wood:false,tiles:0x695f56})],
  ['Гости|улица Волкова, 139',dining('guests','supper',16.41,12.85,3.68,0x9e754e,0x7f2137,0x356246,0x71472e)],
  ['Династия|Вознесенская улица, 76',dining('dynasty','supper',17.42,15.88,4.87,0x775341,0x43251e,0x255357,0x61351f)],
  ['Братец Хо|Ленинский проспект, 17',dining('bamboo','hanoi',14.39,8.48,3.84,0xf8ebd9,0xc43228,0xca9632,0xe9e5d7,'hall',{wood:false})],
  ['Инь-Ян|Советская улица, 128',dining('sakura','sushi',11.52,10.718,3.235,0xf1dfc8,0x972d26,0x252326,0xeeeeea,'hall',{wood:false,linear:false,grid:.605,rib:0x473c35})],
  ['Онар|Советская улица, 125',dining('onar','local',17.16,16.3,4.54,0xf0dfc5,0x7e1420,0xba873d,0xf3e7d0)],
  ['Сахли|Транспортная улица, 4',dining('vine','georgia',14.37,10.48,3.45,0xa27d5c,0x4c2951,0x37534b,0x3e3735)],
  ['Барашек|бульвар Чавайна, 23А',dining('ram','georgia',12.46,10.36,3.63,0xac7546,0x49332d,0x815d45,0x493e34,'hall',{wood:false,tiles:0xb8b09c,grid:.792})],
  ['Большое Чикаго|Ленинский проспект, 15В',dining('chicago','grill',16.72,13.63,4.14,0x9b6242,0xa12420,0x3e251e,0x4d3021)],
  ['Лудо|Царьградский проспект, 37',dining('ludo','riverbank',16.97,13.36,3.519,0xe3c198,0x852912,0xf2d1af,0xe7d2af,'hall',{wood:false,tiles:0x9f4b39,checker:'squares'})],
  ['Мидийное место|улица Кирова, 6',dining('shell','sea',14.68,12.51,3.63,0x373d40,0xb82b22,0x196658,0x191d21,'hall',
    {blind:true,wood:false,tiles:0x544e49,grid:.43,rib:0x373739})],
  ['Честер паб|Комсомольская улица, 124Д',dining('chester','grill',16.55,13.21,3.89,0x684338,0x41281b,0x215747,0x493122,'hall',{tiles:0x805638})],
  ['Терраса|Первомайская улица, 109',dining('terrace','supper',14.2,13.7,3.6,0xffedd2,0xa12731,0xb43850,0xebe4d9,'hall',{tiles:0x825c40})],
  ['Наири|Воскресенский проспект, 9Б',dining('nairi','georgia',15.3,12.4,3.74,0xecd9be,0x6a2a19,0x804d37,0xf5ebd7,'hall',
    {wood:false,tiles:0xa8957e})],
  ['Театр Вкуса|улица Волкова, 164',dining('premiere','fast',10.32,10.64,3.48,0x808085,0x97262a,0xd39829,0x938f86,'hall',
    {wood:false,tiles:0x47474a,rib:0x332f2c})],
  ['Мука и Фартук|бульвар Чавайна, 31к1',dining('muka','coffee',11.52,10.84,3.79,0xf2e5d4,0x966d5c,0xdec8ab,0xf0dfcb,'hall',
    {wood:false,tiles:0xd9d3c8,rib:0xeaebd9})],
  ['Dito Italiano|бульвар Чавайна, 31к1',dining('dito','supper',12.22,11.44,3.74,0xfcf1dc,0xa5382e,0xd7b34c,0xffffee,'hall',
    {wood:false,tiles:0x716050,rib:0xfff3d9})],
  ['Лайвер|улица Свердлова, 49',dining('laiver','sushi',11.49,11.81,3.49,0xead8b9,0x9b3d2c,0x474442,0x2d2726,'analogue',
    {wood:false,tiles:0x635652,grid:.84,rib:0x453132})],
  ['Shavi|бульвар Чавайна, 31к1',dining('shavi','georgia',11.68,11.57,3.75,0xf2e5d1,0x354845,0x3f4540,0xceb894,'hall',
    {wood:false,tiles:0xc9bca1,rib:0xbba689})],
  ['Вася из Гуанчжоу|бульвар Чавайна, 31к1',dining('guang','hanoi',11.39,11.24,4.03,0xe6ddc9,0x9b211c,0x94613c,0x545353,'hall',
    {wood:false,tiles:0x67696e,rib:0x282425,grid:.959})],
  ['Шкаф|бульвар Чавайна, 32',dining('shkaf','coffee',10.24,11.06,3.73,0x63544a,0x423e3d,0xaa2d54,0xf0e3c9,'hall',
    {tiles:0x977153,grid:1.04})],
  ['Yoma Izakaya|бульвар Чавайна, 36',dining('yoma','sushi',12.23,11.49,3.7,0x453731,0xb22d19,0xe34820,0x151619,'hall',
    {wood:false,tiles:0x584d43,rib:0x363539,grid:.625})],
  ['Гастропаб ФрендЫ|Советская улица, 120',dining('friends','supper',11.83,11.96,3.54,0xe1dfd3,0x244d45,0xc0ad92,0xfffcf4,'hall',
    {wood:false,tiles:0xc7ad8a})],
])
const others={
  'Шерлок Холмс':['inspector','supper',0x886141,0x52352b,0x335744],
  'Апшерон':['baku','silk',0xe8c69f,0x623221,0x296365],
  'Старый Амбар':['barn','local',0xc4a077,0x613928,0x90392d],
  'Гриль':['coals','grill',0x77543b,0x472921,0xb0683d],
  'Гармония':['feast','bistro',0xe3bd98,0x925434,0x823e3f],
  'Grand chateau':['chateau','supper',0xf3dcad,0x7b512d,0x66371f],
}
const chains={
  'Автосуши Автопицца':['auto','fusion',0xe3be8c,0xa13d28,0xb0be48],
  'Суши Мастер':['sushi','sushi',0xeac6ac,0x96281d,0x435768],
  'Суши-Маркет':['rolls','sushi',0xe8e7d9,0x332f2c,0xd66b28],
  'Мушу':['wok','hanoi',0xdbc0a3,0x433334,0x98702d],
  'Бургер Кинг':['burger','fast',0xe5cc98,0xb22323,0xba4f23],
  'Вкусно — и точка':['dot','fast',0xf4ead8,0x14523e,0xc15a29],
  "Rostic's":['chicken','chick',0xeee9e1,0xbb292b,0xa1382e],
  'Subway':['sub','sub',0xe5d6b7,0x146644,0xbca231],
  'Сабджой':['salad','sub',0xeee6d4,0x236b48,0xb1b23b],
  'Додо Пицца':['dodo','pizza',0xf2e5d5,0xd85919,0xc05226],
  'Соренто':['sorento','pizza',0xe4c99c,0xab341e,0x457553],
  'Сербия':['balkan','grill',0xdec3a8,0x772621,0x784132],
  'БлинБери':['blin','blin',0xffecc6,0xb80e42,0x543728],
  'Доброланч':['dobro','canteen',0xf5ebda,0xac432b,0x557761],
  'Новатор':['lunch','canteen',0xe8e1ca,0x835639,0xab6c35],
  'Coffee Like':['like','stand',0xe4e1d6,0x235940,0x967554],
  'Милано':['milano','pizza',0xf0dbb8,0x5b3525,0x52342b],
  'Рад. Бургеры и пиво':['patty','fast',0xe1b688,0x743c28,0x603725],
  'Мангал #1':['shish','grill',0xce9162,0x643321,0x5b3e31],
  'Шаурма 12':['shish','grill',0xe8a45a,0x8e2f20,0x663121],
  'Пышки из Питера':['ring','rings',0xefe3d5,0x245d64,0xd19677],
}

function buffetSize(d,lunch){
  if(lunch)return [16.26,14.41,3.737]
  // Distinguish a shop tucked into a residential block from a large canteen.
  // Keep the trolley rail and a continuous cross aisle even in a short bay.
  const b=d.b||{},storeys=Math.min(5,b.levels||1)
  const frontage=Math.max(0,Math.min(1,((b.right-b.left||26)+(b.bottom-b.top||30)-33)/71))
  const crowd=Math.min(1,(b.doors?.length||1)/8)
  return [12.73+frontage*2.7,11.31+(1-crowd)*1.679+frontage*1.02,3.31+(5-storeys)*.087]
}
function quick(door,t,address,data){
  const [house,menu,color,accent,upholstery]=data
  const court=address==='улица Кирова, 6'
  const first=house==='dot'&&address==='улица Йывана Кырли, 7'
  const mill=house==='milano'&&address==='Комсомольская улица, 124А'
  const kiosk=house==='like'&&['Советская улица, 128/1','бульвар Чавайна, 33/1','улица Логинова, 10/1'].includes(address)
  const chain=house==='auto'||house==='milano'||house==='like'
  const route=court?'court':house==='like'?'espresso':menu==='canteen'?'buffet':'quick'
  const size=court?[20.74,11.67,4.92]:kiosk?[5.2,6.4,3.27]:route==='espresso'?[7.82,7.53,3.42]:
    house==='salad'?[7.869,15.77,3.28]:house==='ring'?[6.815,8.29,3.38]:
    first?[18.92,16.84,4.02]:mill?[14.4,12.54,3.63]:
    route==='buffet'?buffetSize(door,house==='lunch'):house==='auto'?[12.35,9.58,3.48]:
    house==='sushi'||house==='shish'?[7.18,7.28,3.32]:[12.64,11.47,3.49]
  const [w,d,h]=size
  return {family:'food',code:house,house,menu,route,w,d,h,color,accent,upholstery,
    orderLine:route!=='espresso'&&d>9.6,wood:house==='milano',ceiling:court?0xddd9d2:house==='auto'?0xb17653:0xe9e7dd,
    linear:court||route==='espresso'||mill||house==='auto',blind:court,
    grid:court?.415:house==='auto'?.179:1.204,rib:court?0xa9a09b:house==='auto'?0x815137:0xcac1b2,kiosk,separateCafe:first,
    evidence:mill?'hall':court||house==='salad'?'part':first?'equipment':chain?'chain':'analogue'}
}

export function restaurantPlan(door,t){
  if(!['restaurant','cafe','fast_food'].includes(t.type))return
  const address=t.addr||door.b?.addr,name=t.name
  if(t.boulevard67==='ketchup'&&name==='Кетчуп'&&address==='бульвар Чавайна, 36')
    return dining('ketchup67','grill',10.32,12.137,3.55,0xd3c2a8,0xb62b22,0x337f83,0x373130,'hall',
      {route:'quick',orderLine:true,blind:true,wood:false,tiles:0xcec1aa,tileSpan:2.08})
  if(t.chavayna76==='dodo'&&address==='бульвар Чавайна, 23А'&&name==='Додо Пицца')
    return {...quick(door,t,address,chains[name]),boulevardPizza76:true,tiles:0xd9d3c8,evidence:'part'}
  if(t.sverdlova51==='dodo'&&address==='улица Свердлова, 32'&&name==='Додо Пицца')
    return {...quick(door,t,address,chains[name]),w:19.908,d:8.893,h:3.244,cornerPizza:true,
      blind:true,tiles:0xd9d3c8,linear:true,grid:2.41,rib:0xeee9e1,orderLine:true,evidence:'hall'}
  if(t.university49==='c3'&&address==='улица Панфилова, 17'&&name==='СтудПит')
    return {...quick(door,t,address,['panfilova','canteen',0xfadac4,0xa35e45,0xdcab82]),
      w:13.223,d:14.42,h:3.328,evidence:'part',tiles:0xd9cbb7,grid:.605,rib:0xf2e5d4}
  if(t.university49==='ce'&&address==='Советская улица, 148'&&name==='Студпит')
    return {...quick(door,t,address,['studpit','canteen',0xffefdf,0xb43721,0xea5423]),
      w:13.518,d:12.634,h:3.251,evidence:'part',tiles:0xd9cbb7,grid:.605,rib:0xcac9be}
  if(t.trade48==='lunch'&&address==='Советская улица, 45'&&name==='Доброланч')
    return {...quick(door,t,address,chains[name]),w:7.284,d:8.636,h:3.231,route:'quick',
      evidence:'hall',orderLine:false,color:0xf5ebdf,accent:0xe85a2a,tradeRoom:true,linear:true,grid:.58,tiles:0xd8d3c4}
  if(t.source==='essen54'&&name==='Subjoy')return {
    ...quick(door,t,address,chains['Сабджой']),route:'quick',orderLine:false,w:7.518,d:9.254,h:3.34,evidence:'part'}
  const place=restaurant.get(name+'|'+address)
  if(place)return place
  if(t.petrovaUnit==='lavash29'&&name==='Лаваш и мясо'&&address==='улица Петрова, 29')
    return {...quick(door,t,address,['lavash','grill',0xe8e5e2,0x353330,0xeeeae6]),
      w:7.748,d:9.493,h:3.242,orderLine:false,grid:.584,tiles:0xd2cbc2,evidence:'hall'}
  if(t.poleUnit==='grill'&&name==='Гриль-маркет'&&address==='Полевая улица, 15А')
    return {...quick(door,t,address,['shish','grill',0xce9162,0x643321,0x5b3e31]),w:8.29,d:9.109,h:3.344,orderLine:false,evidence:'analogue'}
  if(address==='Молодёжная улица, 17'){
    if(name==='Суши у Дома')return quick(door,t,address,['sushi','sushi',0xeadecf,0x313236,0x99533d])
    if(name==='Славно')return {...quick(door,t,address,['slavno','fast',0xe7e4d7,0x943235,0x834445]),
      w:8.272,d:8.623,h:3.33,orderLine:false,evidence:'part'}
  }
  if(name==='Дип-дип'&&address==='бульвар Чавайна, 35')
    return {family:'food',code:'deep',house:'deep',menu:'deep',route:'espresso',w:8.28,d:10.73,h:3.34,
      color:0xeee7d9,accent:0x483044,upholstery:0x302a2b,wood:false,ceiling:0x302f2c,tiles:0xb29d84,
      grid:.209,linear:true,rib:0x544943,evidence:'hall'}
  if(name==='Ситора')return dining('fan','silk',11.24,11.66,3.42,0xb4bd5f,0xa53a26,0x513627,0xeae3ca,'chain')
  if(Object.hasOwn(others,name)){
    const [house,menu,color,accent,seat]=others[name]
    return dining(house,menu,house==='feast'?10.47:16.55,house==='feast'?8.81:13.21,3.89,color,accent,seat,0xd2a97c,
      'analogue',house==='chateau'?{windowRise:4.29}:{})
  }
  if(name==='БлинБери'&&address!=='улица Кирова, 6')return
  if(Object.hasOwn(chains,name))return quick(door,t,address,chains[name])
}
