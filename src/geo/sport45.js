import {frontage,listedBranches,movePoint} from './branches.js'
import {courtApron} from './court-aprons.js'
import {awning,clearanceTools,entranceFrame} from './civic-square.js'

export const previousSports=[
  [1287,[1552.767,-627.21,'Арена Марий Эл','sports_centre']],
  [623,[326.703,967.187,'ФОК Спартак','sports_centre']],
  [957,[-905.097,-63.346,'Бассейн "Дельфин"','sports_centre']],
  [35,[572.52,-677.664,'Дворец спорта детей и юношества «Олимп»','sports_hall']]
]
const changes=[
  [1287,10228,8,18.55,'athletics',33.16,'07:00-24:00',6.163,4.708,3.951],
  [623,1292,2,53.24,'spartak',12.46,'08:00-22:00',5.786,3.189,3.334],
  [957,6156,0,5.47,'dolphin',9.9,'Mo-Sa 08:00-22:00; Su 12:00-21:00',4.093,2.373,2.813,2.055],
  [35,65,8,7.86,'olymp',10.7,'Mo-Fr 08:00-20:00',5.818,6.158,0]
]
const hours=[
  [1110,7953,'07:00-21:00'],[1116,7962,'06:00-21:00'],[625,1299,'08:00-21:00'],
  [2145,29805,'08:00-21:00'],[810,4156,'Mo-Fr 08:00-21:30; Sa 09:00-18:00; Su 09:00-16:00'],
  [811,4156,'Mo-Fr 08:00-21:30; Sa 09:00-18:00; Su 09:00-16:00'],
  [1453,12623,'Mo-Tu,Th-Fr 08:30-12:00,13:30-21:00; We 08:30-12:00,13:30-21:30; Sa-Su 08:30-12:00,13:30-20:00']
]
function mark(w,d,code,h,schedule,width,depth,clear,offset=0){
  const b=d.b
  b.sportHall=code
  b.h=h
  d.sportHall=code
  d.tenants[0].branchHours=schedule
  const a=entranceFrame(d)
  const {post}=clearanceTools(w)
  if(clear)awning(w,a,offset-width,offset+width,0,code==='icePalace'?1.358:depth,clear,clear+.335)
  if(code==='icePalace'){
    // Pitched underside of the glazed entrance. Retain the same clearance
    // beside the door as on the straight steel awning at its base.
    const z=t=>1.266+3.866*Math.sin(t*1.571)
    for(let i=0;i<6;i++)awning(w,a,offset-15.475,offset+15.475,z(i/6),z((i+1)/6),4.063+9.787*i/6,13.943)
  }
  if(code==='dolphin')for(const u of [-1.43,5.543])post(a.at(u,.375),.328,2.813)
  if(code==='spartak')for(const s of [-1,1])post(a.at(5.708*s,1.571),.074,3.34)
  const p=[[-width,-.176],[width,-.176],[width,depth+.604],[-width,depth+.604]]
    .flatMap(([u,v])=>{const q=a.at(u+offset,v);return [q.x,q.z]})
  courtApron(w,{p,material:'stone',access:false})
}
export function sportHallSteps(w,steps){
  if(w.doors[1287]?.sportHall==='athletics')steps(w.doors[1287],1.68,2.362,5.835,.262,2,w.doors[1287])
  if(w.doors[623]?.sportHall==='spartak')steps(w.doors[623],1.956,2.554,5.221,.287,2,w.doors[623],false)
}
export function sportHalls(w,contains){
  if(!w.sites.druzhba)return []
  for(const [id,bid,i,u,...details] of changes){
    const d=w.doors[id],b=w.buildings[bid]
    const before=previousSports.find(([n])=>n===id)[1]
    if(!b||d?.b!==b||d.tenants.length!==1||Math.hypot(d.x-before[0],d.z-before[1])>.004)continue
    const t=d.tenants[0]
    if(t.name!==before[2]||t.type!==before[3])continue
    const entry=frontage(w,b,i,u)
    if(!entry)continue
    const {x,z,nx,nz}=entry,tx=+(x-nx*2.35).toFixed(3),tz=+(z-nz*2.35).toFixed(3)
    if(!contains(tx,tz,b))continue
    movePoint(w.layers.doors,d,{x,z,nx,nz,estimated:true})
    movePoint(w.layers.pois,t,{x:tx,z:tz,estimated:true,savedTill:[t.x,t.z,t.name].join('|')})
    mark(w,d,...details)
  }
  for(const [id,bid,rule] of hours){
    const d=w.doors[id]
    if(d?.b.id===bid&&d.tenants.length===1)d.tenants[0].branchHours=rule
  }
  const b=w.buildings[1212]
  if(!b||b.addr!=='улица Карла Маркса, 105А'||b.p.length!==70||b.doors.length)return []
  const list=listedBranches(w,contains,[['Ледовый дворец «Марий Эл»','sports_centre','ussIce45',[[b.id,b.addr,33,12.21]]]])
  if(list.length)mark(w,b.doors[0],'icePalace',21.46,'08:00-22:00',13.49,5.14,3.878,3.27)
  return list
}
