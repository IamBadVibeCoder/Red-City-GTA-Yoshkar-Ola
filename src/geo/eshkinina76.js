import {edge} from './blocks.js'
import {movePoint} from './branches.js'
import {placeNumberedPorch} from './medvedevo-homes41.js'
import {lay} from './walk.js'
import {courtApron} from './court-aprons.js'
import {installRetail} from './retail47.js'

// The actual notice board above the south stairs lists offices 20–33.
// Only named offices with a corresponding current address are included.
const north=[
  ['Индиго','Mo-Fr 09:00-19:00; Sa-Su 09:00-17:00','hairdresser'],
  ['Ремонт обуви','Mo-Fr 09:00-18:00','shoe_repair']
]
const south=[
  ['Триест',null,'construction_company',21],
  ['Единый центр недвижимости','Mo-Fr 09:00-18:00','estate_agent',22],
  ['Ювелирная мастерская','Mo-Fr 09:00-12:00,13:00-18:00','jewelry',23],
  ['Ami','Mo-Sa 10:00-17:00','furniture',25],
  ['Супер звезда',null,'beauty',30],
  ['Hair Room',null,'hairdresser',31]
]
const west=[
  ['Ozon','09:00-22:00'],
  ['Кабинет подологии Дудиновой О. Д.','08:30-12:00,13:00-20:00','beauty',4],
  ['Бали','09:00-21:00','beauty'],
  ['Гладкое место','10:00-21:00','beauty',4],
  ['Совкомбанк страхование жизни','Mo-Fr 09:00-18:00','insurance',9]
]
const mail=[
  ['Почтовое отделение №33','Mo-Fr 10:00-13:00,14:00-18:00; Sa 10:00-14:00'],
  ['Wildberries','Mo-Fr 10:00-18:00; Sa 10:00-14:00','outpost'],
  ['Ozon','09:00-20:00','outpost']
]
const magnit=[
  ['Магнит','08:00-22:30'],['Максавит','08:00-21:00'],
  ['Молния','Mo-Fr 09:00-19:00; Sa-Su 09:00-18:00','electronics'],
  ['Все для вас','10:00-19:00','copyshop'],
  ['Магазин игрушек','10:00-19:00','toys'],
  ['Ремонт одежды','Mo-Fr 10:30-16:00','tailor']
]

// The vet's address is inside a 2.3 m wide pedestrian passage. The
// usual clearance check beyond 2.966 m would reach the opposite wall.
function covered(w,b,i,u){
  const e=edge(b.p,i)
  // Exit diagonally towards the west opening. Two metres straight
  // out of the doorway would push the player into the far wall.
  // Keep 35 cm of lateral play at the first approach point as well.
  const nx=(e.nx*Math.sqrt(3)+e.nz)*.5,nz=(e.nz*Math.sqrt(3)-e.nx)*.5
  const d={id:w.doors.length,...e.point(u),nx,nz,b,tenants:[],estimated:true}
  for(const v of [.689,1.12,1.51]){
    const p=e.point(u,v)
    if(w.blocked(p.x,p.z,.514))return
  }
  return lay(w,d)?d:null
}

export function eshkinina76(w,contains){
  const out=[]
  if(!w.sites.eshkininaShops75||!w.sites.orayaEast75||w.sites.eshkinina76)return out
  const site=w.sites.eshkinina76={first:w.doors.length,earlier:[],doors:[],gates:{}}
  function entry(id,key,i,u,tenants,existing=0,front){
    const b=w.buildings[id]
    if(existing&&key!=='west'&&key!=='voshod'&&key!=='gallery'){
      const d=w.doors[existing],e=edge(b.p,i)
      movePoint(w.layers.doors,d,{...e.point(u),nx:e.nx,nz:e.nz})
    }
    installRetail(w,b,[[existing,key,i,u,tenants]],contains,out,'eshkinina76',{},[],front)
    const d=b.doors.find(d=>d.eshkinina76?.key===key)
    if(!d)return
    site.gates[key]=d
    for(const t of d.tenants){
      const number=tenants.find(r=>r[0]===t.name)?.[3]
      if(number)t.unit76=number
    }
  }
  entry(23579,'indigo',0,11.7,north)
  entry(23581,'south',5,8.94,south)
  entry(23581,'west',4,13.25,west,w.sites.eshkininaShops75.doors.find(d=>d.eshkininaShops75?.key==='ozon').id)
  const addr='улица Эшкинина, 6'
  if(w.buildings[23571]?.addr!==addr||w.buildings[23572]?.addr!==addr||
    w.doors[1954]?.b.id!==23574||w.doors[1955]?.b.id!==23574||
    w.doors[1956]?.b.id!==23575||w.doors[1957]?.b.id!==23575||!w.doors[7728]?.shop41)return out
  site.homes=[]
  for(const id of [23571,23572,23573]){
    const b=w.buildings[id]
    Object.assign(b,{year:1978,structure:'panel',eshkininaHome76:true})
  }
  // Place the fifth threshold on the exposed wall, clear of the
  // perpendicular wing which covers the last seven metres of the return.
  for(const [id,i,places]of [[23571,6,[[6771,13.65],[6772,38.95],[6773,64.23]]],
    [23572,5,[[6774,9.33],[null,29.67]]]]){
    const b=w.buildings[id]
    for(const [key,u]of places){
      const index=key??w.doors.length
      placeNumberedPorch(w,b,i,u,site.homes.length+1,key,2,'eshkininaHome76')
      site.homes.push(w.doors[index])
    }
  }
  for(const id of [23574,23575]){
    const b=w.buildings[id]
    b.addr=addr
    b.eshkininaFront76=true
  }
  entry(23574,'voshod',4,10.664,[['Восход-Мари','Mo-Fr 09:00-19:00; Sa 09:00-17:00; Su 10:00-17:00']],1954)
  entry(23574,'post',4,35.35,mail,1955)
  entry(23574,'konica',4,48.26,[['Konica','Mo-Fr 10:00-18:30','photo']])
  entry(23574,'kb',3,3.54,[['Красное&Белое','09:00-22:05','alcohol']])
  entry(23571,'vet',0,9.74,[['Лохматые лапы','09:00-18:00','veterinary']],0,covered)
  entry(23575,'magnit',2,35.56,magnit,1956)
  entry(23575,'cosmetic',2,16.64,[['М.Косметик'],['Детская одежда','Mo-Fr 10:00-18:30','clothes']],1957)
  entry(23575,'gallery',2,33.3,[['М.Косметик']],7728)
  const main=w.doors[1957]
  main.exitLabel='К арочному козырьку'
  main.tenants[0].eshkinina76='cosmetic'
  return out
}

