import {localFrame,clearanceTools,awning} from './civic-square.js'
import {edge,residential} from './blocks.js'

export const internatFrame=localFrame(5232.6,-2214.7,Math.atan2(-31.6,50.9))

const court=(u,d,yaw=0)=>{
  const p=internatFrame.at(u,d)
  return localFrame(p.x,p.z,internatFrame.angle+yaw)
}
export const shelters=[court(-36.674,13.644),court(-9.181,25.826,Math.PI*.5)]
export const arcSwing=court(-22.597,17.716)
export const rails=[
  [-47.82,10.837,-25.2,10.837],[-21.74,10.837,-6.173,10.837],
  [-48.836,12.673,-48.836,26.289],[-5.761,11.31,-5.761,20.782]
]
function internatCourt(w){
  const {post,barrier}=clearanceTools(w)
  const {at}=internatFrame
  for(const [a,b,x,z] of rails)barrier(at(a,b),at(x,z),.069,.613)
  for(const f of shelters){
    awning(w,f,-1.689,1.689,-1.49,1.49,2.127,2.674)
    for(const k of [-1,1])post(f.at(k*1.194,0),.052,2.545)
    const p={x:f.x,z:f.z,angle:f.angle}
    w.benches.push(p)
    w.layers.benches.insert(p,p.x,p.z)
  }
  for(const k of [-1,1])barrier(arcSwing.at(k*1.948,-.972),arcSwing.at(k*1.948,.972),.071,2.646)
}

// Retain the legacy six IDs and spawn coordinates for older saves.
// The current numbering across both footprints is applied in semyonovka42.
function entrance(w,b,i,u,id){
  const e=edge(b.p,i),{nx,nz}=e
  const p={...e.point(u),i,u,nx,nz,estimated:true}
  if(!id){
    if(residential(w,b,p,.956))b.porches.push(p)
    return
  }
  const d=w.doors[id]
  if(d?.b!==b||!d.porch?.estimated)return
  const bin=w.layers.doors.at(d.x,d.z),j=bin.indexOf(d)
  if(j>=0)bin.splice(j,1)
  Object.assign(d.porch,p)
  Object.assign(d,{...e.point(u,.956),nx,nz})
  w.layers.doors.insert(d,d.x,d.z)
}
export function internat(w){
  if(!w.sites.waterTower||!w.doors[6608]?.porch?.estimated)return
  const a=w.buildings[20249],b=w.buildings[23430],west=w.buildings[30589]
  Object.assign(a,{levels:5,h:16.1,internat:true})
  Object.assign(b,{addr:a.addr,levels:8,h:25.4,internat:true})
  west.internat=true
  internatCourt(w)
  entrance(w,a,5,28,6608)
  entrance(w,a,5,9,6609)
  entrance(w,a,0,43,6610)
  entrance(w,a,0,15)
  entrance(w,b,3,9)
}
