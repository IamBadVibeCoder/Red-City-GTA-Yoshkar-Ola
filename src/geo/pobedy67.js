import {edge} from './blocks.js'
import {indexNumberedHomes} from './medvedevo-homes41.js'
import {installRetail} from './retail47.js'
import {courtApron} from './court-aprons.js'

// Five marked entrances facing the sports ground. The third one is new.
// The original four door IDs stay with the closest matching outer flights.
// Registration is relative to the wall, so the two shopfronts remain fixed.
export const victoryStairs=[
  [2,9.25,6734],[2,24.72,6735],[2,41.29,null],[2,57.91,6736],[2,73.39,6737]
]
const id=10412
function kiosk(b){
  // The building and the shop have independent south-facing entrance
  // markers 1.22 m apart. Register the south wall to the shop marker.
  const a=edge(b.p,3).point(2.81)
  return b.p.map((q,i)=>q+(i%2?245.1-a.z:-8059.51-a.x))
}
export function pobedy67(w,box,contains){
  const out=[]
  if(!w.sites.ruem66||w.sites.pobedy67)return out
  w.sites.pobedy67={first:w.doors.length,doors:[],earlier:[]}
  indexNumberedHomes(w,{first:w.doors.length,profiles:[
    [23209,'улица Победы, 11',5,3,victoryStairs]
  ]},'pobedy67')
  // The old reserve covers the entire plaza, including the two grass
  // strips between the walkway and the kerb. Reuse its hand-placed trees.
  const west=w.buildings[23209]
  if(west.suburbHome==='pobedy67'){
    const e=edge(west.p,0)
    for(const [u,h]of [[40.24,10.597],[49.19,12.031]]){
      const a=e.point(u,12.773)
      if(!w.structural(a.x,a.z,.71))
        w.sites.ruem.trees.push({...a,h,kind:2,angle:u,site:'victory67'})
    }
  }
  // The four existing devices are on one common sand patch, split
  // into two rectangles to follow the tapered edge by the car bays.
  if(w.layers.playPads&&w.sites.recreation?.[649]?.x===-8443.25){
    const road=w.segments[76016],c=road.dx,s=road.dz,ang=Math.atan2(s,c)
    for(const [t,d,width,depth]of [[10.86,-23.48,11.44,22.94],[19.675,-20.39,6.19,14.46]]){
      const x=road.a.x+t*c-d*s,z=road.a.z+t*s+d*c
      const item={x,z,c,s,ang,width,depth,style:1}
      w.layers.playPads.insert(item,x,z,x,z,Math.hypot(width,depth)*.5+1.6)
    }
    for(const p of w.sites.recreation.slice(649,653))p.area=-2
  }
  const b=w.buildings[id],d=w.doors[1293]
  if(b?.p[0]===-8048.1&&b.ruem==='shop'&&d?.b===b&&b.doors.length===1){
    const was=b.p
    b.p=kiosk(b)
    Object.assign(b,box(b.p))
    installRetail(w,b,[[1293,'lastochka',3,2.81,[['Ласточка']]]],
      contains,out,'pobedy67',{1293:[-8057.603,242.952]},[])
    if(d.pobedy67)delete d.publicWalk
    else Object.assign(b,box(was),{p:was})
  }
  return out
}

