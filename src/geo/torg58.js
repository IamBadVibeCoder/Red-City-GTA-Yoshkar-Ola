import {installRetail} from './retail47.js'

// From the blue wing at the crossing to the central market. Door coordinates
// are projections on the existing OSM polygon, including the two hall doors.
const day='09:00-20:00',short='09:00-19:00',week='Mo-Fr 09:30-19:00; Sa-Su 09:00-18:00'
const rows=[
  [343,'north',6,7.55,[['М.Видео','10:00-21:00'],['Лэтуаль','10:00-20:00']]],
  [0,'sofas',6,20.77,[['Большой Мебельный','Mo-Fr 09:00-20:00; Sa-Su 09:00-19:00','furniture']]],
  [0,'pawn',6,24.03,[['Экспресс Ломбард','08:00-19:00']]],
  [0,'food',6,37.56,[['Простая еда','07:30-20:00']]],
  [347,'gold',6,42.39,[['585 Золотой',day],['Ломбард 585 Золотой',day,'pawnbroker']]],
  [345,'main',6,48.64,[
    ['Дом торговли',day],['Slavia'],['Fix Price'],
    ['Часы','Mo-Fr 10:00-18:45; Sa-Su 10:00-17:40','watchmaker'],
    ['Рукодельница',week,'haberdashery'],['Восточные тайны',short,'perfumery'],
    ['Симфония цвета','Mo-Fr 10:00-19:00; Sa-Su 10:00-18:00','cosmetics'],
    ['Сити Классик',week,'clothes'],
    ['Лайк Парк','Mo-Fr 12:00-19:45; Sa-Su 09:00-19:45','indoor_playground'],
    ['Kari',day,'shoes'],['Тюли шторы','10:00-18:00','curtain']
  ]],
  [348,'t2',6,53.96,[['T2',short,'mobile_phone']]],
  [0,'grass',6,61.25,[['Grass',short,'chemist']]],
  [346,'mts',6,67.79,[['МТС',short]]],
  [0,'phones',6,74.22,[['Chestore','10:00-20:00','mobile_phone']]],
  [344,'south',6,86.48,[
    ['Галамарт',day],['DNS Technopoint',day],['Здравсити','08:00-20:00','pharmacy'],['Меря',day,'hairdresser']
  ]]
]
export function torg58(w,contains){
  const b=w.buildings[695],d=w.doors[345],out=[]
  if(!w.sites?.medCentres57||w.sites.torg58||b?.retailCentre!=='trade'||d?.b!==b)return out
  const q=w.sites.torg58={doors:[],earlier:[]}
  const prior=Object.fromEntries(b.doors.filter(d=>!d.extra).map(d=>[d.id,[d.x,d.z]]))
  installRetail(w,b,rows,contains,out,'torg58',prior,[])
  if(!b.torg58)return out
  // The blue block rises two additional storeys above the main hall.
  b.h=9.6
  if(b.parts?.length===1)b.parts[0].h=15.81
  for(const d of q.doors)for(const t of d.tenants){
    t.level=['DNS Technopoint','Лайк Парк','М.Видео','Большой Мебельный'].includes(t.name)?2:1
  }
  return out
}

export function torgSteps58(w,steps){
  for(const d of w.sites.torg58?.doors||[]){
    switch(d.torg58.key){
      case 'north':steps(d,1.235,2.994,1.652,.718,5,d);break
      case 'pawn':steps(d,.852,1.28,1.19,.263,2,d);break
      case 'sofas':steps(d,.86,1.32,1.29,.26,2,d);break
    }
  }
}

// Old saves used a rear lobby. A previously visited shop may now have
// its own street door. Validate both objects before rebasing a return.
export function formerTorgHall(w,data){
  const q=w.sites?.torg58,s=data.interior,lobby=s?.lobby
  if(!q||lobby?.type!=='department_store'||lobby.id!==345)return
  const valid=(o,p)=>o.id===p.id&&o.name===p.name&&o.type===p.type&&Math.hypot(o.x-p.x,o.z-p.z)<.004
  const hall=q.earlier.find(({old})=>valid(old,lobby))
  if(!hall||!(Math.hypot(lobby.x-data.location.x,lobby.z-data.location.z)<12))return
  const d=hall.d,link=q.earlier.find(({old})=>valid(old,s))
  const unit=link?.d??w.doors[s.id],t=link?.t??unit?.tenants.find(t=>valid({...unit,name:t.name,type:t.type},s))
  if(!t||unit.b!==d.b||t.type==='department_store'||!unit.tenants.includes(t))return
  const yaw=Math.atan2(-d.nx,d.nz)
  return {...data,view:yaw,location:{x:d.x+d.nx*1.12,z:d.z+d.nz*1.12,yaw},
    interior:{...s,id:unit.id,x:unit.x,z:unit.z,name:t.name,type:t.type,lobby:{...lobby,x:d.x,z:d.z,id:d.id,relocated:true}}}
}
