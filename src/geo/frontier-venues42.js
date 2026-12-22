import {listedBranches} from './branches.js'

// Keys in the first column are local to frontier42.json. The two existing
// OSM tenants retain their original POIs. Keep the village hall and library
// at the same entrance until separate public doors can be verified.
const named=[
  [10,'pickup','Ozon','Mo-Fr 09:00-19:00; Sa-Su 08:30-18:30'],
  [415,'shekHall','Шеклянурский центр культуры','Tu-Sa 09:00-12:00,13:00-18:00']
]
const listings=[
  [60,'zven','Звениговский','butcher','07:30-19:00','улица Баженова, 3А',1,3.8],
  [7,'green','Продукты','convenience','07:00-20:00','Зелёная улица, 7А',2,51.9],
  [353,'corner','Магазин продуктов','convenience','07:30-20:00','улица Баженова, 4',3,2.52],
  [414,'forest','Продукты','convenience','08:00-20:00','Лесная улица, 3А',2,5.86],
  [64,'pembaHall','Пембинский сельский клуб','community_centre','Tu-Sa 10:00-12:00,13:00-17:00','Зелёная улица, 45',13,39],
  [64,'books','Пембенская сельская библиотека','library','Mo-Sa 10:00-13:00,14:00-17:00','Зелёная улица, 45','pembaHall'],
  [307,'mail','Почта России','post_office','Tu-Fr 09:00-13:00,14:00-16:00; Sa 09:00-13:00','Вокзальная улица, 8',2,6.54]
]

function open(world,d,t,unit,branchHours){
  t.frontierUnit=unit
  t.branchHours=branchHours
  if(!d.frontierUnit){
    d.frontierUnit=unit
    if(['zven','corner','forest','fap','kuyarMail'].includes(unit))d.b.frontierShell=unit
    world.sites.frontierEntries.push(d)
  }
}
function add(world,contains,b,[,unit,name,type,hours,addr,i,u]){
  if(!b||b.addr&&b.addr!==addr)return
  const side=u!=null?i:b.doors.find(d=>d.frontierUnit===i)?.id
  if(side==null)return
  const [t]=listedBranches(world,contains,[[name,type,'frontier42',[[b.id,b.addr,side,u]]]])
  if(!t)return
  if(!b.addr)b.otherAddress=addr
  t.addr=addr
  const door=u!=null?world.doors.at(-1):world.doors[side]
  open(world,door,t,unit,hours)
  world.frontierVenues.push(t)
}

export function frontierVenues(world,sheet,contains){
  world.frontierVenues=[]
  world.sites.frontierEntries=[]
  const item=world.sites.frontier42
  if(!item||!sheet||item.firstBuilding==null)return
  for(const [id,unit,name,hours] of named){
    const b=world.buildings[item.firstBuilding+id]
    const [raw]=sheet.buildings[id].doors
    const t=world.pois[item.firstPoi+raw.tenants[0]]
    if(t.building!==b.id)continue
    Object.assign(t,{name,addr:b.addr})
    const d={...raw,id:world.doors.length,b,tenants:[t]}
    world.doors.push(d)
    world.layers.doors.insert(d,d.x,d.z)
    b.doors.push(d)
    open(world,d,t,unit,hours)
    world.coverage.entrances++
    world.coverage.named++
  }
  for(const row of listings)add(world,contains,world.buildings[item.firstBuilding+row[0]],row)
}

// The FAP is absent from the source sheet. Its approximate footprint comes
// from the public entrance position, the front photo and the street bearing.
// This separate polygon keeps all roads, sheet indices and old saves intact.
export function pembaClinic(world,box,contains){
  if(world.sites.frontier42?.firstBuilding==null)return
  const p=[10685.28,13079.84,10668.33,13078.61,10667.52,13089.59,10684.48,13090.82]
  const addr='Зелёная улица, 45А'
  const b={id:world.buildings.length,p,...box(p),addr,h:3.85,levels:1,type:'clinic',
    estimated:true,roofShape:'hipped',roof:'#79917b',doors:[],porches:[],pembaFap:true}
  world.buildings.push(b)
  world.layers.buildings.insert(b,b.left,b.top,b.right,b.bottom,5)
  const hours='Mo,We-Fr 08:00-12:00,13:00-15:00; Tu 10:30-12:00,13:00-15:00; Sa 08:00-12:00'
  add(world,contains,b,[null,'fap','Пембенский ФАП','clinic',hours,addr,0,5.16])
}

// These premises are on the original Kuyar polygons. The published points
// for the clinic and hall are 18 m apart. The library shares the hall door,
// and the small parcel counter shares the post office porch.
const hall='Школьная улица, 30',mail='Центральная улица, 28'
const kuyar=[
  [9664,'kuyarHall','Куярский центр культуры','community_centre','Tu-Sa 08:00-12:00,13:00-17:00',hall,2,9.75],
  [9664,'kuyarBooks','Куярская сельская библиотека','library','Tu-Sa 09:00-13:00,14:00-17:12',hall,'kuyarHall'],
  [9664,'kuyarFap','Куярский ФАП','clinic','Mo-Fr 08:00-12:00,13:00-15:00; Sa 08:00-13:00',hall,8,4.5],
  [14402,'kuyarMail','Почта России','post_office','Tu-Fr 09:00-13:00,14:00-18:00; Sa 09:00-17:00',mail,0,10.95],
  [14402,'kuyarWb','Wildberries','outpost','Tu,Th,Sa 09:00-15:00',mail,'kuyarMail']
]
export function kuyarVenues(world,contains){
  if(world.sites.frontier42?.firstDoor!=null)
    for(const row of kuyar)add(world,contains,world.buildings[row[0]],row)
  const d=world.doors[1583],ozon=d?.tenants.find(t=>t.name==='Ozon')
  if(d?.b.id===13249&&ozon&&!d.b.addr){
    d.b.otherAddress=ozon.addr='Центральная улица, 26'
    ozon.branchHours='09:00-19:00'
  }
}
