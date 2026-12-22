import {serviceApproaches} from './motor-links.js'
import {forecourts} from './forecourts.js'
import {dealerships} from './dealerships.js'
import {edge} from './blocks.js'
import {awning,clearanceTools,localFrame} from './civic-square.js'

// A named service can share a site with a dealership or a fuel kiosk.
// Preserve door numbers and OSM positions. A few directories give the
// address of the whole motor court, not a separate street number per box.
const addresses=[
  [1196,8566,'улица Суворова, 3'],
  [1230,8929,'улица Дружбы, 107/3'],
  [1443,12368,'улица Строителей, 90'],
  [1529,13095,'Сернурский тракт, 18В'],
  [1824,20111,'улица Палантая, 63В'],
  [2224,29902,'улица Карла Маркса, 109'],
  [2440,30464,'улица Строителей, 54к2']
]

// OSM supplies the shells and service roads, not the inner partitions.
// Opposing façade edges, offset from the first edge, clear width in metres.
// The axis is selected to leave both approaches and the cashier door free.
const washLanes=[
  [680,2500,2,6,7.264,4.628],
  [950,6068,0,-1,12.2,5.18],
  [1061,7684,1,3,4.82,5.18],
  [1376,10799,0,2,13.71,5.18],
  [1443,12368,1,3,16.96,5.18],
  [1526,13094,0,2,3.54,5.18],
  [1569,13215,2,5,16.1,5.18],
  [1675,13988,0,3,3.442,5.18],
  [1761,19439,4,6,14.61,5.18],
  [1768,19484,0,2,4.76,5.18],
  [1851,20403,6,8,2.638,4.79],
  [1989,25548,9,11,2.803,4.79],
  [2030,28935,13,15,2.824,4.728],
  [2030,28935,13,15,8.316,4.728],
  [2045,29570,3,5,4.753,5.18],
  [2440,30464,0,4,80.14,5.18],
  [7574,12848,2,0,61.99,5.164]
]