export function eshkininaStairs76(w,steps){
  const doors=w.sites.eshkinina76?.gates
  if(!doors)return
  if(doors.indigo)steps(doors.indigo,1.103,2.833,1.224,.912,6,doors.indigo)
  if(doors.vet)underpass(w,steps)
  if(doors.post)steps(doors.post,1.413,3.655,2.184,1.141,8,doors.post)
  if(doors.voshod)steps(doors.voshod,1.292,3.414,1.642,1.14,8,doors.voshod)
  if(doors.konica)steps(doors.konica,1.265,3.195,2.184,1.022,7,doors.konica)
  if(doors.kb)steps(doors.kb,1.534,3.102,1.526,.834,6,doors.kb)
  if(doors.cosmetic)steps(doors.cosmetic,1.334,3.456,1.765,1.174,8,doors.cosmetic)
  // Two leaves of the same stair, each with a separate activation axis.
  if(doors.magnit&&doors.gallery){
    const a=doors.magnit,b=doors.gallery
    steps({x:(a.x+b.x)*.5,z:(a.z+b.z)*.5,nx:a.nx,nz:a.nz},1.26,3.214,2.471,1.023,7,a)
    a.stairs.approach=1.13
    b.stairs={...a.stairs,approach:-1.13}
  }
  if(doors.south)steps(doors.south,1.388,3.664,2.631,1.187,8,doors.south)
}

export function eshkininaParking76(w){
  if(!w.sites.eshkininaBays75||w.sites.eshkininaParking76)return
  const s=w.segments[23609]
  if(!s||s.a.x!==1023||s.b.z!==624.4)return
  const bays=w.sites.eshkininaParking76={first:w.parking.length,count:0,pads:[]}
  const at=(t,d)=>[s.a.x+s.dx*t-s.dz*d,s.a.z+s.dz*t+s.dx*d]
  // Parallel bays along the kerb facing the western office stairs.
  bays.pads.push(courtApron(w,{p:[at(10.1,2.1),at(12.1,5.67),at(40.1,5.67),at(42.1,2.1)].flat()}))
  for(const t of [15.3,22.5,29.7,36.9]){
    const [x,z]=at(t,4.119)
    const spot={x,z,yaw:Math.atan2(s.dx,-s.dz),parallel:true,occupancy:.69}
    w.parking.push(spot)
    w.layers.parking.insert(spot,x,z)
    bays.count++
  }
}

// Two footway runs share a raised landing. The marked steps at both
// ends belong to the pedestrian route, outside the adjacent service lane.
function underpass(w,steps){
  const first=w.segments[15886],last=w.segments[15887]
  if(first?.a.x!==1102.7||last?.b.x!==1124.7||first.r.drive||last.r.drive)return
  const dx=last.b.x-first.a.x,dz=last.b.z-first.a.z,length=Math.hypot(dx,dz)
  const x=(last.b.x+first.a.x)*.5,z=(last.b.z+first.a.z)*.5
  const site=w.sites.eshkinina76,high=1.022
  site.flights=[]
  for(const k of [-1,1]){
    const nx=k*dx/length,nz=k*dz/length,half=1.184
    const start=length*.5+(k<0?1.265:-.731),end=start+1.93
    const p={x,z,nx,nz}
    steps(p,start,end,half,high,7,p,false)
    const s=p.stairs
    site.flights.push(s)
    for(const side of [-1,1]){
      const a=s.at(side*half,start),b=s.at(side*half,end)
      const span={a,b,len:end-start,dx:nx,dz:nz}
      w.layers.fixed.insert({s:span,r:.05,thinRail:s},a.x,a.z,b.x,b.z,3.8)
    }
  }
  // The door beneath the rental notice has a landing and no operating
  // tenant. It is not marked as a shop or as an entry to the gallery.
  const e=edge(w.buildings[23575].p,2)
  const p={...e.point(5.96),nx:e.nx,nz:e.nz}
  steps(p,1.282,3.212,1.576,high,7,p)
  site.vacant=p
}
