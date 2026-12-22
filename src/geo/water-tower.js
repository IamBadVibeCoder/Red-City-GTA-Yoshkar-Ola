import {localFrame,clearanceTools,awning} from './civic-square.js'

// The anchor is OSM way 431598824. U points towards Sovetskaya Street,
// D towards Internatskaya. Measurements follow the city's sheet 24/2026.
// The stage had moved to one side of the tower by the October opening.
export const park=localFrame(5205.1,-2295.6,-.563)
const {at}=park
const frame=(u,d,angle=0)=>{const p=at(u,d);return localFrame(p.x,p.z,park.angle+angle)}
export const stage=frame(2.831,-8.496,-Math.PI/2+.065)
export const deck={half:4.953,height:.946,depth:3.935}
const access=stage.at(deck.half,2.185)
export const stageSteps=localFrame(access.x,access.z,stage.angle-Math.PI/2)
export const stageStairs={half:1.027,height:deck.height,depth:2.302,count:6,start:.038}
export const nearStage=(x,z)=>x>5193&&x<5214&&z< -2296&&z> -2316
export const treeCircle=[24.55,11.488]
export const towerSeats=[
  [15.62,-6.847,1.74],[15.979,-3.542,1.709],[15.933,-.433,1.613],
  [34.423,2.611,1.95],[20.663,17.274,3.015],[9.071,16.527,3.317],
  [-3.338,19.249,-2.613],[-8.331,19.141,2.913],[-11.213,24.512,1.44],
  [-30.773,11.903,-1.23],[-22.091,-13.14,-.452],[42.62,-23.694,0]
]
export const squareLamps=[
  [73.781,-19.236],[55.371,-9.938],[39.184,-2.547],[17.71,7.292],[.137,12.549],
  [-12.243,18.271],[-23.03,34.41],[-36.608,8.059],[-34.34,-10.841],[-15.17,-22.424],
  [4.67,-23.23],[20.66,-24.619],[43.86,-23.774],[61.286,-25.359],[67.731,-2.183],
  [56.94,15.133],[33.43,27.017],[11.81,28.024],[-4.791,32.965]
]
export const athletics=frame(-25.353,-.411,.351)
export const roundBench=frame(...treeCircle)
export const slides=[frame(12,9.34,.182),frame(14.55,11.716,-2.932)]
export const swings=frame(24.628,5.046,-.327)
const rings=[
  [3.039,[-26.47,44.216],[-25.523,36],[-24.525,29.52],[-22.431,24.042],[-20.011,20.39],
    [-15.428,16.132],[-6.419,12.319],[5.692,7.454],[23.527,.314],[35.87,-4.954],
    [58.527,-14.442],[75.842,-21.985],[82.274,-24.267],[87.615,-24.678]],
  [1.874,[-24.525,29.52],[-30.211,27.014],[-34.443,22.422],[-35.964,14.446],[-35.241,7.336],
    [-33.41,-.347],[-30.887,-6.404],[-27.086,-11.237],[-21.406,-15.92],[-15.446,-18.561],
    [-8.016,-20.215],[1.726,-20.929],[22.018,-21.972],[47.318,-22.681],[67.927,-23.34],[82.274,-24.267]],
  [1.848,[-24.525,29.52],[-6.85,30.398],[13.884,30.209],[34.95,29.523],[43.931,27.482],
    [51.841,23.409],[58.482,18.797],[64.678,12.55],[69.773,4.646],[73.694,-4.261],
    [75.585,-12.886],[75.842,-21.985]],
  [1.912,[22.198,-32.432],[22.018,-21.972],[21.866,-12.99],[20.14,-5.988],[19.71,-1.276],[23.527,.314]],
  [1.51,[-15.428,16.132],[-11.144,20.053],[-6.468,25.182],[-6.85,30.398]],
  [1.413,[-6.468,25.182],[2.927,17.146],[5.692,7.454]],
  [1.428,[-15.428,16.132],[-19.275,11.208],[-21.949,7.499]]
]
function flat(pairs){return pairs.flatMap(([u,d])=>{const p=at(u,d);return [p.x,p.z]})}
export function prepareTower(data){
  const b=data.buildings[20248]
  if(b?.p[0]!==5202.1||b?.p[1]!==-2294.3||b.p.length!==38)return
  b.waterTower=true
  b.h=21.715
  b.material='brick'
  b.name='Водонапорная башня'
  data.areas.push({type:'park',name:'Сквер Семёновки',p:flat([[-47.7,-32.07],[82.9,-34.773],[84.989,30.155],[-46.692,32.681]])})
}

