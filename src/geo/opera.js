import {localFrame,clearanceTools} from './civic-square.js'

// Centred on OSM 9761266379, where the three-door vestibule faces the
// junction of Komsomolskaya and Pushkina. Local D is out towards the street.
export const opera=localFrame(52.9,95.8,Math.atan2(-9.5,-3.8))
export const operaPorch={half:5.806,start:5.577,depth:8.544,count:7,height:1.064}
export const operaPosts=[-1.602,1.94]
export const frontSoffit=4.368
const {at}=opera

export function prepareOpera(data){
  const b=data.buildings[5348]
  if(b?.p[0]!==3.1||b?.parts?.length!==9||b?.doors?.length!==1)return
  b.opera=true
  b.operaRing=b.p
  // The mapped upper floor bridges the two corner towers. Keep it
  // overhead and follow the real ground-floor recess at the main doors.
  b.p=b.p.slice(0,16).concat([58.5,98.8,54.7,100.3,52.9,95.8,50.9,90.8,54.7,89.3],b.p.slice(16))
  b.spans=[{p:[...b.parts[8].p],base:frontSoffit,h:15.763}]
  for(const i of [1,3,4,5,6,7]){
    const q=b.parts[i]
    b.spans.push({p:q.p,base:b.h,h:q.h})
  }
  Object.assign(b.doors[0],{x:opera.x,z:opera.z,nx:-opera.s,nz:opera.c,osm:9761266379,noGlass:true})
}

export function operaIndex(w){
  const d=w.doors[851]
  if(!d?.b.opera)return
  const {reserve,post,barrier}=clearanceTools(w)
  const {half,start,depth,height,count}=operaPorch
  const {x,z,nx,nz}=d
  const s=d.stairs={x,z,nx,nz,at,half,start,depth,count,height,porch:d}
  w.sites.courtyardSteps.push(s)
  reserve(at(0,.01),at(0,21.331),23.67)
  reserve({x:9.44,z:147.138},{x:48.171,z:160.125},16.972)
  for(const u of operaPosts)barrier(at(u,3.319),at(u,3.935),.318,frontSoffit)
  for(const k of [-1,1]){
    barrier(at(k*half,4.017),at(k*half,start),.077,height+.662)
    for(let i=0;i<7;i++){
      const delta=(depth-start)/7
      barrier(at(k*half,start+i*delta),at(k*half,start+(i+1)*delta),.074,.678+height*(1-i/7))
    }
  }
  const south=localFrame(28.5,145.9,Math.atan2(6.8,18.4))
  const side={x:south.x,z:south.z,nx:-south.s,nz:south.c,at:south.at,
    half:4.618,start:1.215,depth:2.419,count:5,height:.912,porch:d}
  w.sites.courtyardSteps.push(side)
  for(const k of [-1,1])barrier(south.at(4.491*k,.041),south.at(4.491*k,2.434),.069,1.719)
  reserve(south.at(0,.01),south.at(0,4.647),11.2)
  // The advertising board is on the long side, set back from the stops.
  const e=localFrame(53.8,105.9,Math.atan2(-43.4,16.1))
  const p=e.at(-4.682,1.035)
  post(p,.137,4.712)
  const gate=w.sites.baton={x:41.4,z:157.9,angle:Math.atan2(6.8,-2.4),baton:true}
  // The actual gate is on a node shared by two short segments. Let AI
  // drivers query this position from either side while the gate is intact.
  for(const s of w.layers.segments.at(gate.x,gate.z)){
    if(s.r.type!=='service')continue
    if([s.a,s.b].some(p=>Math.hypot(p.x-gate.x,p.z-gate.z)<.031))s.barrier={x:gate.x,z:gate.z}
  }
}

// Two original dome footprints, interpolated through the same rings
// as the visible roof. Preserve the open space above the side galleries.
export function operaDome(x,y,z){
  const high=y>26
  const t=high?(y-27.9)/5:(y-15.5)/10
  if(t>1||t<0)return false
  const scale=t<.352?1-.03*t/.352:t<.695?.97-.177*(t-.352)/.343:
    t<.898?.793-.27*(t-.695)/.203:.523-.515*(t-.898)/.102
  const dx=x-(high?18.647:39.9),dz=z-(high?114.339:101.56)
  return dx*dx+dz*dz<(scale*(high?5.863:10.093)+.017)**2
}
