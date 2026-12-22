// Named counters on Chavayna. Prices are game values. Alcohol uses the
// existing adult product path and does not restore health.
export const barProducts66=[]
const menus=new Map()
function plates(key,section,rows){
  const menu=menus.get(key)??[]
  for(const [suffix,art,title,price,heal,unit='1 порция'] of rows){
    const id=key+'-'+suffix
    barProducts66.push({id,title,art,section,unit,price,heal,alcohol:heal===0,medical:false})
    menu.push(id)
  }
  menus.set(key,menu)
}
plates('stoika','Кухня',[
  ['burger','burger','Бургер «На, стой-ка!»',490,51,'1 шт.'],
  ['ribs','grill','Рёбрышки в соусе',530,45],
  ['pasta','pasta','Паста с морепродуктами',480,37],
  ['batat','fries','Батат с рваной говядиной',420,34],
  ['waffle','pie','Венская вафля с ягодами',280,27,'1 шт.'],
  ['tea','herbs','Таёжный чай',270,16,'1 чайник']
])
plates('stoika','Настойки и коктейли',[
  ['lemon','spirits','Настойка «Лимонная мята»',210,0,'50 мл'],
  ['berry','spirits','Настойка «Малина на сливках»',210,0,'50 мл'],
  ['kiwi','spirits','Настойка «Зелёный киви»',210,0,'50 мл'],
  ['peach','stem','Персиковый айс-ти',530,0,'1 бокал'],
  ['lager','draught','Лагер в кружке',220,0,'500 мл']
])
plates('smena','Кухня «Смены»',[
  ['sprat','fish','Бутерброд со шпротами',180,17,'1 шт.'],
  ['borsch','soup','Борщ с закуской',350,36],
  ['roll','wrap','Ленивые голубцы с соусом',320,34],
  ['chicken','strips','Чикенушка',350,35],
  ['kyiv','strips','Котлета по-киевски с пюре',360,42],
  ['goulash','grill','Гуляш с картофельным пюре',350,41],
  ['beef','grill','Бефстроганов «Смена» с пюре',350,42],
  ['fishcake','cake','Торт из печенья «Рыбка»',250,25,'1 кусок'],
  ['baba','pie','Ромовая баба',300,24,'1 шт.']
])
plates('smena','Барная карта',[
  ['beer','draught','Пиво «Смена» в бокале',220,0,'500 мл'],
  ['shot','spirits','Домашняя настойка «Смены»',160,0,'50 мл']
])
plates('sangrita','Такерия',[
  ['taco','wrap','Тако с мясом',235,24,'1 шт.'],
  ['cod','chips','Начос с треской',370,32],
  ['avo','chips','Начос с гуакамоле',310,24],
  ['burrito','wrap','Буррито с фасолью',410,43,'1 шт.'],
  ['fajita','grill','Горячая сковородка «Сангрита»',510,49],
  ['ruby','mocktail','Рубиновое дерево',300,15,'1 бокал']
])
plates('sangrita','Барная карта',[
  ['margarita','stem','Коктейль «Маргарита»',470,0,'1 бокал'],
  ['tequila','spirits','Текила с сангритой',420,0,'50 мл + 50 мл']
])
export function barMenu66(t){
  if(t?.type!=='bar')return
  const list=menus.get(t.bar66)
  if(list)return list.join(' ')+(t.bar66==='smena'?' berry black still':' still')
}
