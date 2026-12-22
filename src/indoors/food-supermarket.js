// The site plan is measured in metres. Only Lenta's public 4,680 m² and
// Yolka's 1,700 m² unit have a published area. Other layouts fit estimates
// for the sales floor, allowing for other occupants of each building.
const stores=new Map([
  ['Smart|Западная улица, 30',['smart',37.7,34.4,4.03,4,4,'part']],
  ['Лента|улица Логинова, 10',['lenta',78,60,8.12,8,7,'historic']],
  ['Перекрёсток|улица Кирова, 6',['cross',42.5,40,5.36,5,4,'part']],
  ['Перекрёсток|улица Карла Маркса, 101',['cross',33.4,39,4.52,4,3,'chain']],
  ['Перекрёсток|Красноармейская улица, 111',['cross',34.8,36,4.36,4,3,'chain']],
  ['Eurospar|Царьградский проспект, 37',['eurospar',33.4,43,4.53,4,3,'chain']],
  ['Eurospar|улица Йывана Кырли, 23',['eurospar',36,39.3,4.86,5,3,'chain']],
  ['Магнит|улица Воинов-Интернационалистов, 20',['magnit',52,41,5.94,6,5,'chain']],
  ['Магнит|улица Баумана, 16',['magnit',40.2,38,5.16,4,4,'chain']],
  ['Магнит|бульвар Чавайна, 16',['magnit',33.7,34,4.22,4,3,'chain']],
  ['Smart|Ленинский проспект, 6',['smart',39.4,35,4.6,4,4,'chain']],
  ['Светофор|Кокшайский проезд, 32',['warehouse',44.3,39.1,5.96,3,4,'analogue']],
])
const brands={
  lenta:[0x1e3681,0xf5c314,'ЛЕНТА'],
  magnit:[0xc52430,0xee4e76,'МАГНИТ'],
  cross:[0x127342,0x93bd32,'Перекрёсток'],
  eurospar:[0x155f39,0xad2124,'EUROSPAR'],
  smart:[0x204790,0x65b7d6,'smart'],
  warehouse:[0xb72225,0xf4c128,'СВЕТОФОР']
}
export function supermarket(door,t){
  if(t?.type!=='supermarket'&&t?.type!=='food'&&!(door?.b?.danada46&&t?.type==='convenience'))return
  const site=stores.get(t.name+'|'+(t.addr||door.b?.addr))
  if(!site)return
  const [code,w,d,h,pairs,lines,evidence]=site
  const [accent,trim,brand]=brands[code]
  const dark=code==='smart'||code==='eurospar'
  return {family:'food',code,w,d,h,evidence,pairs,lines,accent,trim,brand,hyper:true,linear:true,
    grid:code==='lenta'?1.188:1.04,blind:true,color:dark?0xd9d3c8:0xe8e8e4,
    tiles:code==='lenta'?0xc5c3bb:code==='eurospar'?0xaa937d:0xddd8cd,
    ceiling:dark?0x363737:0xd9d9d4,rib:dark?0x525657:0x9ca5aa}
}

