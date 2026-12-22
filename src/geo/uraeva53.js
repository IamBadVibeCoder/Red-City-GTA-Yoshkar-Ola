import {indexNumberedHomes} from './medvedevo-homes41.js'

// Measured along the courtyard wall, east to west. Five previous entries
// keep the closest stable ID. The missing third vestibule is appended.
export const uraevaHomes=[
  [13166,'бульвар Ураева, 14',9,2,[
    [1,10.34,6150],[1,29.69,6151],[1,48.87,null],
    [1,69.26,6152],[1,88.96,6153],[1,107.62,6154]
  ]]
]

export function uraeva53(w){
  if(!w.sites.lebedeva52||w.sites.uraeva53)return
  const first=w.doors.length
  indexNumberedHomes(w,{first,profiles:uraevaHomes},'uraeva53')
  const b=w.buildings[13166]
  if(b.suburbHome!=='uraeva53')return
  b.year=2014
  b.structure='brick'
  w.sites.uraeva53={first,count:w.doors.length-first}
}
