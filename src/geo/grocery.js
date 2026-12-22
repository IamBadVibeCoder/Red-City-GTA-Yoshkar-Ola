import {listedBranches} from './branches.js'
import {edge} from './blocks.js'

// Official store marker 56.646935, 47.955196. The regional extract still
// shows an empty site. Use a single-storey footprint aligned with the
// street and a clear yard between it and the existing public footpath.
const x=3986.21,z=-1440.77
export const warehouseAngle=1.6201
const c=Math.cos(warehouseAngle),s=Math.sin(warehouseAngle)
export const warehouseAt=(u,v)=>({x:x+c*u-s*v,z:z+s*u+c*v})
const here=w=>w.segments[552]?.a.x===3953.8&&w.segments[552].r.name==='улица Карла Либкнехта'
export function warehouseRows(w){
  if(!here(w))return []
  const rows=[]
  for(const [u,v,n] of [[-5.67,7.608,8],[.31,21.82,7]]){
    const p=warehouseAt(u,v)
    rows.push([-40013,p.x,p.z,v<12?warehouseAngle-Math.PI:warehouseAngle,n,true])
  }
  return rows
}
function reserve(w,a,b,depth){
  const len=Math.hypot(a.x-b.x,a.z-b.z)
  const strip={a,b,depth,len,dx:(b.x-a.x)/len,dz:(b.z-a.z)/len}
  w.layers.frontage.insert(strip,a.x,a.z,b.x,b.z,depth*.5+3)
}

export function groceryIndex(w,box,contains){
  for(const [id,name,type] of [
    [248,'Fix Price','variety_store'],[979,'Fix Price','variety_store'],
    [28,'Рубль Бум','chemist'],[1245,'Рубль Бум','chemist']
  ]){
    const stock=w.doors[id]?.tenants.find(t=>t.name===name)
    if(stock)stock.type=type
  }
  // The shop also occupies part of the ground floor in the five-storey
  // block. Its mapped, narrow annex alone is only 4.8 m deep.
  const shop=w.doors[553]
  if(shop?.b.id===1108&&w.buildings[1106]?.addr===shop.b.addr)
    shop.floorExtension={width:32,depth:12,area:384}

  // The addresses of two old OSM import nodes point to separate premises
  // several blocks away. Keep save IDs, but avoid duplicated brands.
  for(const [id,bid,name,replacement,addr] of [
    [1211,8729,'Пятёрочка','Продукты','Садовая улица'],
    [744,3106,'Караван','Кафе','улица Серова, 59']
  ]){
    const d=w.doors[id]
    if(d?.b.id!==bid||d.tenants[0]?.name!==name)continue
    d.b.addr=addr
    Object.assign(d.tenants[0],{name:replacement,addr,estimated:true,source:'unverified-site'})
  }

  const shops=listedBranches(w,contains,[
    ['Чижик','supermarket','chizhik',[[8702,'улица Рябинина, 33',1206]]],
    ['Fix Price','variety_store','fixprice',[
      [695,'Первомайская улица, 113',345],[1345,'Юбилейная улица, 2',647],
      [3266,'Красноармейская улица, 84А',784],[5343,'улица Палантая, 112',847],
      [8049,'улица Чехова, 61',1137],[9616,'улица Йывана Кырли, 15Б',1260],
      [19281,'Кремлёвская улица, 21',1748],[20044,'Пролетарская улица, 9А',1810],
      [20088,'Ленинский проспект, 16А',1818],[23139,'Воскресенский проспект, 3',1909],
      [28932,'Ленинский проспект, 6',2029],[29880,'Первомайская улица, 77',2200],
      [4372,'Молодёжная улица, 16',7528],[7822,'улица Баумана, 21',1073],
      [10558,'улица Машиностроителей, 79',1340],[6349,'улица Авиации, 34',1029]
    ]]
  ])
  const annex=shops.find(t=>t.source==='fixprice'&&t.building===6349)
  if(annex)annex.addr='улица Мира, 34'
  if(shops.some(t=>t.source==='chizhik')){
    const d=w.doors[1206],b=d.b,e=edge(b.p,2)
    d.showcase=true
    b.ryabininaShop=true
    b.material='brick'
    reserve(w,e.point(-.36,2.38),e.point(e.length+.36,2.38),4.8)
    reserve(w,d,{x:d.x+d.nx*15.22,z:d.z+d.nz*15.22},4.18)
  }
  if(!here(w))return shops
  const p=[]
  for(const [u,v] of [[-17,0],[17,0],[17,-29.8],[-17,-29.8]]){
    const q=warehouseAt(u,v)
    p.push(q.x,q.z)
  }
  const b={id:w.buildings.length,p,...box(p),levels:1,h:5.76,type:'retail',
    addr:'улица Карла Либкнехта, 13',warehouseStore:true,estimated:true,doors:[],porches:[]}
  w.buildings.push(b)
  w.layers.buildings.insert(b,b.left,b.top,b.right,b.bottom,5)
  reserve(w,warehouseAt(-20.5,13.63),warehouseAt(20.5,13.63),28.36)
  for(const u of [-15.2,15.2])reserve(w,warehouseAt(u,23),warehouseAt(u,32.24),6.23)
  shops.push(...listedBranches(w,contains,[
    ['Победа','convenience','pobeda',[[b.id,b.addr,0,29.24]]]
  ]))
  return shops
}