const small=new Map([
  ['Пятёрочка',['five',0x398644,0xcf322b,'Пятёрочка']],
  ['Чижик',['bird',0xf3cb16,0x1d1d1e,'Чижик']],
  ['Победа',['victory',0x1a8440,0xbe231c,'ПОБЕДА']],
  ['Фасоль',['fasol',0x35312f,0xe66234,'Фасоль']],
  ['Спар',['spar',0x168252,0xca3026,'SPAR']],
  ['Spar',['spar',0x168252,0xca3026,'SPAR']],
  ['Smart',['small-smart',...brands.smart]],['Светофор',['small-light',...brands.warehouse]],
])
// The neighbourhood layouts use plan()'s building proportions, including
// their share of an apartment block. The shop on Stroiteley includes the
// rear of its ground floor in addition to the projecting street entrance.
export function cornerPlan(door,t,layout){
  if(layout.shop.category!=='grocery'||!['supermarket','convenience'].includes(t?.type))return layout
  if(t.name==='ВкусВилл'&&(t.addr||door.b?.addr)==='Ленинский проспект, 41'){
    const w=10.82,d=13.52,h=3.216
    return {...layout,width:w,depth:d,height:h,profile:{
      family:'food',code:'vkus',brand:t.name,w,d,h,neighbourhood:true,hyper:true,linear:true,
      evidence:'historic',accent:0x138341,color:0xece9de,ceiling:0xe2e1d6,rib:0xbdb9ae,tiles:0xd9cbb6,grid:.612
    }}
  }
  if(t.kyrli72==='five'&&door.b?.id===970&&t.type==='supermarket'){
    const w=32.764,d=12.83,h=3.41
    return {...layout,width:w,depth:d,height:h,profile:{
      family:'food',code:'five',brand:t.name,w,d,h,variation:1,neighbourhood:true,hyper:true,
      evidence:'part',linear:true,grid:.685,color:0xe9e3d8,accent:0x398644,trim:0xc03726,
      tiles:0xd9d3ca,ceiling:0xf5f2e9,rib:0xc6beb1,kyrli72:true,entryPositions:[0]}}
  }
  if(t.medical65==='market'&&door.b?.id===29860&&t.name==='Магнит'){
    const w=22.684,d=12.534,h=3.429
    return {...layout,width:w,depth:d,height:h,profile:{
      family:'food',code:'magnit',brand:t.name,w,d,h,variation:1,neighbourhood:true,hyper:true,
      evidence:'hall',linear:true,grid:1.168,color:0xe9e5d9,accent:0xb62428,trim:0xe57828,
      tiles:0xd9d3ca,ceiling:0x443f3a,rib:0x656159,medical65:true,entryPositions:[0]}}
  }
  if(door.b?.liebRow64&&door.b.id===6324&&t.name==='Пятёрочка'){
    // Keep one interior orientation even when entering via the end wall.
    const w=43.12,d=12.96,h=3.517
    return {...layout,width:w,depth:d,height:h,profile:{
      family:'food',code:'five',brand:t.name,w,d,h,variation:0,neighbourhood:true,hyper:true,
      evidence:'hall',linear:true,grid:.605,color:0xe9dfca,accent:0x398644,trim:0xc03726,
      tiles:0xd9cebd,ceiling:0xf0f0ec,rib:0xc6beb1,lieb65:true,entryPositions:[2.978-w/2]}}
  }
  if(t.ryzhik54&&door.b?.id===352){
    // Only the corner bay facing the stepped side entrance is a shop. Do
    // not treat the other two premises or all four stairwells as retail.
    const w=9.346,d=9.731,h=3.23
    return {...layout,width:w,depth:d,height:h,profile:{
      family:'food',code:'ryzhik54',brand:t.name,w,d,h,variation:0,neighbourhood:true,hyper:true,
      evidence:'analogue',linear:true,grid:.611,color:0xe9d9c8,accent:0xb6482e,trim:0xf8bd32,
      tiles:0xd9cdb5,ceiling:0xe4ded3,rib:0xb5b3ab,tileSpan:2.259}}
  }
  const unit=t.villageUnit||(t.semUnit==='avocado'||t.petrovaUnit==='avo29'?'avocado':['market3','market14','market1v'].includes(t.semUnit)||t.poleUnit==='mag'?'magnet':undefined)
  const site=unit==='avocado'?['avocado',0x42704a,0xb7d551,t.name]:
    unit==='magnet'?['localMagnet',...brands.magnit]:small.get(t.name)
  if(!site)return layout
  const [code,accent,trim,brand]=site
  const addr=t.addr||door.b?.addr
  const anno=code==='five'&&addr==='улица Анникова, 14'
  const lib=code==='victory'&&addr==='улица Карла Либкнехта, 13'
  const dark=code==='small-smart'||code==='fasol'||unit==='magnet'
  const five=code==='five',bird=code==='bird'
  let {width:w,depth:d,height:h,footprint}=layout
  if(door.floorExtension&&five){
    const extension=door.floorExtension
    w=extension.width;d=extension.depth
    footprint=Math.max(footprint,extension.area)
  }else if(lib){
    w=28;d=24;h=4.18
  }
  const size={magnet:[17.79,13.07,3.31],birdS:[17.64,21.73,3.31],birdZ:[23.62,14.93,3.59],avocado:[9.893,6.539,3.2]}[unit]
  if(size)[w,d,h]=size
  const sem={market3:[15.81,18.918,3.98],market14:[13.186,9.658,3.81],
    market1v:[17.06,13.214,3.279],pyat16:[28.36,14.18,3.44]}[t.semUnit]
  if(sem)[w,d,h]=sem
  if(door.academyStore&&five)[w,d,h]=[24.21,13.07,3.392]
  if(t.kyrli72==='chizhik'&&bird)[w,d,h]=[24.786,13.037,3.516]
  if(t.trade48==='five')[w,d,h]=[30.612,13.728,3.456]
  if(t.petrovaUnit==='five26')[w,d,h]=[24.76,13.21,3.546]
  if(t.poleUnit==='mag')[w,d,h]=[17.183,12.41,3.349]
  if(t.poleUnit==='victory')[w,d,h]=[31.734,13.821,3.652]
  const evidence=t.semUnit==='pyat16'?'hall':unit==='five'?'part':unit==='avocado'?'analogue':anno||lib?'historic':code==='small-light'?'analogue':'chain'
  const variation=t.semUnit==='pyat16'?2:unit?unit==='birdS'?2:0:door.id%3
  const profile={code,accent,brand,trim,unit,anno,lib,w,d,h,variation,neighbourhood:true,
    family:'food',hyper:true,evidence,linear:true,grid:bird||lib?.604:1.027,
    checker:anno?'chevron':null,rib:dark?0x535658:0xaba9a4,tiles:bird?0xe1dccb:0xcac7bf,
    color:dark?0x443f3e:five?0xd4cbbc:0xf1eddf,ceiling:dark?0x393533:anno?0x9b9184:0xd9d8d1}
  if(t.medical67==='fasol'&&code==='fasol'){
    w=13.08;d=11.317;h=3.353
    Object.assign(profile,{w,d,h,medical9:true,evidence:'part',variation:1,grid:.32,
      color:0x454642,ceiling:0x696964,rib:0x979994,tiles:0xd9d3c4,accent:0x353934,trim:0x72a63c})
  }
  if(t.kyrli72==='chizhik'&&bird)Object.assign(profile,{discount72:true,tiles:0xd9d3c6,grid:.629,
    color:0xeeebe4,ceiling:0x505054,rib:0x88868b,evidence:'part'})
  if(t.trade48==='five')Object.assign(profile,{ruem48:true,color:0xe9e8e7,tiles:0xd9d3c7,grid:.629,
    ceiling:0xc2bbb3,rib:0xe8e5e0,evidence:'hall',variation:0})
  if(unit==='five')Object.assign(profile,{color:0xc5ddab,tiles:0xd2c5ad,grid:.604})
  if(t.semUnit==='pyat16')Object.assign(profile,{color:0xe1ddce,tiles:0xd3c2a8,grid:.629,
    ceiling:0x4c4946,rib:0x66625e})
  if(unit==='magnet')profile.color=0xe6e1d7
  if(t.petrovaUnit==='five26')Object.assign(profile,{tiles:0xd9ccb9,grid:.754,ceiling:0xbdb9b2,rib:0xddd8cc,evidence:'hall'})
  if(t.poleUnit==='mag')Object.assign(profile,{tiles:0xe7ddcf,ceiling:0x49443f,rib:0x8e8477,evidence:'part'})
  if(t.poleUnit==='victory')Object.assign(profile,{tiles:0xe1d6ca,grid:.561,ceiling:0x90918a,rib:0xc9cbc5,evidence:'hall'})
  return {...layout,width:w,depth:d,height:h,footprint,profile}
}
