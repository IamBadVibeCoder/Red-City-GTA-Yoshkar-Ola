import {frontage,listedBranches,movePoint} from './branches.js'

const address='улица Карла Либкнехта, 62'
const weekend='Mo-Fr 09:00-19:00; Sa 09:00-18:00; Su 09:00-15:00'
const parcels='09:00-21:00',day='08:00-20:00'
const tea='Mo-Sa 08:00-20:00; Su 08:00-19:30'
// Card pins for these counters share the shop's street entrance. There
// are no separate doors through the street wall for pickup or small goods.
const sites=[
  [7.86,'bar','Бар','bar','05:00-23:00'],
  [46.5,'zdrav','Здравсити','pharmacy','24/7'],
  [57.11,'akkond','Акконд','confectionery',day],
  [61.72,'plus','АптекаПлюс','pharmacy',day],
  [205,'fish','Рыболов','fishing',weekend],
  [205,'yam','Яндекс Маркет','outpost',parcels],
  [205,'toys','Магазин канцтоваров и игрушек','stationery','Mo-Fr 09:00-19:00; Sa-Su 09:00-18:00'],
  [205,'church','Церковная лавка','gift','Mo-Sa 10:00-18:00'],
  [205,'meat','Магазин мясной продукции','butcher',day],
  [205,'elena','Елена','cosmetics','Mo-Fr 09:00-18:00; Sa-Su 09:00-17:00'],
  [205,'copy','Копицентр','copyshop','Mo-Fr 09:00-18:00'],
  [205,'avito','Авито','outpost',parcels],
  [205,'seeds','Семена','garden_centre',weekend],
  [206,'tea','Тилэнд','tea',tea]
]
export function peledyshVenues(w,contains){
  const b=w.buildings[354],main=w.doors[205],yola=w.doors[206]
  if(w.doors.length!==8255||b?.addr!==address||main?.b!==b||yola?.b!==b||
     main.tenants[0]?.name!=='Пеледыш'||main.tenants[1]?.name!=='Ozon'||yola.tenants[0]?.name!=='Йола-маркет')return []
  // Different cards use the shop's centre or its door. Use the latter,
  // verified against the alignment of the upper-floor balcony bays.
  const entrance=frontage(w,b,0,21.5),p=frontage(w,b,0,41.97)
  if(!p||!entrance)return []
  movePoint(w.layers.doors,main,{x:entrance.x,z:entrance.z,nx:entrance.nx,nz:entrance.nz,estimated:true})
  movePoint(w.layers.doors,yola,{x:p.x,z:p.z,nx:p.nx,nz:p.nz,estimated:true})
  const t=yola.tenants[0]
  movePoint(w.layers.pois,t,{x:+(p.x-1.8*p.nx).toFixed(3),z:+(p.z-1.8*p.nz).toFixed(3),
    savedTill:[t.x,t.z,t.name].join('|'),estimated:true})
  const bind=(d,t,key,branchHours,u)=>{
    d.peledysh??={u,key}
    Object.assign(t,{peledysh:key,branchHours,addr:address})
  }
  bind(main,main.tenants[0],'hall','07:30-21:15',21.5)
  bind(main,main.tenants[1],'ozon',parcels,21.5)
  bind(yola,t,'yola','Mo-Sa 08:00-13:00,13:30-20:00; Su 08:00-13:00,13:30-19:30',41.97)
  const added=[]
  for(const [u,key,name,type,hours] of sites){
    const shared=u===205||u===206
    const row=shared?[354,address,u]:[354,address,0,u]
    const [tenant]=listedBranches(w,contains,[[name,type,'peledysh44',[row]]])
    if(!tenant)continue
    bind(shared?w.doors[u]:w.doors.at(-1),tenant,key,hours,u)
    if(shared&&type!=='outpost')tenant.hallStand=true
    added.push(tenant)
  }
  return added
}
