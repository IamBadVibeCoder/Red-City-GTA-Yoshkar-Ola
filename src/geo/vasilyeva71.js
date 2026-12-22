import {courtApron} from './court-aprons.js'
import {indexNumberedHomes} from './medvedevo-homes41.js'
import {edge} from './blocks.js'
import {installRetail} from './retail47.js'

export const vasilyevaEntries71=[
  [12786,'улица Васильева, 4А',6,2,[[0,8.583,6088],[0,22.805,null],[0,40.997,6089],[0,59.078,6090],[0,76.498,6091]]]
]
export function vasilyeva71(w,contains){
  if(!w.sites.prokhorova71||w.sites.vasilyeva71)return []
  const first=w.doors.length
  indexNumberedHomes(w,{first,profiles:vasilyevaEntries71},'vasilyeva71')
  if(w.doors.length===first)return []
  const home=w.buildings[12786],wing=w.buildings[12787]
  home.structure='brick'
  for(const [b,rise] of [[wing,1.36],[w.buildings[12788],1.18]]){
    if(b.addr===wing.addr&&b.levels===1)
      Object.assign(b,{structure:'brick',roof:'#89543f',roofHeight:rise,roofShape:'hipped',schoolWing71:true})
  }
  // The mapped NE entrance sits inside the 3.3 m lane between the
  // buildings. Turn northwest through the covered walk to the driveway.
  const site=w.sites.vasilyeva71={first,home,wing,doors:[]},out=[]
  const e=edge(w.buildings[12789].p,2)
  function throughLane(w,b,i,u){
    const wall=edge(b.p,i)
    const door={id:w.doors.length,...wall.point(u),nx:wall.nx,nz:wall.nz,b,estimated:true,tenants:[]}
    const path=[wall.point(u,.941),wall.point(u,1.474),wall.point(u,1.839),e.point(10.937,-4.903),
      e.point(10.937,2.411),e.point(10.937,10.994)]
    door.measuredWalk={depth:.941,road:w.segments[17987],path}
    return door
  }
  installRetail(w,wing,[[0,'nail',7,9.572,[
    ['Nail Master','08:00-20:00','beauty'],
    ['СЖУК-М','Mo-Th 08:00-12:00,13:00-17:00; Fr 08:00-12:00,13:00-16:00','office'],
    ['Birch','Mo-Fr 12:00-19:00','language_school'],
    ['Трансфер-12','Mo-Fr 09:00-17:00','office'],
    ['ТК Козьмодемьянск','Mo-Fr 09:00-17:00','office']
  ]]],
    contains,out,'vasilyeva71',{},[],throughLane)
  site.shop=site.doors[0]
  return out
}

export function vasilyevaSteps71(w,steps){
  const d=w.sites.vasilyeva71?.shop
  if(d)steps(d,.844,1.396,1.124,.288,2,d,false)
}

const bays=[[68.94,5.917,7]]
export function vasilyevaLots71(w){
  if(!w.sites.stroiteleyBays68||w.sites.vasilyevaBays71)return []
  const s=w.segments[17987]
  const at=(t,d)=>[s.a.x+s.dx*t-s.dz*d,s.a.z+s.dz*t+s.dx*d]
  w.sites.vasilyevaBays71={first:w.parking.length,count:bays.reduce((n,r)=>n+r[2],0)}
  courtApron(w,{p:[...at(55.94,2.14),...at(57.83,9.015),...at(79.89,9.015),...at(82.25,2.14)],kerbs:[0,2]})
  return bays.map(([t,d,n])=>[-12787,...at(t,d),Math.atan2(s.dz,s.dx),n,true,'unmarked',.82])
}

export function stroiteleyRoadside71(w){
  const estate=w.sites.vasilyevaBays71
  if(!estate||w.sites.roadside71)return
  const road=w.segments[17987]
  const point=(t,d)=>[road.a.x+road.dx*t-road.dz*d,road.a.z+road.dz*t+road.dx*d]
  function pave(points,material,kerbs){
    courtApron(w,{p:points.flatMap(([t,d])=>point(t,d)),kerbs,material})
  }
  // The unmarked parking strip follows the recreational lawn. Leave a
  // pedestrian gap into the play area before the perpendicular row.
  pave([[5,2.09],[7.94,5.466],[52.523,5.466],[57.839,2.11]],'tar',[0,1,[2,0,1.58]])
  for(const t of [14.08,23.41,33.23,43.68]){
    const [x,z]=point(t,4.089)
    const p={x,z,yaw:Math.atan2(road.dx,-road.dz),parallel:true,occupancy:.74}
    w.parking.push(p)
    w.layers.parking.insert(p,x,z)
    estate.count++
  }

  // The pedestrian strip runs up to the flower beds, with a connection
  // at each stair. The NE end widens towards the shops and side lane.
  pave([[.023,-3.681],[89.51,-3.681],[89.51,-2.14],[.023,-2.14]],'stone')
  for(const t of [7.56,21.77,39.96,58.04,75.45])pave([
    [t-1.742,-3.5],[t-1.742,-5.509+(t-89)*.011],
    [t+1.742,-5.509+(t-89)*.011],[t+1.742,-3.5]
  ],'stone')
  pave([[75.1,-3.65],[75.1,-5.62],[94.17,-5.62],[94.17,-2.184],[89.51,-2.184],[89.51,-3.65]],'tar')
  pave([[83.141,2.198],[82.464,13.139],[84.254,13.139],[84.254,17.114],
    [86.429,17.114],[86.429,2.198]],'tar')
  pave([[83.393,17.105],[86.385,17.105],[86.385,28.234],[83.393,28.234]],'stone')

  // The pocket by No 23 lies wholly outside the north-east kerb. Keep
  // the through lane, existing overhead-wire posts and bus paths clear.
  const site=w.sites.roadside71={first:w.parking.length,count:0}
  const s=w.segments[59926],half=s.r.width*.5
  // Widened shoulder. The second pole and its span shift towards the
  // pavement while the original damage key remains valid for saved games.
  s.lampVerge={...s.lampVerge,1:3.71}
  s.poleKeys={...s.poleKeys,41:'standard_-31830_-739'}
  const at=(u,d)=>[s.a.x+s.dx*u+s.dz*d,s.a.z+s.dz*u-s.dx*d]
  courtApron(w,{p:[...at(13.517,half-.38),...at(15.937,half+3.243),
    ...at(62.816,half+3.243),...at(65.212,half-.38)],kerbs:[0,1,2]})
  for(const u of [20.013,28.337,36.559,45.371,52.584,59.937]){
    const [x,z]=at(u,half+1.709)
    const p={x,z,yaw:Math.atan2(-s.dx,s.dz),parallel:true,occupancy:.72}
    w.parking.push(p)
    w.layers.parking.insert(p,x,z)
    site.count++
  }
}
