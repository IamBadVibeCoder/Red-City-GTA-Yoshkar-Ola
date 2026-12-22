import {courtApron} from './court-aprons.js'

// Proletarskaya 44. The interior nodes belong only to this loop. With the old
// alignment a car clipped stair 5 and the north return pinched garage 46. Keep all original route indices.
export function proletarskayaLoop(w,frontier){
  const lane=w.roads[828],p=lane?.p
  if(!frontier||w.buildings[45]?.addr!=='Пролетарская улица, 44'||
      p?.length!==10||p[2]!==-89||p[3]!==-1425.8||p[4]!==-76.2||p[5]!==-1457||p[6]!==-61.4||p[7]!==-1461.2)return
  lane.width=3.88
  lane.p=[p[0],p[1],-85.12,-1424.53,-73.75,-1456.16,-60.31,-1464.33,...p.slice(8)]
}

const point=({a,dx,dz},u,d)=>[a.x+u*dx-d*dz,a.z+u*dz+d*dx]
const ready=w=>w.segments[6386]?.a.x===-85.12&&w.sites.frontier42
export function oldYardParking(w){
  if(!ready(w))return []
  const s=w.segments[24471]
  w.sites.oldYards46={firstParking:w.parking.length}
  return [[-954,...point(s,8.35,5.36),Math.atan2(s.dz,s.dx),2,true,'unmarked',.82]]
}

export function oldYardGround(w){
  if(!ready(w))return
  const pad=(s,coords,kerbs,material='tar')=>{
    const p=[]
    for(let i=0;i<coords.length;i+=2)p.push(...point(s,coords[i],coords[i+1]))
    const surface=courtApron(w,{p,kerbs,material,access:false})
    if(surface&&s.id===24470)surface.kerbColors=[0x468966,0xd4ae50]
  }
  function bays(id,start,n,d,occupancy){
    const s=w.segments[id],a=start-3.85,b=start+(n-1)*7.94+3.85
    const inside=Math.sign(d)*(s.r.width*.5-.11),outside=d+Math.sign(d)*1.53
    pad(s,[a-1,inside,b+1,inside,b,outside,a,outside],id===24470?[[1,.74,3.54],2,3]:[1,2,3])
    for(let i=0;i<n;i++){
      const [x,z]=point(s,start+i*7.94,d)
      const place={x,z,yaw:Math.atan2(s.dx*Math.sign(d),-s.dz*Math.sign(d)),parallel:true,occupancy}
      w.layers.parking.insert(place,x,z)
      w.parking.push(place)
    }
  }
  bays(6386,7.92,3,3.83,.77)
  bays(24470,8.65,1,-4.01,.92)
  w.sites.oldYards46.count=w.parking.length-w.sites.oldYards46.firstParking
  // Two unmarked bays between the two north-west entrance paths.
  pad(w.segments[24471],[4.12,2.14,12.41,2.14,11.74,7.99,4.76,7.99],[1,2,[3,0,4.03]])
}
