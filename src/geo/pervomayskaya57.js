import {indexNumberedHomes} from './medvedevo-homes41.js'
import {refreshWingDoors} from './wings46.js'

// No. 84 and Proletarskaya 35 meet along a diagonal. Entrances 2–4
// belong to the return wing, with the last one on the projecting bay.
// The shop doors beside No. 1 at 81 and No. 3 at 77 are retained.
const street='Первомайская улица, '
export const pervomayskayaProfiles=[
  [19637,street+'84',3,2,[[2,10.83,6585]]],
  [87,'Пролетарская улица, 35',3,2,[[1,16.58,2942],[1,4.90,null],[5,9.43,null]],2],
  [339,street+'81',5,2,[[0,6.94,null],[0,21.55,3350],[0,38.64,3351]]],
  [88,street+'87',2,2,[[0,11.23,2943]]],
  [29880,street+'77',10,1,[
    [1,1.94,null],[1,19.38,null],[2,4.28,null],[2,20.03,7097],[2,43.39,7098],[2,66.22,7099]
  ]]
]

export function pervomayskaya57(w){
  if(!w.sites.konakova56||w.sites.pervomayskaya57)return
  const first=w.doors.length
  indexNumberedHomes(w,{first,profiles:pervomayskayaProfiles},'pervomayskaya57')
  if(first===w.doors.length)return
  w.sites.pervomayskaya57={first,count:w.doors.length-first}
  Object.assign(w.buildings[19637],{year:1959,structure:'brick'})
  Object.assign(w.buildings[88],{structure:'wood',surveyedTimber:true})
  refreshWingDoors(w.buildings[29880])
}
