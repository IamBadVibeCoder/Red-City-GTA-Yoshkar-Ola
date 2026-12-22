import {courtApron} from './court-aprons.js'
import {edge} from './blocks.js'
import {listedBranches,movePoint} from './branches.js'
import {refreshWingDoors} from './wings46.js'

const row='улица Яна Крастыня, 2В',flats='улица Чернякова, 7Б'
export const formerCherry64=[
  [2365,[-4225.016,97.415,'Чаровница','hairdresser']],
  [2366,[-4214.876,96.678,'Ozon','outpost']],
  [9245,[-4224.941,72.237,'Пивпункт','alcohol','Здравсити','pharmacy']]
]
const entries=[
  [30099,2,54.13,'redWhite','Красное&Белое','alcohol','09:00-22:05'],
  [30099,2,24.96,'bristol','Бристоль','alcohol','08:00-22:00'],
  [30099,0,31.49,'parcel','Wildberries','outpost','10:00-21:00'],
  [30099,0,57.88,'beauty','В зоне красоты','hairdresser','Mo-Fr 09:00-19:00; Sa-Su 10:00-16:00'],
  [23162,5,4.36,'tasty','Tasty Town','tobacco','Mo-Th 10:00-22:00; Fr-Sa 10:00-23:00; Su 10:00-22:00'],
  [23162,6,3.61,'parcelWest','Wildberries','outpost','09:00-21:00'],
  [23162,6,10.43,'cafe','Шаурман','fast_food','10:00-23:00']
]
export function chernyakova64(w,contains){
  const b=w.buildings[30099],shop=w.buildings[23162]
  if(!w.sites.kyrli63||w.sites.cherry64||b?.addr!==flats||shop?.addr!==row)return []
  for(const [id,[x,z,name,type]]of formerCherry64){
    const d=w.doors[id]
    if(!d||d.b!==b||Math.hypot(d.x-x,d.z-z)>.002||d.tenants[0]?.name!==name||d.tenants[0].type!==type)return []
  }
  const first=w.doors.length,list=[],stores=[]
  // The courtyard photo places the salon and the parcel door on the same
  // low annex. Both are west of stair 1 and have their own outside access.
  for(const [id,i,u,key,hours]of [
    [2365,0,4.34,'salon','Mo-Fr 08:00-19:00; Sa 08:00-18:00; Su off'],
    [2366,0,8.98,'ozon','09:00-21:00'],
    [9245,2,36.53,'cherry']
  ]){
    const d=w.doors[id],wall=edge(b.p,i),{nx,nz}=wall
    movePoint(w.layers.doors,d,{...wall.point(u),nx,nz})
    d.tenants.forEach((t,n)=>{
      const p=wall.point(u+n*.347,-2.337)
      movePoint(w.layers.pois,t,{x:+p.x.toFixed(3),z:+p.z.toFixed(3)})
    })
    if(d.tap63)d.tap63.u=u
    else{
      d.tenants[0].branchHours=hours
      d.cherry64={i,u,key}
    }
    stores.push(d)
  }
  for(const [id,i,u,key,name,type,hours]of entries){
    const [t]=listedBranches(w,contains,[[name,type,'cherry64',[[id,w.buildings[id].addr,i,u]]]])
    if(!t)continue
    t.branchHours=hours
    const d=w.doors.at(-1)
    d.cherry64={i,u,key}
    stores.push(d)
    list.push(t)
    if(key==='bristol'){
      // One white portal links the grocery and the neighbouring shop.
      const [food]=listedBranches(w,contains,[['Свежее','convenience','cherry64',[[id,flats,d.id]]]])
      if(food){food.branchHours='08:00-20:00';list.push(food)}
    }
  }
  cherryWalks(w,b,shop)
  refreshWingDoors(b)
  w.sites.cherry64={first,count:w.doors.length-first,stores}
  return list
}

// Both ends of the lane move with their adjoining approaches. The
// previous centreline crossed the continuous footway under the shops.
export const cherryLane64=[
  [[6911,7585],-4265.5,71.6,-4265.68,68.9],
  [[6911,5772],-4187.2,65.8,-4187.38,63.1]
]

// Keep the old public footway along the shops and join the existing
// drive at the kerb. The green recess lines up with the strip window.
function cherryWalks(w,b,shop){
  const front=edge(b.p,2),rear=edge(b.p,0),main=edge(shop.p,5),end=edge(shop.p,6)
  const local=(wall,points)=>points.flatMap(([u,d])=>{
    const {x,z}=wall.point(u,d)
    return [x,z]
  })
  const pad=(wall,points,material='tar',holes)=>courtApron(w,{p:local(wall,points),material,access:false,holes})
  pad(front,[[0,0],[front.length,0],[front.length,4.026],[0,4.204]],'tar',
    [local(front,[[38.012,.413],[38.012,2.247],[42.334,2.247],[42.334,.413]])])
  pad(rear,[[0,0],[rear.length,0],[rear.length,2.304],[0,2.304]])
  for(const [a,b]of [[0,12.42],[15.81,18.62],[29.521,33.18],[40.838,44.221],[56.339,59.321]]){
    const edgeDepth=u=>10.381-u*.007
    pad(rear,[[a,2.304],[b,2.304],[b,edgeDepth(b)],[a,edgeDepth(a)]])
  }
  const corner=end.point(-2.282,4.214)
  const p=local(main,[[0,0],[main.length,0]])
  p.push(corner.x,corner.z,...local(main,[[0,4.342]]))
  courtApron(w,{p,material:'stone',access:false})
  pad(end,[[0,0],[end.length,0],[end.length,3.664],[-2.282,4.214]],'stone')
}
