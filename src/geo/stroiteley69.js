import {courtApron} from './court-aprons.js'
import {indexNumberedHomes} from './medvedevo-homes41.js'

// Markers projected onto the outside face, in address order. Preserve
// the nearest old unnumbered entrances and all shop door identifiers.
const street='улица Строителей, '
export const stroiteleyEntries69=[
  [1115,street+'17',5,2,[[1,6.984,4656],[1,19.553,null],[1,35.318,4657],[1,51.417,4658],[1,67.954,null],[1,85.264,4659]]],
  [1123,street+'17А',5,2,[[1,9.351,4672],[1,24.344,null],[1,40.441,4673],[1,55.767,4674],[1,73.409,null],[1,88.402,4675]]],
  [1088,street+'19',5,3,[[1,7.117,4590],[1,24.76,null],[1,38.874,4591],[1,57.395,4592]]],
  [1095,street+'23А',5,2,[[2,5.042,4608],[2,20.369,null],[2,37.678,4609],[2,52.57,4610]]],
  [1078,street+'48',5,3,[[2,7.787,4562],[3,21.087,4563],[3,43.58,4564]]]
]

export function stroiteley69(w){
  if(!w.sites.stroiteley68||w.sites.stroiteley69)return
  const first=w.doors.length
  indexNumberedHomes(w,{first,profiles:stroiteleyEntries69},'stroiteley69')
  if(first===w.doors.length)return
  w.sites.stroiteley69={first,count:w.doors.length-first}
}

// A paired supply and return line follows the south-west side of №17А. Lift
// both pipes above the cross-street at the north-west end of the house.
export const pipes69=[
  [1123,-3277.36,-297.925,-3214.139,-214.593,0xaab3b7,
    [1.8,10.05,18.4,28.4,39.4,51.4,63.4,73.4,85.4,96.4,104.37],1.8,10.05,false,1.304,.178]
]
const bays=[
  // house, driveway, distance along the drive, offset from its axis, spaces
  [1115,20675,86.49,6.724,6],
  [1115,20675,16.24,6.027,3],
  [1123,74593,55.42,7.165,3],
  [1123,74593,20.87,7.205,2]
]

const point=(s,t,d)=>[s.a.x+t*s.dx-d*s.dz,s.a.z+t*s.dz+d*s.dx]
export function stroiteleyParking69(w){
  if(!w.sites.stroiteleyBays68||w.sites.stroiteleyBays69)return []
  w.sites.stroiteleyBays69={first:w.parking.length,count:bays.reduce((n,r)=>n+r[4],0)}
  // The unmarked gravel shoulder widens up to the cross-lane near
  // the elevated pipes. No parking space in the mouth of the turn.
  const entrance=w.segments[20675]
  courtApron(w,{material:'grit',p:[[95.6,1.912],[95.6,9.854],[98.56,9.94],
    [103.12,10.52],[105.76,10.83],[105.76,1.912]].flatMap(([t,d])=>point(entrance,t,d))})
  return bays.map(([id,segment,t,d,count])=>{
    const s=w.segments[segment],sign=Math.sign(d),half=count*1.42+.59
    const a=sign*1.912,b=d+sign*3.13
    courtApron(w,{p:[...point(s,t-half,a),...point(s,t-half,b),...point(s,t+half,b),
      ...point(s,t+half,a)],material:'grit',access:true})
    return [-id,...point(s,t,d),Math.atan2(sign*s.dz,sign*s.dx),count,true,'gravel',.76]
  })
}

// Parallel to the drive. The 2026 panorama shows an open throat
// at the south-east corner and a narrow bay beside the tree strip.
export function stroiteleyKerb69(w){
  const site=w.sites.stroiteleyBays69
  if(!site||site.parallel!=null)return
  site.parallel=w.parking.length
  const road=w.segments[74585]
  const pad=path=>courtApron(w,{p:path.flatMap(([t,d])=>point(road,t,d))})
  pad([[.09,2.1],[1.8,5.63],[22.33,5.63],[24.8,2.1]])
  pad([[13.5,-2.1],[15.11,-5.58],[23.36,-5.58],[25.4,-2.1]])
  for(const [t,d]of [[4.53,4.104],[11.28,4.104],[18.03,4.104],[19.79,-4.12]]){
    const [x,z]=point(road,t,d),side=Math.sign(d)
    const p={x,z,yaw:Math.atan2(side*road.dx,-side*road.dz),parallel:true,occupancy:.714}
    w.parking.push(p)
    w.layers.parking.insert(p,x,z)
    site.count++
  }
}
