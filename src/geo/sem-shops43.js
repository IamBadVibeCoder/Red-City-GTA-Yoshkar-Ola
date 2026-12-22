import {frontage,listedBranches,movePoint} from './branches.js'

// The two retail rows at 1В and 15 face the street. Keys of robbed tills,
// door identifiers and saved indoor visits survive these short relocations.
export const earlierShops=[
  [1941,[4861.544,-2190.895,'Йола-маркет','convenience']],
  [1942,[4836.707,-2200.307,'Ozon','outpost']],
  [2310,[4544.070,-1681.479,'Ozon','outpost']]
]
const existing=[
  [1941,'butcher1','1В',0,7.805,4],
  [1942,'ozon1','1В',0,26.36,4],
  [1943,'vita1','1В',0,null,4],
  [2310,'ozon15','15',5,63.17,2]
]
// Number, identifier, directory name, category, opening hours, wall,
// door-axis offset, tread count. Where the public marker is at a block
// centre, offsets in that row are estimates from shopfront order and room.
const companies=[
  ['1В','avocado','Авокадо','convenience','08:00-21:00',0,12.66,4],
  ['1В','pint1','Полторашка','pub','11:00-22:00',1,6.91,1],
  ['1В','flowers1','Цветы Делюкс','florist','08:00-20:00',2,3.54,1],
  ['1В','market1v','Магнит','supermarket','08:00-22:00',2,11.02,1],
  ['16А','eng16','Англ&я','language_school','Mo-Fr 09:00-18:00',4,28.729,5],
  ['16А','beer16','Медведевское','alcohol','10:00-22:00',4,23.86,5],
  ['17','kb17','Красное&Белое','alcohol','09:00-22:05',1,3.62,3],
  ['17','flower17','7цветик','florist','07:30-22:00',1,14.02,3],
  ['17','meat17','Йола-Маркет','butcher','08:00-13:00,13:30-20:00',1,21.62,3],
  ['17','rolls17','Суши у Дома','fast_food','Tu-Su 10:00-21:00',1,30.96,3],
  ['17','bake17','Сдобново','bakery','Mo-Sa 08:00-20:00; Su 08:00-19:30',1,40.86,3],
  ['17','lunch17','Славно','fast_food','08:00-20:00',1,49.19,3],
  ['17','pipes17','СантехХозСтрой','hardware','Mo-Fr 08:00-18:30; Sa-Su 08:00-17:00',1,57.96,3],
  ['17','drive17','Джек12','driving_school','Mo-Fr 10:00-13:00,14:00-19:00',1,71.64,3],
  ['24','pet24','Томас','pet','10:00-19:00',1,5.50,4],
  ['24','vape24','Tasty Cloud','tobacco','10:00-23:00',1,22.54,4],
  ['24','wb24','Wildberries','outpost','09:00-21:00',1,29.85,4],
  ['24','fish24','Рыба','seafood','08:00-19:30',1,45.06,4],
  ['24','agent24','Самолет плюс','estate_agent','Mo-Fr 09:00-18:00',2,3.091,4],
  ['2В','hair2','СтрижкаХит','hairdresser','09:00-19:30',8,5.12,5],
  ['2В','ozon2','Ozon','outpost','09:00-21:00',8,11.27,5],
  ['19','green19','Зелёный мир','florist','08:00-20:00',1,52.29,5],
  ['19','ym19','Яндекс Маркет','outpost','09:00-21:00',1,29.97,5],
  ['19','ozon19','Ozon','outpost','09:00-21:00',1,9.87,5],
  ['15','salon15','Лайтнесс','beauty','08:00-23:00',4,52.37,2],
  ['15','pint15','Пинта Хаус','alcohol','11:00-22:00',6,16.58,2]
]
const addresses={'1В':23426,'2В':30580,'15':29976,'16А':29861,'17':30193,'19':30192,'24':30583}
export function semShops(w,contains){
  const found=[]
  w.sites.semShops=[]
  const attach=(d,key,i,n)=>{
    const t=d.tenants[0]
    t.semUnit=key
    d.semShop={key,i,n}
    w.sites.semShops.push(d)
  }
  for(const [id,key,num,i,u,n] of existing){
    const d=w.doors[id]
    if(d?.b.id!==addresses[num]||d.tenants.length!==1)continue
    const t=d.tenants[0]
    if(u!=null){
      const prior=earlierShops.find(s=>s[0]===id)?.[1]
      if(t.name!==prior?.[2]||t.type!==prior[3]||Math.hypot(d.x-prior[0],d.z-prior[1])>.004)continue
      const next=frontage(w,d.b,i,u)
      if(!next)continue
      const {x,z,nx,nz}=next
      const a=+(x-nx*2.83).toFixed(3),b=+(z-nz*2.83).toFixed(3)
      if(!contains(a,b,d.b))continue
      movePoint(w.layers.doors,d,{x,z,nx,nz,estimated:true})
      movePoint(w.layers.pois,t,{x:a,z:b,savedTill:[t.x,t.z,t.name].join('|'),estimated:true})
    }
    attach(d,key,i,n)
  }
  // Existing shops have been moved on both maps. Additional door IDs
  // depend on the complete sequence including the Pemba sheet.
  if(w.sites.frontier42?.firstDoor==null)return found
  for(const [num,key,name,type,branchHours,i,u,n] of companies){
    const [t]=listedBranches(w,contains,[[name,type,'semshops43',[[addresses[num],'Молодёжная улица, '+num,i,u]]]])
    if(!t)continue
    t.branchHours=branchHours
    attach(w.doors.at(-1),key,i,n)
    found.push(t)
  }
  // The two signs flank the same glazed doorway on the street photograph.
  const avocado=w.sites.semShops.find(d=>d.semShop.key==='avocado')
  if(avocado){
    const [t]=listedBranches(w,contains,[['King Smoke','tobacco','semshops43',[
      [avocado.b.id,avocado.b.addr,avocado.id]
    ]]])
    if(t)found.push(Object.assign(t,{branchHours:'10:00-22:00',semUnit:'smoke1'}))
  }
  return found
}
