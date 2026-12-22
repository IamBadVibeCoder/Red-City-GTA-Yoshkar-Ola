import {commonJunction} from './chavayn.js'
import {indexNumberedHomes} from './medvedevo-homes41.js'
import {edge} from './blocks.js'
import {courtApron} from './court-aprons.js'

// The two courtyards share a 2.95 m gap inside the printer's yard and a
// 4.25 m drive north of No. 112 that also serves the cafe step at No. 110.
// Keep the two existing lifting arms and every link to both streets.
export const pressDrives=[
  [[12840,15128],283.5,-589.9,283.145,-588.941],
  [[15269],411,-512.4,413.43,-510.56],
  [[15269],404,-527.9,405.9,-527.2],
  [[12840,12853],250.1,-566.4,250.58,-566.51],
  [[1244,1245],373.8,-838.7,374.38,-840.31]
]
export function pressCourt(data){
  if(data.buildings?.[29778]?.p?.[0]!==244.3)return
  for(const [ids,x,z,u,v]of pressDrives)commonJunction(data,ids,x,z,u,v)
}
export function pressFit(s){
  const n=s.id
  const width=n===71982||n===82081?3.32:n===71983?2.73:n===81681?2.93:n===81682?3.77:n===82082?3.85:n===9388?3.52:0
  if(width)s.r={...s.r,width,fitted:true}
}
export const pressProfiles=[
  [811,'Кремлёвская улица, 20',5,3,[[1,11.16,4169],[1,30.52,4170],[1,49.36,null]]],
  [1251,'улица Волкова, 118',2,2,[[3,13.52,4896],[3,30.1,4895]]],
  [5733,'Красноармейская улица, 46А',5,2,[[1,8.91,5362],[1,23.04,null],[1,37.88,5363],
    [1,52.01,5364],[1,66.14,null],[1,80.28,5365]]],
  [729,'Красноармейская улица, 44А',5,2,[[3,18.14,4019]]],
  [821,'Красноармейская улица, 51',5,4,[[3,5.29,4180],[3,23.61,4181]]]
]
export function press62(w){
  if(!w.sites.eshpaya61||w.sites.press62)return
  const first=w.doors.length
  indexNumberedHomes(w,{first,profiles:pressProfiles},'press62')
  if(first===w.doors.length)return
  Object.assign(w.buildings[1251],{structure:'wood',surveyedTimber:true})
  const site=w.sites.press62={first,count:w.doors.length-first,aprons:[]}
  const pad=(a,material='stone')=>site.aprons.push(courtApron(w,{p:a.flatMap(q=>[q.x,q.z]),material,access:false}))
  const strip=(e,left,right,d,v=0)=>pad([e.point(left,v),e.point(right,v),e.point(right,d),e.point(left,d)])
  for(const [id,,,steps,entries]of pressProfiles){
    for(const [i,u]of entries){
      const wall=edge(w.buildings[id].p,i)
      const reach=id===1251?12.68:id===729?20.72:id===821?(u<10?7.77:5.26):id===811?6.95:6.16
      strip(wall,u-1.11,u+1.11,reach)
    }
  }
  strip(edge(w.buildings[821].p,3),4.19,24.78,5.28,4.04)
  strip(edge(w.buildings[821].p,1),-.06,35.27,5.44)
  const press=w.buildings[29778],annex=w.buildings[29779],door=w.doors[2124]
  if(press?.addr!=='Комсомольская улица, 112'||door?.b!==press||door.tenants[0]?.name!=='TravelLine')return
  // The present complex keeps three tall storeys under the new glazed attic.
  // Leave the original OSM polygon, corner entrance and neighbouring doors in place.
  press.travel62=true
  press.h=16.48
  press.levels=4
  annex.pressWing62=true
  door.tenants[0].travel62=true
  site.lobby=door
  const corner=edge(press.p,5)
  const west=edge(press.p,4),east=edge(press.p,6)
  strip(west,0,west.length,3.54)
  strip(east,0,east.length,3.54)
  pad([corner.point(0),corner.point(corner.length),east.point(0,3.54),
    east.point(0,8.35),west.point(west.length,7.36),west.point(west.length,3.54)])
  strip(east,39.61,43.32,6.51,3.54)

  // A low timber amphitheatre faces the projection screen between the
  // courtyard drives. Keep the two paths around it open on both sides.
  const s=w.segments[71984],at=(u,d)=>({x:s.a.x+u*s.dx-d*s.dz,z:s.a.z+u*s.dz+d*s.dx})
  pad([[10.3,9.12],[30.87,9.12],[30.87,20.44],[27.49,20.44],[27.49,22.95],
    [16.4,22.95],[10.3,11.74]].map(([u,d])=>at(u,d)))
  const decks=[]
  for(const [u,dir,depth,start,height,count,half]of [[15.91,1,3.32,.82,.648,4,4.11],[27.88,-1,3.25,2.54,.324,2,3.87]]){
    const {x,z}=at(u,16.33),nx=s.dx*dir,nz=s.dz*dir
    const stair={x,z,nx,nz,half,start,depth,count,height,porch:{travelDeck:true},
      at:(a,v)=>({x:x+a*nz+v*nx,z:z-a*nx+v*nz})}
    decks.push(stair)
    w.sites.courtyardSteps.push(stair)
  }
  const screen=decks[1],a=screen.at(-3.41,.138),b=screen.at(3.41,.138)
  const line={a,b,dx:screen.nz,dz:-screen.nx,len:6.82}
  w.layers.fixed.insert({s:line,r:.118,top:4.578},a.x,a.z,b.x,b.z,5.08)
  press.decks62=decks
}

// The line faces the driveway along the rear wing. Leave the corner
// nearest the junction and the entire approach to the lifting arm free.
export function pressParking(w){
  if(w.buildings[29778]?.addr!=='Комсомольская улица, 112'||!w.sites.eshpayaParking)return []
  const site=w.sites.pressParking={first:w.parking.length,count:0,areas:[]},rows=[]
  for(const [id,t,d,n]of [[71984,17.45,5.92,7]]){
    const s=w.segments[id],x=s.a.x+t*s.dx-d*s.dz,z=s.a.z+t*s.dz+d*s.dx
    rows.push([-29778,x,z,Math.atan2(s.dz,s.dx),n,true,'unmarked',.72])
    const at=(u,v)=>[s.a.x+u*s.dx-v*s.dz,s.a.z+u*s.dz+v*s.dx]
    const half=n*1.42+.316
    site.areas.push(courtApron(w,{p:[...at(t-half,2.18),...at(t+half,2.18),
      ...at(t+half,d+3.06),...at(t-half,d+3.06)],material:'tar',access:false,kerbs:[1,2,3]}))
    site.count+=n
  }
  return rows
}
