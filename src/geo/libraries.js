import {clearanceTools,entranceFrame,awning} from './civic-square.js'
import {listedBranches} from './branches.js'

// olalib.ru/filial lists the building and floor of the branch in the
// community centre. The other five frontage offsets are estimates.
const locations=[
  [1,36,'улица Анциферова, 2А',11,6.7],
  [4,489,'улица Героев Сталинградской Битвы, 35',264],
  [7,3022,'улица Клары Цеткин, 32',3,41.25],
  [19,387,'улица Павленко, 58',5,46.84],
  [27,335,'улица Якова Эшпая, 84',2,14.73],
  [28,993,'улица Йывана Кырли, 17Б',4,67.1]
].map(([n,...row])=>['Библиотека-филиал №'+n,'library','olalib-'+n,[row]])

export function libraryIndex(world,contains){
  for(const [id,bid,name,addr] of [
    [1636,13463,'Нурминская сельская библиотека','село Нурма, улица Кедровой, 48А'],
    [1849,20397,'Республиканская библиотека для слепых','улица Волкова, 64'],
    [2074,29707,'Центральная библиотека им. Р. С. Иванченко'],
    [2141,29798,'Национальная библиотека им. С. Г. Чавайна']
  ]){
    const d=world.doors[id]
    if(d?.b.id!==bid)continue
    const tenant=d.tenants.find(t=>t.type==='library')
    if(!tenant)continue
    tenant.name=name
    if(addr)d.b.addr=addr
    tenant.addr=d.b.addr
  }
  // The school occupies the low corner wing of the adjoining №75.
  const arts=world.doors[1417]
  if(arts?.b.id===11951&&arts.tenants[0]?.type==='music_school'){
    const tenant=arts.tenants[0]
    tenant.name='Детская школа искусств № 6'
    tenant.addr=arts.b.addr='Фестивальная улица, 75'
  }
  // One arts school occupies two detached sites. Number 12 is the
  // published mailing address for the school wing beside the courtyard.
  for(const [id,bid,addr] of [[667,1879,'улица Чернышевского, 2'],[1746,19267,'Молодёжная улица, 12']]){
    const d=world.doors[id]
    if(d?.b.id!==bid||!d.tenants.length)continue
    Object.assign(d.tenants[0],{type:'arts_centre',name:'Детская школа искусств № 5',addr})
    d.b.addr=addr
  }
  // Detached restaurant wings share their public mailing address with
  // the neighbouring block. Keep the specific, existing OSM door coordinates.
  for(const [id,bid,addr] of [[1207,8703,"улица Анциферова, 37"],[2372,30106,"улица Воинов-Интернационалистов, 24Б"]]){
    const d=world.doors[id]
    if(d?.b.id===bid)for(const t of d.tenants)t.addr=d.b.addr=addr
  }
  const museum=world.doors[1563]
  if(museum?.b.id===13210){
    museum.tenants[0].addr=museum.b.addr='Воскресенская набережная, 12'
  }
  const quest=world.doors[2286]
  if(quest?.b.id===29956)quest.tenants[0].addr=quest.b.addr

  const libraries=listedBranches(world,contains,locations)
  for(const t of libraries)if(t.source==='olalib-4')t.level=2
  const branch=libraries.find(t=>t.source==='olalib-28')
  const d=branch&&world.buildings[branch.building].doors.find(o=>o.tenants.includes(branch))
  if(d){
    const {steps,post,reserve}=clearanceTools(world),frame=entranceFrame(d)
    steps(d,2.363,.394,3,1.789,2.723)
    for(const k of [-1,1])post(frame.at(k*2.445,1.749),.219,3.494)
    awning(world,frame,-3.07,3.07,0,2.38,3.44,3.829)
    reserve(frame.at(0,.5),frame.at(0,3.771),5.41)
  }
  return libraries
}
