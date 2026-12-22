import {throughRoute} from '../life/railway-line.js'
import {nearest} from '../life/railway.js'
// The metre on the through service is measured from the southern cut of
// the line. OSM node, metre, game road, point and control (0 = signs only,
// 1 = warning signals and 2 = warning signals with lifting gates).
const level=[
  [388324464,3428.20593,1862,5866.8,8738,2],
  [702031879,4082.86283,65508,5545.7,8167.5,1],
  [8018633104,6553.32298,57768,4639.6,5906.9,0],
  [1445600859,12604.97977,6468,476.1,2109.1,1],
  [1433898759,16160.70341,235,-2376.6,996.9,1],
  [325971217,21835.12947,59931,-7648.8,-416.5,1],
  // Intersection derived from the centre lines. There is no tagged
  // level_crossing node here. The warning signal is for the game.
  [null,30400.63058,8277,-14259.97,-4615.78,1]
]

export function crossingIndex(world,insert){
  const crossings=world.sites.railCrossings=[]
  if(!world.borderCore)return
  const route=throughRoute(world)
  for(const [osm,raw,id,x,z,kind] of level){
    const at=route?nearest(route,{x,z}):raw
    const s=world.segments[id],{dx,dz,r}=s
    const width=r.width,index=crossings.length
    const angle=Math.atan2(dx,-dz)
    const stop=osm===325971217?10.94:kind===2?9.716:7.916
    const reach=width*.66+3.267
    const crossing={index,osm,at,x,z,kind,id,width,dx,dz,angle,stop,reach,posts:[],arms:[]}
    crossing.panels=railPanels(world,crossing)
    openKerbs(world,crossing)
    const atRoad=(t,d)=>({x:x+t*dx-d*dz,z:z+t*dz+d*dx})
    for(const dir of [-1,1]){
      const facing=angle+(dir<0?Math.PI:0)
      crossing.posts.push({...atRoad(-dir*(stop-1.91),dir*(width*.5+1.23)),angle:facing})
      if(kind===2)crossing.arms.push({
        ...atRoad(-dir*(stop-.84),0),width:width+.842,angle:facing+Math.PI,
        crossing:index,liftGate:true,osm
      })
    }
    crossings.push(crossing)
    insert({x,z,roadRail:crossing,crossing:!!osm&&kind!==2})
  }
}

// Intersect the actual rails with each half of a skewed crossing. At
// several OSM nodes the two rail tangents differ by about one degree.
// Retaining both leaves the groove centred on the physical rail head.
export function railPanels(world,q){
  const panels=[]
  const half=q.width*.5+(q.stop?.193:0)
  for(const s of world.layers.railGround.around(q.x,q.z,20)){
    if(s.platform)continue
    const x=q.x-s.a.x,z=q.z-s.a.z
    const across=q.dz*s.dx-q.dx*s.dz,along=q.dx*s.dx+q.dz*s.dz
    if(Math.abs(across)<.25)continue
    const t=(x*s.dz-z*s.dx)/across,u=(x*q.dz-z*q.dx)/across
    if(t< -(q.stop||0)||t>(q.stop||q.len)||u<-.001||u>s.len+.001)continue
    const k=1/Math.abs(across),slope=-along/across
    // At u=0 this track fragment starts halfway across the road.
    for(const dir of [-1,1]){
      if((dir*across>0?u:s.len-u)<.001)continue
      panels.push({t,k,slope,v:half*dir})
    }
  }
  return panels
}

function openKerbs(world,q){
  for(const band of q.panels){
    const {v,t,k,slope}=band,u=t+slope*v
    const x=q.x+u*q.dx-v*q.dz,z=q.z+u*q.dz+v*q.dx
    const margin=2.27*k+.21
    for(const s of world.layers.segments.around(x,z,margin)){
      if(!s.r.drive||Math.abs(q.dx*s.dx+q.dz*s.dz)<.84)continue
      const a=x-s.a.x,b=z-s.a.z
      const depth=b*s.dx-a*s.dz,d=a*s.dx+b*s.dz
      if(Math.abs(Math.abs(depth)-s.r.width*.5)>1.24||d< -margin||d>s.len+margin)continue
      ;(s.kerbAccess??=[]).push([Math.sign(depth),d-margin,d+margin])
    }
  }
}
