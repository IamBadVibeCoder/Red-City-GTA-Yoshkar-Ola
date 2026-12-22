import {indexNumberedHomes} from './medvedevo-homes41.js'

// Positional keys describe existing doors only. New IDs follow the
// optional northern sheet and earlier survey batches at runtime.
export const wingAddresses=[
  [29829,'бульвар Чавайна, 12',14,3,[[29,1.63,7370],[35,4.09,7299],[47,1.62,7069]]],
  [29827,'Советская улица, 183',12,3,[[16,1.72,7063]]],
  [30284,'улица Крылова, 23',5,3,[[0,5.79,7364]]],
  [30146,'улица Рябинина, 35',9,2,[[18,1.64,7298]]],
  [30283,'улица Ломоносова, 44',5,2,[[0,2.4,7362]]],
  [30313,'Вознесенская улица, 76',9,2,[[6,3.81,7367],[6,25.1,7368],[6,44.32,7369]]],
  [30099,'улица Чернякова, 7Б',10,3,[[0,17.06,7264],[0,42.48,7266]]],
  [29800,'Советская улица, 116',5,2,[[2,14.77,7048],[5,8.21,7049]]],
  [29904,'улица Анникова, 12',10,3,[[16,4.7,7132],[20,4.91,7265],[24,1.62,7133]]],
  [30086,'улица Машиностроителей, 30',9,3,[[10,7.8,7258]]],
  // Keep the unnumbered OSM street doors 2836 and 2829. They are
  // separate from the numbered stairwells on the courtyard side.
  [30230,'Советская улица, 181',6,2,[[0,10.13,7064],[0,29.43,7065],[0,46.41,null],[0,60.97,null],[0,76.29,null],[0,91.29,null]]],
  [29915,'Комсомольская улица, 123',5,2,[[2,9.43,7050],[2,27.04,7363],[2,44.65,7365],[2,62.78,null]]]
]

// A previous lobby is consulted only if the save has that exact old
// entrance ID, coordinates, a residential room and a nearby exit.
export const previousWings=[
  [7370,7369,30313,29829],[7299,7298,30146,29829],
  [7064,7063,29827,30230],[7065,7063,29827,30230],
  [7265,7264,30099,29904],[7050,7049,29800,29915],
  [7363,7362,30283,29915],[7365,7364,30284,29915]
]

export function wingEntries(w){
  if(!w.sites.north46||w.sites.wingEntries)return
  const homes=wingAddresses.map(([id])=>w.buildings[id])
  if(homes.some(b=>!b?.parts||b.suburbHome))return
  const changes=[]
  for(const [id,lobby,old,next] of previousWings){
    const from=w.buildings[old],to=w.buildings[next],d=w.doors[id]
    if(d?.b!==from||w.doors[lobby]?.b!==from||!d.porch?.estimated||d.tenants.length||
       d.previousPorch||d.opposite||!from.doors.includes(d)||!from.porches.includes(d.porch))return
    changes.push({d,lobby,from,to})
  }
  for(const {d,to} of changes)d.b=to
  const first=w.doors.length
  indexNumberedHomes(w,{first,profiles:wingAddresses},'wing46')
  if(homes[0].suburbHome!=='wing46'){
    for(const {d,from} of changes)d.b=from
    return
  }
  for(const {d,lobby,from,to} of changes){
    from.doors.splice(from.doors.indexOf(d),1)
    from.porches.splice(from.porches.indexOf(d.porch),1)
    to.doors.push(d)
    to.porches.push(d.porch)
    d.previousLobby=lobby
  }
  for(const b of homes)b.porches.sort((a,c)=>(a.stairNo??99)-(c.stairNo??99))
  w.sites.wingEntries={first,count:w.doors.length-first}
}
