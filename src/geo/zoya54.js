import {courtApron} from './court-aprons.js'
import {installRetail} from './retail47.js'
import {indexNumberedHomes} from './medvedevo-homes41.js'

// A short service lane along the west entrance wall of no. 126A. Shift
// all the shared crossings together, keeping the links and segment IDs.
export const zoyaDrives=[
  [[1225,1228],3628.3,-643.3,3625.7,-643.3],
  [[1228,1595],3629,-673.7,3626.4,-673.7],
  [[1228],3629.2,-681.1,3626.6,-681.1],
  [[1228,18403],3629.4,-691.2,3626.8,-691.2],
  [[1228,18377],3630.1,-722.1,3627.5,-722.1],
  [[1228,18400],3630.4,-731.4,3627.8,-731.4]
]

export const zoyaHomes=[
  [357,'улица Зои Космодемьянской, 126',5,3,[
    [1,13.38,3380],[1,29.36,null],[1,43.4,3381],[1,60.55,3382]]],
  [353,'улица Зои Космодемьянской, 126А',5,3,[
    [2,14.68,3374],[2,32.89,3375],[2,46.68,null],[2,62.12,3376]]],
  [352,'улица Зои Космодемьянской, 128',5,3,[
    [1,17.13,3371],[1,34.28,3372],[1,49.48,null],[1,64.67,3373]]],
  [365,'улица Зои Космодемьянской, 128А',5,3,[
    [0,3.21,3404],[0,20.85,null],[0,36.29,3405],[0,53.95,3406]]],
  [2708,'улица Зои Космодемьянской, 130',5,3,[
    [1,7.72,5096],[1,19.41,null],[1,34.61,5097],
    [1,50.2,5098],[1,65.8,null],[1,83.34,5099]]],
  [2123,'улица Зои Космодемьянской, 132',9,4,[
    [1,8.49,null],[2,10.58,5081]]]
]

export function zoya54(w){
  if(!w.sites.folds53||w.sites.zoya54)return
  const first=w.doors.length
  indexNumberedHomes(w,{first,profiles:zoyaHomes},'zoya54')
  if(w.doors.length===first)return
  w.sites.zoya54={first,count:w.doors.length-first}
  // Keep the west shop sign clear of the canopy over stair three.
  const workshop=w.doors[203]
  if(workshop?.b.id===352)workshop.fasciaLimit=4.51
}

// Unmarked pull-in below the end wall of no. 128A. Keep the two
// adjoining driveways and the footway behind the row unobstructed.
export function zoyaParking(w){
  if(w.sites.zoyaParking||w.buildings[365]?.addr!==zoyaHomes[3][1])return []
  const s=w.segments[19906]
  if(s?.a.x!==3562.5||s.b.x!==3610.18)return []
  const {a,dx,dz}=s,t=26.23,d=6.67
  w.sites.zoyaParking={first:w.parking.length,count:8}
  return [[-365,a.x+t*dx-d*dz,a.z+t*dz+d*dx,Math.atan2(dz,dx),8,true,'unmarked',.82]]
}

export function ryzhikShop(w,contains){
  const out=[],b=w.buildings[352]
  if(!w.sites.zoya54||b?.suburbHome!=='zoya54'||w.sites.ryzhik54)return out
  w.sites.ryzhik54={first:w.doors.length,doors:[],earlier:[]}
  const row=[null,'ryzhik',2,5.45,[['Рыжик','07:30-21:30','convenience']]]
  installRetail(w,b,[row],contains,out,'ryzhik54',{},[])
  // Hard shoulder to the right of the steps, outside the footway.
  for(const d of w.sites.ryzhik54.doors){
    const p=[]
    for(const [u,v]of [[1.38,.009],[7.87,.009],[7.87,2.52],[7.21,3.21],[1.38,3.21]])
      p.push(d.x+d.nz*u+d.nx*v,d.z-d.nx*u+d.nz*v)
    courtApron(w,{p,material:'tar',kerbs:[2,3],access:false})
  }
  for(const t of out)Object.assign(t,{addr:b.addr,ryzhik54:true})
  return out
}
