import {courtApron} from './court-aprons.js'
import {edge} from './blocks.js'
import {movePoint} from './branches.js'
import {installRetail} from './retail47.js'
import {placeNumberedPorch} from './medvedevo-homes41.js'

// Seven numbered entrances of a single building split into three OSM
// sections. No. 2 projects into the inside corner. Keep its threshold
// clear of the return and No. 7 clear of the adjoining stair tower.
const rows=[[23580,0,[11.63]],[23578,0,[1.75,16.40,41.69]],[23579,3,[11.94,37.22,55.92]]]
export function eshkinina75(w,contains){
  if(!w.sites.kyrli74||w.sites.eshkinina75||rows.some(([id])=>{
    const b=w.buildings[id]
    return b?.addr!=='улица Эшкинина, 3'||b.levels!==9||b.porches?.length!==0
  }))return
  const site=w.sites.eshkinina75={first:w.doors.length,houses:[],doors:[]}
  for(const [id,i,places]of rows){
    const b=w.buildings[id]
    Object.assign(b,{type:'apartments',year:1979,structure:'panel',eshkinina75:true})
    for(const u of places){
      const index=w.doors.length
      placeNumberedPorch(w,b,i,u,site.doors.length+1,null,2,'eshkinina75')
      site.doors.push(w.doors[index])
    }
    site.houses.push(b)
  }
  raisedPath(w,site)
  westRamp(w,site)
  return site
}

// The low wings have separate building polygons but the same address.
// Retain the three old door and POI numbers and saved cash register keys.
const stores=[
  [1958,23578,23583,4,11.04,'consult','Mo-Fr 07:30-19:00; Sa 08:00-16:00'],
  [1959,23579,23582,1,18.61,'plus','08:00-20:00'],
  [1960,23579,23582,1,6.28,'estate','Mo-Fr 09:00-18:00']
]
export function eshkininaShops75(w,contains){
  const out=[],house=w.sites.eshkinina75
  if(!house||w.sites.eshkininaShops75||[23581,23582,23583].some(id=>w.buildings[id]?.levels!==1)||
    stores.some(([id,old])=>w.doors[id]?.b.id!==old||w.doors[id].tenants.length!==1))return out
  const site=w.sites.eshkininaShops75={doors:[],earlier:[],first:w.doors.length}
  for(const id of [23581,23582,23583]){
    const b=w.buildings[id]
    b.eshkinina75=true
    b.addr=house.houses[0].addr
    house.houses.push(b)
  }
  for(const [id,old,target,i,u,key,hours] of stores){
    const d=w.doors[id],t=d.tenants[0],b=w.buildings[target],e=edge(b.p,i)
    const p=e.point(u),place=e.point(u,-2.36)
    const origin=w.buildings[old]
    origin.doors.splice(origin.doors.indexOf(d),1)
    b.doors.push(d)
    d.b=b
    d.eshkininaShops75={i,u,key}
    movePoint(w.layers.doors,d,{...p,nx:e.nx,nz:e.nz})
    const savedTill=t.savedTill??[t.x,t.z,t.name].join('|')
    movePoint(w.layers.pois,t,{...place,savedTill,building:b.id,addr:b.addr,branchHours:hours})
    if(key==='plus')t.name='АптекаПлюс'
    site.doors.push(d)
  }
  const install=(id,rows)=>installRetail(w,w.buildings[id],rows,contains,out,'eshkininaShops75',{},[])
  install(23582,[
    [0,'wb',1,25.22,[['Wildberries','10:00-21:00','outpost']]],
    [0,'notary',1,33.63,[['Нотариус Бусыгин А. В.','Mo-Th 09:00-18:00; Fr 09:00-15:00','office']]]
  ])
  install(23581,[[0,'ozon',4,13.25,[['Ozon','09:00-22:00','outpost']]]])
  return out
}

const stairs={consult:[8,1.58,1.62],plus:[8,1.2,1.67],estate:[4,1.15,1.36],wb:[8,1.2,1.45],notary:[7,1.18,1.46],ozon:[7,1.16,1.5]}
export function eshkininaSteps75(w,steps){
  for(const d of w.sites.eshkininaShops75?.doors||[]){
    const [n,start,half]=stairs[d.eshkininaShops75.key]
    steps(d,start,start+.278*n,half,n*.147,n,d)
  }
}

