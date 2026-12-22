import {localFrame,clearanceTools} from './civic-square.js'

// Real ground-floor outlines. The chancel is at the east end of way
// 387154692. A short stair approaches the opposite gable under the cross.
export const parish=localFrame(-5161.15,165.6,Math.atan2(6.8,.7))
export const circus=localFrame(-5166.1,242.55,Math.atan2(17.5,1.6))
export const churchSteps={start:2.223,depth:5.577,half:2.782,count:8,height:1.248}
export const medvedStep=(x,z)=>x< -5160&&x> -5168&&z>162&&z<170
export const parishRail=[
  [-9.46,12.611,-2.974,12.611],[2.974,12.611,14.23,12.611],
  [14.23,12.611,14.23,-4.679],[14.23,-9.443,14.23,-45.14],
  [-9.46,12.611,-9.46,-5.128],[-9.46,-10.51,-9.46,-45.14]
]
export const pallets=[[-11.165,3.54,6.158,1.483,4],[12.813,3.268,5.463,1.69,3],
  [21.612,-9.434,2.24,2.384,5],[-21.87,-14.351,3.281,1.733,3]]
// OSM nodes 11093467683 (sculpture), 13898488348 (flame), 11093467695
// (tracked exhibit), 11093548107 (two-wheeled display).
export const parkMemorial=localFrame(-5215.5,188.4,Math.atan2(2.9,-16.1))
export const parkFire={x:-5218.4,z:172.3}
export const tank=localFrame(-5238.5,182.3,1.1664)
export const gun=localFrame(-5205,171.3,1.1664)

function span(b,f,u,d,r,t,base,h){
  const p=[]
  for(const [a,b] of [[-1,-1],[-1,1],[1,1],[1,-1]]){
    const q=f.at(u+a*r,d+b*t)
    p.push(q.x,q.z)
  }
  b.spans.push({p,base,h})
}

export function prepareMedvedevo(data){
  const church=data.buildings[14085],art=data.buildings[14086]
  if(church?.p[0]!==-5160.8||art?.p[0]!==-5165.3||church.doors?.length!==1)return
  Object.assign(church,{medvedevo:'church',h:6.293,levels:1,material:'brick',spans:[]})
  const {x,z,c,s}=parish
  Object.assign(church.doors[0],{x,z,nx:-s,nz:c,estimated:true,noGlass:true})
  span(church,parish,.34,-10.27,3.38,3.38,6.2,12.69)
  // The belfry is open under each brick arch.
  for(const k of [-1,1])for(const j of [-1,1])
    span(church,parish,.34+k*2.761,-10.27+j*2.761,.61,.61,12.65,18.56)
  span(church,parish,.34,-10.27,3.382,3.382,18.56,19.982)
  span(church,parish,.34,-10.27,2.529,2.529,19.982,25.024)
  span(church,parish,.34,-10.27,1.221,1.221,25.024,28.17)
  span(church,parish,.37,-31.815,7.648,7.796,6.2,12.36)
  span(church,parish,.37,-31.815,4.52,4.52,12.36,17.92)
  span(church,parish,.37,-31.815,3.088,3.088,17.92,21.144)
  Object.assign(art,{medvedevo:'school',h:4.84,material:'brick',spans:[]})
  span(art,circus,-.2,-23.32,12.581,12.581,4.8,9.78)
  span(art,circus,-.2,-23.32,8.52,8.52,9.78,13.43)
  span(art,circus,-.2,-23.32,3.08,3.08,13.43,15.95)
}

export function parkIndex(w){
  const d=w.doors[1683]
  if(d?.b.medvedevo!=='church')return
  const {reserve,post,barrier,steps}=clearanceTools(w)
  const {half,height,count,start,depth}=churchSteps
  steps(d,half,height,count,start,depth)
  reserve(parish.at(.68,13),parish.at(.68,-48),29.17)
  reserve(parish.at(0,12.9),{x:-5189.41,z:168.48},5.28)
  reserve(circus.at(0,6.5),circus.at(0,-43),40.77)
  for(const [a,b,c,e] of parishRail)barrier(parish.at(a,b),parish.at(c,e),.065,1.556)
  for(const [u,d,h,l,n] of pallets){
    barrier(circus.at(u-(h-l)*.5,d),circus.at(u+(h-l)*.5,d),l*.5,.249*n)
  }
  for(const u of [-6.678,-2.482,2.482,6.678])post(circus.at(u,.944),.536,4.885)
  for(const u of [-7.022,7.022])barrier(circus.at(u,2.931),circus.at(u,5.004),.134,2.097)
  barrier(circus.at(-7,5.004),circus.at(7,5.004),.064,2.097)
  barrier(circus.at(-7,2.157),circus.at(7,2.157),.846,.465)
  const {at}=parkMemorial
  w.sites.medPark=true
  reserve(at(0,-3.11),at(0,14.5),24.52)
  reserve(at(0,14.5),at(0,24),15.43)
  for(const side of [-1,1])barrier(at(side*3.342,-.819),at(side*10.781,-.819),.316,4.018)
  barrier(at(-1.424,0),at(1.424,0),1.473,4.86)
  barrier(at(-2.861,1.74),at(2.861,1.74),.861,.719)
  // The mapped footway crosses the flame itself. Let pedestrians fan
  // out to either side without duplicating a waypoint in the GPS graph.
  for(const s of w.layers.segments.at(parkFire.x,parkFire.z)){
    if(s.r.type!=='footway')continue
    for(const n of [s.a,s.b])if(n.x===parkFire.x&&n.z===parkFire.z)n.footIsland={radius:2.4}
  }
  post(parkFire,.613,.542)
  barrier(tank.at(-2.584,0),tank.at(2.584,0),1.687,2.197)
  barrier(gun.at(-1.453,0),gun.at(1.237,0),1.134,1.428)
  for(const a of [tank,gun]){
    reserve(a.at(-4.5,0),a.at(4.5,0),5.87)
    reserve(a.at(0,0),{x:a===tank?-5238.5:-5205,z:a===tank?167.86:154.6},2.89)
  }
  for(const side of [-1,1])for(const v of [3.723,12.648,20.722]){
    const p=at(side*(v<6?11.36:7.974),v)
    post(p,.164,4.217)
    w.sites.civicLamps.push({...p,y:3.78,square:true,medPark:true})
  }
}
