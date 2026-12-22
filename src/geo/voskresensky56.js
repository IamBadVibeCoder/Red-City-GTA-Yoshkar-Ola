import {indexNumberedHomes} from './medvedevo-homes41.js'

const avenue='Воскресенский проспект, '
// The two OSM outlines have one address. The numbering turns east at
// No. 3, crosses the narrow passage after No. 5 and ends at the far wing.
export const voskresenskyProfiles=[
  [19128,avenue+'1',10,1,[
    [16,6.32,null],[16,24.64,null],[0,2.38,null],[3,1.92,6548],[3,21.04,6547]
  ]],
  [19127,avenue+'1',10,1,[
    [6,5.93,6546],[6,17.83,6545],[6,43.24,6544],[6,61.84,6543],[6,77.51,null],[0,19.82,null]
  ],6],
  [23108,avenue+'1А',9,1,[
    [0,9.23,null],[1,2.06,null],[2,16.66,6644],[3,3.71,6643],[4,15.28,null]
  ]],
  [23139,avenue+'3',7,1,[
    [2,1.88,6657],[4,1.84,null],[8,1.84,null]
  ]]
]

export function voskresensky56(w){
  if(!w.sites.sportivny54||w.sites.voskresensky56)return
  const first=w.doors.length
  indexNumberedHomes(w,{first,profiles:voskresenskyProfiles},'voskresensky56')
  if(w.doors.length===first)return
  w.sites.voskresensky56={first,count:w.doors.length-first}
  for(const [id]of voskresenskyProfiles){
    const b=w.buildings[id]
    b.year=id===19127||id===19128?2017:2018
    b.structure='brick'
    if(b.spans)b.color='#ad543c'
  }
  // The footpaths at the end of the house and under the arch run close
  // to the wall. The two landings discharge onto the drive ahead.
  for(const [d,segment] of [[w.doors[first],47113],[w.doors[6546],47115]]){
    const road=w.segments[segment]
    const t=(d.x-road.a.x)*road.dx+(d.z-road.a.z)*road.dz
    const dx=road.a.x+t*road.dx-d.x,dz=road.a.z+t*road.dz-d.z
    const f=1-(road.r.width*.5-.059)/Math.hypot(dx,dz)
    d.measuredWalk={road,depth:.956,path:[{x:d.x,z:d.z},{x:d.x+dx*f,z:d.z+dz*f}]}
  }
}
