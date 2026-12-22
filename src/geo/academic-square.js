import {localFrame,clearanceTools,entranceFrame} from './civic-square.js'

// The front edge of the colonnade is the X axis. Positive depth faces
// Leninsky Prospekt. Dimensions are metres in the local OSM projection.
export const square=localFrame(85.1,281.45,Math.atan2(13.3,35))
export const plazaPoint=square.at
export const courtLocal=(x,z)=>({u:(x-square.x)*square.c+(z-square.z)*square.s,
  d:(z-square.z)*square.c-(x-square.x)*square.s})
const {at}=square
export const artsSteps={left:-18.477,right:18.568,back:-12.696,front:.068,half:13.12,
  first:6.38,inner:16.52,outer:20.206,h:1.381,base:.472,n:9,m:3}
export const shketanColumns=[]
const top=artsSteps.h+artsSteps.base
export const byAcademicStairs=(x,z)=>x>49&&x<116&&z>250&&z<319||
  x>119&&x<130&&z>350&&z<365||x> -52&&x< -38&&z>313&&z<328
export const statue=localFrame(28.1,313,square.angle)
const paste=(door,x,z,angle)=>{
  Object.assign(door,{x,z,nx:-Math.sin(angle),nz:Math.cos(angle),noGlass:true})
}
const columns=[
  [-16.04,-2.58],[-11.335,-2.572],[-6.84,-2.58],[-2.63,-2.62],
  [2.47,-2.465],[7.17,-2.435],[11.68,-2.435],[16.32,-2.49],
  [-16.11,-6.852],[16.24,-6.58],[-16.41,-11.124],[16.438,-11.116]
]
for(const [i,[u,d]] of columns.entries())shketanColumns.push({u,d,square:i>9})

export function prepareAcademic(data){
  const [hall,mar,vol]=[3,29787,29740].map(k=>data.buildings[k])
  if(hall?.p[0]!==102.6||hall?.parts?.length!==14||
    mar?.p[0]!==-47||mar?.parts?.length!==5||vol?.parts?.length!==5)return
  // The roof polygon and columns were previously treated as solid from
  // ground to roof. Keep the outside roofline but expose the entire portico.
  hall.academic='hall'
  hall.p=[...hall.parts[12].p]
  hall.h=18.41
  hall.roofHeight=5.94
  hall.spans=[{p:[...hall.parts[13].p],base:15.849,h:18.41}]
  paste(hall.doors[0],89.1,269.4,square.angle) // OSM 9681110426
  mar.academic='mar'
  mar.p=mar.p.slice(0,10).concat([-43.8,318],mar.p.slice(34))
  mar.h=14.61
  mar.spans=[{p:[...mar.parts[2].p],base:3.475,h:4.08}]
  paste(mar.doors[0],-43.8,318,Math.atan2(1.5,4.7)) // OSM 9761194992
  vol.academic='vol'
  vol.h=19.68
  paste(vol.doors[0],124.5,358,Math.atan2(72.7,-30.3)) // OSM 9508294838
}

// Coordinates are the centres of planted strips, away from the mapped
// footways and the two public approaches. Irregular heights break the rows.
export const squareTrees=[]
function row(a,b,d,n,h,k=3){
  for(let i=0;i<n;i++){
    const u=a+i*(b-a)/(n-1),angle=u*.437+Math.sin(d*i)
    squareTrees.push({...at(u,d+.15*Math.sin(angle)),kind:k,h:h+Math.sin(angle)*1.71,angle})
  }
}
row(-38.77,-15.58,28.687,5,11.8)
row(10.17,27.56,28.62,4,11.1)
row(-33.98,-15.78,49.34,4,10.64)
row(12.81,28.911,49.474,4,11.721)
row(-41.22,-37.52,19.234,2,6.53)
row(18.86,27.37,18.963,3,7.383)
for(const [u,d,h] of [[-21,4.651,13.43],[-21.45,-1.472,11.771],[-21.57,-7.521,12.51],
  [35.545,30.639,9.584],[36.15,41.544,9.16],[35.981,51.529,9.65],
  [-89.233,79.419,8.885],[-98.78,83.76,10.36],[-119.436,72.162,8.752],
  [-129.633,69.511,10.044],[-145.262,64.301,10.733],[-138.053,74.516,10.333]]){
  squareTrees.push({...at(u,d),kind:u< -60?1:3,h,angle:h*1.521})
}
export const squarePosts=[[-14.658,11.44],[14.497,11.44],[-15.46,22.386],[12.67,22.389],
  [-12.241,54.64],[9.83,54.671],[-31.88,54.391],[29.282,55.291],
  [-52.48,79.667],[43.903,84.828],[-29.112,109.084],[26.164,109.465],
  [-76.193,90.71],[-92.707,89.433],[-117.64,89.121],[-138.459,87.545]]
export const squareWalls=[[-17.13,-13.12], [13.12,17.13]]
export const stalls=[[-15.761,5.671],[15.521,5.671]]
export const squareSeats=[[-27.19,54.429],[-19.171,54.479],[15.751,54.668],[23.15,54.754],
  [-45.638,54.116],[-82.81,89.627],[-113.22,89.821],[-129.218,87.545]]
export const flowerBeds=[[-31.001,27.398,7.997],[-20.46,27.419,6.316],[17.866,27.3,11.738],
  [-28.31,52.396,8.83],[-18.246,52.421,7.61],[14.633,52.421,6.845],[23.741,52.421,7.95]]
