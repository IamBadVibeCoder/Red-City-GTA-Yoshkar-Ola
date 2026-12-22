import {indexNumberedHomes} from './medvedevo-homes41.js'

// Official numbers at Uraeva 6 run from the courtyard end to the return
// north of it. The long wall carries six doors including the corner one.
// Keep the original slots in the eight nearest positions as a group.
export const uraevaEntries=[
  [13304,'бульвар Ураева, 6',10,0,[
    [3,3.08,2861],[3,20.17,2854],[3,39.53,2855],[3,58.88,2856],
    [3,78.24,2857],[3,89.23,2858],[4,10.71,2859],[4,32.33,2860]
  ]],
  [29872,'бульвар Ураева, 6Б',9,2,[
    [0,8.48,7309],[5,48.11,7096],[5,27.53,7095],[5,7.65,7094]
  ]],
  [30166,'бульвар Ураева, 4Б',14,2,[[0,37.93,7308],[0,70.7,7307]]]
]
export const formerUraevaLobby=[7309,7308,30166,29872]

export function uraevaEntrances(w){
  if(!w.sites.addresses47||w.sites.uraeva48)return
  const [key,lobby,old,target]=formerUraevaLobby
  const from=w.buildings[old],to=w.buildings[target],d=w.doors[key],corner=w.buildings[13304]
  if(corner?.boulevard!==6||from?.addr!=='бульвар  Ураева, 4Б'||!to||d?.b!==from||w.doors[lobby]?.b!==from||
    d.tenants.length||d.previousPorch||!from.doors.includes(d)||!from.porches.includes(d.porch))return
  // Two real entries at 4Б and four at 6Б replace three estimates in
  // each. The old 4Б save must still open at its nearest 4Б staircase.
  from.addr=uraevaEntries[2][1]
  d.b=to
  indexNumberedHomes(w,{first:w.doors.length,profiles:uraevaEntries},'uraeva48')
  if(corner.suburbHome!=='uraeva48'){
    from.addr='бульвар  Ураева, 4Б'
    d.b=from
    return
  }
  from.doors.splice(from.doors.indexOf(d),1)
  from.porches.splice(from.porches.indexOf(d.porch),1)
  to.doors.push(d)
  to.porches.push(d.porch)
  d.previousLobby=lobby
  for(const b of [from,to])b.porches.sort((a,b)=>a.stairNo-b.stairNo)
  // House 6 uses the boulevard renderer. Its four treads are indexed
  // separately alongside the identical flights at house 4.
  for(const d of corner.doors)if(d.porch)d.porch.uraeva48=true
  w.sites.uraeva48=true
}
