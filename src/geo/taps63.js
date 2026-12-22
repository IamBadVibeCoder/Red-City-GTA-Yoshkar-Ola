import {refreshWingDoors} from './wings46.js'
import {edge} from './blocks.js'
import {listedBranches,movePoint} from './branches.js'

export const formerTaps63=[
  [695,[686.078,1873.882,'Пятёрочка','supermarket']],
  [697,[672.816,1866.98,'Пивоман','beverages']],
  [698,[662.855,1861.796,'Ozon','outpost']],
  [122,[499.386,-1136.651,'Пивной N1','alcohol']],
  [98,[-436.797,-531.341,'Пивной пункт','bar']],
  [2050,[-3396.907,-1205.783,'Пивпункт','alcohol']],
  [1916,[-3858.46,-90.435,'Магнит','supermarket']],
  [1917,[-3843.507,-65.939,'Вита Экспресс','pharmacy']],
  [1918,[-3833.439,-76.782,'Медведевское','alcohol']],
  [1919,[-3876.097,-73.037,'Йола-маркет','convenience']]
]
export const tapNames63=[
  [103,['ПивПункт','Alibro','alcohol','hairdresser']],
  [697,['Пивоман','Медведевское','beverages','alcohol']],
  [122,['Пивной N1','Пивной №1','alcohol']],
  [98,['Пивной пункт','Пивпункт','bar','alcohol']],
  [1917,['Вита Экспресс','Максавит','pharmacy']]
]
const point='Пивпункт',local='Медведевское',day='10:00-22:00',late='11:00-22:00'
// Original key, facade, station, finish, current name, hours, outside treads.
// At 2В all four doors face north, on the same row of enamelled panels.
const revised=[
  [695,1,50.7,'super','Пятёрочка','08:00-22:00',0],
  [697,1,56.66,'luna',local,day,0],
  [698,1,64.3,'parcel','Ozon','08:00-20:00',5],
  [122,1,3.8,'oneCorner','Пивной №1',late,7],
  [98,2,44.4,'esh',point,day,5],
  [2050,5,66.31,'fest',point,late,2],
  [1916,5,21.3,'magnit','Магнит','08:00-22:00',0],
  [1917,5,10.49,'rx','Максавит','08:00-21:00',0],
  [1918,5,15.9,'local',local,day,0],
  [1919,5,33.9,'meat','Йола-маркет','Mo-Sa 08:00-13:00,13:30-20:00; Su 08:00-13:00,13:30-19:30',0]
]
// Only surveyed independent tenants create new points. Entrances shared by
// two businesses (e.g. the pharmacy at 7Б) use the same physical doorstep.
export const tapAddresses=[
  [14,'улица Дружбы, 77',13,7.54,'friend',point,late,5],
  [8012,'Красноармейская улица, 98Г',2,2.1,'red',point,late,5],
  [2826,'улица Карла Маркса, 138',3,14.57,'marx',point,late,0],
  [13193,'улица Петрова, 28',6,84.31,'petrova',point,late,8],
  [10210,'улица Воинов-Интернационалистов, 24А',3,2.13,'soldier',point,late,6],
  [10204,'улица Карла Либкнехта, 63Б',2,7.7,'lib',point,day,0],
  [30099,'улица Чернякова, 7Б',2,27.31,'cherry',point,late,0],
  [30119,'улица Дружбы, 111',0,15.17,'friend111',local,day,0],
  [29860,'Медицинская улица, 11',3,18.53,'medical',local,day,2],
  [13304,'бульвар Ураева, 6',6,3.21,'ura6',local,day,4],
  [29829,'бульвар Чавайна, 12',15,3.55,'chav',local,day,5],
  [359,'улица Карла Либкнехта, 80А',0,64.58,'lib80',local,day,3],
  [29758,'бульвар Ураева, 4',7,30.24,'ura4',local,day,0],
  [29937,'улица Мира, 70Б',9,19.72,'mira','Пивоман',late,0],
  [677,'улица Героев Сталинградской Битвы, 42',0,14.83,'hill','Пивоман',late,2],
  [5906,'Интернатская улица, 18',6,18.17,'internat','Пивоман',late,0],
  [29880,'Первомайская улица, 77',4,3.29,'may','Хмель и солод',late,4],
  [30134,'улица Ползунова, 23А',3,2.38,'polzun','Хмель и солод',late,0],
  [23174,'улица Чернякова, 1',73,3.11,'oneNorth','Пивной №1',late,1],
  [29685,'Советская улица, 28А',9,36.22,'oneMed','Пивной №1','10:00-00:00',0],
  [23162,'улица Яна Крастыня, 2В',5,27.46,'pet','Маугли','Mo-Fr 09:30-20:00; Sa-Su 10:00-19:00',0,'pet']
]
export function taps63(w,contains){
  if(!w.sites.krastynya63||w.sites.taps63)return []
  for(const [id,[x,z,name,type]]of formerTaps63){
    const d=w.doors[id]
    if(!d||Math.hypot(d.x-x,d.z-z)>.002||d.tenants.length!==1||
       d.tenants[0].name!==name||d.tenants[0].type!==type)return []
  }
  const first=w.doors.length,list=[],stores=[]
  const mark=(d,i,u,key,hours,count)=>{
    const t=d.tenants[0]
    t.branchHours=hours
    d.tap63={i,u,key,count}
    stores.push(d)
  }
  for(const [id,i,u,key,name,hours,count]of revised){
    const d=w.doors[id],wall=edge(d.b.p,i),{nx,nz}=wall,t=d.tenants[0]
    const p=wall.point(u,-2.35)
    movePoint(w.layers.doors,d,{...wall.point(u),nx,nz})
    movePoint(w.layers.pois,t,{x:+p.x.toFixed(3),z:+p.z.toFixed(3),name})
    if(id===98||id===697)d.theme=t.type='alcohol'
    mark(d,i,u,key,hours,count)
  }
  const barber=w.doors[103]
  if(barber?.b.id===139&&barber.tenants[0]?.name==='ПивПункт'){
    Object.assign(barber.tenants[0],{name:'Alibro',type:'hairdresser'})
    barber.theme='hairdresser'
    mark(barber,0,33.42,'alibro','09:30-19:00',4)
  }
  const mall=w.buildings[2843]
  Object.assign(mall,{otherAddress:mall.addr,addr:'улица Луначарского, 52А',h:5.28,levels:1,taps63:true})
  for(const d of mall.doors)for(const t of d.tenants)if(t.addr===mall.otherAddress)t.addr=mall.addr
  const wave=w.doors[2192]?.tenants.find(t=>t.name==='Волна'&&t.type==='alcohol')
  if(wave)wave.branchHours='11:00-01:00'
  const suvorova=w.doors[2350]?.tenants.find(t=>t.name===local&&t.type==='alcohol')
  if(suvorova)suvorova.branchHours=day
  const wing=w.buildings[5906]
  if(wing?.p[0]===5354.7&&wing.doors[0]?.id===918&&!wing.addr)wing.addr='Интернатская улица, 18'
  const row=w.buildings[23162]
  Object.assign(row,{taps63:true,levels:1,h:5.1})
  for(const [id,addr,i,u,key,name,hours,count,type='alcohol']of tapAddresses){
    const [t]=listedBranches(w,contains,[[name,type,'taps63',[[id,addr,i,u]]]])
    if(!t)continue
    list.push(t)
    const d=w.doors.at(-1)
    mark(d,i,u,key,hours,count)
    if(key==='cherry'){
      const [rx]=listedBranches(w,contains,[['Здравсити','pharmacy','taps63',[[id,addr,d.id]]]])
      if(rx){rx.branchHours='08:00-20:00';list.push(rx)}
    }
  }
  for(const b of new Set(stores.map(d=>d.b)))if(b.volumes)refreshWingDoors(b)
  w.sites.taps63={first,count:w.doors.length-first,stores}
  return list
}
export function tapSteps63(w,steps){
  for(const d of w.sites.taps63?.stores||[]){
    const {count,key}=d.tap63
    if(!count)continue
    const rail=count>=3
    steps(d,1.04,1.04+count*.263,d.b.pavilion64?1.64:key==='petrova'?1.43:1.074,count*.142,count,d,rail)
  }
}
