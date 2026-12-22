import {indexNumberedHomes} from './medvedevo-homes41.js'

const street='Комсомольская улица, '
// At 120 the public markers identify adjacent walls of the inner
// corner. Respect both outward normals and leave a clear stair landing.
export const parkEntries=[
  [19541,street+'120',5,3,[[3,12.31,6573],[4,22.406,6572]]],
  [827,street+'145',2,2,[[0,12.678,4183],[0,33.455,4184]]],
  [861,street+'149',4,1,[[1,1.816,4214]]],
  [5354,street+'132',5,3,[[2,14.923,5309],[2,33.917,5310],[2,52.591,5311]]]
]

export function parkHomes59(w){
  if(!w.sites.redArmy58||w.sites.parkHomes59)return
  const first=w.doors.length
  indexNumberedHomes(w,{first,profiles:parkEntries},'parkHomes59')
  if(w.buildings[19541].suburbHome==='parkHomes59')w.sites.parkHomes59={first,count:w.doors.length-first}
}