// Both ends of the narrow pedestrian bore use the same tread centres.
// The central platform is split only to reuse the exterior stair index.
function raisedPath(w,site){
  const a=w.segments[15859],b=w.segments[15860]
  if(!a||!b||a.r.drive||b.r.drive||a.a.x!==1031.4||b.b.x!==1051.5)return
  const dx=b.b.x-a.a.x,dz=b.b.z-a.a.z,length=Math.hypot(dx,dz)
  const x=(a.a.x+b.b.x)*.5,z=(a.a.z+b.b.z)*.5
  const half=1.177,start=length*.5+.825,count=7,height=1.029,depth=start+.288*count
  site.flights=[]
  for(const sign of [-1,1]){
    const nx=dx/length*sign,nz=dz/length*sign
    const at=(u,v)=>({x:x+nz*u+nx*v,z:z-nx*u+nz*v})
    const flight={x,z,nx,nz,at,half,start,depth,count,height,porch:{x,z,nx,nz}}
    site.flights.push(flight)
    w.sites.courtyardSteps.push(flight)
    for(const k of [-1,1]){
      const a=at(k*(half+.111),length*.5),b=at(k*(half+.111),depth)
      const s={a,b,dx:nx,dz:nz,len:depth-length*.5}
      w.layers.fixed.insert({s,r:.107},a.x,a.z,b.x,b.z,2.1)
    }
  }
}

// The July street view shows an adjoining stair, a solid metal door and
// a ramp along the west wing. Keep the unlabelled service door unassigned.
function westRamp(w,site){
  const b=w.buildings[23582]
  if(!b||b.p[0]!==1063.9)return
  const e=edge(b.p,1),height=1.029,half=1.483
  const stair={...e.point(36.786),nx:e.nx,nz:e.nz,start:1.946,depth:3.962,half,height,count:7}
  const ramp={...e.point(36.786+half,.979),nx:e.nz,nz:-e.nx,start:.01,depth:13.717,half:.962,height,count:0}
  for(const s of [stair,ramp]){
    const {x,z,nx,nz}=s
    s.at=(u,v)=>({x:x+nz*u+nx*v,z:z-nx*u+nz*v})
    s.porch={x,z,nx,nz}
    w.sites.courtyardSteps.push(s)
    const length=s.depth-s.start
    const a=s.at(s===ramp?-s.half:s.half,s.start)
    const line={a,b:s.at(s===ramp?-s.half:s.half,s.depth),len:length,dx:nx,dz:nz}
    w.layers.fixed.insert({s:line,r:.045,thinRail:s},a.x,a.z,line.b.x,line.b.z,2.1)
  }
  site.stair=stair
  site.ramp=ramp
}

// Three cars are visible on the south side. Only the straight part of
// the kerb, beyond the junction of the arch and the through lane, is used.
export function eshkininaKerb75(w){
  const s=w.segments[41942]
  if(!w.sites.forestTale74||w.sites.eshkininaBays75||w.buildings[23582]?.p[0]!==1063.9||s?.a.x!==1070.2||s.b.z!==641.2)return
  const bays=w.sites.eshkininaBays75={first:w.parking.length,count:0,pads:[]}
  const at=(t,d)=>[s.a.x+s.dx*t-s.dz*d,s.a.z+s.dz*t+s.dx*d]
  bays.pads.push(courtApron(w,{p:[at(3.54,-2.085),at(5.54,-5.671),at(26.277,-5.671),at(28.277,-2.085)].flat()}))
  for(const t of [8.74,15.92,23.1]){
    const [x,z]=at(t,-4.119)
    const spot={x,z,yaw:Math.atan2(-s.dx,s.dz),parallel:true,occupancy:.78}
    w.parking.push(spot)
    w.layers.parking.insert(spot,x,z)
    bays.count++
  }
  // Paved approaches stop at the green strips rather than covering
  // the entire front court.
  function path(bid,i,u0,u1,v0,v1){
    const e=edge(w.buildings[bid].p,i)
    const pt=(u,v)=>{const a=e.point(u,v);return [a.x,a.z]}
    const p=[pt(u0,v0),pt(u1,v0),pt(u1,v1),pt(u0,v1)].flat()
    bays.pads.push(courtApron(w,{p,material:'stone',access:false}))
  }
  path(23582,1,1.3,53.35,0,5.377)
  path(23582,1,1.3,72.93,5.371,7.146)
  path(23582,1,68.04,73,3.575,5.4)
  path(23581,4,-2.373,1.68,1.02,6.54)
  path(23581,4,0,25.72,5.393,7.148)
  path(23581,4,11.42,15.152,.125,5.412)
  path(23583,4,9.156,12.919,.213,8.94)
}
