import {installRetail} from './retail47.js'

const office='Mo-Fr 09:00-17:00',late='10:00-22:00',red='09:00-22:05'
const salons='Mo-Fr 09:30-19:00; Sa-Su 10:00-17:00'
const prior={
  1165:[-5426.578,-393.067],1166:[-5404.937,-388.01],1167:[-5362.744,-328.695],
  1168:[-5360.238,-307.384],1169:[-5407.804,-279.925],1170:[-5364.507,-343.687],
  1108:[-4653.656,606.679],1294:[-7931.165,380.12]
}
const renames=[
  [1166,'Kings','King Smoke','tobacco'],
  [1168,'Дом кулинарии','Дом кулинарии','convenience','cafe']
]
// The directory photos show the same pair of brown doors for Mezha,
// the notary and the legal offices. Farmari and Vashe Zdorovye share
// signage and phone number, so there is one pharmacy next to Bristol.
const groups=[
  [8290,'Советская улица, 45',[
    [1165,'notary',7,6.18,[
      ['Нотариус','Mo-Fr 08:00-17:00'],['Межа','Mo-Fr 08:15-12:00,13:00-17:15','office'],
      ['Бизнес-центр','Mo-Sa 08:00-18:00','lawyer'],['Бизнес-Оценка','Mo-Fr 08:30-17:30','office'],
      ['Право',office,'lawyer']]],
    [0,'cardan',6,27.14,[['Кардан','08:00-19:00']]],
    [0,'tb4k',0,2.4,[['Т.Б.Ч.К','11:00-22:00','tobacco']]],
    [1166,'bird',0,20.9,[['Птица']]],
    [1167,'red45',5,43.19,[['Красное&Белое',red],['Ozon'],['Сернурский сырзавод']]],
    [1168,'butcher',5,21.73,[['Звениговский','08:00-19:00'],['Сладкий мир','08:00-20:00']]],
    [1169,'marlin',4,11.37,[['Марлин']]],
    [1170,'bristol',5,58.29,[['Бристоль','08:00-22:00'],['Алко-Сервис']]],
    [0,'farmari',5,63.02,[['Фармари','Mo-Fr 08:00-20:50; Sa-Su 09:00-19:00','pharmacy'],
      ['Киви Фото','Mo-Fr 09:30-12:00,13:00-18:00','photo']]],
    [0,'rainbow',5,68.12,[['Улыбка радуги','09:00-21:00','cosmetics']]],
    [0,'king',5,73.47,[['King Smoke',late]]],
    [0,'yola',5,78.89,[['Йола-маркет','Mo-Sa 08:00-13:00,13:30-20:00; Su 08:00-13:00,13:30-19:30']]],
    [0,'lunch',5,96.92,[['Доброланч','07:30-21:00','cafe']]],
    [0,'deli',4,59.68,[['Дом кулинарии','07:30-20:00']]],
    [0,'tomas',4,46.90,[['Томас','Mo-Fr 09:00-19:00; Sa-Su 09:00-18:00']]],
    [0,'dyx',4,39.66,[['Dyxless','11:00-23:00','bar']]],
    [0,'lab',4,33.76,[['Гемотест','07:00-15:00','laboratory']]],
    [0,'wb',4,25.62,[['Wildberries','09:00-21:00','outpost']]]
  ]],
  [7951,'улица Терешковой, 22',[
    [1108,'corner',13,3.09,[['Терешковский','Mo-Fr 08:00-20:00; Sa-Su 08:00-19:00'],['Белита-Витэкс'],
      ['Йола-маркет','Mo-Fr 08:00-13:00,13:30-20:00; Sa-Su 08:00-13:00,13:30-19:00'],
      ['Звезда','Mo-Fr 09:00-19:00; Sa-Su 09:00-18:00','hardware'],
      ['Мишутка','Mo-Fr 10:00-19:00; Sa-Su 10:00-18:00','baby_goods']]],
    [0,'ozon',12,9.81,[['Ozon','09:00-21:00']]],
    [0,'beer',13,16.37,[['Медведевское','Mo-We,Fr-Su 09:00-22:00','beverages']]],
    [0,'avicenna',13,41.88,[['Авиценна-8','Mo-Fr 08:00-20:00; Sa-Su 09:00-17:00'],
      ['Умелец','Mo-Fr 09:00-18:00; Sa-Su 09:00-16:00','hardware']]],
    [0,'beauty',0,3.06,[['MarSoo',salons,'beauty'],['Маникюрная мастерская','10:00-20:00','beauty']]],
    [0,'maksavit',2,55.38,[['Максавит','08:00-21:00','pharmacy']]],
    [0,'sofia',6,7.48,[['София','Mo-Fr 09:00-18:00; Sa-Su 09:00-17:00'],
      ['Массажный салон','09:00-21:00','beauty']]],
    [0,'alko',4,6.37,[['Алко-сервис','09:00-22:00']]]
  ]],
  [10426,'Кооперативная улица, 10',[
    [1294,'five',2,26.38,[['Пятёрочка','08:00-22:00']]],
    [0,'barrel',2,3.31,[['Медведевское',late,'alcohol']]],
    [0,'red10',2,8.52,[['Красное&Белое',red,'alcohol']]],
    [0,'tasty',2,15.46,[['Tasty Cloud',late,'tobacco']]]
  ]]
]
export function trade48(w,contains){
  const out=[]
  if(!w.sites.retail47)return out
  w.sites.trade48={first:w.doors.length,doors:[],earlier:[]}
  for(const [id,address,rows] of groups){
    const b=w.buildings[id]
    if(b?.addr!==address)continue
    installRetail(w,b,rows,contains,out,'trade48',prior,renames)
    if(b.trade48&&id===10426)Object.assign(b,{levels:1,h:3.88,roof:'#47806e',roofShape:'hipped',roofHeight:1.55})
  }
  return out
}

const stairs={
  notary:[6,1.31],cardan:[5,1.14],tb4k:[4,1.013],red45:[7,1.48],butcher:[6,1.133],marlin:[4,1.114],
  bristol:[7,1.391],farmari:[6,1.284],rainbow:[7,1.487],king:[6,1.233],yola:[6,1.191],lunch:[7,1.19],
  deli:[5,1.307],tomas:[6,1.31],dyx:[6,1.245],lab:[6,1.245],wb:[5,1.124],
  corner:[5,1.29],ozon:[6,1.169],beer:[4,1.2],avicenna:[6,1.462],beauty:[2,1.17],
  maksavit:[4,1.222],sofia:[5,1.04],alko:[5,1.16],five:[1,1.804],tasty:[1,1.293]
}
export function tradeStairs48(w,steps){
  for(const d of w.sites.trade48?.doors||[]){
    const q=stairs[d.trade48.key]
    if(!q)continue
    const [n,h]=q,start=n>=6?1.267:n>=3?1.051:.73
    steps(d,start,start+.288*n,h,.151*n,n,d,n>=3)
  }
}
