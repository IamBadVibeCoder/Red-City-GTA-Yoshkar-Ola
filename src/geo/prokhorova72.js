import {edge} from './blocks.js'
import {installRetail} from './retail47.js'
import {courtApron} from './court-aprons.js'
import {localFrame,clearanceTools,awning} from './civic-square.js'

const previous={1351:[-3093.57,9.251],1778:[-3064.742,-36.689],1403:[-3564.685,358.618]}
const groups=[
  [10585,[
    [1351,'vita',6,13.859,[['Вита Экспресс','Mo-Sa 08:00-21:00; Su 09:00-21:00']]],
    [0,'plus',6,7.381,[['АптекаПлюс','08:00-21:00','pharmacy']]]
  ]],
  [19555,[
    [1778,'green',6,38.671,[['Зелёный мир','08:00-20:00']]],
    [0,'home',6,33.206,[['Новосёл','Mo-Fr 09:00-19:00; Sa,Su 09:00-17:00','hardware']]],
    [0,'bolts',6,8.208,[['Центр крепежа','Mo-Fr 08:00-19:00; Sa,Su 08:00-16:00','hardware']]]
  ]],
  [11778,[
    [1403,'parcel',1,31.299,[
      ['Ozon','09:00-21:00'],['Wildberries','09:00-21:00','outpost'],['Сигва','Mo-Fr 09:00-17:00','office'],
      ['Медведевская строительная компания','Mo-Fr 08:00-12:00,13:00-17:00','office'],
      ['Конструктор','Mo-Fr 08:00-12:00,13:00-17:00','office'],
      ['МК-Строй','Mo-Fr 09:00-12:00,13:00-18:00','office'],
      ['Гросс','Mo-Fr 08:00-12:00,13:00-17:00','office']
    ]]
  ]],
  [19667,[[0,'switch',0,12.51,[['Электрощит','Mo-Fr 08:30-17:30','electrical']]]]]
]

function pave(w,b,i,points,material='tar'){
  const e=edge(b.p,i)
  courtApron(w,{p:points.flatMap(([u,d])=>{
    const p=e.point(u,d)
    return [p.x,p.z]
  }),material})
}

export function prokhorova72(w,contains){
  if(!w.sites.vasilyeva72||w.sites.prokhorova72||w.buildings[19667]?.attached69?.parent!==11778||
    w.doors[1351]?.b.id!==10585||w.doors[1778]?.b.id!==19555||w.doors[1403]?.b.id!==11778)return []
  const out=[],site=w.sites.prokhorova72={first:w.doors.length,earlier:[],doors:[],gates:{}}
  for(const [id,rows] of groups){
    const b=w.buildings[id]
    if(b.attached69)b.addr=w.buildings[b.attached69.parent].addr
    installRetail(w,b,rows,contains,out,'prokhorova72',previous,[])
  }
  for(const d of site.doors){
    site.gates[d.prokhorova72.key]=d
    if(d.b.id===10585)for(const t of d.tenants)t.addr=d.b.otherAddress='улица Прохорова, 31Б'
  }
  const {vita,green,parcel}=site.gates
  // The grey hall and the low lobby share two sides of the workshop.
  // Leave the numbered college POI and its current path on their own wall.
  if(vita&&w.buildings[1151]?.addr==='улица Прохорова, 31'){
    for(const id of [1151,19552,19554])w.buildings[id].college72=true
  }
  const {reserve,post,barrier}=clearanceTools(w)
  for(const d of site.doors){
    const {key}=d.prokhorova72
    const f=localFrame(d.x,d.z,Math.atan2(-d.nx,d.nz))
    if(key==='vita'){
      // Two orange guards keep the pharmacy path clear of cars.
      for(const u of [-1.273,1.273])barrier(f.at(u,.957),f.at(u,3.717),.036,.582)
    }
    if(key==='green'||key==='home'){
      awning(w,f,-1.34,1.34,0,2.067,3.061,3.561)
      for(const u of [-1.241,1.241])post(f.at(u,1.961),.043,3.17)
      reserve(f.at(-1.39,1.279),f.at(1.39,1.279),2.72)
    }
    if(key==='parcel'){
      awning(w,f,-1.911,1.911,0,2.109,2.968,3.634)
      for(const u of [-1.611,1.611])barrier(f.at(u,.082),f.at(u,1.491),.101,1.354)
      reserve(f.at(-1.914,1.319),f.at(1.914,1.319),2.716)
    }
  }
  if(vita)pave(w,vita.b,6,[[-4.34,-5.985],[0,-.013],[20.41,-.013],[23.43,-2.841],[29.24,-3.11],[29.561,16.22],[-10.86,16.22],[-10.86,-5.678]])
  if(green)pave(w,green.b,6,[[.004,-.02],[42.222,-.02],[42.222,4.708],[.004,6.039]])
  if(parcel){
    // Leave the raised planting strip between the parked cars and canopy.
    pave(w,parcel.b,1,[[-1.733,.103],[9.987,.103],[12.723,2.13],[26.616,2.128],
      [27.101,.022],[33.672,.022],[34.47,6.134],[-1.903,6.168]],'grit')
  }
  const shed=site.gates.switch
  if(shed)pave(w,shed.b,0,[[10.657,-.018],[14.35,-.018],[14.791,4.489],[10.144,4.527]])
  return out
}

export function prokhorovaSteps72(w,steps){
  const site=w.sites.prokhorova72
  if(!site)return
  const flights={green:[4,1.08],home:[3,1.113],bolts:[4,1.051],parcel:[3,1.695]}
  for(const d of site.doors){
    const {key}=d.prokhorova72
    if(!flights[key])continue
    const [n,h]=flights[key],start=key==='parcel'?1.496:1.074
    steps(d,start,start+.306*n,h,n*.151,n,d,key!=='parcel')
  }
}

// One bay faces the entrance square. Three more abut the south end of
// the red brick building, before the planted strip. No painted dividers.
export function prokhorovaParking72(w){
  if(w.sites.prokhorovaParking72||w.buildings[11778]?.addr!=='улица Прохорова, 41'||w.buildings[10585]?.addr!=='улица Прохорова, 31')return []
  w.sites.prokhorovaParking72={first:w.parking.length,count:4}
  function row(id,s,t,depth,n,finish){
    const x=s.a.x+t*s.dx+depth*s.dz,z=s.a.z+t*s.dz-depth*s.dx
    return [-id,x,z,Math.atan2(-s.dz,-s.dx),n,true,finish,.81]
  }
  return [
    row(10585,w.segments[92222],9.28,5.875,1,'unmarked'),
    row(11778,w.segments[78472],11.211,5.344,3,'gravel')
  ]
}
