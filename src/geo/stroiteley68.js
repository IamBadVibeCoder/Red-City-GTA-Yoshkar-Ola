import {courtApron} from './court-aprons.js'
import {edge} from './blocks.js'
import {indexNumberedHomes} from './medvedevo-homes41.js'

// The two buildings have not previously received door IDs. Keep this
// extension at the end of the current optional district.
export const stroiteleySurvey68=[
  [1188,'улица Строителей, 36А',10,3,[[1,11.969,null],[1,36.004,null]]],
  [7950,'улица Строителей, 25А',5,3,[[3,26.706,null]]]
]
export function stroiteley68(w){
  if(!w.sites.kirpichnaya67||w.sites.stroiteley68)return
  const first=w.doors.length
  indexNumberedHomes(w,{first,profiles:stroiteleySurvey68},'stroiteley68')
  if(first===w.doors.length)return
  const home=w.buildings[1188],hall=w.buildings[7950]
  Object.assign(home,{type:'apartments',structure:'panel',roofShape:'flat'})
  Object.assign(hall,{structure:'brick',roofShape:'flat'})
  w.sites.stroiteley68={first,count:w.doors.length-first}
}

// The north-western row is reached from the cross-lane beyond the end
// wall. The two door approaches on the long side are separate footways.
export function stroiteleyBays68(w){
  if(!w.sites.kirpichnaya67)return []
  const s=w.segments[83660],t=17.42,d=-7.367,count=6
  const x=s.a.x+t*s.dx-d*s.dz,z=s.a.z+t*s.dz+d*s.dx
  w.sites.stroiteleyBays68={first:w.parking.length,count,aisle:s}
  const strip=(e,material,a,b,c,h)=>courtApron(w,{
    p:[[a,c],[b,c],[b,h],[a,h]].flatMap(([u,d])=>{
      const v=e.point(u,d)
      return [v.x,v.z]
    }),material,access:material==='tar'
  })
  strip({point:(t,d)=>({x:s.a.x+t*s.dx-d*s.dz,z:s.a.z+t*s.dz+d*s.dx})},'tar',5.9,29,-11.15,-1.89)
  const home=edge(w.buildings[1188].p,1),hall=edge(w.buildings[7950].p,3)
  strip(home,'stone',.17,48.95,.02,1.14)
  strip(home,'stone',10.34,13.55,1.14,3.54)
  strip(home,'stone',34.32,37.68,1.14,3.54)
  strip(hall,'stone',23.56,29.88,.01,6.11)
  return [[-1188,x,z,Math.atan2(-s.dz,-s.dx),count,true,'unmarked',.72]]
}
