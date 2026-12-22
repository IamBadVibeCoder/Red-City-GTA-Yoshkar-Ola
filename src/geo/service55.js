import {listedBranches,movePoint} from './branches.js'
import {installRetail} from './retail47.js'

const office='Mo-Fr 09:00-18:00',lunch='Mo-Fr 09:00-13:00,14:00-18:00'
const daily='09:00-20:00',weekend='Mo-Fr 09:00-19:00; Sa-Su 10:00-18:00'
// The red arched canopy is between the old corner entrance and Sovetskaya.
// Preserve the older door for tenants with their own ground floor frontage.
const smena=[
  ['Дом Быта «Смена»','08:00-20:00'],['Флэш-Плюс'],['Рай','Mo-Fr 10:00-19:00; Sa-Su 11:00-15:00'],
  ['Marina Ralovetss',daily],
  ['ФотоDom','Mo-Fr 09:30-17:00','photo'],['Взгляд',office,'office'],
  ['Магазин черенков и саженцев винограда','Mo-Fr 10:00-18:00; Sa 10:00-15:00','garden_centre'],
  ['Мастерская по заточке','Mo-Sa 10:00-16:30','craft'],
  ['Центр бизнеса',lunch,'office'],['Волга',lunch,'advertising_agency'],['Сфера',office,'office']
]
const service=[
  ['Rafa Service','09:00-19:00','electronics_repair'],
  ['Сервис дом',weekend,'craft'],['Студия гравировки','Mo-Fr 12:00-18:00','craft'],
  ['Стиль','Mo-Fr 10:00-13:00,14:00-19:00','tailor'],['MobiRound',weekend,'electronics_repair']
]
// Suite numbers are from the directory in the lobby and individual address
// cards. An omitted number means only the storey (or just the building) is known.
const suites={
  'Флэш-Плюс':[2,'202'],'Рай':[2,'204В'],'Marina Ralovetss':[3,'337'],'ФотоDom':[2,'210'],
  'Взгляд':[2,'230'],'Магазин черенков и саженцев винограда':[2,'206'],
  'Мастерская по заточке':[2],'Центр бизнеса':[2,'242'],'Волга':[3,'350'],'Сфера':[3,'309'],
  'Camila Xeno Тату студия':[2],
  'Стиль':[4,'412'],'MobiRound':[4,'423'],'Меховое ателье':[3,'304'],
  'Галамарт':[2],'Студия гравировки':[3],'Сервис дом':[2],
  'M-tour':[2],'Go! English':[3],'Вкомпоненте':[2]
}
function levels(b,key){
  for(const d of b.doors)for(const t of d.tenants){
    const [level,number]=suites[t.name]||[t.level||1]
    if(t.type!=='mall'&&t.type!=='department_store')t.level=level
    if(number)t.suite55=number
    if(t.source==='service55'||t.type==='mall'||t.type==='department_store'||number)t.service55=key
    if(t.name==='Галамарт'||t.name==='Дом Быта')t.branchHours=daily
  }
}

export function serviceCentres55(w,contains){
  const west=w.doors[2193],central=w.doors[2216]
  if(!w.sites.angling53||w.sites.service55||west?.b.id!==29876||central?.b.id!==29900)return []
  const q=w.sites.service55={doors:[],earlier:[]}
  const out=[]
  installRetail(w,west.b,[[0,'smena',11,60.89,smena]],contains,out,'service55',{2193:[west.x,west.z]},[])
  if(!q.doors.length)return out
  const hall=q.doors[0],t=hall.tenants.find(t=>t.type==='mall')
  if(t){
    t.savedTill=[t.x,t.z,t.name].join('|')
    movePoint(w.layers.pois,t,{x:hall.x-hall.nx*3,z:hall.z-hall.nz*3})
  }
  for(const [name,hours,type] of service){
    const [shop]=listedBranches(w,contains,[[name,type,'service55',[[central.b.id,central.b.addr,central.id]]]])
    if(shop){shop.branchHours=hours;out.push(shop)}
  }
  levels(west.b,'smena')
  levels(central.b,'dom')
  return out
}

// Older saves may contain a unit accessed through the moved Smena lobby.
// Validate the two locations independently, including entries at other doors.
export function formerServiceHall(w,data){
  const q=w.sites?.service55,s=data.interior,lobby=s?.lobby
  if(!q||lobby?.id!==2193||lobby.type!=='mall')return
  const valid=(o,p)=>o.id===p.id&&o.name===p.name&&o.type===p.type&&Math.hypot(o.x-p.x,o.z-p.z)<.004
  const link=q.earlier.find(({old})=>valid(old,lobby))
  if(!link||!(Math.hypot(lobby.x-data.location.x,lobby.z-data.location.z)<12))return
  const d=link.d,unit=q.earlier.find(({old})=>valid(old,s))?.d??w.doors[s.id]
  if(!unit||unit.b!==d.b||!unit.tenants.some(t=>t.name===s.name&&t.type===s.type&&t.type!=='mall'))return
  if(unit.id===s.id&&!(Math.hypot(unit.x-s.x,unit.z-s.z)<.004))return
  const yaw=Math.atan2(-d.nx,d.nz)
  return {...data,view:yaw,location:{x:d.x+d.nx*1.12,z:d.z+d.nz*1.12,yaw},
    interior:{...s,id:unit.id,x:unit.x,z:unit.z,lobby:{...lobby,x:d.x,z:d.z,id:d.id,relocated:true}}}
}
