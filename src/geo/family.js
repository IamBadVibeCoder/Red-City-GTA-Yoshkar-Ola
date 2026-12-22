import {listedBranches} from './branches.js'

// The municipal directory distinguishes a registered office from the
// physical site. Model public visitor halls at the latter. No floor plans.
const names=[
  [77,107,2,'Облачко'],[390,765,2,'Облачко'],
  [392,768,38,'Рябинушка'],[495,903,31,'Радуга'],[504,936,29,'Ший онгыр'],
  [505,940,17,'Ивушка'],[535,1029,51,'Подсолнушек'],[536,1033,15,'Ёлочка'],
  [537,1035,80,'Ужара'],[544,1058,10,'Звёздочка'],[548,1084,92,'Искорка'],
  [552,1103,25,'Жемчужинка'],[716,3049,66,'Рябинушка'],[723,3071,41,'Василинка'],
  [2019,28878,53,'Изи патыр'],[2356,30090,27,'Светлячок']
]
const label=(n,s)=>'Детский сад №'+n+' «'+s+'»'
const source='i-ola-dou'
export function familyIndex(w,contains){
  for(const [id,bid,n,s] of names){
    const d=w.doors[id]
    if(d?.b.id!==bid)continue
    const t=d.tenants.find(t=>t.type==='kindergarten')
    if(!t)continue
    const name=label(n,s)
    if(d.b.name===t.name)d.b.name=name
    if(id===537)t.addr=d.b.addr='улица Подольских Курсантов, 12Б'
    t.source=id===2356?'totadres-dou':source
    t.name=name
  }
  return listedBranches(w,contains,[
    [label(47,'Чудо-остров'),'kindergarten',source,[[24668,'улица Кирова, 15Б',11,7.1]]],
    [label(90,'Крепыш'),'kindergarten',source,[[68,'улица Кирова, 13А',2,10.2]]],
    [label(21,'Рябинушка'),'kindergarten',source,[[1843,'улица Льва Толстого, 19А',19,6.71]]]
  ])
}


export function fitnessIndex(w,contains){
  const palace=w.doors[1116]
  if(palace?.b.id===7962&&palace.tenants[0]?.name==='Дворец водных видов спорта')
    palace.tenants[0].addr=palace.b.addr='улица Карла Маркса, 107А'
  const t=listedBranches(w,contains,[
    ['Астрон','fitness_centre','astron-club7',[[812,'Кремлёвская улица, 19',434]]]
  ])
  if(t.length)t[0].level=-1
  return t
}
