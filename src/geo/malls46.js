import {awning,clearanceTools,entranceFrame} from './civic-square.js'
import {listedBranches,movePoint} from './branches.js'
import {edge} from './blocks.js'
import {lay} from './walk.js'
import {indexNumberedHomes} from './medvedevo-homes41.js'
import {installWings} from './wings46.js'

// Old locations are used only for the matching doorway and tenant.
// Keep coordinates of businesses already listed in OSM, including till keys.
// Separate doorways along the same retail frontage when two ground-floor
// tenants share one address marker. Keep both game entrances usable.
const retailFronts=[
  [2319,29993,2,7.44,[3085.718,1261.024,'Пятёрочка','supermarket'],'08:00-22:00'],
  [2320,29993,2,2.41,[3100.207,1247.4,'Наша аптека','pharmacy'],'08:00-20:00'],
  [7496,29993,0,2.12,[3193.9755653876273,1282.170073050678,'Сернурский сырзавод','dairy'],'08:00-20:00'],
  [7547,29993,0,6.97,[3134.704057962946,1261.610626862348,'Простая еда','bakery'],'08:00-21:00'],
  [2065,29659,2,38.17,[-1676.795,-808.265,'Ozon','outpost'],'09:00-21:00']
]
export const earlierMalls=[
  ...retailFronts.map(([id,,,,old])=>[id,old]),
  [1199,[-2606.201,-386.781,'Ozon','outpost']],
  [2047,[-3728.209,-1008.999,'ДаНада','mall','Smart','convenience','DDX Fitness','fitness_centre','Простая еда','bakery','М.Косметик','cosmetics']],
  [2452,[1628.619,292.306,'Ананас','mall','Вита Экспресс','pharmacy','Акашево','butcher','Сернурский сырзавод','dairy']],
  [2456,[1626.916,251.551,'Дом.ru','telecommunication']]
]
export const replacedMalls=[
  [2451,['YoCigar','Sky Par','tobacco']],
  [2455,['ЦентрОбувь','Анастасия','shoes','clothes']],
  [2456,['Дом.ru','T2','telecommunication','mobile_phone']]
]
const danada=[
  ['Эконом','clothes','09:00-21:00',-1],
  ['Простая еда','bakery','08:00-21:00'],
  ['Smart','convenience','08:00-21:00'],
  ['Оза','hardware','08:00-21:00'],
  ['М.Косметик','cosmetics','10:00-21:00'],
  ['Томас','pet','Mo-Fr 10:00-21:00; Sa-Su 09:00-21:00'],
  ['Здравсити','pharmacy','09:00-21:00'],
  ['Центр Сухофруктов','food','09:00-20:00'],
  ['Оптика Кристалл','optician','10:00-20:00'],
  ['Хан Казан','hardware','10:00-20:00'],
  ['Кофейный островок','cafe','08:00-20:00'],
  ['DDX Fitness','fitness_centre','06:00-24:00',2],
  ['Фан Кидс','indoor_playground','Mo 13:00-21:00; Tu-Su 10:00-21:00',3],
  ['Warpoint','indoor_playground','10:00-22:00',3],
  ['Аура','laundry','06:00-24:00',3]
]
const ananas=[
  ['Сбербанк','bank','Mo-Fr 08:30-18:30; Sa 08:30-13:30',7412],
  ['Томас','pet','09:00-20:00',2454],
  ['Бристоль','alcohol','08:00-22:00',2453],
  ['Ермолино','convenience','09:00-21:00',2456],
  ['Хлебница','bakery','07:00-21:00',7416],
  ['Магнит','supermarket','08:00-22:00',2451],
  ['Вкус морей','seafood','09:00-20:00',2455],
  ['Акашево','butcher','09:00-13:00,13:30-20:00',2452],
  ['Ананас Сервис','electronics_repair','Mo-Fr 10:00-19:00; Sa-Su 11:00-18:00',2452],
  ['Офисмаг','stationery','09:00-21:00',2452],
  ['T2','mobile_phone','09:00-20:00',2456],
  ['Sky Par','tobacco','Mo-Th 10:00-22:00; Fr-Su 10:00-23:00',2451],
  ['Анастасия','clothes','09:00-20:00',2455],
  ['Ozon','outpost','09:00-21:00',2455],
  ['Совкомбанк','bank','Mo-Fr 09:00-13:00,13:30-18:00',2455],
  ['Билайн','mobile_phone','09:00-20:00',2455],
  ['МТС','mobile_phone','09:00-20:00',2451],
  ['Вита Экспресс','pharmacy','08:00-21:00',2452],
  ['Сернурский сырзавод','dairy','09:00-20:00',2452],
  ['Канцлер','stationery','09:00-20:00',2454],
  ['Фотостудия Портрет','photo','Mo-Fr 09:00-13:00,14:00-19:00; Sa-Su 10:00-16:00',2452]
]
const chavayna=[30692,43.9,1692.8,317,[[43.4,[9,1],[-2,-2,-2,-2,-2,-2,-2,-2,-2,1,2,3,4,5,6,7,8,9,10,-2,-2]],[5,[2,1],[0,1,-1,-1,-1,-1,-1,-1,-1,-1,-1,-1,-1,11,12,13]]]]
function move(w,d,i,u){
  const side=edge(d.b.p,i)
  const {x,z}=side.point(u),{nx,nz}=side
  const p={...d,x,z,nx,nz,estimated:true}
  if(!lay(w,p))return false
  movePoint(w.layers.doors,d,{x,z,nx,nz,estimated:true})
  return true
}
function shop(w,b,id,name,type,hours,all,contains,level){
  const d=w.doors[id]
  if(d?.b!==b)return
  let t=d.tenants.find(t=>t.name===name)
  if(!t){
    ;[t]=listedBranches(w,contains,[[name,type,'mall46',[[b.id,b.addr,id]]]])
    if(!t)return
    all.push(t)
  }
  t.branchHours=hours
  if(level)t.level=level
}
function west(w,all,contains){
  const b=w.buildings[29579],d=w.doors[2047]
  if(!b||d?.b!==b||b.addr!=='Западная улица, 30'||d.tenants[0]?.name!=='ДаНада'||!move(w,d,1,40.92))return
  b.danada46=true
  b.h=16.48
  const frame=entranceFrame(d),{post}=clearanceTools(w)
  awning(w,frame,-6.398,6.807,0,2.656,3.3,4.522)
  for(const u of [35.417,38.601,43.04,46.645])post(frame.at(u-40.92,2.309),.268,3.303)
  d.tenants[0].branchHours='10:00-21:00'
  for(const [name,type,hours,level=1] of danada)shop(w,b,d.id,name,type,hours,all,contains,level)
}
function prokhorova(w,all,contains){
  const b=w.buildings[8674],d=w.doors[1199]
  if(!b||d?.b!==b||b.addr!=='улица Прохорова, 9'||d.tenants[0]?.name!=='Ozon'||!move(w,d,8,44.7))return
  d.tenants[0].branchHours='09:00-21:00'
  const [wb]=listedBranches(w,contains,[['Wildberries','outpost','prokhorova46',[[8674,b.addr,8,17.58]]]])
  if(!wb)return
  wb.branchHours='10:00-22:00'
  b.prokhorova46=true
  all.push(wb)
}
function promenade(w,all,contains,box){
  const b=w.buildings[30692]
  const ids=[7412,7413,7414,7415,7416]
  if(b?.addr!=='бульвар Чавайна, 16'||b.volumes||b.levels!==3||b.porches?.length!==5||
     !ids.every(n=>w.doors[n]?.b===b&&w.doors[n].porch?.estimated)||
     ![2452,2456].every(n=>w.doors[n]?.b===b))return
  const entries=[[3,6.59,7415],[3,36.08,7414],[7,5.13,7413]]
  const survey={first:w.doors.length,profiles:[[30692,b.addr,3,1,entries]]}
  indexNumberedHomes(w,survey,'chavayna46')
  if(b.suburbHome!=='chavayna46')return
  // Only three stairwells are residential. Preserve both redundant street
  // doors for the real bank and bakery and send former residents home.
  for(const [id,lobby,u] of [[7412,7413,6.69],[7416,7415,96.7]]){
    const d=w.doors[id]
    d.previousPorch={x:d.x,z:d.z}
    d.previousLobby=lobby
    b.porches.splice(b.porches.indexOf(d.porch),1)
    for(const k of ['porch','extra','theme','label'])delete d[k]
    move(w,d,13,u)
    if(w.coverage)w.coverage.entrances++
  }
  b.porches.sort((a,b)=>a.stairNo-b.stairNo)
  b.surveyedPorches=3
  for(const p of b.porches){
    const frame=entranceFrame(p)
    awning(w,frame,-1.716,1.716,0,1.776,2.715,2.917)
  }
  b.type='apartments'
  b.levels=14
  b.h=43.9
  b.chavayna46=true
  move(w,w.doors[2452],13,73.27)
  move(w,w.doors[2456],13,68.79)
  w.doors[2452].tenants[0].branchHours='08:00-22:00'
  for(const [id,[oldName,name,oldType,type=oldType]] of replacedMalls){
    const t=w.doors[id].tenants.find(t=>t.name===oldName&&t.type===oldType)
    if(t)Object.assign(t,{name,type,savedTill:[t.x,t.z,oldName].join('|')})
  }
  for(const [name,type,hours,id] of ananas)shop(w,b,id,name,type,hours,all,contains)
  installWings(b,box,chavayna)
}
export function mallBranches(w,contains,box){
  const all=[]
  if(!w.sites.druzhba)return all
  west(w,all,contains)
  prokhorova(w,all,contains)
  promenade(w,all,contains,box)
  for(const [id,bid,i,u,[x,z,name,type],hours] of retailFronts){
    const d=w.doors[id],t=d?.tenants?.[0]
    if(d?.b?.id!==bid||t?.name!==name||t.type!==type||Math.hypot(d.x-x,d.z-z)>.004)continue
    if(!move(w,d,i,u))continue
    t.branchHours=hours
    d.retail46=true
  }
  return all
}
