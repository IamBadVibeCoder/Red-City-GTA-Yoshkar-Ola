import {edge} from './blocks.js'
import {movePoint,listedBranches} from './branches.js'

const address='бульвар Ураева, 6/1',id=23211
// The two shops on the north front share a landing. The third one opens
// west on the ground floor next to the taller residential building.
const counters=[
  ['Красное&Белое','alcohol','09:00-22:05',2,17.26],
  ['Цветы','florist','09:00-20:00',1,8.52],
  ['Wildberries','outpost','10:00-22:00',1,3.43]
]
export function mirnyShops(w,contains){
  const b=w.buildings[id]
  if(!w.sites.uraeva48||b?.addr!==address||b.doors.length||b.p.length!==8)return []
  alignCounters(w,contains)
  const units=listedBranches(w,contains,counters.map(([name,type,,i,u])=>[name,type,'uraeva48',[[id,address,i,u]]]))
  for(const t of units){
    const row=counters.find(([name])=>name===t.name)
    const door=b.doors.find(d=>d.tenants.includes(t))
    t.branchHours=row[2]
    door.mirnyShop={kind:t.type,u:row[4]}
  }
  b.mirnyShops=units.length===counters.length
  if(b.mirnyShops)Object.assign(b,{type:'retail',roofShape:'flat',h:7.39})
  return units
}
export function mirnyShopSteps(w,steps){
  if(!w.buildings[23211]?.mirnyShops)return
  for(const d of w.buildings[23211].doors){
    if(d.mirnyShop.kind==='alcohol')steps(d,.72,.91,1.027,.129,1,d,false)
    else steps(d,.895,1.516,2.545,.256,2,d,false)
  }
}

// Both Ozon listings point to the same white door facing east. The
// parcel shop with the yellow logo faces the boulevard on the south.
export const earlierUraeva=[
  [2105,[2601.594,-560.296,'Ozon','outpost']],
  [2106,[2615.003,-555.709,'Яндекс Маркет','outpost','Boxberry','outpost']]
]
function alignCounters(w,contains){
  const b=w.buildings[29756]
  if(!b?.mirny)return
  for(const [id,[x,z,name,type]]of earlierUraeva){
    const d=w.doors[id],t=d?.tenants?.[0]
    if(d?.b!==b||d.tenants.length!==1||t?.name!==name||t.type!==type||Math.hypot(d.x-x,d.z-z)>.002)continue
    const ozon=id===2105,side=edge(b.p,ozon?7:6),u=ozon?10.64:93.19
    const p=side.point(u),q=side.point(u,-2.889)
    if(!contains(q.x,q.z,b))continue
    const savedTill=[t.x,t.z,t.name].join('|')
    movePoint(w.layers.pois,t,{...q,savedTill,estimated:true,branchHours:'09:00-21:00'})
    movePoint(w.layers.doors,d,{...p,nx:side.nx,nz:side.nz,estimated:true,mirnyCounter:true})
  }
}
