import {edge} from './blocks.js'
import {movePoint} from './branches.js'
import {courtApron} from './court-aprons.js'

const shop='Пятёрочка',bread='Хлебница',bar='На работе'
// 63 is a separate single-storey trading wing of an existing five-storey
// home. Three legacy shops had been spread uniformly along the long wall.
export function liebRow64(w){
  const [main,endDoor,side,bakery,corner]=w.doors.slice(1022,1027),night=w.doors[9270]
  if(main?.b.id!==6324||night?.b.id!==6339||night.tenants[0]?.name!==bar||w.sites.liebRow64)return
  const b=main.b,a=night.b
  const [market]=main.tenants,[ozon]=side.tenants,[prize]=endDoor.tenants
  const [children,baker]=bakery.tenants,[parcel]=corner.tenants
  if(market?.name!==shop||ozon?.name!=='Ozon'||prize?.name!=='Наша аптека'||
      children?.name!=='Максим'||baker?.name!==bread||parcel?.name!=='Антошка')return
  const site=w.sites.liebRow64={main,endDoor,side,bakery,corner,night}
  Object.assign(b,{roofShape:'flat',levels:1,h:5.09,liebRow64:true})
  Object.assign(a,{roofShape:'flat',levels:1,h:3.88,liebRow64:true,addr:a.otherAddress})
  w.buildings[470].liebBrick64=true
  function move(d,i,u,offset=0){
    const e=edge(d.b.p,i)
    d.liebRow64={i,u}
    movePoint(w.layers.doors,d,{...e.point(u,offset),nx:e.nx,nz:e.nz,estimated:true})
    return {...e.point(u),nx:e.nx,nz:e.nz,estimated:true}
  }
  move(main,8,2.978)
  move(endDoor,7,10.92)
  move(side,8,37.83)
  move(bakery,3,4.708)
  move(corner,4,1.947)
  Object.assign(corner.pivteka63,{key:'bread',u:1.947})
  night.liebRow64=night.pivteka63
  // Only one marker and one till for each shop. All five tenants in the
  // vestibule share the very same exterior landing. The side entrance and
  // the second bakery door lead back to the same tenants.
  market.branchHours='08:00-22:00'
  ozon.branchHours='09:00-21:00'
  baker.branchHours='07:00-21:00'
  function counter(t,u,v,name,type,branchHours){
    const q=edge(b.p,8).point(u,-v)
    movePoint(w.layers.pois,t,{...q,building:b.id,addr:b.addr,name,type,branchHours})
    delete t.pivteka63
  }
  counter(children,31.9,6.17,'Панда','toys','Mo-Fr 10:00-20:00; Sa-Su 10:00-19:00')
  counter(parcel,4.91,3.54,'5Post','outpost','08:00-22:00')
  counter(prize,3.55,3.3,'Love Clip','toys','08:00-22:00')
  parcel.hallStand=prize.hallStand=true
  ozon.marketUnit65='ozon'
  children.marketUnit65='panda'
  prize.searchAlias='Love cup автомат с игрушками'
  main.tenants.push(ozon,children,parcel,prize)
  Object.assign(endDoor,{tenants:[market],alternate:main.id,exitLabel:'К павильонам'})
  bakery.tenants=[baker]
  corner.tenants=[baker]
  corner.alternate=bakery.id
  corner.exitLabel='К витринам'
  bakery.exitLabel='К торцу'
  Object.assign(side,{tenants:[market],
    alternate:main.id,exitLabel:'Боковой выход'})
  main.exitLabel='Главный выход'
  const front=(b,i,pts)=>{
    const e=edge(b.p,i)
    courtApron(w,{material:b.id===6324&&i===8?'tar':'stone',access:false,p:pts.flatMap(([u,d])=>{
      const {x,z}=e.point(u,d)
      return [x,z]
    })})
  }
  front(b,8,[[-1.85,-.03],[57.94,-.03],[57.94,8.31],[-1.85,9.24]])
  front(b,7,[[0,0],[22,0],[23,3],[0,2.46]])
  front(a,3,[[-.17,0],[6.79,0],[8.1,2.9],[.16,2.9]])
  front(a,4,[[-1.15,0],[7.3,0],[8.55,2.91],[-1.17,2.91]])
  front(a,5,[[-1,0],[7.62,0],[8,3.45],[-1,2.82]])
  front(w.buildings[10204],2,[[-1.48,0],[11.94,0],[12.15,2.77],[-1.48,2.77]])
  return site
}

export function rowSteps64(w,steps){
  if(!w.sites.liebRow64)return
  const {main,side,endDoor,bakery,corner}=w.sites.liebRow64
  steps(main,1.88,4.36,2.474,1.168,8,main,false)
  const p=main.stairs
  const ramp={...p.at(p.half,.954),nx:main.nz,nz:-main.nx}
  steps(ramp,0,10.65,.754,p.height,0,ramp)
  main.liebRamp=ramp.stairs
  // Leave the opening to the ramp free, including the collision model.
  for(const sign of [-1,1]){
    const from=sign===1?p.start:0
    const a=p.at(sign*p.half,from),b=p.at(sign*p.half,p.depth)
    const s={a,b,dx:p.nx,dz:p.nz,len:p.depth-from}
    w.layers.fixed.insert({s,r:.044,thinRail:p},a.x,a.z,b.x,b.z,5.08)
  }
  steps(side,1.588,3.46,1.04,.89,6,side,true)
  steps(endDoor,1.14,1.974,1.27,.399,3,endDoor,false)
  steps(bakery,1.112,1.989,1.908,.399,3,bakery,false)
  steps(corner,1.112,1.989,1.922,.399,3,corner,false)
}

// A save from the previous tenant on the same plot should not reuse the
// interior coordinates, counter or merchandise of a closed business.
const oldRows=[
  [1022,3171.863,35.806,shop,'supermarket',1022],
  [1023,3191.424,9.65,'Наша аптека','pharmacy',1022],
  [1024,3182.346,21.79,'Ozon','outpost',1022],
  [1025,3225.6,-33.4,'Максим','convenience',1025],
  [1025,3225.6,-33.4,bread,'bakery',1025],
  [1026,3217.348,-23.677,'Антошка','convenience',9270],
  [1026,3218.610377,-29.760459,'Антошка','convenience',9270]
]
export function previousRow64(w,data){
  const s=data.interior
  if(!w.sites?.liebRow64||s?.lobby||!s||s.id<1022||s.id>1026)return
  const row=oldRows.find(([id,x,z,name,type])=>s.id===id&&s.name===name&&s.type===type&&
    Math.hypot(s.x-x,s.z-z)<.004&&Math.hypot(data.location.x-x,data.location.z-z)<12)
  if(!row)return
  const d=w.doors[row[5]],current=d.tenants.find(t=>t.name===s.name&&t.type===s.type)
  const {name,type}=current||d.tenants[0],yaw=Math.atan2(-d.nx,d.nz)
  const location={x:d.x+d.nx*1.05,z:d.z+d.nz*1.05,yaw}
  const interior={...current&&s,id:d.id,x:d.x,z:d.z,name,type}
  return {...data,location,view:yaw,interior}
}
