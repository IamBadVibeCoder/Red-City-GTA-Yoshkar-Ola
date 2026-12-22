import {edge} from './blocks.js'
import {installRetail} from './retail47.js'
import {movePoint} from './branches.js'

export const stoikaU=27.47
const units=[
  [0,'smena',11,42.342,[['Смена','Mo-Th 16:00-01:00; Fr 16:00-05:00; Sa 13:00-05:00; Su 13:00-01:00','bar']]],
  [0,'sangrita',11,54.426,[['Сангрита','Mo-Th,Su 12:00-24:00; Fr-Sa 12:00-02:00','bar']]]
]
function limit(w,e,u,v,x,z,r,top){
  const a=e.point(u,v),b=e.point(x,z),len=Math.hypot(a.x-b.x,a.z-b.z)
  const s={a,b,len,dx:(b.x-a.x)/len,dz:(b.z-a.z)/len}
  w.layers.fixed.insert({s,r,top,bar66:true},a.x,a.z,b.x,b.z,r+4.5)
}
export function bars66(w,contains){
  const out=[],old=w.doors[481],b=w.buildings[29876]
  if(!w.sites.remzavod65||old?.b.id!==879||old.tenants[0]?.name!=='Бульдог'||!b?.service55||w.sites.bar66)return out
  const site=w.sites.bar66={first:w.doors.length,earlier:[],doors:[]}
  installRetail(w,b,units,contains,out,'bar66',{},[])
  if(site.doors.length!==2)return out
  const [smena,sangrita]=site.doors
  // Both independent street entrances bypass the public service hall.
  for(const d of [smena,sangrita])d.tenants[0].streetAccessOnly=true
  smena.tenants[0].searchAlias='бар Смена барсмена Смена бар бильярд'
  sangrita.tenants[0].searchAlias='Sangrita бар Сангрита Сангрита бар мексиканский подвал'
  const grand=old.b,e=edge(grand.p,9),u=stoikaU
  // The pub occupies the courtyard side. The other bar has a separate
  // vestibule on the boulevard, beyond the masonry corner. Keep its map
  // anchor inside the building and move just the doorway to the veranda.
  installRetail(w,grand,[[0,'stoika',9,24.11,[
    ['На, стой-ка!','Mo-We 11:00-01:00; Th-Su 11:00-03:00','bar']
  ]]],contains,out,'bar66',{},[])
  const door=site.doors[2]
  if(!door)return out
  movePoint(w.layers.doors,door,{...e.point(u),nx:e.nx,nz:e.nz})
  door.bar66.u=u
  door.tenants[0].searchAlias='настойка бар на стой ка барнастойка настойки'
  old.tenants[0].branchHours='Mo-Th,Su 12:00-24:00; Fr-Sa 12:00-03:00'
  // The yellow bench stays clear of both doors. Leave the right-hand
  // end of the arcade open for the approach from the pedestrian lane.
  limit(w,edge(b.p,11),47.651,.638,52.141,.638,.382,.896)
  limit(w,e,19.193,1.169,24.924,1.169,1.112,1.058)
  limit(w,e,26.02,-.064,28.947,-.064,.09,2.45)
  limit(w,e,26.048,-.481,26.048,-13.28,.173,2.447)
  limit(w,e,28.951,-.274,28.951,-12.861,.143,1.173)
  limit(w,e,26.175,-13.126,28.766,-13.126,.146,1.173)
  grand.grand66=true
  grand.name='Гранд Сити'
  return out
}
