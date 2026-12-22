import {installRetail} from './retail47.js'

const day='08:00-20:00',early='08:00-21:00'
const units=[
  [12883,77,[
    [1515,'book',4,1.477,[['Мир книги','Mo-Fr 10:00-19:00; Sa 10:00-17:00']]],
    [1519,'april',4,6.884,[['Апрель','09:00-20:00']]],
    [1517,'butcher',4,11.99,[['Звениговский',day],['Тандыр Хаус','Mo-Sa 11:00-19:00']]],
    [1518,'balloons',4,19.36,[['Улыбки','Mo-Fr 09:00-20:00; Sa-Su 09:00-21:00'],['Мебель Сток №1']]],
    [1516,'rear',2,6.21,[['Идеал']]]
  ]],
  [10558,79,[
    [0,'plus',2,2.49,[['АптекаПлюс',early,'pharmacy']]],
    [0,'socks',2,6.74,[['Носки для всей семьи','Mo-Fr 09:00-19:00; Sa-Su 10:00-17:00','clothes']]],
    [1341,'maksavit',2,10.668,[['Максавит',early]]],
    [1342,'florist',2,16.371,[['Зелёный мир',day]]],
    [1340,'canteen',2,23.243,[['Народная столовая','07:00-19:00'],['Миндальница',day]]],
    [7557,'kitchen',2,30.47,[['Простая еда','Mo-Fr 07:00-20:30; Sa-Su 08:00-20:30']]],
    [0,'allDay',3,6.797,[['Магазин 24 часа','24/7','convenience']]],
    [1343,'yola',3,9.931,[['Йола-маркет','Mo-Sa 08:00-13:00,13:30-20:00; Su 08:00-13:00,13:30-19:30'],['Семол']]],
    [0,'seafood',3,20.1,[['Рыба','08:00-19:45','seafood'],['Хлеб и булочка',day,'bakery']]]
  ]],
  [23670,32,[
    [1965,'clinic',7,25.555,[['Поликлиника МСЧ №1','Mo-Fr 08:00-18:00; Sa 08:00-13:00']]]
  ]]
]
const prior={
  1515:[-2292.989,277.249],1516:[-2292.964,289.729],1517:[-2314.189,293.344],1518:[-2304.923,286.309],1519:[-2305.678,308.613],
  1340:[-2329.094,336.612],1341:[-2335.943,310.44],1342:[-2319.747,310.585],1343:[-2345.326,317.6],7557:[-2347.254,334.039],
  1965:[-2066.775,-17.546]
}
const renamed=[
  [1515,'Константа','Апрель','hairdresser','pharmacy'],
  [1517,'Сладкий мир','Улыбки','convenience','gift'],
  [1341,'Хорошая','Максавит','pharmacy'],
  [1340,'Магнит','Народная столовая','supermarket','cafe'],
  [1340,'Fix Price','Миндальница','variety_store','confectionery']
]
export function mashin63(w,contains){
  const out=[]
  if(!w.sites?.coliseum62||w.sites.mashin63)return out
  w.sites.mashin63={doors:[],earlier:[]}
  for(const [id,no,rows] of units){
    const b=w.buildings[id]
    if(b?.addr!=='улица Машиностроителей, '+no)continue
    installRetail(w,b,rows,contains,out,'mashin63',prior,renamed)
    if(!b.mashin63)continue
    if(no!==32){
      b.levels=1
      b.h=no===77?4.636:4.284
    }
    for(const d of b.doors){
      const label=rows.find(([,,i,u])=>d.mashin63?.i===i&&d.mashin63.u===u)?.[4]?.[0]?.[0]
      if(label)d.tenants.sort((a,b)=>Number(b.name===label)-Number(a.name===label))
    }
  }
  return out
}
export function mashinSteps63(w,steps){
  for(const d of w.sites.mashin63?.doors||[]){
    const key=d.mashin63.key
    if(d.b.id===12883)continue
    if(key==='clinic'){
      const at=steps(d,1.682,3.012,5.57,.571,4,d,false)
      const ramp={...at(d.stairs.half,.949),nx:d.nz,nz:-d.nx}
      steps(ramp,0,7.619,.725,d.stairs.height,0,ramp)
      d.clinicRamp=ramp.stairs
    }
    else if(key==='canteen')steps(d,.848,1.96,2.059,.417,3,d,false)
    else if(key==='kitchen'||key==='florist')steps(d,.672,1.453,1.168,.315,2,d,false)
    else steps(d,.758,1.796,1.217,.407,3,d,false)
  }
}
