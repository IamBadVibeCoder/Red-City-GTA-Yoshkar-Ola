import {counterProfile} from './food-fresh.js'
import {restaurantPlan} from './restaurant-plan.js'
// Floor sizes are estimates. Evidence describes what can be seen in the
// photographs and never implies a surveyed layout. See docs/food.md.
const hall=(code,w,d,color,accent,wood=true,h=3.36,evidence='hall')=>({
  family:'food',code,w,d,h,color,accent,wood,evidence,
})
const branches=new Map([
  ['Шаурма Хаус|бульвар 75-летия Победы, 1',{...hall('fast',5.876,6.724,0xdbd1b3,0x35312d,false,3.221,'part'),
    line:'tandyr63',grid:.546,tiles:0xd9d3c3,ceiling:0x565455,blind:true}],
  ['Орешечкин|бульвар 75-летия Победы, 1',{...hall('cakes',7.756,8.231,0xf6d9a1,0x4a2d17,false,3.254,'part'),
    line:'almonds63',menu:'sweet',grid:.613,tiles:0xd6c6b8,ceiling:0xf4eee2,hyper:true}],
  ['Тандыр Хаус|улица Машиностроителей, 77',{...hall('fast',5.627,6.918,0xe4e4e0,0x423e37,false,3.201),
    line:'tandyr63',grid:.546,tiles:0xe3cead,ceiling:0xece9e7,blind:true}],
  ['Миндальница|улица Машиностроителей, 79',{...hall('cakes',7.756,8.231,0xf7f1e7,0x7b2230,false,3.254),
    line:'almonds63',menu:'sweet',grid:.613,tiles:0xe4dbce,ceiling:0xf1edeb,hyper:true}],
  ['Три шоколада|Комсомольская улица, 110',{...hall('cakes',6.827,8.585,0xf1dfce,0x693c29,false,3.312),
    line:'trio62',grid:.539,tiles:0xd1ba9e,ceiling:0xefe4d5,linear:true}],
  ['Пирожкофф|Кремлёвская улица, 19',{...hall('canteen',6.274,7.138,0xf1eddf,0xe89b34,false,3.226,'part'),
    line:'pies61',grid:.603,tiles:0xdcd7c9,ceiling:0xe9ece8,linear:true}],
  ['Простая еда|улица Йывана Кырли, 42А',
    {...hall('simple',9.46,12.37,0xebe6d9,0x69932c,false,3.376,'chain'),line:'market20a',
      grid:.601,tiles:0xd9cbb9,ceiling:0xf3ede1}],
  ['Простая еда|улица Машиностроителей, 20А',
    {...hall('simple',8.55,11.67,0xeee9e1,0x71962e,false,3.242),line:'market20a',
      grid:.603,tiles:0xd9cbb9,ceiling:0xf3ede1}],
  ['Любимая пекарня|Советская улица, 183',hall('favorite',10.34,6.51,0xefdfc8,0xffcd31,false,3.257,'part')],
  ['Пекарня Любимая|улица Петрова, 24А',hall('favorite',9.158,6.76,0xf7edd7,0xffcd31,false,3.37,'chain')],
  ['Любимая Пекарня|улица Анникова, 9Б',hall('favorite',9.108,6.49,0xeee8d8,0xffcd31,false,3.25,'chain')],
  ['Простая еда|набережная Брюгге, 2',{...hall('simple',13.5,14.9,0xeee9e6,0x613a28,false,3.54,'part'),line:'brugge',tiles:0x626366}],
  ['Простая еда|бульвар Чавайна, 31',{...hall('simple',12.51,13.4,0xe9ebd9,0x649531,false,3.52,'chain'),line:'nikonov'}],
  ['Простая еда|Первомайская улица, 115',{...hall('simple',11.94,9.79,0xd1e4dc,0xa1341d,false,3.46,'chain'),line:'market'}],
  ['Простая еда|Ленинский проспект, 21',{...hall('simple',14.8,14,0xc0d9cf,0xab3124,false,3.68,'chain'),line:'lenin'}],
  ['Африка|Архангельская слобода, 7',hall('africa',9.1,6.4,0xe89c54,0x542a24,false,3.54)],
  ['Терруар|улица Эшкинина, 10Г',hall('terroir',13.5,7.6,0xf3ebd3,0x18503c,false,3.25)],
  ['Изба|улица Мира, 2В',hall('izba',13.6,11.8,0xc98542,0xaa5e2a,true,3.86)],
  ['Maniloff|Ленинский проспект, 17',hall('maniloff',10.9,6.4,0xf3ede1,0x382d24,false,3.37)],
  ['Розмарин|Водопроводная улица, 87',hall('rosemary',9.5,14.4,0xe7d9c2,0x9b6c3e,false,3.34)],
  ['Тёплая речка|Красноармейская слобода, 61',hall('river',14.2,15.7,0xb6ab95,0x472920,true,4.07,'part')],
  ['Чикаго|Советская улица, 151',hall('little',12.7,15.4,0xe6d6c1,0x974237,true,3.56,'part')],
  ['Best Мангал|Советская улица, 116',hall('best',14.3,13.2,0xe5cfb6,0x843228,true,3.56,'table')],
  ['Подкогольная|улица Волкова, 166',hall('pod',13.1,7.4,0xf2d796,0x552c1d,false,3.2,'historic')],
  ['Кофейня № 5|бульвар Чавайна, 41',hall('five',12.4,9.8,0xfff0d7,0x33403b,true,3.67)],
  ['Камелот|бульвар Победы, 5',hall('castle',17.9,19.1,0xb19a76,0x522d22,true,4.35)],
  ['Мари|улица Подольских Курсантов, 5',hall('mari',15.8,19.4,0xf4e0c6,0x832b27,false,3.78)],
  ['Шале|Ленинский проспект, 15Г',hall('chalet',15.3,14.4,0xe1dcc0,0x535730,true,3.7)],
  ['Сандал|Пролетарская улица, 46',hall('sandal',15.8,11.2,0xb77f4b,0x296153,true,3.56,'chain')],
  ['Блин Бери|улица Карла Маркса, 99А',hall('blin',10.6,12.1,0xffecc6,0xb80e42,true,3.52,'chain')],
  ['Магнит|бульвар 75-летия Победы, 1',hall('magnit',17.8,20.1,0xf6f2e8,0xc41c2b,false,4.1,'chain')],
  ['Меделан|бульвар Чавайна, 42',hall('medelan',12.6,8.5,0xf7dfb4,0x852127,true,3.35,'table')],
  ['Круассан|Первомайская улица, 114',hall('croissant',9.4,8.3,0xf1dfce,0xaf2833,true,3.3,'table')],
  ['YourTime кофе и вафли|бульвар Чавайна, 41А',hall('waffles',8.4,7.8,0xefe9d8,0x197165,true,3.34,'table')],
])
const east=hall('khleb',9.3,11.6,0xffedd4,0x6a3f2a,false,3.26,'chain')
const coffeeHouses=new Map([
  ['Пол-неба|Царьградский проспект, 33',hall('lecture',7.874,12.833,0xebe8df,0xe6a515,false,3.47)],
  ['Кофевилль|Царьградский проспект, 33',hall('coffeeville',7.181,11.706,0xf6efdc,0x704638,true,3.51,'part')],
  ['Пол-неба|улица Баумана, 16',hall('tasting',7.383,9.28,0xeeece8,0xda9d2a,false,3.31,'chain')]
])

