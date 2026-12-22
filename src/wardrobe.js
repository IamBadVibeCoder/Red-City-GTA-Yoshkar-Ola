// Index 0 is the original costume. Other indices are persistent save IDs.
// The two colours correspond to the main fabric and its contrasting trim.
const fabric=(title,color,trim,price=0)=>({title,color:'#'+color,trim:'#'+trim,price})
export const wardrobe={
  coat:[
    fabric('Каштан','4a372b','795e4b'),
    fabric('Графит','29323c','545866',950),
    fabric('Осенний клён','a3412e','712b21',1650),
    fabric('Мох','414f37','837e51',1490),
    fabric('Ночное небо','223b62','395276',1800),
    fabric('Облепиха','cb7925','834422',2190),
    fabric('Иней','cad2d2','596878',2750),
  ],
  shirt:[
    fabric('Дымка','716761','685b52'),
    fabric('Молоко','ded7c3','b6ac98',380),
    fabric('Глубокая вода','1d445a','1c3548',520),
    fabric('Вишня','922d43','681932',660),
    fabric('Полынь','86a790','648575',740),
    fabric('Уголь','262527','36373b',880),
  ],
  jeans:[
    fabric('Асфальт','353b42','352820'),
    fabric('Индиго','24456e','2a1c16',650),
    fabric('Песок','b29a73','704933',830),
    fabric('Чёрный деним','27272a','171718',1100),
    fabric('Выцветший синий','6081a1','63391c',1370),
  ],
  boots:[
    fabric('Кофе','48392f','312a22'),
    fabric('Рыжая кожа','a25a21','382f26',770),
    fabric('Чёрная кожа','292628','17171a',1130),
    fabric('Тёмная хвоя','315146','493e35',1480),
    fabric('Бежевый нубук','c6b7a3','7d695b',1870),
    fabric('Синий лёд','2e4461','b4b8af',2100),
  ],
}

export function fit(outfit){
  const index=key=>Number.isInteger(outfit?.[key])&&outfit[key]>=0&&outfit[key]<wardrobe[key].length?outfit[key]:0
  return {coat:index('coat'),shirt:index('shirt'),jeans:index('jeans'),boots:index('boots')}
}

export function slotsFor(tenant){
  const {name='',type}=tenant||{}
  if(type==='shoes'||type==='clothes'&&name==='Вестфалика')return ['boots']
  if(type==='sports'&&name==='Спортмастер')return ['coat','shirt','jeans','boots']
  if(!['clothes','second_hand','tailor'].includes(type))return []
  if(/мир свадьбы|incanto|palmetta|milavitsa|calzedonia|noskoff|пузожитель|golden kids/i.test(name))return []
  return ['coat','shirt','jeans']
}
