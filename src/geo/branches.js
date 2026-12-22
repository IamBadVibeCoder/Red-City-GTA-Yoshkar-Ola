import {edge} from './blocks.js'
import {lay} from './walk.js'

// Branch directories provide building addresses only. The last two columns
// are game geometry: a free frontage interval on the OSM polygon, or the
// existing public entrance of a shopping centre when the tenant is inside.
// These are not surveyed door positions. Preserve all earlier door indices.
const listings=[
  ['Экспресс Ломбард','pawnbroker','nashlombard',[
    [30103,'улица Анциферова, 4',2367],
    [13115,'улица Петрова, 22',26,18.07],
    [5336,'Комсомольская улица, 124Д',845],
    [30087,'Красноармейская улица, 105Б',2,14.17],
    [7685,'улица Баумана, 11Б',3,11.07],
    [6303,'бульвар Чавайна, 14',8,37.58],
    [11014,'улица Добролюбова, 83',0,3.126],
    [29900,'Красноармейская улица, 43',2216],
    [695,'Первомайская улица, 113',345]
  ]],
  ['Ломбард Рифор','pawnbroker','rifor',[
    [197,'Красноармейская улица, 94',3,34.64],
    [3155,'улица Панфилова, 33',27,4.17],
    [30091,'Первомайская улица, 115',2359],
    [5746,'Пролетарская улица, 31А',11,4.93],
    [7843,'Первомайская улица, 105',3,23.51],
    [29737,'улица Машиностроителей, 61',2094],
    [7958,'улица Йывана Кырли, 19Б',0,27],
    [6303,'бульвар Чавайна, 14',8,50.65]
  ]],
  ['Банк Йошкар-Ола','bank','olabank',[
    [19339,'улица Панфилова, 39Г',10,3.82],
    [7911,'Советская улица, 127',2,16.84]
  ]],
  ['Красное&Белое','alcohol','vladis2465078',[[11014,'улица Добролюбова, 83',3,2.38]]],
  ['Парикмахерская','hairdresser','vladis2465078',[[11014,'улица Добролюбова, 83',4,12.58]]],
  ['Альфа-Банк','bank','marimedia-alpha',[[20392,'улица Эшкинина, 10Д',0,7.88]]],
  ['Алло-весло','mobile_phone','alloveslo',[[7685,'улица Баумана, 11Б',1,7.82]]],
  ['ДНС','electronics','dns-planeta',[[12464,'улица Баумана, 16',1451]]],
  ['Яблоко','mobile_phone','yablokoyo',[
    [812,'Кремлёвская улица, 19',434],
    [29876,'бульвар Чавайна, 36',2193],
    [29040,'улица Кирова, 6',2040]
  ]]
]

export function frontage(world,b,i,u){
  if(2*i>=b.p.length)return null
  const side=edge(b.p,i),{nx,nz}=side
  if(u<1.85||u>side.length-1.85)return null
  const d={id:world.doors.length,...side.point(u),nx,nz,b,tenants:[],estimated:true}
  if(b.doors.some(o=>Math.hypot(o.x-d.x,o.z-d.z)<4.41))return null
  for(const distance of [.924,1.74,2,2.966]){
    const p=side.point(u,distance)
    if(world.blocked(p.x,p.z,.514))return null
  }
  return lay(world,d)?d:null
}
// Bind an existing OSM place to a subsequently surveyed building. Keep its POI index.
export function attachPoint(w,b,point,i,u){
  const d=frontage(w,b,i,u)
  if(!d)return
  d.id=w.doors.length
  w.doors.push(d)
  w.layers.doors.insert(d,d.x,d.z)
  b.doors.push(d)
  d.tenants.push(point)
  w.coverage.entrances++
  w.coverage.named++
  movePoint(w.layers.pois,point,{building:b.id,addr:b.addr,x:d.x-2.7*d.nx,z:d.z-2.7*d.nz})
  return d
}

