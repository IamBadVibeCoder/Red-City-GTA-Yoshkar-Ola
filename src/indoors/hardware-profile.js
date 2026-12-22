export const hardwareTypes='hardware fishing doityourself power_tools doors metal_construction locksmith fireplace builder kitchen tiles scaffolder flooring window_blind ceiling window_construction hvac frame bathroom_furnishing lighting electrical glaziery paint'
const types=new Set(hardwareTypes.split(' '))

// A non-descriptive OSM 'hardware' often represents a specialised shop.
// Resolve that public assortment before choosing either the counter or the rows.
function trade(t){
  const n=t.name?.trim().toLowerCase()||''
  if(t.nagorny50==='hardware')return 'wares'
  if(n==='мегастрой')return 'warehouse'
  if(n==='галамарт')return 'home'
  if(t.source==='mall46'&&(n==='оза'||n==='хан казан'))return 'wares'
  if(n.startsWith('всеинструменты'))return 'pickup'
  if(n==='дровосек'||n==='дачник')return 'garden'
  if(n==='геометрия'||t.type==='kitchen')return 'kitchen'
  if(n==='белошвейка')return 'sewing'
  if(t.type==='fishing'||n==='рыбачок')return 'angling'
  if(t.type==='doors'||/аргус|интекрон|прораб|маэстро/.test(n))return 'doors'
  if(['window_construction','window_blind','glaziery','frame'].includes(t.type))return 'window'
  if(['lighting','ceiling','electrical'].includes(t.type)||/электр|вольт|пересвет|люстр|свет|heolt/.test(n))return 'lamps'
  if(t.type==='paint'||n==='белый эскиз')return 'paint'
  if(['tiles','flooring'].includes(t.type)||n==='peronda'||n==='империя камня')return 'finish'
  if(t.type==='bathroom_furnishing'||/сантех|санфитинг/.test(n))return 'bath'
  if(['hvac','fireplace'].includes(t.type)||/эмеля|емеля|газовые технологии/.test(n))return 'climate'
  if(t.type==='metal_construction'||t.type==='scaffolder'||n==='сталь центр')return 'steel'
  if(/пилорама|маридрево|кровля|бетон|стройдвор|форвест/.test(n))return 'timber'
  if(/креп|гвоздь|мастеровой/.test(n)||t.type==='locksmith')return 'fixings'
  if(/товары для дома|хозяюшка|бытовой|домовёнок|берёзка|фея/.test(n))return 'wares'
  if(n==='статус')return 'lamps'
  return 'tools'
}
const actions={
  doors:['Салон дверей','Взять каталог дверей','Каталог дверей',0],
  window:['Окна и профили','Взять палитру','Палитра профилей',0],
  lamps:['Салон света','Купить лампочку','Лампочка',170],
  finish:['Салон отделки','Взять образец','Образец отделки',0],
  paint:['Краски','Взять веер цветов','Веер цветов',0],
  climate:['Климатическая техника','Взять каталог','Каталог техники',0],
  bath:['Сантехника','Купить мыльницу','Мыльница',220],
  kitchen:['Кухни','Взять каталог кухонь','Каталог кухонь',0],
  steel:['Металлоконструкции','Взять визитку','Визитка',0],
  timber:['Стройматериалы','Взять образец','Образец отделки',0],
  garden:['Садовая техника','Купить перчатки','Садовые перчатки',180],
  wares:['Хозтовары','Купить кружку','Кружка',165],
  home:['Товары для дома','Купить кружку','Кружка',175],
  sewing:['Швейная техника','Купить нитки','Нитки',125],
  angling:['Рыбалка','Купить поплавок','Поплавок',75]
}
export function supplyAction(t,spec){
  const row=actions[trade(t)]
  if(!row)return spec
  const [label,action,item,price]=row
  return {...spec,label,action,item,price}
}
const bam={
  'Пролетарская улица, 11':['p11',8.826,9.418,3.988],
  'Кремлёвская улица, 34':['k34',7.831,8.314,3.217],
  'бульвар Победы, 5':['p5',6.571,8.784,3.27]
}
const blue=0x23539e,white=0xe7e6df,cream=0xe3dcce,steel=0x757b80,pale=0xd6cfc3,black=0x252731
// Walls, sign, shelving, tile and ceiling.
const colors={
  window:[white,blue,0x8293ab,0xcac1ae,0xe9ebe6],
  doors:[0xd8d0bf,0x714431,0x494442,0xcabaa5,0xe7e4dc],
  pickup:[0xe8e5db,0xd41b2c,0x78797e,0xb7ae9f,0xe2e1da],
  lamps:[0x57524d,0x7d6540,0x323434,0xccbaa5,0x403f42],
  paint:[white,0x1d3d56,0x343d49,0xc6c5bd,0xefe9e1],
  finish:[0xeaeae6,0x2d303a,0x383d44,0xd2c6af,white],
  bath:[0xe3dfd5,0x205070,0x738a98,0xc7cbc9,white],
  climate:[white,0x9d4731,0x596068,0xc7c3ba,white],
  home:[white,0xe56427,0xd4dce0,0xc9bbab,0x35383b],
  wares:[0xe9ebcd,0x40835f,0x8c9794,0xc7bd9e,cream],
  warehouse:[white,0xda4928,0x2d537d,0xa6a5a0,0x454947],
  tools:[pale,0x325379,steel,0xb6b0a7,white],
  fixings:[white,0xbc432a,steel,0xb8b8b2,white],
  timber:[cream,0x656223,0x62462f,0xb8a084,cream],
  steel:[0xd4d9d8,0x1d3764,0x606878,0x97928c,0x535759],
  garden:[0xd8dacd,0x39633f,0x474939,0xaaa79a,0xd4cdc0],
  angling:[cream,0x224960,0x343e45,0xa49772,0xe7ddc7],
  sewing:[white,0x884559,0x967668,0xcab291,white],
  kitchen:[0xf2e5d4,0x464536,black,0xbba486,cream]
}
const tackle={
  peledysh:[5.682,7.278,0x405257,0x83633c,0xc0a486,'analogue'],
  may:[8.823,11.022,0x1b5b95,0xb99460,0xe1d5bc,'part'],
  fresh:[7.467,10.548,0x495861,0xaaa9a1,0xddd4c6,'part'],
  tour:[8.941,9.575,0x254967,0x4c554a,0xb9ab99,'window'],
  sudachok:[5.927,7.894,0x344c39,0x875d34,0xa48b67,'analogue'],
  vetluga:[8.936,10.861,0x143457,0x52433c,0xb3a99b,'window']
}
export function hardwarePlan(d,t){
  if(!types.has(t?.type))return
  const mode=trade(t)
  const angling=t.angling53
  if(mode==='angling'&&tackle[angling]){
    const [w,depth,accent,shelf,tiles,evidence]=tackle[angling]
    return {family:'hardware',mode,angling,code:'tackle-'+angling,evidence,w,d:depth,h:3.331,
      color:0xebe6d9,accent,shelf,tiles,grid:.564,ceiling:0xeee9db,rib:0xbab6b0,
      blind:angling==='peledysh'||angling==='fresh',wood:angling==='sudachok'}
  }
  const name=t.name||''
  const addr=t.addr||d.b?.addr||''
  const own=t.nagorny50==='hardware'?['wares53',6.932,8.867,3.257]:name.toLowerCase()==='бам'?bam[addr]:null
  const lamps=name.toLowerCase()==='fandeco'&&addr==='улица Воинов-Интернационалистов, 13А'
  const bath=name==='Атриум'&&addr==='улица Лебедева, 59'
  const seed=[...name+addr].reduce((a,c)=>(a*113+c.codePointAt(0))>>>0,73)
  const [color,base,shelf,tiles,ceiling]=colors[mode]
  const steelHall=mode==='warehouse'||mode==='steel'||mode==='home'
  const showcase=mode==='finish'||mode==='bath'||mode==='doors'||mode==='garden'
  const compact=mode==='window'||mode==='pickup'||mode==='fixings'
  const w=own?.[1]??(mode==='warehouse'?23.171:steelHall?13.627:showcase?10.263:compact?7.163:8.47)+.286*(seed%7)
  const depth=own?.[2]??(mode==='warehouse'?25.43:steelHall?16.344:showcase?12.957:compact?8.685:10.328)+.471*((seed>>5&7))
  const h=own?.[3]??(steelHall?4.656:showcase||mode==='lamps'?3.741:3.362)
  const reference=own||lamps?'part':bath?'goods':['home','pickup'].includes(mode)?'chain':
    name==='Kerama Marazzi'&&addr==='улица Воинов-Интернационалистов, 13А'?'window':
    ['Арт Грес','Дровосек'].includes(name)?'goods':'analogue'
  const accent=mode==='tools'?[base,0x313336,0xa4462c,0x206456][seed%4]:
    name.startsWith('Кристалл-Электро')?0x225d91:name==='Дровосек'?0x9b472b:base
  return {family:'hardware',mode,code:own?.[0]??mode,evidence:reference,
    w,d:depth,h,color,accent,shelf,tiles,ceiling,variation:(seed>>8&7),side:seed%2?-1:1,
    grid:steelHall?1.121:.617,rib:steelHall?0x657176:mode==='lamps'?0x4c4947:0xd9d8cf,
    linear:steelHall||mode==='lamps',wood:['doors','timber','kitchen','sewing','angling'].includes(mode),
    ...(t.torg58==='south'&&name==='Галамарт'?{code:'galamart113',h:3.697,grid:.552,ceiling:0xd9d8d1,
      rib:0x989893,w:11.83,d:17.81,tiles:0xd3c5a6,accent:0xe84e1d}:{}),
    ...(name==='Русклимат'&&addr==='Медицинская улица, 10В'?{code:'rus70',evidence:'part',w:11.83,d:14.964,
      grid:.603,h:3.481,accent:0x155190,ceiling:0x47474a,rib:0x222226,linear:true,tiles:0xaaa9a1,shelf:0x35373b,color:0x666766}:{}),
    ...(lamps?{code:'fandeco',w:13.12,d:14.273,h:3.85,color:0xe7ded1,accent:black,tiles:0xd9c7b5,windowRise:4.2}:{})}
}
