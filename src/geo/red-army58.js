import {indexNumberedHomes} from './medvedevo-homes41.js'
import {installWings,refreshWingDoors} from './wings46.js'

const street='Первомайская улица, ',road='Красноармейская улица, '
export const redArmyEntries=[
  [7842,street+'103',5,2,[[0,9.979,5678],[0,29.851,5679],[0,48.168,null]]],
  [798,street+'104',6,2,[[2,5.907,4149],[2,18.809,null],[2,34.162,4150],[2,48.098,4151]]],
  [221,road+'47',5,3,[[5,12.525,3110],[5,32.59,3111],[5,47.238,null],[5,66.595,3112]]],
  [818,road+'45',6,2,[[2,6.874,4171],[2,20.483,4172],[2,35.128,null],[2,49.255,4173]]],
  [5734,road+'46',5,3,[[1,11.216,5366],[1,24.12,null],[1,39.282,5367],[1,53.412,5368],[1,68.769,null],[1,83.415,5369]]],
  [29901,street+'100',10,2,[[10,12.821,7125],[10,29.728,7126],[10,54.803,7127],[10,80.084,7128],[11,4.648,null],[11,23.001,null]]],
  [90,street+'102',9,2,[[3,1.769,2944],[2,7.021,null]]]
]

// The cadastral edge between 100 and 102 runs across the same row of
// stairwells. Two shared edges of the wings lack a vertex at the end of
// a single-storey shop. Split those faces, retaining all outside walls.
function hundred(w,box){
  const b=w.buildings[29901]
  if(!b||b.parts?.length!==7||b.volumes||b.addr!==street+'100')return
  const parts=b.parts.slice()
  for(const [k,i] of [[2,5],[5,4]]){
    const p=parts[k].p.slice()
    p.splice(2,0,...b.p.slice(2*i,2*i+2))
    parts[k]={...parts[k],p}
  }
  // A third shared face changes neighbour partway along the plinth.
  const end=parts[1].p.slice()
  end.splice(6,0,...parts[4].p.slice(0,2))
  parts[1]={...parts[1],p:end}
  const split={...b,parts}
  if(!installWings(split,box,[29901,31.6,-34.8,-944.7,[
    [3.1,[],[2,3,-6,-7,-4,0,1]],
    [3.1,[],[6,7,-5,-3,5]],
    [24.8,[0,4,3,10,4,10],[4,-2,-5,10,-6]],
    [18.6,[2,11],[-1,-7,11,12]],
    [15.5,[4,10],[-2,8,9,10,-3]],
    [18.6,[2,4,3,10],[-1,4,-3,10,-7]],
    [31,[3,11],[-1,-6,11,-4]]
  ]]))return
  Object.assign(b,{volumes:split.volumes,wingHeights:split.wingHeights})
  refreshWingDoors(b)
}

export function redArmy58(w,box){
  if(!w.sites.pervomayskaya57||w.sites.redArmy58)return
  const first=w.doors.length
  indexNumberedHomes(w,{first,profiles:redArmyEntries},'redArmy58')
  if(w.buildings[818].suburbHome!=='redArmy58')return
  w.sites.redArmy58={first,count:w.doors.length-first}
  const seventh=w.buildings[90].doors.find(d=>d.porch?.i===2)
  seventh.porch.stairNo=7
  seventh.porch.lobbyAddress=street+'100'
  seventh.label='Подъезд № 7'
  // Turn only after clearing the two steps inside the narrow return.
  const d=w.doors[2944],road=w.segments[26634]
  const p={x:d.x+1.23*d.nx,z:d.z+1.23*d.nz}
  const t=(p.x-road.a.x)*road.dx+(p.z-road.a.z)*road.dz
  const end={x:road.a.x+road.dx*t-road.dz*2.25,z:road.a.z+road.dz*t+road.dx*2.25}
  d.measuredWalk={road,depth:.956,path:[{x:d.x,z:d.z},p,end]}
  hundred(w,box)
}
