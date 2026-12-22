// In these venues the game uses one public activity zone. Address matches
// are retained separately from regional analogues, even on the same street.
const sports=new Set(['sports_hall','sports_centre','fitness_centre','dance','stadium'])
const astron=new Map([
  ['улица Лобачевского, 10',['lob',0xe26e23,0x353837,0xf2eee6,0xcacdd0,6.94]],
  ['улица Воинов-Интернационалистов, 26А',['inter',0xac2933,0x42494c,0xefe6d9,0x303636,4.23]],
  ['улица Йывана Кырли, 23',['lime',0x398959,0xdfb57b,0xf3f3ee,0x7d807c,3.54]],
  ['Ленинский проспект, 11В',['mural',0xc73728,0x464444,0xb9b7b2,0x575958,3.73]],
  ['улица Йывана Кырли, 42А',['halo',0xae1c27,0xaba9a4,0x8e8a85,0x24232b,4.16]],
  ['улица Суворова, 13В',['beam',0x605253,0xcca573,0xd3cfc6,0x333333,6.14]],
  ['Кремлёвская улица, 19',['chrome',0xc21d1e,0xc8b7a3,0xc5c3c0,0x74706b,3.56]]
])

const fits=[
  [0x32486e,0x52534e,0xe0ded6,0x635f59],
  [0xd05724,0x484648,0xcecfca,0x39383a],
  [0x257354,0x635c51,0xdad9cd,0x535553],
  [0x8e3646,0xc4a986,0xeddfcf,0x695a4d]
]
function design(mode,code,w,d,h,accent,tiles,color,ceiling,evidence='analogue',options){
  return {family:'sport',mode,code,evidence,w,d,h,accent,tiles,color,ceiling,
    grid:h>4.8?2.135:.614,rib:h>4.8?0x888d90:0x9b9b99,linear:true,...options}
}