function footprint(p,a,b,box){
  const pt=[a.right.x,a.right.z]
  for(let i=(a.i+1)%(p.length/2);;i=(i+1)%(p.length/2)){
    pt.push(p[2*i],p[2*i+1])
    if(i===b.i)break
  }
  pt.push(b.left.x,b.left.z)
  return {p:pt,...box(pt)}
}
function opening(e,i,u,half){
  return {i,u,half,left:e.point(u-half),right:e.point(u+half)}
}
function registerBay(w,box,d,i,j,u,width){
  const {reserve,barrier,post}=clearanceTools(w)
  const b=d.b,h=4.2,e=edge(b.p,i)
  let frame,length,ends=[]
  const half=width*.5
  if(j>=0){
    // Intersect a strip with both façades. Non-parallel exit walls give
    // different lengths on the two sides. Collision, ceiling and exterior
    // geometry use the very same four jambs, without tesselated wall gaps.
    const back=edge(b.p,j),dir=e.nx*back.nx+e.nz*back.nz
    const a=e.point(u),v=((a.x-back.x)*e.nz-(a.z-back.z)*e.nx)/dir
    const z=back.point(v)
    length=Math.hypot(a.x-z.x,a.z-z.z)
    frame=localFrame((a.x+z.x)/2,(a.z+z.z)/2,e.angle)
    ends=[opening(e,i,u,half),opening(back,j,v,-half/dir)]
    if(!b.wash)b.groundWings=ends.map((end,n)=>footprint(b.p,end,ends[1-n],box))
    else{
      // The second portal at Libknekhta 112 replaces the right wing by
      // an outer wall and a pier. Keep all four corners of the median.
      const [a,z]=b.wash.ends
      const pier=[a.right,ends[0].left,ends[1].right,z.left].flatMap(p=>[p.x,p.z])
      b.groundWings[0]=footprint(b.p,ends[0],ends[1],box)
      b.groundWings.push({p:pier,...box(pier)})
    }
    b.h=Math.max(b.h,5.337)
    const p=ends.flatMap(t=>[t.left.x,t.left.z,t.right.x,t.right.z])
    const span={p,...box(p),base:h,h:b.h}
    w.layers.ceilings.insert(span,span.left,span.top,span.right,span.bottom,5)
  }else{
    // At Druzhby 94B two garage rows are back-to-back. Keep the blind
    // wall intact and put a freestanding wash unit by the south apron.
    const p=e.point(u,4.116)
    frame=localFrame(p.x,p.z,e.angle+Math.PI*.5)
    length=10.63
    awning(w,frame,-half-.208,half+.208,-length/2,length/2,h,5.31)
    for(const k of [-1,1]){
      const x=k*(half+.092)
      barrier(frame.at(x,-length/2),frame.at(x,length/2),.092,h)
    }
  }
  const carWash={x:frame.x,z:frame.z,yaw:frame.angle,width,length,height:h,radius:1.75}
  if(d.id===2030)post(frame.at(-half-.367,length/2+2.526),.355,1.716)
  if(d.carWash){
    d.carWashes=[d.carWash,carWash]
    b.wash.next={...carWash,ends,doorId:d.id}
    reserve(frame.at(0,-length*.5-8),frame.at(0,length*.5+8),width+1.1)
    return
  }
  d.carWash=carWash
  b.wash={...carWash,ends,doorId:d.id}
  // The two outbuildings at each Akvatoriya share a service apron
  // with the portal. They are equipment boxes rather than dwellings.
  if(d.id===1989||d.id===2045){
    for(let i=1;i<=2;i++){
      const side=w.buildings[b.id+i]
      if(side?.name!==b.name||side.doors.length)continue
      side.washUnit=d.id
      side.h=i===2&&d.id===2045?3.46:4.617
    }
  }
  if(d.id===2030){
    // Continue the eastern apron under the curved facade. A narrow
    // polygon left outside the original road otherwise grows shrubs.
    const a=frame.at(-9.46,-10.14),z=frame.at(-9.46,10.81),depth=16.78
    b.wash.aprons=[{a,z,depth}]
    reserve(a,z,depth)
  }
  const main=b.p.map((q,i)=>q-(i%2?frame.z:frame.x))
  let left=Infinity,right=-Infinity
  for(let n=0;n<main.length;n+=2){
    const u=main[n]*frame.c+main[n+1]*frame.s
    left=Math.min(left,u);right=Math.max(right,u)
  }
  const area=d.id===1989?[-24.045,11.741]:d.id===2045?[-26.274,10.614]:
    d.id===950?[-2.81,3.519]:[Math.max(-13.08,left-2.543),Math.min(15.91,right+2.598)]
  for(const k of [-1,1]){
    let depth=d.id===1675&&k>0?5.84:d.id===950?5.876:7.6
    const a=frame.at(area[0],k*(length*.5+depth*.5-.243))
    const z=frame.at(area[1],k*(length*.5+depth*.5-.243))
    reserve(a,z,depth)
    ;(b.wash.aprons??=[]).push({a,z,depth})
  }
  reserve(frame.at(0,-length*.5-8),frame.at(0,length*.5+8),width+1.1)
  w.sites.carWashes.push(d)
}

export function motorCourts(w,box,contains,motorLinks){
  w.motorBranches=dealerships(w,contains)
  w.sites.carWashes=[]
  forecourts(w,box)
  for(const [id,bid,addr] of addresses){
    const d=w.doors[id]
    if(d?.b.id!==bid||d.b.addr)continue
    d.b.addr=addr
    for(const t of d.tenants)if(!t.addr)t.addr=addr
  }
  const robo=w.doors[2030]
  if(robo?.b.id===28935){
    // Public entrance is on the drum of the waiting room, not in the
    // path of the new exit. Move the visitor, cash desk and lobby POI.
    const ring=robo.b.p.slice(0,28)
    const span={p:ring,...box(ring),base:5.315,h:7.357}
    w.layers.ceilings.insert(span,span.left,span.top,span.right,span.bottom,5)
    const e=edge(robo.b.p,9),p=e.point(e.length/2)
    clearanceTools(w).move(robo,localFrame(p.x,p.z,e.angle))
    const t=robo.tenants[0]
    const bin=w.layers.pois.at(t.x,t.z)
    if(bin.includes(t))bin.splice(bin.indexOf(t),1)
    Object.assign(t,e.point(e.length/2,-4.38))
    w.layers.pois.insert(t,t.x,t.z)
  }
  for(const [id,bid,i,j,u,width] of washLanes){
    const d=w.doors[id]
    if(d?.b.id===bid&&d.tenants.some(t=>t.type==='car_wash'))registerBay(w,box,d,i,j,u,width)
  }
  if(motorLinks)serviceApproaches(w)
}
