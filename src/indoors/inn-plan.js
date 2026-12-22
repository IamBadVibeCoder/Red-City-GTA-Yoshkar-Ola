import {venue} from './venues.js'

const hotels={
  'Гостиничные номера в Нагорном|улица Лебедева, 53':['upstairs53',5.75,7.85,2,0x68423a,0x27232a,0xf2eee3,0x6f5054,0x695272,0x463537],
  'People town|улица Зарубина, 35':['people',9.36,11.06,2,0x732f3a,0xe6dfd6,0xc3ac98,0xe1e2db,0x8e8380,0x96797a],
  'Вернисаж|улица Суворова, 9Б':['vernissage',8.4,11.4,2,0x936134,0xe1ceae,0xe8dfce,0x96dad8,0x387899,0x512d23],
  'Таир|улица Строителей, 54Д':['tair',7.9,10.6,2,0x92725e,0xd1ae83,0xf5ebdf,0xbe9777,0xc0ad92,0x5f463e],
  'Зебра|Водопроводная улица, 48':['zebra',8.34,9.73,2,0x844e48,0xb49b7d,0xc8abaf,0xe3c7a6,0xc8ad99,0xf1dfc7],
  'Первый поезд|Деповская улица, 20':['train',10.44,12.12,2,0x882e21,0xc69d78,0xf2e5c7,0xb18947,0xd4913c,0xb51e1b],
  'Отель 2020|улица Суворова, 26':['twenty',7.65,11.6,2,0x314761,0x9e836f,0xf2eede,0x182b3f,0x162338,0x618b30],
  'Слобода|Красноармейская слобода, 46А':['sloboda',9.4,10.89,2,0x645154,0x715444,0x9a8b7b,0x49474f,0x312c29,0x78272f],
  'Вирджиния|Первомайский переулок, 12':['virginia',11.4,11.3,2,0x596875,0xcac0b1,0x737882,0x969185,0x827a69,0x435467],
  'Никитин|бульвар Победы, 37':['nikitin',8.4,10.8,2,0xa43f3a,0x655449,0xf2eee3,0x474348,0x502e34,0xd69229],
  'Эврика|улица Чехова, 73':['evrika',10.1,10.6,3,0x784736,0xdbd1be,0xeee9e1,0xada6a4,0x67636a,0x957666],
  'RGard|улица Карла Либкнехта, 102к1':['rgard',8.96,9.45,2,0xa67152,0xc8ae93,0xecc4a1,0x5c4942,0xbf8969,0x995737],
  'Azimut|Воскресенский проспект, 11':['azimut',13.05,15.25,3,0xba222e,0xd1cdc4,0xd5c8bb,0x897462,0x8e725c,0x2d475b],
  'Рубитон|улица Карла Либкнехта, 102':['rubiton',15.8,16.2,3,0x986a36,0xd2cfcf,0xe8e5e0,0x7f7f84,0x0e7074,0x43757b],
  'Ревизор|улица Гоголя, 2':['revizor',9.4,10.6,2,0x916749,0x987251,0xd8cecb,0x584139,0x60b1ad,0x655045],
  'Амакс|улица Карла Маркса, 109':['amaks',15.4,17.1,4,0x993328,0xcac0b1,0xe9d5bd,0x8a4438,0x6a2a27,0x883331]
}
hotels['Отель 2020|улица Суворова, 26Г']=hotels['Отель 2020|улица Суворова, 26']
hotels['Слобода|Красноармейская слобода, 44А']=hotels['Слобода|Красноармейская слобода, 46А']
const other=[
  ['lake',7.1,8.4,2,0x546848,0xb18a61,0xe4d5ba,0x697956,0x384f41,0x4a6b60],
  ['wine',9.8,10.1,2,0x9b5639,0xc1aa8a,0xdad7ca,0x8e4138,0x683129,0x6b3229],
  ['mist',9.7,11.3,3,0x354968,0xc3baba,0xece2d2,0x627591,0x504757,0x404963],
  ['honey',9.2,9.5,2,0x946427,0xa98159,0xe2cbae,0xa87140,0x995838,0xb88153],
]
const halls={
  'Кинокомпас|Воскресенский проспект, 11':['film',10.2,12.6,5.75,0x854b30,0x222020,0x141519,0x191b1d],
  'Траттория на Воскресенском|Воскресенский проспект, 11':['trattoria',13.8,15.4,3.98,0x30524f,0xb9a892,0xe7d8c6,0xc9b9a7],
  'Лимон бар|Воскресенский проспект, 11':['lemon',7.32,12.6,3.44,0x7e782c,0xadb1a6,0xfffcf4,0xf5ebd6],
  'Клуб 1920|Воскресенский проспект, 11':['club',9.7,11.8,3.48,0xb59150,0x714836,0x4a352e,0x302525],
  'Rubiton|улица Карла Либкнехта, 102':['rubiton-grill',14.2,16.3,3.92,0xb77b50,0x946747,0xd7b18b,0x302521],
  'Ревизоръ|улица Гоголя, 2':['revizor-cafe',10.48,17.5,4.07,0x6d4437,0xad9073,0xb68d70,0xf6e7c9]
}

