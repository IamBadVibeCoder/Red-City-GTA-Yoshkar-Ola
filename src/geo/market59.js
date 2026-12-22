import {installRetail} from './retail47.js'

// The arched front faces Pervomayskaya. A continuous lower canopy covers
// the independent openings on the market square (south side).
const daily='08:00-19:00',short='08:00-18:00',shops='09:00-19:00'
const early='Mo-Fr 07:00-20:00; Sa-Su 08:00-18:00'
const weekdays='Mo-Fr 09:00-19:00; Sa-Su 09:00-18:00'
const rows=[
  [2357,'north',1,49.84,[['Пятёрочка','08:00-22:00'],['Gigi'],['Мука и фартук']]],
  [2360,'bank',1,10.11,[['Вита Экспресс'],['Россельхозбанк','Mo-Fr 09:00-12:00,13:00-17:00']]],
  [0,'tea',2,1.93,[['Штурман',early]]],
  [0,'bee',2,6.26,[['Билайн',shops]]],
  [0,'optics',2,21.33,[['Оптика Хрусталик',weekdays,'optician']]],
  [2359,'arcade',2,26.56,[
    ['Центральный рынок',daily],['Сернурский сырзавод'],['Простая еда',daily],['Тарелка'],
    ['СнимОК','Mo-Fr 08:00-19:00; Sa-Su 09:00-18:00','photo'],
    ['Красивое время','Tu-Su 09:00-17:45','watchmaker'],['Трикотаж',weekdays,'clothes'],
    ['Цветы',short,'florist'],['Jenavi','11:00-18:00','jewelry'],
    ['Сдобново',short,'confectionery'],['ЧайКоффский',short,'tea']
  ]],
  [2361,'gold',2,31.72,[['Быстроденьги'],['Xiaomi'],['Sokolov']]],
  [0,'food',2,36.3,[
    ['Кулинармаркет Простая еда','08:00-20:00','bakery'],
    ['Центрофинанс','Mo-Sa 09:00-14:00,15:00-19:00; Su 09:00-14:00,15:00-18:00','money_lender'],
    ['38 попугаев','09:00-18:00']
  ]],
  [2358,'burger',2,52.75,[['Бургер Кинг','08:00-00:00']]],
  [2362,'mts',2,60.13,[['МТС',shops]]],
  [0,'gesheft',2,67.4,[['Гешефт',early]]],
  [0,'dairy',3,19.84,[['Семол'],['Йола-маркет'],['Ермолино',daily,'convenience']]],
  [0,'pawn',3,40.48,[['Акашево','08:00-13:00,13:30-16:30,17:00-19:00'],['Ломбард Рифор','09:00-20:00']]],
  [0,'mila',3,45.85,[['Мила Денежка','08:00-20:00','money_lender']]]
]
const annex=[
  [1967,'yola',4,3.77,[['Йола-маркет','Mo-Sa 08:00-13:00,13:30-20:00; Su 08:00-13:00,13:30-19:30']]],
  [0,'rainbow',4,10.24,[['Улыбка Радуги','09:00-20:00']]]
]
export function market59(w,contains){
  const b=w.buildings[30091],a=w.buildings[23674],out=[]
  if(!w.sites?.torg58||w.sites.market59||b?.retailCentre!=='market'||w.doors[2359]?.b!==b)return out
  const q=w.sites.market59={doors:[],earlier:[]}
  const attach=(b,lines,changes=[])=>{
    const prior=Object.fromEntries(b.doors.filter(d=>!d.extra).map(d=>[d.id,[d.x,d.z]]))
    installRetail(w,b,lines,contains,out,'market59',prior,changes)
  }
  attach(b,rows,[[2362,'38','38 попугаев','toys']])
  if(a?.addr==='Первомайская улица, 117'&&w.doors[1967]?.b===a)attach(a,annex)
  for(const d of q.doors)for(const t of d.tenants){
    t.level=['Простая еда','38 попугаев','Красивое время'].includes(t.name)?2:1
  }
  return out
}
// Old saves used the former door. A previously visited shop may now have
// its own street door. Validate both objects before rebasing a return.
export function formerMarketHall(w,data){
  const q=w.sites?.market59,s=data.interior,lobby=s?.lobby
  if(!q||lobby?.type!=='marketplace'||lobby.id!==2359)return
  const valid=(o,p)=>o.id===p.id&&o.name===p.name&&o.type===p.type&&Math.hypot(o.x-p.x,o.z-p.z)<.004
  const hall=q.earlier.find(({old})=>valid(old,lobby))
  if(!hall||!(Math.hypot(lobby.x-data.location.x,lobby.z-data.location.z)<12))return
  const d=hall.d,link=q.earlier.find(({old})=>valid(old,s))
  const unit=link?.d??w.doors[s.id],t=link?.t??unit?.tenants.find(t=>valid({...unit,name:t.name,type:t.type},s))
  if(!t||unit.b!==d.b||t.type==='marketplace'||!unit.tenants.includes(t))return
  const yaw=Math.atan2(-d.nx,d.nz)
  return {...data,view:yaw,location:{x:d.x+d.nx*1.12,z:d.z+d.nz*1.12,yaw},
    interior:{...s,id:unit.id,x:unit.x,z:unit.z,name:t.name,type:t.type,lobby:{...lobby,x:d.x,z:d.z,id:d.id,relocated:true}}}
}
