import {frontage,listedBranches,movePoint} from './branches.js'

// Storefront baseline in game coordinates. Both small freestanding stores
// are missing from the OSM map. Widths and depths are estimates from the
// street views, aligned with the neighbouring curb and public entrance.
const newStores=[
  ['3Г',4933.967,-2174.83,25.223,21.834,Math.PI-.242,4.52,'market3'],
  ['14Д',4674.738,-1844.006,14.518,10.886,-.086,4.63,'market14']
]
function stores(w,box){
  const sites={}
  if(w.sites.frontier42?.firstBuilding==null)return sites
  for(const [number,x,z,width,depth,angle,h,unit] of newStores){
    const c=Math.cos(angle),s=Math.sin(angle)
    const p=[[-1,0],[1,0],[1,1],[-1,1]].flatMap(([u,v])=>[
      +(x+u*width*c*.5+v*depth*s).toFixed(3),+(z+u*width*s*.5-v*depth*c).toFixed(3)])
    const b={id:w.buildings.length,p,...box(p),addr:'Молодёжная улица, '+number,
      h,levels:1,type:'retail',estimated:true,roofShape:'flat',doors:[],porches:[],semShell:unit}
    sites[number]=b
    w.buildings.push(b)
    w.layers.buildings.insert(b,b.left,b.top,b.right,b.bottom,5)
  }
  return sites
}

// An OSM parcel point at 3В had been placed across a residential entrance.
// Keep the original POI, till and doorway IDs at the confirmed 3А counter.
export function moveSemParcel(w){
  w.sites.semEntries=[]
  const d=w.doors[1669],b=w.buildings[1815],t=d?.tenants[0]
  if(d?.b.id!==13875||t?.name!=='Пункт выдачи'||t.type!=='outpost'||d.tenants.length!==1||
    b?.addr!=='Молодёжная улица, 3А')return
  const p=frontage(w,b,11,4.016)
  if(!p)return
  const {x,z,nx,nz}=p
  d.b.doors.splice(d.b.doors.indexOf(d),1)
  b.doors.push(d)
  movePoint(w.layers.doors,d,{x,z,nx,nz,b,estimated:true})
  const savedTill=[t.x,t.z,t.name].join('|')
  movePoint(w.layers.pois,t,{x:x-nx*2.85,z:z-nz*2.85,addr:b.addr,building:b.id,name:'Сайт покупок',
    savedTill,source:'sem43',estimated:true})
  d.semUnit=t.semUnit='parcel3'
  t.branchHours='09:00-21:00'
  w.sites.semEntries.push(d)
}

const listings=[
  [5940,'admin','Семёновское управление','government','Mo-Fr 08:30-12:30,13:30-17:30',0,9.875],
  [5940,'mfc','МФЦ Мои документы','government','Tu,Fr 09:00-12:30,13:30-16:00','admin'],
  [5940,'police','Участковый пункт полиции','police','Mo-Fr 09:00-18:00','admin'],
  [11281,'academy','Училище олимпийского резерва','college','Mo-Fr 09:00-12:00,13:00-17:00',2,6.918],
  [30281,'olympic','Спортивный зал «Олимпийский»','sports_hall','Mo-Sa 08:00-21:00',0,57.76],
  [29908,'housing9','Домоуправление № 17','government','Mo-Fr 08:00-12:00,13:00-17:00',2235],
  [11638,'med3','Аптека № 43','pharmacy','Mo-Fr 08:00-18:00; Sa 08:00-16:00',7805],
  [4372,'pyat16','Пятёрочка','supermarket','08:00-22:00',12,28.27],
  [4372,'max16','Максавит','pharmacy','08:00-21:00',7528],
  ['3Г','market3','Магнит','supermarket','09:00-23:00',0,9.58],
  ['3Г','simple','Простая еда','cafe','08:00-21:00',0,17.264],
  ['14Д','market14','Магнит','supermarket','08:00-23:00',0,11.917]
]
const existing=[
  [1746,'Детская школа искусств № 5','Mo-Sa 08:00-20:00'],
  [667,'Детская школа искусств № 5','Mo-Sa 08:00-20:00'],
  [925,'Сбербанк','Mo-Th 09:30-13:00,14:00-17:30; Fr 09:30-13:00,14:00-17:00'],
  [2235,'Библиотека №12','Mo-Th 10:00-18:00; Fr 10:00-17:00; Sa 10:00-16:00'],
  [1394,'Семеновская поликлиника','Mo-Fr 07:30-18:00; Sa 08:00-14:00'],
  [815,'Средняя школа № 21','Mo-Sa 08:00-18:25'],
  [666,'Акашево','08:00-13:00,13:30-16:30,17:00-19:00'],
  [666,'Ozon','09:00-21:00'],
  [1941,'Йола-маркет','Mo-Sa 08:00-13:00,13:30-20:00; Su 08:00-13:00,13:30-19:30'],
  [1942,'Ozon','09:00-21:00'],
  [1943,'Вита Экспресс','08:00-21:00'],
  [2309,'Сернурский сырзавод','08:00-20:00'],
  [2310,'Ozon','09:00-21:00'],
  [2311,'Детский центр "Яркие дети"','Mo-Fr 09:00-20:00; Sa 10:00-16:00'],
  [2437,'Ozon','09:00-21:00']
]
export function semVenues(w,box,contains){
  const venues=[],doors=new Map(),additions=stores(w,box)
  function attach(d,t,unit,branchHours){
    Object.assign(t,{semUnit:unit,branchHours})
    doors.set(unit,d)
    if(d.semUnit)return
    d.semUnit=unit
    w.sites.semEntries.push(d)
  }
  const admin=w.buildings[5940],a=w.doors[925]
  if(admin&&a?.b===admin&&admin.addr==='Советская улица, 10'){
    admin.addr='Советская улица, 10А'
    a.tenants[0].addr=admin.addr
    Object.assign(admin,{semShell:'admin',levels:2,h:6.383,roofHeight:1.877})
  }
  const college=w.buildings[11281]
  if(college?.p[0]===4907.1){
    Object.assign(college,{addr:'Молодёжная улица, 2',semShell:'academyEntry',h:3.72})
    Object.assign(w.buildings[11279],{semShell:'academy',levels:4,h:13.12})
  }
  const gym=w.buildings[30281]
  if(gym?.addr==='Молодёжная улица, 16Б')Object.assign(gym,{semShell:'olympic',h:7.116,roofHeight:4.418,levels:1})
  for(const [id,name,hours] of existing){
    const t=w.doors[id]?.tenants.find(t=>t.name===name)
    if(t)t.branchHours=hours
  }
  if(w.sites.frontier42?.firstDoor==null)return venues
  for(const [id,unit,name,type,hours,entry,u] of listings){
    const b=typeof id==='string'?additions[id]:w.buildings[id]
    const i=typeof entry==='string'?doors.get(entry)?.id:entry
    if(!b||i==null)continue
    const [t]=listedBranches(w,contains,[[name,type,'sem43',[[b.id,b.addr,i,u]]]])
    if(!t)continue
    const d=u!=null?w.doors.at(-1):w.doors[i]
    if(!b.addr)t.addr=b.otherAddress='Молодёжная улица, 3'
    // Existing shared porches keep their own visual and staircase.
    if(u!=null||d.semUnit)attach(d,t,unit,hours)
    else Object.assign(t,{semUnit:unit,branchHours:hours})
    venues.push(t)
  }
  return venues
}