export function listedBranches(world,contains,listings){
  const branches=[]
  for(const [name,type,source,rows] of listings)for(const [id,addr,i,u] of rows){
    const b=world.buildings[id]
    if(b?.addr!==addr||b.doors.some(d=>d.tenants.some(t=>t.name===name)))continue
    const fresh=u!=null
    const d=fresh?frontage(world,b,i,u):world.doors[i]
    if(!d||d.b!==b||d.extra)continue
    const t={name,type,addr,building:b.id,estimated:true,source}
    if(source==='dns-planeta')t.level=3
    if(source==='yablokoyo'&&id===29876){
      // The former service centre is also addressed from Sovetskaya.
      b.otherAddress=t.addr='Советская улица, 120'
    }
    for(const offset of [2.83,1.29,.477,.139]){
      t.x=+(d.x-d.nx*offset).toFixed(3)
      t.z=+(d.z-d.nz*offset).toFixed(3)
      if(contains(t.x,t.z,b))break
    }
    if(!contains(t.x,t.z,b))continue
    if(fresh){
      b.doors.push(d)
      world.doors.push(d)
      world.layers.doors.insert(d,d.x,d.z)
      if(world.coverage)world.coverage.entrances++
    }else if(world.coverage&&d.tenants.length===1)world.coverage.shared++
    d.tenants.push(t)
    world.pois.push(t)
    world.layers.pois.insert(t,t.x,t.z)
    branches.push(t)
  }
  if(world.coverage){
    world.coverage.listed=(world.coverage.listed||0)+branches.length
    world.coverage.named+=branches.length
  }
  return branches
}

export function localBranches(world,contains){
  // The upstairs ReLab expansion retains the existing waterfront access.
  const relab=world.doors[1723]
  if(relab?.b.addr==='Воскресенская набережная, 38'&&relab.tenants[0]?.name==='Play Places')
    Object.assign(relab.tenants[0],{name:'ReLab',type:'bar',addr:relab.b.addr,source:'eplgroup'})
  const branches=listedBranches(world,contains,listings)
  // The opening report confirms public doors on both facades. They share
  // a POI and a shop state. Only the entrance marker is repeated.
  const alpha=branches.find(t=>t.source==='marimedia-alpha')
  if(alpha){
    const b=world.buildings[alpha.building]
    const main=b.doors.find(d=>d.tenants.includes(alpha))
    const other=frontage(world,b,2,12.05)
    if(main&&other){
      other.alternate=main.id
      main.exitLabel='На улицу Эшкинина'
      other.exitLabel='На набережную'
      other.tenants.push(alpha)
      b.doors.push(other)
      world.doors.push(other)
      world.layers.doors.insert(other,other.x,other.z)
      if(world.coverage)world.coverage.entrances++
    }
  }
  return branches
}

// A relocation keeps both the tenant's POI index and the public doorway ID.
// Layer entries for points belong to only one cell. Remove the old entry
// before inserting it again so a distant address cannot be selected in situ.
export function movePoint(layer,item,coords){
  const cell=layer.at(item.x,item.z)
  const index=cell.indexOf(item)
  if(index!==-1)cell.splice(index,1)
  Object.assign(item,coords)
  layer.insert(item,item.x,item.z)
}
export function bankAddresses(world){
  const corner=world.doors[2208]
  const bank=corner?.tenants.find(t=>t.name==='ВТБ'&&t.type==='bank')
  if(bank?.addr==='Пролетарская улица, 88'&&corner.b.addr==='Комсомольская улица, 88')
    bank.addr=corner.b.addr

  const d=world.doors[455],b=world.buildings[28870]
  const tenant=d?.tenants[0]
  if(tenant?.name!=='ВТБ'||d.b.addr!=='Советская улица, 141'||d.tenants.length!==1)return
  if(b?.addr!=='улица Воинов-Интернационалистов, 22'||b.doors[0]?.id!==2015)return
  const projected=frontage(world,b,9,22.64)
  if(!projected)return
  const {x,z,nx,nz}=projected
  d.b.doors.splice(d.b.doors.indexOf(d),1)
  b.addr='улица Воинов-Интернационалистов, 22/2'
  // This generic podium overlaps a two-storey block b28872 to the west and
  // the full residential block b28873 to the east. Those are the visible
  // volumes. Retain the podium's arch, collision and all three shop signs.
  b.volumes=[]
  b.doors.push(d)
  movePoint(world.layers.doors,d,{x,z,nx,nz,b,estimated:true})
  movePoint(world.layers.pois,tenant,{x:x-nx*3.48,z:z-nz*3.48,addr:b.addr,building:b.id,
    source:'marimedia-20260205',estimated:true})
}

