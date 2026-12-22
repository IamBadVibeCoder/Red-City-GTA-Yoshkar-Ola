import {courtApron} from './court-aprons.js'

const active=w=>w.sites.kursantovDrive&&w.buildings[311]?.addr==='улица Подольских Курсантов, 6'&&
  w.buildings[310]?.addr===w.buildings[311].addr&&w.segments[11923]?.a.x===-1154.38
const point=({a,dx,dz},u,d)=>[a.x+u*dx-d*dz,a.z+u*dz+d*dx]

// The surveyed through lane runs between the two banks, roughly 4–5 m
// west of the OSM line. Move only their common corner, preserving all
// road and segment indices, the junction and the original source arrays.
export function kursantovLane(w){
  if(w.buildings[311]?.addr!=='улица Подольских Курсантов, 6'||w.buildings[1028]?.addr!=='улица Подольских Курсантов, 4А')return
  const refs=[[1627,24],[3894,0]]
  if(!refs.every(([k,i])=>w.roads[k]?.p[i]===-1149.3&&w.roads[k].p[i+1]===-2021.1))return
  for(const [k,i] of refs){
    const road=w.roads[k]
    road.p=road.p.slice()
    road.p[i]=-1154.38
    road.p[i+1]=-2021.24
  }
}

// The lane turns back after the last bay. Keeping it straight would leave
// only half a metre between the foot of stair 6 and the asphalt. Append
// the two legs after all imported roads instead of reindexing every street.
export function kursantovTurn(w,vertex){
  const first=w.segments[11923]
  if(!w.sites.frontier42||first?.a.x!==-1154.38||first.b.x!==-1150.8||
     first.r!==w.roads[1627]||first.b.links.indexOf(first)<0)return
  const {r,b:last,freight}=first
  const end=vertex(-1153.9,-2002.21),corner=vertex(-1150.12,-1994.7)
  const set=(s,a,b)=>{
    const len=Math.hypot(b.x-a.x,b.z-a.z)
    return Object.assign(s,{r,a,b,len,dx:(b.x-a.x)/len,dz:(b.z-a.z)/len,freight})
  }
  const link=(a,b)=>{
    const s=set({id:w.segments.length},a,b)
    w.segments.push(s)
    a.links.push(s)
    b.links.push(s)
    w.layers.segments.insert(s,a.x,a.z,b.x,b.z,r.width*.5)
    return s
  }
  // The shortened segment stays in its original search bounds.
  last.links.splice(last.links.indexOf(first),1)
  set(first,first.a,end)
  end.links.push(first)
  r.p.splice(26,0,end.x,end.z,corner.x,corner.z)
  w.sites.kursantovDrive={bend:link(end,corner),lane:link(corner,last)}
}

// Stair 7 rejoins 8 on the walk behind the western row of parked cars.
export function kursantovWalk(w){
  if(!active(w))return
  const d=w.buildings[310].doors.find(d=>d.porch?.stairNo===7)
  if(!d)return
  const road=w.segments[11921],depth=Math.hypot(d.porch.x-d.x,d.porch.z-d.z)
  d.measuredWalk={depth,road,path:[{x:d.x,z:d.z},{x:-1164.34,z:-2004.94},
    {x:-1164.75,z:-2018.46},{x:-1161.47,z:-2020.52}]}
}

// At the step between the two wings the panorama looks south into a
// double bank of cars. The satellite image confirms the orientation.
// Real lines are absent, so the numbers below describe usable spaces.
// More cars are present along this driveway than in the average
// district. Apply the photo estimate only on the four surveyed rows.
const banks=[[1,10.64,5,.83],[-1,10.96,4,.75]]
export function kursantovParking(w){
  if(!active(w))return []
  const s=w.segments[11923]
  return banks.map(([k,t,n,occupancy])=>[-310,...point(s,t,k*5.96),Math.atan2(k*s.dz,k*s.dx),n,true,'unmarked',occupancy])
}

export function kursantovCourt(w){
  if(!active(w))return
  const pad=(s,coords,kerbs,material='tar')=>{
    const p=[]
    for(let i=0;i<coords.length;i+=2)p.push(...point(s,coords[i],coords[i+1]))
    courtApron(w,{p,kerbs,material,access:false})
  }
  const main=w.segments[11923]
  pad(main,[2.16,2.14,18.97,2.14,18.17,8.98,2.16,8.98],[1])
  // Carry asphalt through to the cross-drive. A kerb across the
  // northern ends would cut the tyre path turning toward house 4A.
  pad(main,[2.16,-2.14,17.42,-2.14,16.9,-8.98,2.16,-8.98],[1])
  // Cars along the opposite kerb leave the western sidewalk and all
  // twelve landings free. Keep the two bends and cross-drive clear.
  for(const [id,t,n,occupancy] of [[11921,15.55,5,.63],[11924,11.38,6,.7]]){
    const s=w.segments[id],a=t-3.98,b=t+(n-1)*7.94+3.98
    pad(s,[a-1.11,-2.14,b+1.11,-2.14,b,-5.57,a,-5.57],[1,2,3])
    for(let i=0;i<n;i++){
      const [x,z]=point(s,t+i*7.94,-4.02)
      const place={x,z,yaw:Math.atan2(-s.dx,s.dz),parallel:true,occupancy}
      w.layers.parking.insert(place,x,z)
      w.parking.push(place)
    }
  }
  // Narrow paved walk directly outside stairwells 1–6, alongside the
  // service asphalt. Complete the return up to 7, behind the parked cars.
  const {lane}=w.sites.kursantovDrive,south=w.segments[11924]
  pad(south,[0,2.19,60.89,2.19,60.89,3.55,0,3.55],null,'stone')
  courtApron(w,{p:[...point(lane,.04,2.19),...point(south,0,2.19),
    ...point(south,0,3.55),...point(lane,.04,3.55)],material:'stone'})
  pad(main,[2.05,9.01,17.3,9.01,17.3,11.66,2.05,11.66],null,'stone')
}
