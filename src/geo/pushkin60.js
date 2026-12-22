import {installRetail} from './retail47.js'
import {edge} from './blocks.js'

const open='Mo-Fr 10:00-19:00; Sa-Su 10:00-18:00',office='Mo-Fr 10:00-18:00'
const work='Mo-Fr 09:00-18:00',service='Mo-Fr 10:00-18:00; Sa-Su 10:00-16:00'
// The two adjoining malls have the same title. Keep tenants, lobby keys
// and opening hours local to their own address.
const street=[
  [1106,'first',7,3.66,[
    ['Пушкинский',open],['Орфей',open,'musical_instrument'],['Новинка',open,'dry_cleaning'],
    ['Бекар-медиа','Mo-Fr 08:30-13:00,14:00-17:30','advertising_agency'],
    ['Нашим детям',open,'clothes'],['Виталий классик',open,'clothes'],
    ['Сумки','Mo-Fr 10:00-19:00; Sa-Su 10:00-17:00','bag'],
    ['Галантея',open,'fashion_accessories'],['Mode de luxe',open,'clothes'],
    ['Fanno fatti',open,'shoes'],['Mackler',open,'clothes'],['T2',open,'mobile_phone']
  ]],
  [1103,'sport',7,13.34,[
    ['Sky Par',open],['НП-Тур',open,'outdoor'],['Добрый доктор','Mo-Fr 10:30-18:30; Sa-Su 10:30-18:00','pet'],
    ['Ремонт часов','Mo-Fr 10:00-13:00,14:00-18:30; Sa-Su 10:00-13:00,14:00-17:00','watchmaker'],
    ['Заправка принтеров',open,'copyshop'],['TNL Profi','Mo-Fr 10:00-18:30; Sa-Su 10:00-18:00','cosmetics']
  ]],
  [1104,'windows',7,22.03,[
    ['Грета',work],['Вот такие окна!','Mo-Fr 10:00-13:00,14:00-19:00; Sa 10:00-14:00','window_construction'],
    ['ШкафBerry','Mo-Fr 10:00-13:00,14:00-19:00','furniture']
  ]],
  [1105,'tools',8,3.41,[['Мегаинструмент','Mo-Fr 09:00-19:00; Sa-Su 09:00-18:00']]]
]
const side=[
  [400,'second',12,2.35,[
    ['Пушкинский',open],['Мастер образа','Mo-Fr 10:00-19:00; Sa-Su 10:00-16:00'],
    ['Faberlic','Mo-Fr 08:30-18:00; Sa-Su 10:00-17:00'],
    ['С-Мебель',office,'furniture'],['Ремонт одежды',service,'tailor'],
    ['Оконный квартал',office,'window_construction'],
    ['Fox Art','Mo-Fr 10:00-18:00; Sa 10:00-17:00','copyshop'],
    ['Мастерская лазерной гравировки','10:00-18:00','craft'],
    ['Авена','Mo-Fr 09:00-13:00,14:00-18:00','window_blind'],
    ['Всё для уюта','Mo-Fr 10:00-19:00; Sa 10:00-18:00','curtain'],
    ['Gips Time','Sa-Su 10:00-18:00','craft'],['Лестница12',work,'metal_construction'],
    ['Виктория','10:00-19:00','clothes'],['Ателье на Пушкина','Mo-Sa 10:00-18:00','tailor']
  ]],
  [0,'salon',5,6.16,[['Надежда','Mo-Sa 09:00-19:00','hairdresser']]]
]
const levels={
  '-1':['Орфей','Новинка','Sky Par','Добрый доктор','Ремонт часов','Заправка принтеров',
    'Вот такие окна!','TNL Profi','Мастер образа','Faberlic','Оконный квартал','Мастерская лазерной гравировки'],
  2:['ШкафBerry','Mode de luxe','Mackler','НП-Тур','С-Мебель','Всё для уюта','Авена','Лестница12'],
  3:['Нашим детям','Виталий классик','Fox Art','Ателье на Пушкина','Gips Time'],
  4:['Грета','Бекар-медиа']
}

function otherHall(w,q,b){
  const door=w.doors[400],tenant=door.tenants.find(t=>t.type==='department_store')
  const i=7,u=2.06,a=edge(b.p,i),{nx,nz}=a,p={...a.point(u),nx,nz,i,u,estimated:true}
  const {x,z}=a.point(u,.86)
  const d={x,z,nx,nz,b,id:w.doors.length,tenants:[],label:tenant.name,theme:'mall',extra:true,
    retailEntry:{door,tenant,p},alternate:door.id,exitLabel:'К Первомайской улице',pushkin60:{key:'corner',i,u}}
  door.exitLabel='На улицу Пушкина'
  b.doors.push(d)
  w.doors.push(d)
  w.layers.doors.insert(d,x,z)
  q.doors.push(d)
}

export function pushkin60(w,contains){
  const out=[],a=w.buildings[7948],b=w.buildings[782]
  if(!w.sites?.market59||w.sites.pushkin60||a?.addr!=='Первомайская улица, 111'||b?.addr!=='улица Пушкина, 34А')return out
  const q=w.sites.pushkin60={doors:[],earlier:[]}
  const attach=(b,lines,changes=[])=>{
    const prior=Object.fromEntries(b.doors.filter(d=>!d.extra).map(d=>[d.id,[d.x,d.z]]))
    installRetail(w,b,lines,contains,out,'pushkin60',prior,changes)
  }
  attach(a,street,[[1103,'YoCigar','Sky Par','tobacco']])
  if(a.pushkin60)a.h=15.611
  attach(b,side)
  if(b.pushkin60)otherHall(w,q,b)
  for(const d of q.doors)for(const t of d.tenants){
    t.level=Number(Object.keys(levels).find(n=>levels[n].includes(t.name))??1)
  }
  return out
}

export function pushkinSteps60(w,steps){
  const q=w.sites.pushkin60
  if(!q)return
  const salon=q.doors.find(d=>d.pushkin60.key==='salon')
  if(salon)steps(salon,1.087,2.788,1.183,.933,6,salon)
  const first=q.doors.find(d=>d.pushkin60.key==='first')
  if(!first)return
  const a=edge(first.b.p,7),center=13.34,p={...a.point(center),nx:a.nx,nz:a.nz}
  const at=steps(p,1.592,4.158,12.681,1.368,9,p,false)
  for(const d of q.doors)if(d.b===first.b&&d.pushkin60.i===7)d.stairs=p.stairs
  const pillars=q.pillars=[.92,8.35,17.92,25.61]
  for(const u of pillars){
    const {x,z}=at(u-center,1.136)
    w.layers.fixed.insert({x,z,r:.443,top:5.71},x,z,x,z,5.08)
  }
}
// Old saves used the former door. A previously visited shop may now have
// its own street door. Validate both objects before rebasing a return.
export function formerPushkinHall(w,data){
  const q=w.sites?.pushkin60,s=data.interior,lobby=s?.lobby
  if(!q||lobby?.type!=='department_store'||lobby.id!==1106)return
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