// Separate counter layouts for the attached retail wings. The footprint
// of the full block includes the apartments above and adjacent shops.
const village={
  bulko:hall('bread',10.19,7.36,0xf2e5d0,0xe4ac35,false,3.239,'part'),
  plies:hall('canteen',7.48,8.36,0xe9e3d8,0x537fa0,false,3.263,'hall'),
  lunch:{...hall('canteen',11.61,8.75,0xf3efe6,0xf3cd18,false,3.448,'hall'),house:'dobro',route:'buffet'},
  kuyar:hall('canteen',8.49,7.14,0xe9dfca,0x975434,false,3.227,'analogue'),
  buns:hall('bread',6.82,6.85,0xf3ecdd,0x69352c,false,3.22,'part')
}
export function foodProfile(door,tenant){
  if(!tenant)return
  const unit=tenant.villageUnit,local=village[unit]
  if(local)return {...local,villageCafe:unit,menu:local.code==='bread'?'bakes':'canteen',
    linear:true,grid:.604,tiles:unit==='plies'?0xe0dacf:0xcac1ae,rib:0xbab9b1,ceiling:0xeeeae3}
  const place=restaurantPlan(door,tenant)
  if(place)return place
  if(tenant.type==='restaurant'||tenant.type==='cafe'){
    const dining=innPlan(door,tenant)
    if(dining?.family==='food')return dining
    const cafe=coffeeHouses.get(tenant.name+'|'+(tenant.addr||door.b?.addr))
    if(cafe)return {...cafe,coffeeHouse:true,grid:1.518,linear:true,rib:0x938b80,
      ceiling:cafe.wood?0xecdfcd:0xa69e95,blind:cafe.code==='tasting'}
  }
  // The mapped bakery in chapter 3 has no verified house number.
  // The shop at house 27 is a different branch across the road.
  if(tenant.name==='Хлебница'&&Math.hypot(tenant.x-2461.4,tenant.z+22.5)<3)return east
  const found=branches.get(tenant.name+'|'+(tenant.addr||door.b?.addr))
  if(found)return found
  if((/^простая еда$/iu.test(tenant.name)||tenant.market59==='food')&&['cafe','bakery'].includes(tenant.type))
    return {...hall('simple',7.85,7.49,0xede7dc,0x38766b,false,3.22,'chain'),line:'take'}
  return counterProfile(door,tenant)
}

