import {courtRows} from './sport-parking54.js'
import {courtApron} from './court-aprons.js'

// Offsets down a service aisle. Keep the gaps by play yards, gate to the
// nursery and the turning areas at the dead ends. Existing slots keep IDs.
const rows=[
  [21031,77815,1,[[12.5,8,.84]]],
  [21031,77820,1,[[9.44,1,.7]]],
  [21031,77825,1,[[6.7,3,.68]]],
  [23126,48147,-1,[[17.8,4,.79],[32.82,4,.67],[50.18,6,.82]]],
  [23215,47947,-1,[[10.6,4,.62]]],
  [23103,47952,1,[[8.5,3,.55]]],
  [23103,52028,-1,[[15.2,3,.72],[33.1,7,.64]]],
  [23103,52022,-1,[[18.25,5,.36]]],
  [23103,48838,1,[[17.1,5,.47]]],
  [20411,52032,-1,[[20.31,5,.59],[40.6,5,.56],[60.56,5,.52],[80.83,5,.5],[99.95,5,.67]]],
  [19128,47114,1,[[27.84,7,.73]]],
  // The mapped playground narrows the verge near the east bend.
  [19127,47115,1,[[12.7,7,.6],[37.6,8,.72,5.55],[66.54,8,.74,5.125]]],
  [23108,60025,1,[[10.34,4,.56],[25.7,5,.8]]]
]

export function sportParking(w){
  if(w.sites.sportParking||!w.sites.boulevardParking?.kerb)return []
  const area=w.sites.sportParking={first:w.parking.length,count:0,areas:[]}
  return courtRows(w,area,rows)
}

function apron(w,site,id,start,end,left,right,material='tar',kerbs=[]){
  const {a,dx,dz}=w.segments[id]
  const point=(u,d)=>[a.x+u*dx-d*dz,a.z+u*dz+d*dx]
  const p=[...point(start,left),...point(end,left),...point(end,right),...point(start,right)]
  site.pads.push(courtApron(w,{p,material,kerbs,access:false}))
}

function kerbBays(w,site,id,start,end,ts){
  const {a,dx,dz}=w.segments[id]
  apron(w,site,id,start,end,2.1,5.085,'tar',[2])
  // Join the existing longitudinal sidewalk at its near edge.
  const path=w.segments[72245]
  const seam=u=>{
    const x=path.a.x-a.x-u*dx,z=path.a.z-a.z-u*dz
    return (z*path.dx-x*path.dz-path.r.width*.5)/(dx*path.dx+dz*path.dz)
  }
  const point=(u,d)=>[a.x+u*dx-d*dz,a.z+u*dz+d*dx]
  const p=[...point(start,5.085),...point(end,5.085),...point(end,seam(end)),...point(start,seam(start))]
  site.pads.push(courtApron(w,{p,material:'stone'}))
  for(const u of ts){
    const x=a.x+u*dx-3.94*dz,z=a.z+u*dz+3.94*dx
    const bay={x,z,yaw:Math.atan2(dx,-dz),parallel:true,occupancy:.7}
    w.parking.push(bay)
    w.layers.parking.insert(bay,x,z)
    site.parallel++
  }
}

export function sportGround(w){
  const site=w.sites.sportParking
  if(!site||site.pads)return
  site.pads=[]
  site.parallel=0
  kerbBays(w,site,52026,1,45.46,[5.33,13.2,21.07,29.24,37.31])
  kerbBays(w,site,52028,2.71,50.05,[7.1,15.2,23.3,31.4,39.5])
}
