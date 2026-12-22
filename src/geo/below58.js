import {localFrame,clearanceTools,awning} from './civic-square.js'
import {courtApron} from './court-aprons.js'

function pad(w,f,x,z,l,d,kerbs,material='tar'){
  const p=[]
  for(const [u,v]of [[x,z],[l,z],[l,d],[x,d]]){
    const q=f.at(u,v)
    p.push(q.x,q.z)
  }
  return courtApron(w,{p,kerbs,material,access:false})
}

function portal(w,origin,angle,width,depth,top){
  const f=localFrame(origin.x,origin.z,angle),half=width*.5
  const {barrier}=clearanceTools(w)
  for(const side of [-half,half])barrier(f.at(side,.012),f.at(side,-depth),.104,top)
  barrier(f.at(-half,-depth),f.at(half,-depth),.087,top)
  awning(w,f,-half-.129,half+.129,-depth,.23,top-.24,top)
  pad(w,f,-half,.154,half,-depth)
  return {...origin,angle,width,depth,top}
}

// The public ramp and lift gate are on the ground, while the parking
// footprint itself is underground. Do not lose the old road or building
// indices. The covered stair court at Konakova 62 is modelled separately.
export function below58(w){
  if(w.sites.below58)return
  const garage=w.buildings[19236],ramp=w.buildings[28901]
  if(garage?.p[0]!==339.8||ramp?.p[0]!==-4222.5||garage.doors.length||ramp.doors.length)return
  const lane=w.segments[83173],short=w.segments[60466]
  if(lane?.a.x!==340.3||short?.b.x!==-4229.9)return
  const site=w.sites.below58={garages:[garage.id,ramp.id],pads:[]}
  const angle=Math.atan2(lane.dz,lane.dx),f=localFrame(lane.a.x,lane.a.z,angle)
  garage.openShelter=ramp.openShelter=true
  garage.below58=portal(w,{x:337.93,z:-1404.88},angle+Math.PI/2,4.846,4.74,2.77)
  ramp.below58=portal(w,{x:-4229.88,z:406.63},Math.PI*.5-.05,3.376,7.035,2.63)
  site.pads.push(pad(w,f,-2.61,-2.38,lane.len+3.26,2.38,[1,2]))
  site.pads.push(pad(w,f,-2.62,-2.38,1.27,-9.64,[2]))
}