export function sportPlan(door,t){
  if(!sports.has(t?.type))return
  const name=t.name||'',addr=t.addr||door.b?.addr
  const hash=[...(name+addr)].reduce((a,c)=>Math.imul(a^c.codePointAt(0),151)>>>0,831)
  if(t.begemot77&&name==='Фитнеслайн')return design('strength','line77',12.751,16.187,3.578,
    0x385d9c,0x636163,0xe6e1d6,0xbababb,'hall',{wood:false,grid:1.034})
  if(t.festival70==='faeton'&&name==='Школа боевых искусств'&&addr==='Фестивальная улица, 68')
    return design('strength','martial70',11.334,13.645,3.535,0x354977,0x363739,0xdedfdc,0xeeeae6,
      'hall',{wood:false,grid:1.04})
  if(t.saturn64==='more'&&t.type==='dance'&&addr==='Западная улица, 21')
    return design('dance','more64',11.327,13.153,3.423,0x138194,0xaca9a3,0xf1edeb,0xe7e6e2,
      'hall',{wood:false,grid:1.824})
  if(t.semUnit==='olympic'&&addr==='Молодёжная улица, 16Б')
    return design('hoops','olympic43',29.25,22.26,9.43,0x2965a8,0x40867e,0xe3e5e3,0xb7bdbe,'hall')
  const branch=/Астрон/iu.test(name)&&astron.get(addr)
  if(branch){
    const [code,accent,floor,wall,ceiling,h]=branch
    const large=['lob','halo','beam'].includes(code)
    return design('strength',code,large?17.42:14.81,large?18.76:15.61,h,accent,floor,wall,ceiling,
      'hall',{wood:code==='lime'||code==='beam'||code==='chrome',blind:code==='chrome'})
  }
  if(name.includes('Дельфин')&&addr==='Ленинский проспект, 59В')
    return design('swim','delfin',23.64,30.8,5.46,0x234162,0xe4dfcd,0xdedbc8,0xf3f0e9,'hall')
  if(name.includes('Водный дворец')&&addr==='улица Карла Маркса, 103')
    return design('swim','water',57.64,55.8,8.33,0x114889,0xdfd7ca,0xe6e1d3,0x8baabf,'hall')
  if(name.includes('Дворец водных')&&['улица Карла Маркса, 105Б','улица Карла Маркса, 107А'].includes(addr))
    return design('swim','aqua',57.64,55.8,9.52,0x184973,0xddd4c6,0xcacbbf,0x92adbe,'hall')
  if(name.includes('Бассейн'))
    return design('swim','pool',25.5,15.8,5.85,0x205784,0xe3d5bd,0xebe0c9,0xb1b5b4)
  if(name.includes('Арена Марий Эл')&&addr==='Воскресенский проспект, 5')
    return design('pitch','arena',183.6,108.7,31.02,0x284c80,0xa36150,0xe1dfd5,0x8e938f,'hall',{blind:true,grid:5.86,goalPlane:54.48})
  if(t.source==='tennis44'&&addr==='Большая Ноля, Спортивная улица, 1')
    return design('tennis','nola',36.4,17.65,9.81,0x186354,0x759672,0xb7bfbb,0x999e9b,'hall',{blind:true})
  if(t.type==='sports_centre'&&name==='Центр гимнастики'&&door.b?.id===5813&&addr==='улица Машиностроителей, 55')
    return design('gymnastics','gymnastics',34.68,72.7,10.36,0x17746e,0x78afd3,0xe6e5db,0xbabebd,'hall',{blind:true})
  if(door.b?.id===11824&&name==='Дружба'&&t.type==='stadium')
    return design('vestibule','druzhba',62.1,16.76,3.54,0x22588a,0xb2b1ab,0xe6e5df,0xe3e6e9,'part',{blind:true})
  if(name.includes('Дружба')&&t.type==='stadium')
    return design('pitch','field',32.2,21.32,7.37,0x963029,0xa45b45,0xd7dedd,0x9c9b95,
      addr==='улица Машиностроителей, 55Б'?'exterior':'analogue')
  if(t.source==='ussIce45'&&addr==='улица Карла Маркса, 105А')
    return design('rink','ice45',91.36,57.66,17.92,0x174ca0,0x858f97,0xe1e6e5,0xd4d7d9,'hall',{blind:true,grid:3.378,goalPlane:30.401})
  if(name.includes('Ледовый дворец')){
    const found=/^улица Машиностроителей, 55[АБ]?$/u.test(addr||'')
    if(found&&door.b?.id===5812)
      return design('rink','ice',68.94,37.42,10.63,0x325d97,0x9ca7ad,0xe1e5e3,0xced0d3,'part',{blind:true})
    return design('rink','rink',34.7,24.74,9.53,0x314d7f,0x757984,0xbcbdbe,0x999591)
  }
  if(name.includes('Клуб Альпика')&&addr==='улица Пушкина, 15')
    return design('climb','alpika',11.77,12.39,3.27,0xc4472b,0xa9a499,0x494657,0x786c61,'part')
  if(name.includes('Юбилейный')&&addr==='Советская улица, 179')
    return design('hoops','jubilee',22.5,24.2,7.84,0x234986,0x397d83,0xefe6d6,0x878987,'hall')
  if(name.includes('Спартак')&&addr==='улица Карла Маркса, 105')
    return design('hoops','spartak',72.48,30.45,10.32,0xc9342a,0x608788,0xe9ddb2,0xdbd6c6,'hall',{blind:true,goalPlane:14.36})
  if(name.includes('Олимп')&&addr==='Красноармейская улица, 14')
    return design('hoops','olymp45',43.94,17.98,7.58,0x785230,0xc18a52,0xd8c789,0xd8d6ca,'part',{blind:true,wood:true,goalPlane:8.99})
  if(name.includes('Теннисный корт'))
    return design('tennis','serve',29.41,17.1,7.6,0x294e89,0x397567,0xeceadb,0xbec5c8,
      /^улица Машиностроителей, 55А?$/u.test(addr||'')?'equipment':'analogue')
  if(t.type==='sports_hall'||/Политехник|Витязь/u.test(name))
    return design('hoops','court',20.5,18.16,6.38,0x34527e,hash%2?0xa35d37:0x3e8395,0xeee7d6,0xd2cfc0)
  if(t.type==='dance'||/балет|жемчужинк|мультискилл/iu.test(name)){
    const classic=/балет|реверанс/iu.test(name),stretch=/жемчужинк|мультискилл/iu.test(name)
    return design('dance',classic?'ballet':stretch?'grace':'move',12.314,13.153,3.71,
      classic?0x924657:stretch?0x4a7490:0x88307a,classic?0xd4b485:stretch?0x9fa19d:0x927969,
      classic?0xf0e3d4:stretch?0xf3dabf:0x443c48,classic||stretch?0xe9e5e2:0x37383b,'analogue',{wood:!stretch})
  }
  if(t.type==='stadium'){
    const booth=door.b?.right-door.b?.left<7
    return design('lodge',booth?'pass':'track',booth?5.4:11.85,booth?6.7:12.32,3.37,0x315e8d,0xbbaf9a,0xe9e7e1,0xbdb9b2)
  }
  if(name.includes('Чудо-Кони'))
    return design('paddock','horse',24.52,18.16,7.89,0x36505e,0xc3ac8e,0xd3c2a2,0xa5a39b,door.id===1681?'part':'analogue')
  if(name.includes('Корта')||name.includes('Солдат удачи'))
    return design('lodge',name.includes('Корта')?'ski':'forest-kit',10.39,11.37,3.55,0x244652,0xbc9564,0xcaad85,0xb9ad96,'analogue',{wood:true})
  const ddx=name.includes('DDX')
  const [ink,floor,wall,ceiling]=fits[ddx?1:hash%fits.length]
  return design('strength',ddx?'danada':'gym',ddx?18.61:11.56,ddx?19.27:13.33,ddx?4.65:3.64,
    ink,floor,wall,ceiling,name.includes('Астрон')?'chain':'analogue')
}
