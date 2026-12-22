import {installRetail} from './retail47.js'
import {edge} from './blocks.js'

const main='Mo-Sa 10:00-20:00; Su 10:00-18:00',short='Mo-Sa 10:00-19:00; Su 10:00-18:00'
const week='Mo-Fr 10:00-20:00; Sa-Su 10:00-18:00'
const entrance=[
  [434,'main',23,2.38,[
    ['21 Век',main],['Салон Компьютерных Мелочей',main],['Еврочехол',main],['Ленара',main],
    ['Пирожкофф','09:00-18:00','cafe'],['M-Cosmetics',week,'cosmetics'],
    ['МдРегион','Mo-Fr 10:00-18:00; Sa 10:00-16:00'],['Яблоко',main],
    ['Астрон','Mo-Fr 06:30-23:10; Sa-Su 07:00-22:10'],
    ['Патриот','Mo-Sa 10:00-19:00; Su 10:00-17:00','fishing'],
    ['Марийская охота','11:00-19:00','outdoor'],['Геркулес',main,'sports'],
    ['Царица','Mo-Fr 08:00-12:00,13:00-17:00; Sa 08:00-12:00,13:00-15:00','office'],
    ['Империя сумок',main,'bag'],['Милавица',main,'clothes'],
    ['Мебельный салон',main,'furniture'],['Формула Профи',main,'cosmetics'],
    ['Дипломат','Mo-Tu,Th,Sa 10:30-19:00; We 11:00-19:30; Su 10:30-17:30','gift'],
    ['Natalia Volk',main,'clothes'],['Часики12',short,'watchmaker'],
    ['Виталий классик',main,'clothes'],['Экспресс-маникюр',main,'beauty'],
    ['Nail City',main,'cosmetics'],['Medelli','Mo-Fr 10:00-17:00','clothes'],
    ['Moska','Mo-Sa 10:00-19:00; Su 10:00-17:00','clothes'],
    ['Талисман',short,'gift'],['Yollochka','Mo-Fr 10:00-19:00; Sa-Su 10:00-18:00','clothes'],
    ['Оптика Хрусталик',main,'optician'],['Pronto moda',main,'clothes'],['Русский силуэт',main,'clothes']
  ]],
  [0,'alibi',12,4.305,[['Bar Alibi','18:00-06:00','bar']]],
  [0,'west',29,3.404,[['Онлайн Трейд',main]]]
]
const floors={
  '-1':['Bar Alibi','Астрон'],
  2:['МдРегион','Еврочехол','Салон Компьютерных Мелочей','Геркулес','Часики12','Талисман'],
  3:['Марийская охота','Экспресс-маникюр','Царица'],
  4:['Ленара','Милавица','Pronto moda','Русский силуэт'],
  5:['Medelli','Moska','Yollochka','Патриот','Мебельный салон','Дипломат']
}

export function century61(w,contains){
  const out=[],door=w.doors[434],b=door?.b
  if(!w.sites?.pushkin60||w.sites.century61||b?.id!==812||b.addr!=='Кремлёвская улица, 19')return out
  const q=w.sites.century61={doors:[],earlier:[]}
  installRetail(w,b,entrance,contains,out,'century61',{434:[181.414,-480.139]},[])
  if(!b.century61)return out
  for(const d of q.doors)for(const t of d.tenants){
    t.level=Number(Object.keys(floors).find(n=>floors[n].includes(t.name))??1)
  }
  b.h=19.17
  const tenant=door.tenants.find(t=>t.type==='mall')
  const i=16,u=3.128,a=edge(b.p,i),{nx,nz}=a,p={...a.point(u),nx,nz,i,u,estimated:true}
  const {x,z}=a.point(u,.86)
  const d={x,z,nx,nz,b,id:w.doors.length,tenants:[],label:tenant.name,theme:'mall',extra:true,
    retailEntry:{door,tenant,p},alternate:door.id,exitLabel:'На Кремлёвскую улицу',century61:{key:'north',i,u}}
  door.exitLabel='К западной парковке'
  b.doors.push(d)
  w.doors.push(d)
  w.layers.doors.insert(d,x,z)
  q.doors.push(d)
  return out
}
export function centurySteps61(w,steps){
  for(const d of w.sites.century61?.doors||[]){
    const key=d.century61.key
    if(key==='west')steps(d,1.1,2.55,1.407,.741,5,d)
    else if(key!=='alibi')steps(d.retailEntry?.p||d,1.24,3.328,2.267,1.057,7,d)
  }
}
// Old saves used the former door. A previously visited shop may now have
// its own street door. Validate both objects before rebasing a return.
export function formerCenturyHall(w,data){
  const q=w.sites?.century61,s=data.interior,lobby=s?.lobby
  if(!q||lobby?.type!=='mall'||lobby.id!==434)return
  const valid=(o,p)=>o.id===p.id&&o.name===p.name&&o.type===p.type&&Math.hypot(o.x-p.x,o.z-p.z)<.004
  const hall=q.earlier.find(({old})=>valid(old,lobby))
  if(!hall||!(Math.hypot(lobby.x-data.location.x,lobby.z-data.location.z)<12))return
  const d=hall.d,link=q.earlier.find(({old})=>valid(old,s))
  const unit=link?.d??w.doors[s.id],t=link?.t??unit?.tenants.find(t=>valid({...unit,name:t.name,type:t.type},s))
  if(!t||unit.b!==d.b||t.type==='mall'||!unit.tenants.includes(t))return
  const yaw=Math.atan2(-d.nx,d.nz)
  return {...data,view:yaw,location:{x:d.x+d.nx*1.12,z:d.z+d.nz*1.12,yaw},
    interior:{...s,id:unit.id,x:unit.x,z:unit.z,name:t.name,type:t.type,lobby:{...lobby,x:d.x,z:d.z,id:d.id,relocated:true}}}
}
