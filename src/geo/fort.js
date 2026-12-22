import {localFrame,clearanceTools,awning} from './civic-square.js'

// The axes are fitted to the six building outlines along OSM way 31796587.
// Positive local depth points into the square. A narrow covered passage in
// OSM records the pedestrian path, not the clear width visible in the photos.
export const court=localFrame(647.1,-372.1,.3901)
export const west=localFrame(601.7,-391.45,-1.178)
export const east=localFrame(689.85,-356.35,1.861)
const north=localFrame(623.6,-437.9,.39661)
const south=localFrame(673.7,-313.9,-2.76226)
const main={u:0,r:2.133,sill:3.063}
const side={u:5.822,r:1.021,sill:1.647}
export const booth={u:18.97,front:10.47,half:4.29,top:3.268}

function portal(f,u,r,sill,top,front,back){
  const p=[f.at(u-r,back),f.at(u-r,front),f.at(u+r,front),f.at(u+r,back)]
  return {p:p.flatMap(p=>[p.x,p.z]),base:sill,h:top,gateway:{frame:f,u,r,sill}}
}

// Keep the outside of each curtain wall solid. Individual courtyard niches
// turn into notches of the existing footprint and get arched ceilings. No
// new street or branch of the path graph is necessary to enter a niche.
function gallery(b,frame,lo,hi,front,back,n,gate=0){
  const bays=[],spans=[],pitch=(hi-lo)/n,inner=back+.743
  const p=[frame.at(lo,back),frame.at(lo,front)]
  const gift=frame===east&&lo>0
  for(let i=0;i<n;i++){
    const u=lo+(i+.5)*pitch
    if(frame===west&&Math.abs(u)<7)continue
    if(gift&&Math.abs(u-booth.u)<booth.half+1.94){
      if(u>booth.u&&u<=booth.u+pitch){
        const l=booth.u-booth.half,r=booth.u+booth.half
        p.push(frame.at(l,front),frame.at(l,booth.front),frame.at(r,booth.front),frame.at(r,front))
      }
      continue
    }
    const r=Math.min(pitch*.341,1.81),sill=3.102-r
    const bay={u,r,sill,exhibit:i%5}
    bays.push(bay)
    p.push(frame.at(u-r,front),frame.at(u-r,inner),frame.at(u+r,inner),frame.at(u+r,front))
    spans.push(portal(frame,u,r,sill,5.032,front,inner))
  }
  p.push(frame.at(hi,front),frame.at(hi,back))
  const gates=[]
  if(gate){
    const append=({u,r,sill})=>{
      gates.push({u,r,sill})
      spans.push(portal(frame,u,r,sill,u===0?8.56:7.46,front,back))
    }
    append(main)
    if(gate===2){
      append({...side,u:-side.u})
      append(side)
    }
  }
  b.fort={role:'gallery',frame,lo,hi,front,back,inner,bays,gate,gates}
  b.p=p.flatMap(q=>[q.x,q.z])
  b.h=6.074
  b.roofHeight=.765
  if(gift){
    // OSM 9214327350 lies in a kiosk in front of the east gallery. Keep its
    // coordinates and the original door slot in the save-game ordering.
    Object.assign(b.doors[0],frame.at(booth.u,booth.front),{nx:-frame.s,nz:frame.c,estimated:true})
    b.fort.gift=true
    const cap=[frame.at(lo,front),frame.at(hi,front),frame.at(hi,back),frame.at(lo,back)]
    spans.push({p:cap.flatMap(p=>[p.x,p.z]),base:b.h=booth.top,h:6.074})
    b.roofHeight=.083
  }
  b.spans=spans
}
export function prepareFort(data){
  const rows=data.buildings
  if(rows[19576]?.p[0]!==621.3||rows[19580]?.p[0]!==677.9||rows[23797]?.name!=='Покровская часовня'||
     rows[8872]?.p.length!==40)return
  gallery(rows[19576],west,main.r,45.55,2.611,-2.606,8,1)
  gallery(rows[19577],west,-38.57,-main.r,2.611,-2.606,7)
  gallery(rows[19579],east,-41.99,-side.u-side.r,2.175,-2.185,7,2)
  gallery(rows[19580],east,side.u+side.r,41.49,2.175,-2.185,7)
  gallery(rows[19581],north,-.288,82.314,3.83,0,15)
  gallery(rows[19578],south,-.496,93.896,3.98,0,17)
  for(const [id,role,h,roof] of [[4442,'northwest',10.799,5.358],[4447,'northeast',9.9,0],
    [4451,'southwest',9.622,0],[8872,'round',11.92,5.614],[23797,'chapel',9.115,0]]){
    const b=rows[id]
    b.fort={role}
    b.h=h
    b.roofHeight=roof
  }
}