const chains=new Map([
  ['Пекарня Любимая','favorite'],['Любимая пекарня','favorite'],['Любимая Пекарня','favorite'],
  ['Простая еда','simple'],['Простая Еда','simple'],['Домовая кухня','home'],
  ['БлинБери','blin'],['Блин Бери','blin'],['Хлебница','khleb'],['Пекарня Хлебница','khleb'],
  ['Мука и фартук','flour'],['Большое Чикаго','chicago'],['Соренто','sorento'],
  ['Ситора','sitora'],['Чечевица','lentil'],['Гости','guests'],['Вуаля','voila'],
  ['Светлица','cakes'],['Белоснежка (кулинария)','cakes'],['Столица','canteen'],['Coffee Like','like'],
])

export function foodCode(room){
  if(room.profile?.family==='food')return room.profile.code
  const name=room.scene.name
  if(room.shop.category==='grocery'&&name==='Магнит')return 'magnit'
  const chain=chains.get(name)
  if(chain)return chain
  if(/морожен|сладк|шоколад|акконд|алёнка|пончик/i.test(name)||/pastry|confectionery|ice_cream/.test(room.tenant?.type))return 'cakes'
  if(room.shop.category==='bakery'||/пекарн|хлеб|тандыр|лепешка/i.test(name))return 'bread'
  if(room.shop.category!=='cafe')return
  if(/кофе|coffee|arabica|капучино/i.test(name))return 'coffee'
  if(/блинн/i.test(name))return 'crepes'
  if(/суши|филаделька|мидийн|токио|ролик|инь-ян|мушу/i.test(name))return 'sushi'
  if(/пицц/i.test(name))return 'pizza'
  if(/мангал|кебаб|шаур|шашлык|гриль/i.test(name))return 'grill'
  if(/пирожкофф|столов|обед|кухн|еда|кулина|трапез|печка|чебур/i.test(name))return 'canteen'
  if(/rostic|бургер|вкусно/i.test(name)||room.tenant?.type==='fast_food')return 'fast'
  return room.tenant?.type==='restaurant'?'dining':'bistro'
}
import {innPlan} from './inn-plan.js'
