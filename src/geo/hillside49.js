import {edge} from './blocks.js'
import {movePoint} from './branches.js'
import {indexNumberedHomes} from './medvedevo-homes41.js'

const street='улица Героев Сталинградской Битвы, '
const leb='улица Лебедева, '
export const hillsideEntries=[
  [572,street+'11',2,2,[[4,3.55,null]]],
  [571,street+'13',2,2,[[2,2.24,null]]],
  [7870,leb+'43',5,3,[[0,4.51,null],[1,18.06,5696],[2,5.11,5697]]],
  [672,leb+'47',9,4,[[1,12.62,3939],[1,36.95,3940],[1,60.89,3941],[1,85.3,3942]]]
]
export const previousHillside=[
  [295,[3493.91,453.754,'Баня №4','sauna']],
  [259,[3414.13,521.778,'Пожарная часть №4','fire_station']]
]

export function hillside49(w,contains){
  if(!w.sites.uraeva48||w.sites.hillside49)return
  const corner=w.buildings[7870],first=w.doors.length
  if(corner?.p.length!==16||corner.parts||!hillsideEntries.every(([id,name,,,rows])=>{
    const b=w.buildings[id]
    return b?.addr===name&&b.porches.length===rows.filter(p=>p[2]!=null).length
  }))return
  // The roof returns at 43 meet the centre on two oblique walls. Keep
  // the outside perimeter, bounding box and the old IDs on their wings.
  const e=edge(corner.p,1),a=e.point(6.27),b=e.point(e.length-7.24)
  corner.p=[...corner.p.slice(0,2),a.x,a.z,b.x,b.z,...corner.p.slice(6)]
  for(const id of [571,572]){
    const b=w.buildings[id]
    Object.assign(b,{type:'apartments',structure:'brick',levels:2,h:6.93,roofShape:'hipped',surveyedPorches:1})
    if(b.plot)b.plot.home=false
    if(id===572)b.year=1959
  }
  indexNumberedHomes(w,{first,profiles:hillsideEntries},'hillside49')
  if(w.doors.length!==first+3)return
  for(const [id,addr,alt] of [[6946,'Нагорная улица, 30','46/30'],[6326,street+'57','48/57']]){
    const b=w.buildings[id]
    if(b.addr===addr&&!b.otherAddress)b.otherAddress=leb+alt
  }
  w.sites.hillside49={first}
  for(const [id,[x,z,name,type]] of previousHillside){
    const d=w.doors[id],t=d?.tenants?.[0],bath=id===295,b=d?.b
    if(b?.id!==(bath?578:476)||b.addr!==street+(bath?10:12)||t?.type!==type||
       t.name!==name||d.tenants.length!==1||Math.hypot(d.x-x,d.z-z)>.002)continue
    const front=edge(b.p,bath?1:14),u=bath?25.22:18.31
    const p=front.point(u),q=front.point(u,-2.61)
    if(!contains(q.x,q.z,b))continue
    const savedTill=[t.x,t.z,t.name].join('|')
    movePoint(w.layers.pois,t,{...q,savedTill,estimated:true})
    movePoint(w.layers.doors,d,{...p,nx:front.nx,nz:front.nz,estimated:true})
    if(!bath)continue
    Object.assign(b,{h:7.45,levels:2,structure:'brick',roofShape:'hipped',bath49:u})
    Object.assign(t,{publicBath49:true,branchHours:'Th-Fr 13:00-21:00; Sa-Su 10:00-21:00'})
    d.bath49=true
  }
}

export function bathSteps49(w,steps){
  const d=w.doors[295]
  if(!d?.bath49)return
  // Two piers at the front of the porch. The landing runs through
  // the middle, in line with the two doors and the common entry.
  const at=steps(d,2.61,3.45,2.19,.45,3,d,false)
  for(const side of [-1,1]){
    const p=at(2.435*side,2.35)
    w.layers.fixed.insert({x:p.x,z:p.z,r:.307,top:3.86},p.x,p.z,p.x,p.z,2.02)
  }
}
