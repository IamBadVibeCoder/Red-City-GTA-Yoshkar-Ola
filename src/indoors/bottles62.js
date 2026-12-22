// Named departments only. Sharing a name with a mall, dentist or bar must
// never turn that tenant into an alcohol retailer.
export function retailDrinks(t){
  if(!t||!['alcohol','beverages','convenience','supermarket','shop'].includes(t.type))return
  const key=(t.name||'').toLocaleLowerCase('ru').replace(/[\s&-]+/g,'')
  if(t.draft62==='rusalka')return 'corner'
  if(key==='красноебелое'||key==='красноеибелое')return 'red'
  if(key==='бристоль')return 'bristol'
  if(key==='домвина'||key==='виногранд')return 'wine'
  if(key==='медведевское')return 'local'
  if(key.startsWith('алкосервис'))return 'bottles'
  if(t.draft62||/^пив|^пинта|^хмель|^стопкран$|^волна$/u.test(key))return 'tap'
  if(t.type==='alcohol')return 'bottles'
}

export const drinkItems=[]
function stock(section,art,items){
  for(const [id,title,unit,price,heal=0] of items){
    const alcohol=heal===0
    drinkItems.push({id,title,unit,price,heal,art,section,alcohol,medical:false})
  }
}
stock('Разливное пиво','draught',[
  ['tap-light','Пиво светлое разливное','1 л',159],
  ['tap-dark','Пиво тёмное разливное','1 л',185],
  ['tap-wheat','Пшеничное нефильтрованное','1 л',179],
  ['tap-czech','Чешский лагер','1 л',190],
  ['med-light','Медведевское Светлое','1 л',145],
  ['med-czech','Медведевское Чешское','1 л',165],
  ['med-velvet','Медведевское Бархатное','1 л',180],
  ['med-wheat','Медведевское Пшеничное','1 л',175],
  ['med-cloud','Медведевское Нефильтрованное','1 л',155]
])
stock('Пиво в бутылках','bottle',[
  ['beer-light','Светлый лагер','450 мл',76],
  ['beer-dark','Тёмный лагер','450 мл',99],
  ['beer-wheat','Пшеничное пиво','450 мл',104],
  ['beer-bud','Пиво Bud','450 мл',83],
  ['beer-mari','Марийское Светлое','450 мл',78],
  ['beer-malt','Марийское Тёмное','450 мл',83]
])
stock('Крафтовое пиво в банках','bottle',[
  ['can-ipa','Индийский светлый эль','450 мл',223],
  ['can-porter','Портер','450 мл',189]
])
stock('Сидр','bottle',[
  ['cider-apple','Яблочный сидр','500 мл',124],
  ['cider-pear','Грушевый сидр','500 мл',138]
])
stock('Вино','stem',[
  ['wine-white','Белое сухое вино','750 мл',469],
  ['wine-red','Красное полусладкое вино','750 мл',499],
  ['wine-fizz','Игристое брют','750 мл',539]
])
stock('Крепкие напитки','spirits',[
  ['spirit-clear','Водка классическая','500 мл',428],
  ['spirit-malt','Купажированный виски','500 мл',919],
  ['spirit-oak','Коньяк трёхлетний','500 мл',759],
  ['spirit-gin','Сухой джин','500 мл',785]
])
stock('Пиво безалкогольное','bottle',[
  ['beer-zero','Пиво светлое безалкогольное','450 мл',89,12],
  ['med-zero','Марийское Безалкогольное','450 мл',85,12]
])
stock('Рыба и морепродукты','dried',[
  ['fish-jerky','Соломка горбуши','70 г',169,17],
  ['fish-dried','Лещ вяленый','200 г',196,21],
  ['squid-rings','Кольца кальмара','60 г',144,14],
  ['yellow-stripe','Жёлтый полосатик','70 г',129,13]
])
stock('Мясные закуски','sausage',[
  ['meat-chips','Мясные чипсы','60 г',149,16],
  ['meat-sticks','Колбаски сырокопчёные','90 г',169,21]
])
stock('Снеки','nuts',[
  ['salt-nuts','Фисташки солёные','80 г',149,15],
  ['salt-bagels','Крендельки с солью','100 г',73,11]
])
const bottles='beer-light beer-dark beer-wheat'
const soft='beer-zero bale kvas still mineral cola lemonade'
const snacks='crisps peanuts rusks salt-nuts salt-bagels meat-chips meat-sticks pigtail'
const wines='wine-white wine-red wine-fizz'
const spirits='spirit-clear spirit-malt spirit-oak spirit-gin'
const fish='fish-dried fish-jerky squid-rings yellow-stripe'
const cider='cider-apple cider-pear'
export function drinkSelection(t,original){
  const keep=original||''
  switch(retailDrinks(t)){
    case 'local':return ['med-light med-czech med-velvet med-wheat med-cloud beer-mari beer-malt med-zero',keep,fish,snacks].join(' ')
    case 'corner':return ['white loaf milk m32 kefir natural sliced creamCheese ham sausage egg',bottles,soft,
      'cookies candy barMilk wafer chocoNut noodles spring applejuice seeds popcorn',snacks].join(' ')
    case 'tap':return [t.pivteka63==='work'?'buckwheat goulash herbs coffee':'','tap-light tap-wheat tap-dark tap-czech',bottles,t.name==='Пивтека'?'beer-bud':'',
      t.saturn64==='hop'?'can-ipa can-porter':'',cider,soft,fish,snacks,keep].join(' ')
    case 'wine':return [wines,spirits,'still spring mineral applejuice', 'peanuts salt-nuts candy barBlack'].join(' ')
    case 'red':case 'bristol':case 'bottles':return [bottles,cider,wines,spirits,soft,snacks,keep].join(' ')
  }
  return original
}
