import {listedBranches} from './branches.js'

// ples12.ru/contact/ grouped by town, not matched by street text alone.
// Known common halls use d.id. For a separate, approximate storefront the
// last two columns locate the bay on an outward edge of the OSM polygon.
const shops=[
  [8327,'улица Подольских Курсантов, 5',3,5.9],
  [479,'улица Героев Сталинградской Битвы, 29',2,23.9],
  [29904,'улица Анникова, 12',0,20.3],
  [3242,'улица Петрова, 27',17,25.1],
  [1088,'улица Строителей, 19',3,47.9],
  [218,'улица Лебедева, 53',0,9.5],
  [26,'улица Дружбы, 79А',11,2.3],
  [545,'улица Петрова, 6',283], // ТЦ «Олимп»
  [29737,'улица Машиностроителей, 61',2094], // ТЦ «Арбат»
  [29831,'улица Петрова, 10Б',2163], // «Школьник»
  [13252,'улица Димитрова, 62',3,15.5],
  [91,'Первомайская улица, 101',9,13.1],
  [30776,'улица Мира, 48',16,10.7],
  [691,'Звёздная улица, 12А',10,7.1],
  [702,'Советская улица, 151',6,23.9],
  [8702,'улица Рябинина, 33',3,7.1],
  [12147,'улица Петрова, 26',14,2.3],
  [81,'Пролетарская улица, 22',6,29.9],
  [29655,'улица Баумана, 1',0,86.3],
  [30139,'улица Машиностроителей, 89',2,64.7],
  [970,'улица Йывана Кырли, 28',2,76.7],
  [29829,'бульвар Чавайна, 12',2162], // «Аякс»
  [29860,'Медицинская улица, 11',3,101.9],
  [3251,'Красноармейская улица, 93',3,16.7],
  [900,'Первомайская улица, 140',0,21.5],
  [29692,'улица Меримского, 2',0,19.1],
  [29965,'улица Строителей, 38',4,27.5],
  [29685,'Советская улица, 28А',9,21.5],
  [13260,'улица Сергея Жилина, 3',7,23.9],
  [29812,'бульвар 75-летия Победы, 1',5,31.1],
  [13221,'улица Чехова, 12',6,15.5],
  [23715,'улица Чернякова, 3',3,123.5],
  [4372,'Молодёжная улица, 16',6,4.7],
  [30824,'улица Победы, 4',0,19.1]
]
export function householdIndex(world,contains){
  // Four mapped outlets, including the historic unconfirmed Chavayna 15B
  // record. Keep it separate from the confirmed Ajax mall location.
  for(const id of [275,1002,1742,2013]){
    const d=world.doors[id]
    const t=d?.tenants.find(t=>/^Пл[ёе]с$/.test(t.name))
    if(!t)continue
    t.type='chemist'
    if(id===275)continue
    t.source='ples12'
    if(id===2013&&d.b.id===28869)d.b.otherAddress='улица Воинов-Интернационалистов, 22'
    t.addr=d.b.otherAddress||d.b.addr
  }
  // Two sites merged under the municipal kindergarten at Dobrolyubova, 88A.
  // Keep the original door and let the old name find the same place.
  const second=world.doors[252]
  if(second?.b.addr==='улица Карла Либкнехта, 78А')for(const t of second.tenants){
    if(t.type==='kindergarten'&&t.name==='Детский сад № 28 «Белоснежка»'){
      t.searchAlias=t.name
      t.name='Детский сад №55 «Ёлочка» · корпус на Либкнехта'
    }
  }
  for(const t of world.doors[697]?.tenants||[])if(t.name==='Пивоман'&&t.type==='chemist')t.type='beverages'
  for(const t of world.doors[1108]?.tenants||[])if(t.name==='Белита-Витэкс;')t.name='Белита-Витэкс'
  // OSM has the same beauty shop twice in the Essen hall. Collapse the
  // second spelling only after numeric POI references have been resolved.
  // The door IDs and all other occupant objects remain unchanged.
  const entries=world.doors[2042]?.tenants
  const duplicate=entries?.find(t=>t.name==='Л’Этуаль'&&t.type==='cosmetics')
  if(duplicate&&entries.some(t=>t.name==="Л'Этуаль"&&t.type===duplicate.type&&t.addr===duplicate.addr)){
    const remove=list=>{const i=list.indexOf(duplicate);if(i!==-1)list.splice(i,1)}
    remove(entries)
    remove(world.layers.pois.at(duplicate.x,duplicate.z))
    remove(world.pois)
    if(world.coverage)world.coverage.named--
  }
  return listedBranches(world,contains,[['Плёс','chemist','ples12',shops]])
}

export function decorIndex(world,contains){
  const added=listedBranches(world,contains,[
    ['FanDeco','lighting','fandeco-yola',[[29986,'улица Воинов-Интернационалистов, 13А',6,22.7]]],
    ['Атриум','bathroom_furnishing','atrium12',[[29905,'улица Лебедева, 59',35,4.7]]]
  ])
  const lights=added.find(t=>t.source==='fandeco-yola')
  if(lights)lights.level=2
  return added
}

// Keep old door slots and tenant references when a shop changes its sign.
// Register new shops after the observation deck so its saved ID is stable.
export function furnishingIndex(world,contains){
  for(const [id,b,name,source] of [[1362,10605,'Пинскдрев','pinskdrev12'],[1432,12150,'Верона','veronamebel']]){
    const d=world.doors[id]
    if(d?.b.id===b)for(const t of d.tenants)if(t.name===name)Object.assign(t,{level:2,source})
  }
  const shop=world.doors[1774]
  if(shop?.b.id===19539)for(const t of shop.tenants)if(t.type==='bed'&&t.name==='Askona'){
    t.name='Матрасы и Кровати'
    t.source='matras12'
  }
  return listedBranches(world,contains,[
    ['Инглида','curtain','inglida',[[288,'Первомайская улица, 120',2,75.888]]]
  ])
}
