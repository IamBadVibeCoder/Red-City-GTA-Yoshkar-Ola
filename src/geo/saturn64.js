import {indexNumberedHomes} from './medvedevo-homes41.js'
import {edge} from './blocks.js'
import {lay} from './walk.js'
import {installRetail} from './retail47.js'

const previous={
  2188:[-2503.605,-796.448],2189:[-2526.618,-787.081],2190:[-2540.077,-793.977],
  2191:[-2532.692,-804.912],2192:[-2515.398,-805.812],7481:[-2515.879,-787.64],
  1690:[-3600.05,-1464.616],1691:[-3582.813,-1446.064],
  2149:[-5347.626,-724.116],2150:[-5348.289,-735.3],2151:[-5306.584,-724.491],7525:[-5347.261,-717.954],
  1973:[-4326.749,-476.903],1998:[1384.743,163.438]
}
const renamed=[[2188,'Light Lounge','Light Lounge 2.0','hookah_lounge']]
const clothing='Mo-Fr 10:00-20:00; Sa-Su 10:00-19:00',late='11:00-22:00',long='09:00-21:00'
const listings=[
  [29874,'Козьмодемьянский тракт, 127',[
    [2188,'light',1,10.42,[['Light Lounge 2.0','Mo-Th,Su 12:00-01:00; Fr-Sa 12:00-02:00']]],
    [2189,'tools',0,13.10,[['ВсеИнструменты.ру','09:00-20:00'],['Tasty Town']]],
    [2190,'alat',3,10.54,[['Alat home']]],
    [2191,'flowers',2,28.63,[['ProЦветы','Mo-Th 07:30-22:00; Fr 07:30-23:00; Sa 08:00-23:00; Su 08:00-22:00']]],
    [2192,'wave',2,11.31,[['Волна','11:00-01:00']]],
    [7481,'barber',2,16.58,[['PODELAM',long]]],
    [0,'vkus',2,4.46,[['Вкус моды',clothing,'clothes']]],
    [0,'pair',2,22.30,[['Идеальная пара',clothing]]],
    [0,'sofa',0,32.48,[['Дом диванов','10:00-19:00']]],
    [0,'rental',0,23.33,[['Центральный','Mo-Fr 09:00-18:00; Sa-Su 10:00-17:00','car_rental'],['Яндекс Про','Mo-Fr 09:00-18:00; Sa-Su 09:00-17:00','office']]],
    [0,'wreaths',0,5.08,[['Траурная флористика','08:00-20:00','florist']]]
  ]],
  [14141,'Западная улица, 21',[
    [1690,'mag',5,5.46,[['Магнит','08:30-23:00']]],
    [1691,'pickup',5,66.20,[['Ozon',long]]],
    [0,'more',5,45.91,[['Море','Mo-Fr 15:00-21:00','dance']]],
    [0,'hop',5,52.07,[['Хмель и солод',late,'alcohol']]]
  ]],
  [29812,'бульвар 75-летия Победы, 1',[
    [2149,'magnit',5,2.31,[['Магнит','07:00-22:00']]],
    [2150,'ozon',0,27.51,[['Ozon',long]]],
    [2151,'yola',5,38.66,[['Йола-маркет','Mo-Sa 08:00-13:00,13:30-20:00; Su 08:00-13:00,13:30-19:30']]],
    [7525,'ples',0,38.34,[['Плёс','08:00-20:00']]],
    [0,'wild',5,12.54,[['Wildberries','10:00-21:00','outpost']]],
    [0,'vita',5,21.20,[['Вита Экспресс','08:00-21:00']]],
    [0,'oven',5,24.23,[['Пекарня',long,'bakery']]],
    [0,'candy',0,6.1,[['Сладкий мир',null,'confectionery']]],
    [0,'fast',0,10.19,[['Шаурма Хаус','10:00-23:00','fast_food']]],
    [0,'nuts',0,12.58,[['Орешечкин',long,'confectionery'],['Tasty Cloud','10:00-23:00','e-cigarette']]],
    [0,'one',0,14.84,[['Пивной №1','Mo-Fr 12:00-00:00; Sa-Su 10:00-00:00','alcohol']]],
    [0,'red',0,24.79,[['Красное&Белое','09:00-22:05','alcohol'],['Smoke Line','10:00-22:00','tobacco']]]
  ]],
  [26932,'улица Эшкинина, 19',[
    [1998,'esh',0,36,[['Хмель и Солод',late]]],
    [0,'berries',0,30.51,[['Wildberries',long,'outpost']]]
  ]],
  [23715,'улица Чернякова, 3',[
    [1973,'chern',3,46.02,[['Хмель и Солод',late]]]
  ]]
]

// Nearby late OSM door positions are being replaced as a group. Check
// clearances against their final locations, including smaller paired portals.
function doorAt(w,b,i,u){
  const e=edge(b.p,i)
  if(u<1.38||u>e.length-1.38)return
  const d={id:w.doors.length,...e.point(u),nx:e.nx,nz:e.nz,b,estimated:true,tenants:[]}
  if(b.doors.some(o=>!previous[o.id]&&Math.hypot(d.x-o.x,d.z-o.z)<2.13))return
  for(const distance of [.924,1.74,2,2.966]){
    const p=e.point(u,distance)
    if(w.blocked(p.x,p.z,.514))return
  }
  if(lay(w,d))return d
}

export function saturn64(w,contains){
  const out=[]
  if(!w.sites?.mashin63||w.sites.saturn64)return out
  w.sites.saturn64={doors:[],earlier:[]}
  for(const [id,address,rows] of listings){
    const b=w.buildings[id]
    if(b?.addr!==address)continue
    for(const [n,[,key,i,u]] of rows.entries()){
      if(rows.slice(0,n).some(([,,a,x])=>a===i&&Math.abs(u-x)<2.13))
        throw new Error('Входы '+key+' слишком близко')
    }
    installRetail(w,b,rows,contains,out,'saturn64',previous,renamed,doorAt)
    if(!b.saturn64)continue
    if(b.id===29874)b.name='ТЦ «Сатурн»'
    for(const d of b.doors){
      const key=d.saturn64?.key
      if(!key)continue
      for(const t of d.tenants){
        if(b.id===29874)t.searchAlias='ТЦ Сатурн торговый центр'
        if(['hop','esh','chern'].includes(key))t.searchAlias='Хмель Солод'
      }
      const first=rows.find(([k,v])=>v===key)[4][0][0]
      d.tenants.sort((a,b)=>Number(b.name===first)-Number(a.name===first))
    }
  }
  // The third residential stairwell opens from the short north-east wing.
  if(w.buildings[14141]?.saturn64)indexNumberedHomes(w,{first:w.doors.length,profiles:[
    [14141,'Западная улица, 21',9,3,[[1,17.79,6483],[1,45.4,6484],[2,12.87,null]]]
  ]},'zapadnaya64')
  return out
}

export function saturnSteps64(w,steps){
  for(const d of w.sites.saturn64?.doors||[]){
    const key=d.saturn64.key
    if(d.b.id===14141){
      const count=key==='pickup'?5:key==='hop'?4:3
      steps(d,1.043,1.043+count*.302,1.445,count*.153,count,d)
    }else if(d.b.id===29812){
      const n=key==='candy'||key==='one'?2:3
      steps(d,.884,.884+n*.277,['fast','nuts','one'].includes(key)?1.05:1.291,n*.136,n,d,false)
    }else if(d.b.id===26932||d.b.id===23715)steps(d,1.071,2.279,1.348,.588,4,d)
  }
}