// Only the areas accessible to a visiting player. The dimensions are
// independent estimates of the entrance halls, not of private rooms.
const dormitories={
  p9:[6.72,8.48,0xb67f61,0xecc0a5,0xd7d4ca],
  p6:[8.62,10.48,0x44615d,0xf2d6ba,0xb79672],
  p7:[7.52,9.33,0x60584e,0xe4ddca,0xcccabb],
  p8:[8.06,9.74,0x7d4636,0xf9e3ca,0xb69b87],
  p5:[7.85,10.1,0x576a7a,0xe1dfd7,0xb7af9b],
  p3:[8.47,11.02,0x765646,0xf5dfc2,0xdfd5c7],
  m4:[7.47,9.58,0x9a4c39,0xe2ded0,0xccc3b2],
  m5:[7.61,9.41,0x775241,0xe5e2d3,0xdedacc],
  m8:[7.15,8.66,0x844338,0xf2e5d6,0xc0ad9b]
}
function residencePlan(wing){
  if(!Object.hasOwn(dormitories,wing))return
  const [w,d,accent,color,tiles]=dormitories[wing]
  return {family:'watch',code:'dorm',wing,w,d,accent,color,tiles,h:3.37,grid:1.168,rib:0xf4eee2,
    evidence:wing==='p9'?'part':'analogue'}
}

export function innPlan(door,t){
  const key=t?.name+'|'+(t?.addr||door.b?.addr)
  if(venue(t).category==='hotel'){
    const b=door.b
    const small=['guest_house','hostel','motel','resort'].includes(t.type)
    const exact=hotels[key]
    const [code,w,d,storey,accent,tiles,color,runner,drape,seat]=exact||other[small?0:1+((door.id||0)%3)]
    const twin=['amaks','nikitin','evrika'].includes(code)||(small&&t.type!=='resort')
    const disputed=['Слобода|Красноармейская слобода, 46А','Отель 2020|улица Суворова, 26'].includes(key)
    const p={code,accent,color,runner,drape,seat,twin,bunk:t.type==='hostel',single:['vernissage','people'].includes(code)||t.type==='hostel',
      evidence:exact&&!disputed?'part':'analogue',wood:!exact||code==='revizor',linear:true}
    if(!t.stay&&code==='upstairs53')return {...p,family:'inn',nagornyRoom:true,w,d,h:3.25,tiles,grid:.418,rib:0xf6f5f2}
    if(!t.stay)return {...p,family:'inn',w,d,h:small?3.29:3.72,tiles,grid:1.168,rib:0xf5ecdc,
      evidence:['rubiton','amaks','azimut','vernissage'].includes(code)?'part':'analogue'}
    const levels=Math.max(1,b.levels||Math.floor((b.h||3.2)/3.2))
    const floor=Math.min(levels,storey)
    const windowRise=Math.round((floor-1)*Math.min(3.54,(b.h-(door.stairs?.height||0))/levels||3.12)*100)/100
    const sofa=['virginia','tair','train'].includes(code)
    const armchair=['revizor','evrika','zebra','rgard','azimut'].includes(code)
    const roomTiles=code==='upstairs53'?0xaa916f:code==='amaks'?0xba895e:code==='nikitin'?0x695447:code==='revizor'?0x655758:0xa98260
    return {...p,family:'suite',wood:true,w:5.2,d:sofa?7.46:armchair?6.86:6.4,h:3.2,tiles:roomTiles,floor,windowRise,sofa,armchair}
  }
  if(halls[key]){
    const [code,w,d,h,accent,tiles,color,ceiling]=halls[key]
    const family=venue(t).category==='cafe'?'food':'lounge'
    return {family,lounge:true,code,w,d,h,accent,tiles,color,ceiling,linear:true,sideView:code==='lemon',wood:['club','rubiton-grill'].includes(code),
      grid:code==='revizor-cafe'?.937:2.511,rib:ceiling,evidence:code==='club'?'analogue':code==='revizor-cafe'?'hall':'part'}
  }
  if(t?.type==='dormitory'&&t.university49){
    const hall=residencePlan(t.university49)
    if(hall)return hall
  }
  if(t?.type==='dormitory'||t?.name==='Лютеранский приход'){
    const parish=t.name==='Лютеранский приход'
    return {family:'watch',code:parish?'parish':'dorm',w:parish?8.7:7.47,d:parish?12.06:9.94,h:3.42,wood:parish,
      evidence:'analogue',accent:parish?0x725336:0x267171,color:0xdfdbca}
  }
}
