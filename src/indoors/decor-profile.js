export const decorTypes='bed fabric houseware curtain sewing haberdashery furniture carpet interior_decoration'
const types=new Set(decorTypes.split(' '))

// Price, item and service describe the display in front of this counter.
const items={
  bedding:['Товары для сна','Купить наволочку','Наволочка',250],
  sofa:['Мягкая мебель','Купить подушку','Диванная подушка',620],
  classic:['Мебельный салон','Взять каталог','Каталог мебели',0],
  living:['Мебельный салон','Взять каталог','Каталог мебели',0],
  kitchen:['Кухни на заказ','Взять каталог кухонь','Каталог кухонь',0],
  workshop:['Мастерская мебели','Взять образец фасада','Образец фасада',0],
  fittings:['Мебельная фурнитура','Купить ручку','Мебельная ручка',97],
  timber:['Садовая мебель','Взять каталог','Каталог мебели',0],
  textile:['Магазин тканей','Купить отрез','Отрез ткани',440],
  sewing:['Швейная техника','Купить иглы','Швейные иглы',120],
  curtain:['Шторы и жалюзи','Взять образец ткани','Образец ткани',0],
  rug:['Ковровый салон','Купить коврик','Коврик',490],
  linen:['Текстиль','Купить плед','Плед',650],
  crockery:['Товары для дома','Купить чашку','Чашка',195]
}
const categories={
  'МебельЕР':'kitchen','Европейский текстиль':'linen',
  'Пинскдрев':'classic','Ивушка':'linen','Дом диванов':'sofa','Еврочехол':'sofa','Ударник':'sofa','Мебель сити':'sofa',
  'МариМебель':'timber','ЛаминАрт':'workshop','Кухни и не только':'kitchen','100% мебель':'kitchen','Верона':'kitchen',
  'Витекс':'kitchen','Лека':'kitchen','Магазин фурнитуры':'fittings','Швейсервис12':'sewing','Искож':'textile',
  'Студия дизайна Интерио':'kitchen','Застежки и Молнии':'textile','Alat home':'linen'
}
const names={
  bed:'bedding',fabric:'textile',sewing:'sewing',haberdashery:'textile',
  houseware:'crockery',carpet:'rug',curtain:'curtain'
}
function subject(t){
  if(t.kyrli72==='mebel'&&t.building===254)return 'sofa'
  if(t.building===10782){
    if(['Премьера','Мебельстан','МебельЕР','NeoKuhni'].includes(t.name))return 'kitchen'
    if(['Диван Диваныч','Divan Boss'].includes(t.name))return 'sofa'
    if(t.name==='Мир фурнитуры')return 'fittings'
  }
  if(t.building===23532&&t.name==='Мебельер')return 'kitchen'
  return categories[t.name]||names[t.type]||'living'
}
export function decorService(t,spec){
  const [label,action,item,price]=items[subject(t)]
  return {...spec,label,action,item,price}
}
const patterns=[
  0x375661,0xb05a3d,0x535f3a,0x343b45,0x7d3445,0x69556a,0x466359,0x3c5459
]
const custom={
  'Мебель для вас|улица Йывана Кырли, 22':['kyrli22','part',12.662,13.538,3.287,0x405278,0xede6d7,0xc0ad8e],
  'Большой Мебельный|Первомайская улица, 113':['big113','hall',18.4,17.625,3.452,0x603663,0xf5f0e2,0xd3c6b7],
  'Большой Мебельный|улица Лебедева, 53':['big53','part',17.71,14.62,3.269,0xaf262d,0xeee9e4,0xe2decd],
  'Мебельград в Нагорном|улица Лебедева, 47':['nagorny','part',17.24,14.86,3.23,0x704739,0xefeee9,0xcac9c1],
  'Матрасы и Кровати|Комсомольская улица, 116':['matras','part',10.64,14.18,3.349,0x00877d,0xefcfaf,0xc3b7ab],
  'Ormatek|улица Йывана Кырли, 25':['ormatek','chain',12.23,14.568,3.646,0xb12329,0xe3e1da,0xc2bbb3],
  'Пинскдрев|улица Строителей, 95':['pinsk','building',17.5,20,3.574,0x66371f,0xeed7b8,0xc5ac91],
  'Пинскдрев|улица Чехова, 12':['pinsk-old','goods',11.24,15.46,3.46,0x723b22,0xe2cfae,0xbda280],
  'Любимый дом|улица Строителей, 95':['home95','building',14.2,15.07,3.61,0x7c4523,0xe8dfce,0xb9a894],
  'Lazurit|улица Строителей, 95':['lazy95','building',13.28,15.415,3.472,0x215796,0xe6e1d6,0xc1b39f],
  '7Арт|улица Строителей, 95':['art95','building',11.44,13.858,3.627,0x464844,0xdbd6c6,0xb2a589],
  'Верона|улица Зарубина, 44':['verona','goods',12.6,13.473,3.436,0x57405b,0xe7e6db,0xb99f79],
  '100% мебель|Прибрежный проезд, 6':['white6','goods',13.65,14.029,3.296,0x473d35,0xf0e2d4,0xb49571],
  'ЛаминАрт|улица Шумелёва, 1':['laminart','goods',11.792,15.841,4.432,0x303135,0xdddbd0,0xafa599],
  'МариМебель|улица Митькино, 7':['country','goods',13.54,16.591,3.665,0x496333,0xd1c8b3,0xc2a679],
  'Витекс|улица Ломоносова, 2А':['viteks','goods',10.19,13.713,3.326,0x333333,0xf4f0e9,0xc4b698],
  'Витекс|улица Ломоносова, 2':['viteks','goods',10.19,13.713,3.326,0x333333,0xf4f0e9,0xc4b698],
  'Инглида|улица Чехова, 14':['silk14','goods',10.92,12.855,3.544,0x42582a,0xe4d7c7,0xb79777],
  'Инглида|Первомайская улица, 120':['silk120','goods',9.471,11.798,3.321,0x5e6542,0xf0e6d3,0xc6b196]
}
export function decorPlan(door,t){
  if(!types.has(t?.type))return
  const addr=t.addr||door.b?.addr||''
  const mode=subject(t)
  const key=t.name+'|'+addr
  const seed=[...key].reduce((a,c)=>(a*101+c.codePointAt(0))>>>0,917)
  const variation=seed%8
  const fabric=['sewing','textile','linen','curtain','fittings','crockery'].includes(mode)
  const [code,evidence,w,d,h,accent,color,tiles]=custom[key]||[mode,'analogue',
    (fabric?8.278:10.317)+.758*((seed>>>8)%6),(fabric?10.126:12.548)+.838*((seed>>>12)%7),fabric?3.39:3.58,
    patterns[variation],[0xefe9e1,0xe7deca,0xd4cdc6,0xddd5ce][variation%4],
    [0xba976e,0xb2a08e,0xc6b29a,0xb9a384][(seed>>>15)%4]]
  const wood=!['matras','ormatek','viteks','pinsk','laminart','nagorny','big53','big113'].includes(code)&&mode!=='crockery'
  return {family:'decor',code,evidence,mode,w,d,h,accent,color,tiles,wood,
    shelf:wood?0x9d6943:0x877b72,variation,side:seed%2?1:-1,
    ceiling:code==='laminart'?0x99978c:0xebe9e3,rib:code==='ormatek'?0x9e978d:0xc9c5bb,grid:code==='ormatek'?.23:.61,
    linear:code==='laminart',windowRise:code==='big53'?3.4:t.level>1?(t.level-1)*3.76:0}
}