function step(world,door,frame,half,start,depth,count,height,base=0){
  const s={x:frame.x,z:frame.z,nx:-frame.s,nz:frame.c,at:frame.at,half,start,depth,count,height,base,porch:true}
  world.sites.courtyardSteps.push(s)
  if(door)door.stairs=s
  return s
}

function theatre(world,door,tools){
  const {post,barrier,reserve}=tools,{half,first,back,front,h,base,n,m,inner,outer}=artsSteps
  // Two flights, one terrace. Only the upper door has a room interaction.
  // Its required ground is the sum of both rises.
  const center=at(0,back),upper=localFrame(center.x,center.z,square.angle)
  const stair=step(world,null,upper,half,front-back,first-back,n,h,base)
  door.stairs={...stair,height:top}
  for(const k of [-1,1]){
    const f=at(15.91*k,back)
    step(world,null,localFrame(f.x,f.z,square.angle),2.79,-back+.067,-back+.071,1,top)
    barrier(at(18.637*k,back),at(18.637*k,front),.139,top+.276)
    barrier(at(half*k,front),at(half*k,first),.107,top+.183)
    barrier(at(half*k,first),at(half*k,outer-.121),.138,base+.213)
    barrier(at(half*k,front),at(18.63*k,front),.115,top+.182)
  }
  step(world,null,square,half,inner,outer,m,base)
  for(const c of shketanColumns)post(at(c.u,c.d),c.square?1.449:1.121,16.137)
  reserve(at(-19.274,4.633),at(19.412,4.633),39.176)
  for(const [u,d] of stalls)barrier(at(u-1.071,d),at(u+1.071,d),.463,4.085)
}
export function academicIndex(w){
  if(w.buildings[3]?.academic!=='hall')return
  const tools=clearanceTools(w),{post,reserve,barrier}=tools
  theatre(w,w.doors[3],tools)
  const mari=w.doors[2134],mar=entranceFrame(mari)
  step(w,mari,mar,2.733,3.674,5.198,4,.603)
  for(const k of [-1,1]){
    post(mar.at(k*3.761,3.142),.537,3.575)
    barrier(mar.at(k*2.731,.077),mar.at(k*2.731,5.151),.067,.819)
  }
  reserve(mar.at(0,.01),mar.at(0,11.331),14.719)
  const pst=w.doors[2097],vol=entranceFrame(pst)
  step(w,pst,vol,7.143,1.787,2.52,2,.237)
  for(const k of [-1,1]){
    barrier(vol.at(k*7.143,.077),vol.at(k*7.143,2.422),.053,.277)
  }
  reserve(vol.at(0,.038),vol.at(0,6.25),16.718)
  // Trees and flower beds are low. Keep the gaps between planted areas
  // and the broad paved space clear for passers-by and parked vehicles.
  reserve(at(-59.71,80.994),at(47.29,80.994),55.225)
  reserve(at(-47.811,36.001),at(42.647,36.001),40.321)
  reserve(at(-141.222,89.26),at(-72.02,89.26),7.262)
  for(const [u,d] of squarePosts){
    const p=at(u,d)
    post(p,.164,5.231)
    w.sites.civicLamps.push({...p,y:4.68,academic:true})
  }
  for(const [u,d] of squareSeats){
    const p={...at(u,d),angle:square.angle}
    w.benches.push(p)
    w.layers.benches.insert(p,p.x,p.z)
  }
  for(const k of [-1,1]){
    barrier(statue.at(-2.01,k*1.939),statue.at(2.01,k*1.939),.186,1.021)
    barrier(statue.at(k*2.004,-1.921),statue.at(k*2.004,1.921),.186,1.021)
  }
  post({x:statue.x,z:statue.z},1.727,8.91)
  post({x:131,z:261.7},.531,2.669)
  post({x:-48.2,z:331.6},.581,2.875)
  w.sites.academic={trees:squareTrees,fence:chains()}
}

// The OSM chains on the north (1529967714) and south (1529967718)
// borders also carry pedestrian centre lines. Put the ironwork just
// inside the paved rectangle. Keep the two paths and the entrances open.
function chains(){
  const posts=[],panels=[]
  const row=points=>{
    let last
    for(const [u,d] of points){
      const end=at(u,d),a=last
      const count=a?Math.max(1,Math.round(Math.hypot(end.x-a.x,end.z-a.z)/2.365)):1
      for(let j=1;j<=count;j++){
        const next=a?{x:a.x+(end.x-a.x)*j/count,z:a.z+(end.z-a.z)*j/count}:end
        next.links=[]
        posts.push(next)
        if(last){
          const x=(last.x+next.x)*.5,z=(last.z+next.z)*.5
          const id='chain_'+Math.round(x*10)+'_'+Math.round(z*10)
          const dx=next.x-last.x,dz=next.z-last.z
          last.links.push(id)
          next.links.push(id)
          panels.push({x,z,id,width:Math.hypot(dx,dz),angle:Math.atan2(dz,dx)})
        }
        last=next
      }
    }
  }
  row([[-52.06,61.027],[-37.11,61.238]])
  row([[-34.21,61.302],[-12.467,61.604]])
  row([[7.905,61.93],[23.595,62.199]])
  row([[43.52,109.64],[28.487,109.626]])
  row([[23.413,109.638],[.176,109.595]])
  row([[-3.091,109.593],[-26.917,109.576]])
  row([[-31.165,109.573],[-37.116,109.537],[-43.342,107.812],[-47.014,105.89],
    [-51.88,100.96],[-55.307,94.313],[-56.509,89.924]])
  return {posts,panels}
}