// These are positions within the photographed square, not additional OSM
// POIs. Keep historic exhibits and market stalls clear of the mapped path.
export const rows=[
  {x:-28,z:-11.9,sign:1,count:5},
  {x:23,z:-11.9,sign:1,count:4},
  {x:-18,z:5.53,sign:-1,count:4}
]
export const lawns=[[-19.75,20,14.53,24.21],[9.246,20,30.5,24.21],[32.35,20,4.316,24.21]]
export const paths=[[-9.254,20],[27.766,20]]
export const lamps=[[-38,-5.7],[-34,5.4],[-14,-5.7],[10,-5.7],[26.5,-5.7],[34,5.4],[-9.18,7.52],[27.32,7.52],[-9.18,33.4],[27.32,33.4]]
export const exhibits=[[-27.53,-39.62],[-19.27,-39.62],[6.79,-39.62],[15.045,-39.62]]
export function fortIndex(world){
  const b=world.buildings[19576]
  if(!b?.fort)return
  const {post,reserve,barrier}=clearanceTools(world),a=court.at
  const t=world.layers.pois.at(644.8,-374.7).find(p=>p.type==='castle'&&p.x===644.8)
  if(t)t.addr='Советская улица, 104'
  for(const k of [-1,1]){
    // The stone piers separating the central and side portals belong
    // above two independent through-passages in the east curtain.
    const r=(side.u-side.r-main.r)/2,x=(main.r+r)*k
    barrier(east.at(x,-2.185+r),east.at(x,2.175-r),r,7.493)
    for(const z of [-1.903,1.892])
      barrier(east.at((main.r+.285)*k,z),east.at((side.u-side.r-.285)*k,z),.285,7.493)
  }
  for(const f of [west,east]){
    awning(world,f,-3.563,3.563,-2.485,2.485,8.52,10.583)
    awning(world,f,-2.137,2.137,-2.116,2.116,10.57,14.611)
    reserve(f.at(0,f===east?-7.16:-16.181),f.at(0,6.25),15.916)
    const d=f===east?2.185:2.606
    for(const k of [-1,1])for(const j of [-1,1])
      world.sites.civicLamps.push({...f.at(k*3.08,j*(d+.493)),y:3.475,fort:true})
  }
  const tower=(id,half,low,top)=>{
    const b=world.buildings[id]
    awning(world,localFrame(b.x,b.z,.39),-half,half,-half,half,low,top)
  }
  tower(4447,4.234,9.899,12.41)
  tower(4447,3.237,12.4,15.51)
  tower(4447,1.875,15.51,20.578)
  tower(4451,2.011,9.608,15.486)
  tower(23797,2.416,9.099,13.43)
  tower(23797,.937,13.429,16.98)
  // Remove generic street trees only inside the designed parterres.
  reserve(a(-46.7,-4),a(46.1,-4),86.1)
  post(a(0,0),1.252,1.21)
  post(a(0,0),.368,4.534)
  for(const [x,z] of lamps){
    post(a(x,z),.116,3.739)
    world.sites.civicLamps.push({...a(x,z),y:3.71,fort:true})
  }
  for(const [x,z] of exhibits)barrier(a(x,z-.478),a(x,z+.692),.606,1.406)
  for(const {x,z,count} of rows){
    const r=1.062
    barrier(a(x-1.42*count+r,z),a(x+1.42*count-r,z),r,2.62)
  }
  for(const [x,z] of paths){
    for(const k of [-1,1])for(let i=-1;i<=2;i++)
      post(a(x+k*3.67,z-3.85+i*7.52),.091,1.431)
    for(const k of [-1,1])for(const d of [-7.55,0,7.55]){
      const u=x+k*2.574
      barrier(a(u,z+d-.749),a(u,z+d+.749),.338,1.044)
    }
  }
}