// Three premises, one old OSM slot. These are appended after libraries so
// neither the new branch addresses nor subsequent labels disturb saved IDs.
export function salonIndex(world,contains){
  const existing=world.doors[2008]
  const t=existing?.tenants.find(t=>t.type==='hairdresser'&&t.name==='Первый Мужской')
  if(t&&existing.b.addr==='Воскресенский проспект, 9Б')
    Object.assign(t,{name:'PODELAM',addr:existing.b.addr,source:'podelam'})
  return listedBranches(world,contains,[
    ['PODELAM','hairdresser','podelam',[
      [10496,'Ленинский проспект, 68',5,23.45],
      [29874,'Козьмодемьянский тракт, 127',0,23.853]
    ]],
    ['Оптика для всей семьи','optician','firma-optik',[
      [857,'бульвар Чавайна, 32',3,6.818],
      [12464,'улица Баумана, 16',1451],
      [2728,'Пролетарская улица, 68А',8,8.781]
    ]],
    ['Оптика BAY','optician','optikabay',[
      [662,'проспект Гагарина, 5',2,20.646],
      [708,'Советская улица, 149',6,18.483]
    ]],
    ['BeUnique','beauty','beunique12',[[21042,'улица Воинов-Интернационалистов, 26',1,21.769]]]
  ])
}

// sernur.shop/master_sl lists primary street addresses. At the covered
// market and shopping centres a shared public entrance is preferable to a
// fictitious additional street door. Leave OSM d1845 and d2309 untouched.
export function dairyIndex(world,contains){
  // The cheese shop has the address of the block but a separate
  // single-storey footprint. Keep its slot in the branch directory.
  const shop=world.buildings[13989],addr='улица Карла Либкнехта, 100'
  const annex=shop?.p[0]===3039.1&&shop.p[1]===112.6&&world.buildings[402]?.addr===addr
  if(annex)shop.addr=addr
  return listedBranches(world,contains,[['Сернурский сырзавод','dairy','sernur',[
    [12464,'улица Баумана, 16',1451],
    [3226,'улица Воинов-Интернационалистов, 27',1,14.17],
    [27,'улица Дружбы, 79',12,16.63],
    [12150,'улица Зарубина, 44',3,43],
    annex?[13989,addr,0,4.82]:[402,addr,2,11.34],
    [29782,'Красноармейская улица, 42',2129],
    [5833,'Красноармейская улица, 61',3,7.86],
    [8385,'Красноармейская улица, 115',15,39.71],
    [29993,'улица Лебедева, 51',9,7.68],
    [29880,'Первомайская улица, 77',4,49.78],
    [30091,'Первомайская улица, 115',2359],
    [10499,'Пролетарская улица, 9Б',1318],
    [10508,'Пролетарская улица, 40',0,4.76],
    [30557,'Советская улица, 175Б',2444],
    [19126,'бульвар Ураева, 14',1734],
    [29580,'Фестивальная улица, 66',2048],
    [29829,'бульвар Чавайна, 12',2162],
    [30692,'бульвар Чавайна, 16',2452],
    [13260,'улица Сергея Жилина, 3',1595],
    [8290,'Советская улица, 45',1167],
    [13272,'улица Победы, 4Б',3,16.74]
  ]]])
}
