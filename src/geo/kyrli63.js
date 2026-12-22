import {edge} from './blocks.js'
import {courtApron} from './court-aprons.js'
import {listedBranches} from './branches.js'

// From south to north on the walkway between the service lanes. The bakery
// opens on the return facing the street, clear of the pedestrian corner.
const addresses=[
  ['Сияй','florist',0,9.33,'flower','08:00-20:00'],
  ['Медведевское','alcohol',0,14.55,'kyrli','10:00-22:00'],
  ['Шокта','dairy',0,19.01,'milk','Mo-Fr 09:00-19:00; Sa-Su 09:00-17:00'],
  ['Настоящая пекарня','bakery',3,6.21,'bread','07:00-21:00']
]
export function kyrli63(w,box,contains){
  if(!w.sites.taps63||w.sites.kyrli63)return []
  const p=[-3130.89,-842.432,-3132.27,-863.6,-3140.571,-863.059,-3139.191,-841.891]
  const b={id:w.buildings.length,p,...box(p),addr:'улица Йывана Кырли, 19А',estimated:true,h:4.85,
    type:'retail',levels:1,doors:[],porches:[],roofShape:'flat',kyrli63:true,taps63:true}
  w.buildings.push(b)
  w.layers.buildings.insert(b,b.left,b.top,b.right,b.bottom,5)
  const first=w.doors.length,list=[]
  for(const [name,type,i,u,key,hours]of addresses){
    const [t]=listedBranches(w,contains,[[name,type,'kyrli63',[[b.id,b.addr,i,u]]]])
    if(!t)continue
    t.branchHours=hours
    const d=w.doors.at(-1)
    d.tap63={i,u,key,count:0}
    w.sites.taps63.stores.push(d)
    list.push(t)
  }
  const e=edge(p,0)
  // One level tiled apron for all four units, continuing to the east-west
  // public footway. Keep a grass verge on both sides of the short link.
  const stations=[[0,0],[e.length,0],[e.length,4.35],[-4.8,4.89],
    [-4.8,3.54],[-11.59,3.54],[-11.59,.48],[-4.8,.48],[-4.8,-8.32],[0,-8.32]]
  const points=stations.flatMap(([u,v])=>{const q=e.point(u,v);return [q.x,q.z]})
  const apron=courtApron(w,{p:points,material:'stone',access:false})
  w.sites.kyrli63={first,count:w.doors.length-first,building:b.id,apron}
  return list
}

// The original centre line grazed the back wall of 19Б. Shift both ends
// together to the open strip between that wall and the garages behind it.
export const kyrliLane=[
  [[3904,4497],-3222.8,-858.1,-3222.99,-860.83],
  [[4497,12180],-3145.2,-863.2,-3145.39,-865.93]
]