// The OSM way order is the key used by bus lines and the freight table.
// Add the new footpaths strictly after the last mapped road.
export function parkStreets(w,vertex){
  if(!w.buildings[20248]?.waterTower)return
  for(const [width,...pts] of rings){
    const r={type:'footway',waterTower:true,width,drive:false,p:flat(pts)}
    w.roads.push(r)
    let a=vertex(r.p[0],r.p[1])
    for(let i=2;i<r.p.length;i+=2){
      const b=vertex(r.p[i],r.p[i+1]),len=Math.hypot(b.x-a.x,b.z-a.z)
      const s={id:w.segments.length,a,b,len,freight:0,dx:(b.x-a.x)/len,dz:(b.z-a.z)/len,r}
      a.links.push(s)
      b.links.push(s)
      w.segments.push(s)
      w.layers.segments.insert(s,a.x,a.z,b.x,b.z,width*.5)
      a=b
    }
  }
}

export function towerPark(w){
  if(!w.buildings[20248]?.waterTower)return
  const {post,barrier}=clearanceTools(w)
  const trees=[]
  w.sites.waterTower={trees}
  const landing=(f,params)=>w.sites.courtyardSteps.push({
    x:f.x,z:f.z,nx:-f.s,nz:f.c,at:f.at,porch:{stage:true},...params
  })
  landing(stage,{half:deck.half,height:deck.height,start:deck.depth,depth:deck.depth,count:1})
  landing(stageSteps,stageStairs)
  const a=stage.at,h=deck.half
  barrier(a(-h,0),a(h,0),.126,6.661)
  barrier(a(-h,deck.depth),a(h,deck.depth),.047,deck.height)
  barrier(a(-h,0),a(-h,deck.depth),.062,deck.height)
  barrier(a(h,0),a(h,1.136),.062,deck.height)
  barrier(a(h,3.234),a(h,deck.depth),.062,deck.height)
  for(const k of [-1,1]){
    post(a(k*4.783,3.749),.16,6.78)
    const b=stageSteps
    barrier(b.at(k*1.019,0),b.at(k*1.019,2.299),.061,1.384)
  }
  awning(w,stage,-5.244,5.244,-.346,4.218,6.611,6.991)
  for(const [u,z,yaw] of towerSeats){
    const p={...at(u,z),angle:park.angle+yaw+(u>15&&u<17?Math.PI:0),waterTower:true}
    w.benches.push(p)
    w.layers.benches.insert(p,p.x,p.z)
    const bin=frame(u,z,yaw).at(1.48,0)
    post(bin,.265,.75)
  }
  for(const [u,d] of squareLamps){
    const p=at(u,d)
    post(p,.096,5.472)
    w.sites.civicLamps.push({...p,y:5.241,waterTower:true})
  }
  for(const f of slides){
    post(f.at(-.94,0),.833,2.975)
    barrier(f.at(-1.831,0),f.at(2.087,0),.493,1.414)
  }
  for(const k of [-1,1])barrier(swings.at(2.029*k,-.916),swings.at(2.029*k,.916),.087,2.541)
  barrier(swings.at(-1.151,0),swings.at(1.151,0),.231,.666)
  const g=athletics.at
  for(const side of [-1,1]){
    const x=side*1.671
    for(const z of [1.521,2.478,4.751])post(g(x,z),.086,2.397)
    barrier(g(x,1.518),g(x,2.467),.048,2.271)
  }
  for(const x of [-.778,.778])barrier(g(x,6.427),g(x,9.224),.062,1.119)
  for(const z of [-8.545,-5.916])barrier(g(-1.437,z),g(1.375,z),.363,.877)
  post(roundBench,.301,8.127)
  for(let i=0;i<16;i++){
    const a=2*Math.PI*i/16
    barrier(roundBench.at(2.337*Math.cos(a),2.337*Math.sin(a)),
      roundBench.at(2.337*Math.cos(a+.3927),2.337*Math.sin(a+.3927)),.228,.486)
  }
  towerTrees(w,trees)
}

function towerTrees(w,trees){
  const put=(u,d,h,kind=1)=>{
    const p=at(u,d)
    trees.push({...p,h,kind,angle:Math.abs(u*.13+d*.075)%Math.PI})
  }
  put(...treeCircle,10.614)
  for(const [u,d,h] of [[-5.527,-5.994,14.04],[10.698,-13.913,14.073],[26.237,-12.523,16.038],
    [22.954,-5.022,12.774],[46.18,-16.22,15.17],[54.39,-20.258,12.087],
    [-8.117,7.4,11.469],[-12.331,5.566,15.224],[18.763,11.871,12.087],
    [-3.77,25.143,11.441],[-8.876,24.64,13.139],[-4.963,28.246,11.818]])put(u,d,h)
  for(let i=0;i<117;i++){
    const u=(i*37.659%124)-44.537,d=((i+22)*51.83%60.595)-31.881
    if(u> -36&&u<37&&d> -19&&d<27||u>51&&d>14)continue
    const {x,z}=at(u,d)
    if(w.structural(x,z,1.37)||w.nearest(x,z,3.876,()=>true)||trees.some(t=>(t.x-x)**2+(t.z-z)**2<16))continue
    put(u,d,9.568+(i*2.174)%7.831,i%5===1?2:i%3===0?0:1)
  }
}