export function pobedyBays67(w){
  if(!w.sites.ruemGround66||w.sites.pobedyBays67)return []
  const site=w.sites.pobedyBays67={first:w.parking.length,count:0,groups:[],pads:[]},out=[]
  const pad=(at,material,coords,kerbs,access)=>{
    const p=coords.flatMap(([u,d])=>{const a=at(u,d);return [a.x,a.z]})
    site.pads.push(courtApron(w,{p,material,kerbs,access}))
  }
  // Rear yard outside the running track. Keep the two junctions clear.
  const id=60386,s=w.segments[id],angle=Math.atan2(s.dz,s.dx)+Math.PI
  const road=(u,d)=>({x:s.a.x+u*s.dx-d*s.dz,z:s.a.z+u*s.dz+d*s.dx})
  pad(road,'tar',[[5,-2.14],[11,-10.65],[81,-10.65],[88,-2.14]],[[1,0,39],[1,43,70]])
  for(const [t,n] of [[22.9,4],[36.32,4],[55.2,4],[72.47,4]]){
    const d=-6.93,a=road(t,d)
    out.push([-23209,a.x,a.z,angle,n,true,'unmarked',.72])
    site.groups.push({house:23209,id,t,d,n})
    site.count+=n
  }
  const front=edge(w.buildings[23209].p,2)
  // The walks into the yard are joined by one asphalt strip. End the
  // cross paths at its edge rather than drawing coplanar faces on top.
  const walk=(x,y)=>front.point(x,y)
  pad(walk,'tar',[[-3.1,2.52],[-3.14,4.14],[86.87,4.14],[86.74,2.52]],[[1,0,9],[1,15,24],[1,31,40],[1,48,56],[1,63,73],[1,80,89]])
  for(const [,u]of victoryStairs){
    const t=(front.point(u).x-s.a.x)*s.dx+(front.point(u).z-s.a.z)*s.dz
    pad(walk,'stone',[[u-1.355,0],[u-1.355,2.52],[u+1.355,2.52],[u+1.355,0]])
    const a=front.point(u-1.42,4.14),b=front.point(u+1.42,4.14),c=road(t-1.42,2),d=road(t+1.42,2)
    site.pads.push(courtApron(w,{material:'tar',p:[a.x,a.z,b.x,b.z,c.x,c.z,d.x,d.z],access:true}))
  }
  pad(walk,'stone',[[82.1,.37],[82.1,2.52],[86.74,2.52],[86.42,.37]])
  const south=edge(kiosk(w.buildings[10412]),3)
  pad(south.point,'stone',[[-.3,0],[-.3,1.96],[10.27,1.96],[10.27,0]])
  pad(south.point,'tar',[[-7.6,1.96],[-7.6,16.3],[15.4,16.74],[12,1.96]])
  return out
}

// The two older rows at Lesnaya 20 retain their coordinates and slots.
// Along the service road, the play area and the junction stay unoccupied.
export function lesnayaBays67(w){
  if(!w.sites.pobedyBays67||w.sites.lesnayaBays67)return []
  const site=w.sites.lesnayaBays67={first:w.parking.length,count:0,groups:[],pads:[]},out=[]
  for(const [id,t,d,n]of [[76016,36.89,-6.79,4],[56864,39.46,-6.34,5],[56864,27.08,6.45,9]]){
    const s=w.segments[id],angle=Math.atan2(s.dz,s.dx)+(d<0?Math.PI:0)
    out.push([-29981,s.a.x+t*s.dx-d*s.dz,s.a.z+t*s.dz+d*s.dx,angle,n,true,'concrete',.63])
    site.groups.push({house:29981,id,t,d,n})
    site.count+=n
  }
  const pad=(id,p,kerbs)=>{
    const s=w.segments[id]
    site.pads.push(courtApron(w,{p:p.flatMap(([t,d])=>[s.a.x+t*s.dx-d*s.dz,s.a.z+t*s.dz+d*s.dx]),material:'tar',kerbs}))
  }
  pad(76016,[[12,-2],[14,-9.41],[25.53,-9.41],[26.8,-11.19],[43.99,-11.19],[45.42,-2]], [1,2,3])
  pad(56864,[[11.73,-2],[13.17,-9.88],[43.8,-9.88],[47.62,-6.831],[48.17,-2]],[1,2])
  pad(56864,[[8.62,2],[10.78,10.48],[41.72,10.48],[44.69,2]], [1])
  const front=edge(w.buildings[29981].p,1)
  for(const u of [20,49]){
    const p=[[u-1.6,0],[u-1.6,4.27],[u+1.6,4.27],[u+1.6,0]].flatMap(([x,d])=>{
      const a=front.point(x,d)
      return [a.x,a.z]
    })
    site.pads.push(courtApron(w,{p,material:'stone',access:true}))
  }
  return out
}
