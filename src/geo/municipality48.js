import {indexNumberedHomes} from './medvedevo-homes41.js'
import {edge} from './blocks.js'
import {movePoint} from './branches.js'
import homes from './municipality48.json' with {type:'json'}

import courtDrives from './court-drives48.json' with {type:'json'}
export {courtDrives}

// The bends stay on the original asphalt. At a few narrow service lanes
// fit just the segment next to the steps, preserving the road for traffic.
const courtWidths=new Map([[20842,3.34],[20841,3.36],[9405,3.46],[12755,4.08],[33225,3.19],[43296,4.15]])
export function fitMunicipal(s){
  const width=courtWidths.get(s.id)
  if(width&&width<s.r.width)s.r={...s.r,width,fitted:true}
}

// The old café entrance was exactly on the eighth residential stair.
// Keep the original three records and move them to their own shopfronts.
export const earlierKirova15=[
  [987,[2508.643,-63.281,'Пятнашка','cafe']],
  [988,[2493.412,-66.236,'Ассоль','hairdresser']],
  [989,[2511.207,-51.461,'Фруктовый','convenience']]
]
const shopSpecs=[
  [1,16.58,'Звениговский','butcher','08:00-20:00'],
  [0,11.38,'Ассоль-2','hairdresser','Mo-Fr 08:00-19:00; Sa-Su 08:00-18:00'],
  [0,22.58,'Фруктовый','convenience','08:00-20:00']
]
export const renamedKirova15=earlierKirova15.slice(0,2).map(([id,[,,name,type]],i)=>
  [id,[name,shopSpecs[i][2],type,shopSpecs[i][3]]])

export function municipality48(w){
  if(!w.sites.addresses47||w.sites.municipality48)return
  const b=w.buildings[6253]
  if(b?.addr!=='улица Кирова, 15'||!earlierKirova15.every(([id,[x,z,name,type]])=>{
    const d=w.doors[id],t=d?.tenants[0]
    return d?.b===b&&t?.name===name&&t.type===type&&Math.hypot(d.x-x,d.z-z)<.004
  }))return
  // These two residential sections were separately mapped beneath the
  // parent outline, but their existing doors had no street number.
  const west=w.buildings[21026],east=w.buildings[21029],main=w.buildings[21030]
  if(west?.addr||east?.addr||main?.addr!=='улица Лобачевского, 10')return
  west.addr=east.addr=main.addr
  const first=w.doors.length
  indexNumberedHomes(w,{first,profiles:homes.profiles},'municipality48')
  if(w.doors.length===first){
    delete west.addr
    delete east.addr
    return
  }
  // Unlabelled sections of the same panel blocks at Stroiteley 36
  // and Kirova 15. The low red and white building at Kremlyovskaya
  // 26 has visible brick courses. Retain any later measured material.
  for(const id of [1101,6251,6252,6253])w.buildings[id].structure??='panel'
  w.buildings[29747].structure??='brick'
  // The address outlines include 4 and 2 separately modelled volumes.
  // Leave their original door IDs on those outlines and hide the two
  // duplicate roof slabs. The one-floor shops and higher residential
  // roofs keep their own heights, including for climbing and cameras.
  for(const id of [21030,21042]){
    const outline=w.buildings[id]
    outline.volumes=[]
    outline.wingHeights=3.7
  }
  // Let the actual outer walls reserve the parent's entrance recesses.
  for(const [id,parent,porch]of [[21029,21030,true],[21041,21042,true],[10200,21042,false]]){
    const part=w.buildings[id],shared=w.buildings[parent].doors.filter(d=>!!d.porch===porch)
    part.frontDoors=[...part.doors,...shared]
  }
  // The new lane changes which side won the old procedural estimate.
  // Indoor saves on 8 Chavayna used the midpoint of edge 41.
  const ch=edge(w.buildings[3222].p,41)
  w.doors[5171].previousPorch=ch.point(ch.length*.5,.956)
  const previous=edge(earlier635,3)
  for(let i=0;i<5;i++){
    const d=w.doors[3863+i]
    d.previousPorch=previous.point((i+.5)*previous.length/5,.956)
  }
  for(const [j,[id]] of earlierKirova15.entries()){
    const [i,u,name,type,branchHours]=shopSpecs[j]
    const d=w.doors[id],t=d.tenants[0],face=edge(b.p,i)
    movePoint(w.layers.doors,d,{...face.point(u),nx:face.nx,nz:face.nz})
    movePoint(w.layers.pois,t,{...face.point(u,-1.92),savedTill:[t.x,t.z,t.tillName??t.name].join('|')})
    Object.assign(t,{name,type,branchHours})
    d.kirova15=true
  }
  w.sites.municipality48={first,count:w.doors.length-first}
}

// The eight doorway markers and the map edge are consistently behind
// the old courtyard wall. Keep the parallel outer side unchanged.
const earlier635=[-74.1,940.1,-62.7,932.1,-131.1,835.4,-142.4,843.4]
export function gagarinaCourt(data){
  const b=data.buildings[635]
  if(b?.addr==='проспект Гагарина, 15А'&&earlier635.every((x,j)=>b.p[j]===x))
    b.p=[-72.55,939,...b.p.slice(2,6),-140.85,842.3]
}
