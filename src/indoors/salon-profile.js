const ivory=0xe6ded0,warm=0xefe2cb,ink=0x29282d,birch=0xc6a06b,walnut=0x623721
// Background, sign, furniture, upholstery, floor, ceiling, detail flags.
// Referenced addresses are kept separate from network-wide motifs.
const themes={
  indigo76:[0xdad7d5,0x42343e,0xb38a5c,0x222326,0xd3c5a6,0xf5f2e8,{wood:true,station:true}],
  bali76:[0xe6d6c6,0x775735,0xc99c6b,0x504235,0xdccfbd,0xb08e58,{wood:true,brass:true}],
  smooth76:[0xf2f1ef,0x717e86,0xe8e8e7,0xf2f1ee,0x666762,0xf5f5ee,{station:true}],
  foot76:[0xebedec,0x506879,0xc5c9ce,0x719599,0xe1dfd4,0xf6f5f0,{}],
  star76:[0xf1ebe8,0x7d4e41,0xcebba8,0x423531,0xddcdb9,0xf5f4ed,{classic:true}],
  hair76:[0xeee7db,0x61493c,0xc0956b,0x232226,0xcbbba7,0xf3efe4,{wood:true}],
  mania75:[0xf8f2e8,0x35312f,0xe5ddd7,0x222325,0xc0bcb6,0x222324,{industrial:true}],
  space75:[0xf2e5d7,0x623f32,0xc6986b,0x54443b,0xb7ad9e,0xfffaeb,{classic:true}],
  kocheva74:[0xf8f2ed,0xc7a883,0xf6ede5,0xe6b5b7,0xd4bea6,0xfffcf4,{classic:true}],
  gulina74:[0xebedec,0x243032,0xe4cdb0,0x5ca39d,0xc4b49f,0xf4f3ef,{}],
  nikol72:[0xf2e5d6,0x352d2b,0x49332b,0x222123,0xd3c4aa,0xf5f2ea,{station:true}],
  uspekh72:[0xe8e4d7,0x603778,0xe7e2db,0x242528,0xddcfb4,0xf5f2ee,{station:true}],
  barber71:[0x243780,0xb9a977,0xb68846,0x262727,0x776b5e,0x343233,{rock:true,industrial:true}],
  cut71:[0xeaebdf,0xb5232b,0x635947,0x413637,0xd9d4c6,0xf2f2ee,{station:true}],
  milena69:[0xadd6e2,0x405e75,0xf2eee1,0x292a2b,0xc0ad8e,0xedece5,{wood:true}],
  krasa69:[0xd9d5d6,0xa52b55,0xebebe9,0xc32a61,0xc7c0bb,0xe7e6e3,{wood:true}],
  'strizhinka':[0xe7ede9,0xd73142,0xf5ebd7,0xd84f33,0xe2e1d8,0xe6e1d7,{station:true}],
  baron53:[0xe6c6b3,0x66544c,0xf4eee5,0x282728,0xb7a695,0xeeeae6,{wood:true}],
  nails53:[0xf2f0e9,0x246ca0,0xe8e3d6,0x7d5864,0xdbcdb2,0xeeeae6,{}],
  wax53:[0xe9e9df,0x368289,ivory,0x64babe,0xb3a38c,0xeeece8,{wood:true,windowRise:3.4}],
  tan57:[0xe6d7cd,0x874947,0x5c453b,0x503b3c,0xcec4b8,0xeee9e4,{booth:true}],
  tan53:[0xdedbc8,0x4f7167,0x473e35,0x373738,0xbdb3aa,0xe7e6dc,{}],
  hair17:[0xf2f0ea,0x67534a,ivory,ink,0xb6aea7,0xecebe6,{}],
  'vita22':[0xe7e1d5,0x564038,0xd3beaa,0x5b463a,0xdfd5c3,0xe9e9e9,{}],
  'cherry22':[0xf0e9df,0x9c3d43,0xc0ad9d,0x79403c,0xc7bdb5,0xf2e5df,{}],
  'light15':[0xf3f1e7,0x484a4b,0xfdf9ee,0xceae72,0xe4ddda,0xf0f0eb,{}],
  'hair2':[0xe7e7e4,0xb53742,ivory,0x353336,0xb8b4ad,0xeaeae6,{station:true}],
  'v9': [0x514c45,0x35312d,walnut,ink,0x6a655b,0x342f2a,{rock:true,industrial:true}],
  'l68':[0x414044,0x242429,0x39383a,0x836555,0x6b6661,0x333333,{rack:true,industrial:true}],
  'kt127':[0x695a4d,0x352c2a,walnut,ink,0x7d715d,0x362d2b,{rock:true,industrial:true}],
  'chio':[0xe7e6e2,0xbc2334,0xe4c49a,0x404552,0xc3b9ae,0xede8e2,{station:true}],
  'be':[0xf3e5d5,0x866c59,ivory,0x588c87,0xb38b66,0xe9e0d6,{wood:true,classic:true}],
  'my86':[0xf0ebe3,0x977044,0xe5ddd4,0x292653,0xdfdcd8,0xf0ede6,{brass:true}],
  'love132':[0xe4e1d7,0x23503e,0xe5e2dc,0x183a2d,0xb6b8b2,0xe0ded8,{stone:true}],
  'bliss122':[0xb87b66,0x5c3326,walnut,0x673821,0xc1ac8e,0xcead91,{coral:true}],
  'mono36':[0xded8d2,0x2d2926,0xc9bbab,0x566155,0xc0ad98,0xe1dfd5,{brass:true}],
  'bay':[0x94b1a6,0x305850,0xe3ca99,0xe5d6c6,0xb68e61,0xe9e5d8,{wood:true}],
  'family':[0xe1ecea,0x3e728f,ivory,0x2c8a9e,0xbec5bd,0xebe9d8,{}],
  'lens':[0xf3e9de,0x312d3a,walnut,ink,0xc1b3a5,0xe4e2dc,{}],
  'bayAlt':[ivory,0x5d4636,birch,0x875a36,0xc4b49f,0xece7df,{}],
  'heart':[warm,0x9a4a59,0xe2cbae,0x903d49,0xad8060,0xebe2ce,{wood:true}],
  'shears':[0xd4e1d2,0x315549,walnut,0x254942,0xb08861,0xe8e5d7,{wood:true}],
  'classic':[0xe7dacd,0x694139,birch,0x543d32,0xc09974,0xe4d9ca,{wood:true,classic:true}],
  'lilac':[0xe1d6dd,0x543455,0xe8ded8,0x814966,0xb6a5a4,0xe5dddd,{}],
  'tropic':[0xe0d5c7,0x536453,walnut,0x44665b,0xab8259,0xc8b598,{wood:true}],
  'ink':[0x48484a,0x16161b,0x402725,0x24232a,0x5d5b59,0x3d3a3b,{industrial:true}]
}
const locations={
  'индиго|улица Эшкинина, 3':['indigo76','part',7.57,9.37],
  'бали|улица Эшкинина, 3':['bali76','part',8.68,9.56],
  'гладкое место|улица Эшкинина, 3':['smooth76','part',7.548,8.163],
  'кабинет подологии дудиновой о. д.|улица Эшкинина, 3':['foot76','analogue',7.429,8.48],
  'супер звезда|улица Эшкинина, 3':['star76','analogue',7.84,8.69],
  'hair room|улица Эшкинина, 3':['hair76','analogue',7.73,9.123],
  'мания|улица Орая, 51':['mania75','part',8.831,9.505],
  'пространство by m|улица Орая, 51':['space75','analogue',7.634,9.264],
  'anna kocheva style|улица Орая, 64':['kocheva74','part',8.396,10.94],
  'студия дарьи гулиной|улица Орая, 64':['gulina74','part',7.914,9.685],
  'николь|Пролетарская улица, 40':['nikol72','part',8.396,10.94],
  'успех|улица Йывана Кырли, 26':['uspekh72','part',7.591,8.672],
  'время бритья|улица Петрова, 25А':['barber71','part',7.45,8.695],
  'стрижкахит|улица Петрова, 25А':['cut71','part',7.336,8.319],
  'милена|Фестивальная улица, 66':['milena69','part',8.24,9.71],
  'краса|Фестивальная улица, 58А':['krasa69','part',7.81,8.94],
  'студия загара|Коммунистическая улица, 15':['tan57','analogue',7.45,8.92],
  'стрижинка|улица Кирова, 6':['strizhinka','part',8.535,9.81],
  'барон|улица Лебедева, 53':['baron53','part',7.353,9.016],
  'прекрасная елена|улица Лебедева, 53':['nails53','analogue',7.12,8.742],
  'студия депиляции и косметологии|улица Лебедева, 53':['wax53','part',7.186,8.946],
  'инь-янь|улица Лебедева, 53':['tan53','analogue',7.212,8.734],
  'парикмахерская|улица Героев Сталинградской Битвы, 17':['hair17','analogue',7.336,8.983],
  'вита|улица Петрова, 22':['vita22','part',8.177,9.332],
  'вишенка|улица Петрова, 22':['cherry22','analogue',7.144,9.071],
  'лайтнесс|Молодёжная улица, 15':['light15','part',7.31,9.862],
  'стрижкахит|Молодёжная улица, 2В':['hair2','analogue',7.26,9.86],
  'podelam|Воскресенский проспект, 9Б':['v9','part',10.27,12.12],
  'podelam|Ленинский проспект, 68':['l68','part',10.49,11.31],
  'podelam|Козьмодемьянский тракт, 127':['kt127','part',9.71,11.36],
  'my clinic|Комсомольская улица, 86':['my86','part',8.91,10.38],
  'laser love|Комсомольская улица, 132':['love132','part',8.43,10.24],
  'body bliss|Комсомольская улица, 122':['bliss122','part',7.29,8.83],
  'monako|улица Воинов-Интернационалистов, 36':['mono36','analogue',8.81,10.67],
  'beunique|улица Пушкина, 7':['be','chain',9.31,11.86],
  'beunique|улица Воинов-Интернационалистов, 26':['be','chain',8.95,10.73]
}
const types=new Set(['beauty','hairdresser','tattoo','massage','optician'])
export function salonPlan(d,t){
  if(!types.has(t?.type))return
  const name=t.name?.trim().toLowerCase()||''
  const own=locations[name+'|'+(t.addr||d.b?.addr)]
  const hash=[...name].reduce((n,c)=>(n*17+c.codePointAt(0))>>>0,d.id||5)
  let mode=t.service55==='smena'&&name==='marina ralovetss'?'massage':t.type
  let code=own?.[0],evidence=own?.[1]||'analogue'
  if(mode==='optician'){
    const bay=name==='оптика bay'||name==='вау'
    code??=bay?'bay':name==='оптика для всей семьи'?'family':name==='хрусталик'?'lens':hash%2?'family':'bayAlt'
    if(bay)evidence='chain'
  }else if(mode==='hairdresser'){
    if(name==='чио чио'){code='chio';evidence='chain'}
    code??=['heart','shears','classic','lilac'][hash%4]
  }else if(mode==='tattoo')code='ink'
  else if(mode==='massage')code??='tropic'
  else{
    mode=['light15','my86','love132','mono36','wax53','foot76','smooth76'].includes(code)?'clinic':name.includes('brow')?'brow':'beauty'
    code??=['lilac','heart','classic','shears'][hash%4]
  }
  const [color,accent,work,seat,tiles,ceiling,options]=themes[code]
  const cut=mode==='hairdresser'
  const w=own?.[2]??(cut?8.21:7.96)+.302*(hash%5)
  const depth=own?.[3]??(cut?10.19:9.24)+.34*(hash%4)
  const h=options.industrial?3.756:3.328
  return {family:'salon',mode,code,evidence,color,accent,work,seat,tiles,ceiling,w,d:depth,h,
    grid:options.industrial?.746:.616,rib:options.industrial?0x36302a:0xdfdbd3,linear:!!options.industrial,...options}
}
