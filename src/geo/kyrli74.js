import {courtApron} from './court-aprons.js'
import {edge} from './blocks.js'
import {movePoint} from './branches.js'
import {lay} from './walk.js'
import {placeNumberedPorch} from './medvedevo-homes41.js'

// Stair numbers follow the consecutive courtyard markers. Project the
// markers onto the existing OSM edge, retaining the nearest old door IDs.
// A null ID is a missing entrance, appended after the previous releases.
const entries=[
  [1175,'28А',3,[[7.57,4792],[23.59,null],[37.97,4793],[51.79,4794],[66.16,null],[81.63,4795]]],
  [1014,'32',1,[[9.45,4438],[26.46,null],[45.94,4439],[65.19,4440]]],
  [1110,'40',1,[[12.13,4638],[25.91,null],[39.74,4639],[53.52,4640],[67.35,null],[82.83,4641]]],
]

export function kyrliHomes74(w){
  if(!w.sites.kyrli72||w.sites.kyrli74)return
  const site=w.sites.kyrli74={first:w.doors.length,houses:[],doors:[]}
  for(const [id,no,i,rows]of entries){
    const b=w.buildings[id]
    if(b?.addr!=='улица Йывана Кырли, '+no||b.levels!==5||
      b.porches?.length!==rows.filter(([,id])=>id!=null).length||
      rows.some(([,key])=>key!=null&&(!w.doors[key]?.porch?.estimated||w.doors[key].b!==b||w.doors[key].previousPorch)))continue
    for(const [j,[u,key]]of rows.entries()){
      const index=key??w.doors.length
      placeNumberedPorch(w,b,i,u,j+1,key,1,'kyrli74')
      site.doors.push(w.doors[index])
    }
    b.porches.sort((a,b)=>a.stairNo-b.stairNo)
    b.kyrli74=no
    site.houses.push(b)
  }
  // The mapped main door to Kindergarten 67 is on the narrow east
  // wall. Keep the POI, timetable and saved entrance on the same ID.
  const d=w.doors[159],t=d?.tenants?.[0]
  if(d?.b.id===252&&d.b.addr==='улица Йывана Кырли, 38А'&&t?.type==='kindergarten'&&
    Math.hypot(d.x+3406.643,d.z+584.802)<.004){
    const e=edge(d.b.p,1),p={...e.point(5.11),nx:e.nx,nz:e.nz}
    if(lay(w,{...d,...p})){
      movePoint(w.layers.doors,d,p)
      d.b.kyrli74='38А'
      t.branchHours='Mo-Fr 07:30-18:00'
      site.daycare=d
      site.houses.push(d.b)
    }
  }
  // Existing measured entrances, including the OSM ground-floor door
  // on the nine-storey tower. No replacement coordinates are needed.
  for(const [id,no]of [[1016,'30'],[958,'34']]){
    const b=w.buildings[id]
    if(b?.addr==='улица Йывана Кырли, '+no&&b.p.length===8){
      b.kyrli74=no
      site.houses.push(b)
    }
  }
}

// Short parallel runs on the playground side of the west drive. Keep
// both the drive itself and the entire row of entrance walks clear.
export function kyrliKerb74(w){
  const s=w.segments[82404]
  if(w.sites.kyrliKerb74||s?.a.x!==-3202.6||s.b.z!==-661.5||w.buildings[1175]?.addr!=='улица Йывана Кырли, 28А')return
  const site=w.sites.kyrliKerb74={first:w.parking.length,count:0,pads:[]}
  const at=(t,d)=>[s.a.x+s.dx*t-s.dz*d,s.a.z+s.dz*t+s.dx*d]
  for(const [start,count]of [[34.54,1],[57.21,2],[77.97,2]]){
    const end=start+(count-1)*7.186
    site.pads.push(courtApron(w,{p:[at(start-5.1,-2.106),at(start-3.1,-5.58),at(end+3.1,-5.58),at(end+5.1,-2.106)].flat()}))
    for(let i=0;i<count;i++){
      const [x,z]=at(start+i*7.186,-4.162)
      const spot={x,z,yaw:Math.atan2(-s.dx,s.dz),parallel:true,occupancy:.76}
      w.parking.push(spot)
      w.layers.parking.insert(spot,x,z)
      site.count++
    }
  }
}
