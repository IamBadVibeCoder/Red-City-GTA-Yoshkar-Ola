import {courtApron} from './court-aprons.js'
import {indexNumberedHomes} from './medvedevo-homes41.js'
import {edge} from './blocks.js'

const lenin='Ленинский проспект, '
export const leninEntrances60=[
  [1235,lenin+'59',5,2,[[1,9.73,4878],[1,30.58,4879],[1,49.76,4880],[1,68.62,4881]]],
  [1236,lenin+'59',5,2,[[5,5.96,null],[5,22.06,4882]],5],
  [104,lenin+'32',5,2,[[0,1.971,null],[4,4.17,null],[4,11.02,2964]]],
  [23569,lenin+'17',6,3,[[9,15.9,6767],[9,29.08,6768],[9,57.53,6769]]],
  // The door is at the corner and faces the yard, clear of the arch.
  [23570,lenin+'17',6,3,[[4,1.894,6770]],4]
]

export function leninHomes60(w){
  if(!w.sites.volkova60||!w.sites.pushkin60||w.sites.leninHomes60)return
  const first=w.doors.length
  indexNumberedHomes(w,{first,profiles:leninEntrances60},'leninHomes60')
  if(w.doors.length-first!==3)return
  const site=w.sites.leninHomes60={first,aprons:[],lots:w.sites.leninParking60}
  const strip=(id,i,x,z,X,Z,material='stone')=>{
    const e=edge(w.buildings[id].p,i)
    const p=[e.point(x,z),e.point(X,z),e.point(X,Z),e.point(x,Z)].flatMap(p=>[p.x,p.z])
    site.aprons.push(courtApron(w,{material,p}))
  }
  for(const id of [1235,1236]){
    const b=w.buildings[id]
    b.leninFinish60='aggregate'
    b.roofShape='flat'
    const rear=id===1235?1:5
    for(const p of b.porches)strip(id,rear,p.u-1.09,0,p.u+1.09,id===1235?5.56:5.87)
    strip(id,id===1235?3:1,-.28,0,id===1235?81.642:44.65,1.84)
  }
  strip(1236,2,-.28,0,14.48,2.214)
  strip(1235,1,1.263,2.687,5.54,5.93,'tar')
  strip(1235,1,14.204,2.211,28.685,5.86,'tar')
  strip(1235,1,34.48,2.211,45.39,5.86,'tar')
  strip(1235,1,54.962,2.211,64.64,5.86,'tar')
  strip(1235,1,71.105,2.211,77.467,5.86,'tar')
  for(const id of [23569,23570]){
    const b=w.buildings[id]
    Object.assign(b,{structure:'brick',year:2006,levels:5,h:17.65,leninFinish60:'gold'})
    for(const span of b.spans||[])span.h=b.h
  }
  const radio=w.doors[1950]?.tenants.find(t=>t.name.includes('Модуль'))
  if(radio&&radio.building===23569)radio.branchHours='Mo-Fr 10:00-18:30; Sa 10:00-17:00; Su off'
  strip(23569,0,-.076,0,64.011,4.291)
  strip(23569,9,.227,0,77.953,2.146)
}

export function leninParking60(w){
  if(!w.sites.volkovaParking60||w.sites.leninParking60!=null||w.buildings[1235]?.addr!==lenin+"59")return
  const e=edge(w.buildings[1235].p,1)
  w.sites.leninParking60=w.parking.length
  for(const u of [25.477,39.956,74.267]){
    const bay={...e.point(u,3.588),yaw:Math.atan2(-e.nz,-e.nx),parallel:true,occupancy:.71}
    w.parking.push(bay)
    w.layers.parking.insert(bay,bay.x,bay.z)
  }
}

// A side stair descends along the storefront. Its landing is indexed in
// exactly the same coordinates as the cut in the ground and the iron fence.
export function leninSteps60(w,steps){
  if(!w.sites.leninHomes60)return
  const d=w.doors[1950]
  if(d?.b.id!==23569||d.stairs)return
  const at=(u,v)=>({x:d.x+u*d.nz+v*d.nx,z:d.z-u*d.nx+v*d.nz})
  const half=1.332,x=1.367
  const p={...at(x,half),nx:-d.nz,nz:d.nx}
  const wall=steps(p,2.737,6.408,half,-1.944,12,d,false)
  const s=d.stairs
  const q=[wall(-half,0),wall(half,0),wall(-half,s.depth),wall(half,s.depth)]
  const X=q.map(p=>p.x),Z=q.map(p=>p.z)
  const extent=[Math.min(...X),Math.min(...Z),Math.max(...X),Math.max(...Z)]
  w.sites.moduleStair60={...p,half,extent,b:{c:p.nz,s:-p.nx},apertures:[[0,s.depth]]}
  d.cellar60=true
  function guard(u,v,U,V){
    const a=at(u,v),b=at(U,V),len=Math.hypot(U-u,V-v)
    const s={a,b,len,dx:(b.x-a.x)/len,dz:(b.z-a.z)/len}
    w.layers.fixed.insert({s,r:.063,top:1.074},a.x,a.z,b.x,b.z,4)
  }
  guard(x,0,x,2*half)
  guard(x,2*half,x-s.depth,2*half)
  const red=w.doors[1953]
  if(red?.b.id===23569&&!red.stairs){
    red.redArch60=true
    steps(red,1.08,2.924,1.784,.944,6,red,false)
  }
}
