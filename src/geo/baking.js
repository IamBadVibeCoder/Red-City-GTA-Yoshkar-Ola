import {localFrame,clearanceTools,awning} from './civic-square.js'
import {listedBranches} from './branches.js'

// Owner's contacts and the February–March 2026 branch list. A door ID
// names a shared public entrance. An edge and offset describe an estimated
// storefront near the listed address, clear of existing shop entrances.
const bakeryRows=[
  [7827,'улица Воинов-Интернационалистов, 26А',1075],
  [718,'бульвар Чавайна, 45',1,47.3],
  [29829,'бульвар Чавайна, 12',2162],
  [12464,'улица Баумана, 16',1451],
  [6232,'Ленинский проспект, 23',2,23.9],
  [695,'Первомайская улица, 113',345],
  [1345,'Юбилейная улица, 2',2,19.1],
  [29993,'улица Лебедева, 51',12,17.3],
  [13309,'улица Анциферова, 21А',4,27.5],
  [12150,'улица Зарубина, 44',3,49.7],
  [239,'Пролетарская улица, 53',1,34.1],
  [10584,'улица Матросова, 40',1349],
  [29900,'Красноармейская улица, 43',2216],
  [26936,'бульвар Ураева, 2',6,25.7],
  [12625,'улица Терешковой, 21А',3,14.9],
  [23715,'улица Чернякова, 3',1,89.9],
  [29863,'улица Анникова, 9Б',2,12.5],
  [4445,'Советская улица, 103',0,6.5],
  [19126,'бульвар Ураева, 14',1734],
  [339,'Первомайская улица, 81',2,35.3],
  [10558,'улица Машиностроителей, 79',3,11.9],
  [11830,'улица Димитрова, 75',4,13.1],
  [14029,'улица Петрова, 24А',2,2.9],
  [29579,'Западная улица, 30',2047]
]
// The operator publishes the truck address, but the site marker is inside
// the larger production building. Place the service window towards the
// mapped public path, leaving both that path and the factory entrance free.
export const counter=localFrame(-2253.4,-729.4,Math.atan2(5.4,-61.2))
function concession(w,box){
  const site=w.buildings[39]
  if(site?.addr!=='Зелёная улица, 1А'||site.p[0]!==-2279.7)return
  const p=[[-4.43,0],[3.32,0],[3.32,-2.481],[-4.43,-2.481]].flatMap(([u,d])=>{
    const point=counter.at(u,d)
    return [point.x,point.z]
  })
  const b={id:w.buildings.length,type:'kiosk',p,...box(p),h:3.331,levels:1,doors:[],porches:[],
    estimated:true,foodTruck:true,addr:site.addr}
  const t={...counter.at(0,-.96),name:'Простая еда',type:'bakery',source:'prostayaeda',
    building:b.id,estimated:true,addr:b.addr}
  const d={id:w.doors.length,b,tenants:[t],foodTruck:true,noGlass:true,estimated:true,
    x:counter.x,z:counter.z,nx:-counter.s,nz:counter.c}
  b.doors.push(d)
  w.buildings.push(b)
  w.layers.buildings.insert(b,b.left,b.top,b.right,b.bottom,5)
  w.doors.push(d)
  w.layers.doors.insert(d,d.x,d.z)
  w.pois.push(t)
  w.layers.pois.insert(t,t.x,t.z)
  if(w.coverage){
    w.coverage.entrances++
    w.coverage.named++
    w.coverage.listed++
  }
  const {reserve,barrier}=clearanceTools(w)
  reserve(counter.at(-6,1.336),counter.at(5.499,1.336),9.777)
  barrier(counter.at(-1.437,.402),counter.at(1.437,.402),.046,1.049)
  awning(w,counter,-1.827,1.827,.106,1.318,2.184,2.442)
  w.sites.foodTruck=d
  return t
}
// Confirmed street addresses for freestanding kiosks and food outlets.
// The address is shared by the two neighbouring counters in Medvedevo.
function foodAddresses(w){
  for(const [id,bid,name,addr] of [
    [1249,9477,'Новатор','улица Строителей, 98 стр. 1'],
    [1422,11975,'Coffee Like','Советская улица, 128/1'],
    [2082,29720,'Coffee Like','бульвар Чавайна, 33/1'],
    [2449,30685,'Coffee Like','улица Логинова, 10/1'],
    [2318,29992,'Вкусно — и точка','улица Йывана Кырли, 7'],
    [1641,13545,'Ситора','улица Карла Либкнехта, 67']
  ]){
    const d=w.doors[id]
    if(d?.b.id!==bid||d.b.addr||d.tenants[0]?.name!==name)continue
    d.b.addr=addr
    for(const door of d.b.doors)for(const t of door.tenants)t.addr??=addr
  }
  // Two OSM points refer to the same counter on Baumana. Preserve the
  // first tenant and its index. All indices into the raw map have already
  // been resolved, so the second marker can now leave both POI lists.
  const door=w.doors[1063]
  if(door?.b.id!==7685||door.tenants.length!==2)return
  const [main,copy]=door.tenants
  if(main.name!=='Автосуши Автопицца'||main.name!==copy.name||main.type!==copy.type)return
  // Fill the freed slot with the last added record. Splicing the master
  // list here would renumber all later OSM nodes including bank #2218.
  const slot=w.pois.indexOf(copy)
  if(slot!==-1){
    const tail=w.pois.pop()
    if(slot<w.pois.length)w.pois[slot]=tail
  }
  for(const list of [door.tenants,w.layers.pois.at(copy.x,copy.z)]){
    const i=list.indexOf(copy)
    if(i!==-1)list.splice(i,1)
  }
  if(w.coverage){
    w.coverage.named--
    w.coverage.shared--
  }
}

export function preparedFood(w,contains,box){
  foodAddresses(w)
  for(const id of [173,799,1049,2039,2271,2369,2445]){
    const d=w.doors[id]
    const t=d?.tenants.find(t=>/^Простая еда$/i.test(t.name))
    if(!t)continue
    t.type='bakery'
    t.source='prostayaeda'
    if(d.b.id===7380)t.addr=d.b.addr='улица Петрова, 5А'
    if(d.b.id===3928)t.addr=d.b.addr='улица Машиностроителей, 20А'
  }
  const annikova=w.buildings[29863]
  if(annikova?.p[0]===-3352.4&&!annikova.addr)annikova.addr='улица Анникова, 9Б'
  const branches=listedBranches(w,contains,[['Простая еда','bakery','prostayaeda',bakeryRows]])
  for(const t of branches){
    const b=w.buildings[t.building]
    // Two directories use different house numbers for the same complex.
    // Keep the grocery store's address separate from the cadastral label.
    if(t.building===10584)t.addr=b.otherAddress='улица Строителей, 25'
    if(t.building===14029)t.addr=b.otherAddress='улица Петрова, 24В'
  }
  const truck=concession(w,box)
  if(truck)branches.push(truck)
  return branches
}
