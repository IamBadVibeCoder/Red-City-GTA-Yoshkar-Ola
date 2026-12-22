import {edge} from './blocks.js'
import {movePoint} from './branches.js'
import {installRetail} from './retail47.js'

export const pubEntry=9.94,shoeEntry=31.78,beeEntry=37.868
const shops=[
  [0,'svens',11,shoeEntry,[['Свэнс','Mo-Fr 09:00-20:00; Sa 09:00-19:00; Su 09:00-18:00']]],
  [0,'beeline',11,beeEntry,[['Билайн']]],
  [7656,'friends',1,pubEntry,[['Гастропаб ФрендЫ']]]
]
export const frontPines=[26.147,30.083,34.026,37.591]
export const patioPines=[6.754,7.88,8.52]
export const fences=[[5.64,.18,2.724,1.02],[12.27,.09,2.759,2.522]]
function pots(w,e,positions,depth){
  for(const u of positions){
    const p=e.point(u,depth)
    w.layers.fixed.insert({...p,r:.24,top:.904,friends68:true},p.x,p.z,p.x,p.z,1.5)
  }
}
export function friends68(w,contains){
  const front=w.doors[2193],pub=w.doors[7656],b=front?.b
  if(!w.sites.bar66||b?.id!==29876||pub?.b!==b||w.sites.friends68||
     !front.tenants.some(t=>t.name==='Лагуна'&&t.type==='cafe'))return
  const site=w.sites.friends68={doors:[],earlier:[]}
  // Keep the number of row entries stable. The old Laguna map record
  // duplicates Friends. Reuse its index for the missing shoe shop.
  installRetail(w,b,shops,contains,[],'friends68',{2193:[front.x,front.z],7656:[pub.x,pub.z]},
    [[2193,'Лагуна','Свэнс','cafe','shoes']])
  if(site.doors.length!==3)return
  const [shoes,bee]=site.doors,t=pub.tenants[0],sv=shoes.tenants[0]
  sv.addr=b.addr
  sv.searchAlias='свенс svens обувь'
  delete sv.savedTill
  movePoint(w.layers.pois,sv,{x:shoes.x-1.651*shoes.nx,z:shoes.z-1.651*shoes.nz})
  t.searchAlias='Френды Лагуна Friends гастропаб'
  const legacy=site.earlier.find(q=>q.old.name==='Лагуна')
  Object.assign(legacy,{d:pub,t})
  bee.tenants[0].searchAlias='Beeline салон связи'
  const end=edge(b.p,1)
  pots(w,edge(b.p,0),frontPines,.512)
  pots(w,end,patioPines,.395)
  for(const [u,start,stop,top] of fences){
    const a=end.point(u,start),b=end.point(u,stop)
    const s={a,b,len:stop-start,dx:end.nx,dz:end.nz}
    w.layers.fixed.insert({s,r:.087,top,friends68:true},a.x,a.z,b.x,b.z,4.6)
  }
}

// Previous editions could enter either name directly or through one of
// two versions of the shopping centre lobby. Match both saved positions.
export function formerFriends68(w,data){
  const s=data.interior,lobby=s?.lobby
  if(s?.id!==2193&&s?.id!==7656)return
  const match=(a,b)=>a?.id===b.id&&a.name===b.name&&a.type===b.type&&Math.hypot(a.x-b.x,a.z-b.z)<.004
  const same=({old})=>match(s,old)
  const link=w.sites?.friends68?.earlier.find(same)||w.sites?.sovetskaya69?.earlier.find(same)
  if(!link)return
  const {d,t}=link,at=lobby||s
  if(!(Math.hypot(at.x-data.location.x,at.z-data.location.z)<12)||!d.tenants.includes(t))return
  const interior={...s,id:d.id,x:d.x,z:d.z,name:t.name,type:t.type}
  if(s.name!==t.name)delete interior.position
  let exit=d
  if(lobby){
    const hall=w.sites.service55?.earlier.find(({old})=>old.type==='mall')
    if(!hall||hall.d.b!==d.b)return
    exit=hall.d
    const here={id:exit.id,x:exit.x,z:exit.z,name:hall.t.name,type:'mall'}
    if(!match(lobby,here)&&!match(lobby,hall.old))return
    interior.lobby={...lobby,...here,relocated:true}
  }
  const yaw=Math.atan2(-exit.nx,exit.nz)
  return {...data,view:yaw,location:{x:exit.x+exit.nx*1.12,z:exit.z+exit.nz*1.12,yaw},interior}
}
