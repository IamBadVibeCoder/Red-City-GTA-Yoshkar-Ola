import {poolBuildings,poolStairs,poolWalkway} from './water-palaces.js'
import {edge} from './blocks.js'
import {awning,clearanceTools,localFrame} from './civic-square.js'

// Coordinates are façade distances in metres. The three facts visible in
// the opening photos are the number of openings, a pedestrian gallery and
// the position of the portico. The dimensions are fitted to OSM 429804016.
export const arcadeDepth=2.14
export const arcadeHeight=3.45
export const arcadePosts=18
export function friendshipRows(world,rows){
  const b=world.buildings[19338]
  if(!b||b.p[0]!==-319.9)return rows
  const e=edge(b.p,5)
  const at=rows.findIndex(row=>row[0]===3154)
  if(at<0||rows[at+5]?.[0]!==3154)return rows
  const result=rows.slice()
  // Keep the 24 original spaces in sequence. The two central lines
  // face the driving aisle instead of crossing it.
  result.splice(at,6,...[[11.282,10.786,8,2],[39.22,10.995,8,2],[-3.67,13.69,4,-1],[53.05,14.1,4,1]].map(([u,v,n,k])=>{
    const p=e.point(u,v)
    return [3154,p.x,p.z,e.angle+k*Math.PI*.5,n]
  }))
  return result
}
function friendship(world,tools){
  const b=world.buildings[19338]
  if(!b||b.p[0]!==-319.9)return
  const e=edge(b.p,5),f=localFrame(e.x,e.z,e.angle)
  const reach=e.length+arcadeDepth,step=reach/arcadePosts
  const {move,post,reserve}=tools
  const p=e.point(step*9.5)
  move(world.doors[1756],localFrame(p.x,p.z,e.angle))
  b.h=17.16
  b.friendship={reach,step}
  awning(world,f,-.15,reach+.18,-.16,arcadeDepth+.21,arcadeHeight,b.h)
  awning(world,f,e.length-.13,reach+.18,arcadeDepth-step*4-.16,.07,arcadeHeight,b.h)
  for(let i=0;i<=arcadePosts;i++)post(e.point(i*step,arcadeDepth),.222,arcadeHeight)
  for(let i=1;i<=4;i++)post(e.point(reach,arcadeDepth-step*i),.222,arcadeHeight)
  reserve(e.point(-7,4.09),e.point(reach+5,4.09),8.36)
  reserve(e.point(54,-10.9),e.point(54,4.3),7.64)
}
function pizzeria(world,tools){
  const b=world.buildings[13312]
  if(!b||b.p[0]!==-391.6)return
  b.pizzeria=true
  b.h=9.14
  const e=edge(b.p,2),entry=world.doors[1613]
  const u=(entry.x-e.x)*e.nz-(entry.z-e.z)*e.nx
  const f=localFrame(e.x,e.z,e.angle)
  awning(world,f,u-2.66,u+2.66,0,1.56,3.43,3.77)
  tools.reserve(e.point(u-5.3,4.27),e.point(u+5.3,4.27),8.948)
  tools.reserve(e.point(0,1.35),e.point(e.length,1.35),3.7)
  const front=edge(b.p,3)
  tools.reserve(front.point(-2,3.66),front.point(front.length+3,3.66),8.43)
}
export function leninCentre(world,box){
  const tools=clearanceTools(world)
  friendship(world,tools)
  pizzeria(world,tools)
  sovets(world,tools,box)
  parish(world,tools)
  artMuseum(world,tools,box)
  youthTheatre(world,tools)
  poolBuildings(world,tools)
}

export const sovetsEntrance=70.814
export const courtBasin={x:-274.92,z:339.82,r:5.06}
export const sovetsWalls=[[-26.25,-17.74],[-13.65,-2.14],[2.67,15.25],[19.17,47.51],[51.67,65.41],[78.25,92.17]]
export function byLeninSteps(x,z){
  return x> -360&&x< -343&&z>334&&z<350||x> -477&&x< -460&&z>385&&z<404||x>297&&x<317&&z>404&&z<419||x>548&&x<568&&z>357&&z<395||poolStairs(x,z)
}
function sovets(world,tools,box){
  const b=world.buildings[29909]
  if(!b||b.p[0]!==-395.1||b.parts?.length!==5)return
  const p=b.parts
  const join=p[2]
  // The main building and the canteen are separate ground polygons.
  // OSM 430333145 supplies the real elevated section, so the passage
  // goes all the way through at street level.
  b.groundWings=p.slice(0,2).map(o=>({...o,...box(o.p)}))
  b.walkOver={...join,...box(join.p)}
  world.layers.ceilings.insert(b.walkOver,b.walkOver.left,b.walkOver.top,b.walkOver.right,b.walkOver.bottom,5)
  b.h=Math.max(...p.map(o=>o.h))
  const e=edge(b.p,7),f=localFrame(e.x,e.z,e.angle)
  const {move,post,reserve,steps,barrier}=tools
  const point=e.point(sovetsEntrance),d=world.doors[2238]
  move(d,localFrame(point.x,point.z,e.angle))
  steps(d,6.704,.763,5,3.081,4.918)
  awning(world,f,sovetsEntrance-8.546,sovetsEntrance+8.546,0,4.19,3.842,5.021)
  const trees=world.sites.leninCentreTrees=[]
  // The façade-side row is mapped as individual trees in OSM. In the
  // photograph they are evergreens. Make that row explicit and reserve
  // the planting strip against a second, generic copy of those trees.
  reserve(e.point(-22,5),e.point(118,5),11.27)
  reserve(e.point(-17,32),e.point(105,32),38.87)
  reserve(e.point(124,10),e.point(118,10),21.13)
  for(const [u,v,h] of [[4.02,4.88,11],[11.08,4.84,12.9],[18.01,4.74,9.9],[25.03,4.6,11.8],
    [32.05,4.47,12.2],[39.02,4.46,10.36],[46.04,4.33,10.61],[53.72,5.72,10.44],[59.41,6.104,9.58],
    [82.13,5.636,11.42],[89.33,5.347,12.56],[97.46,4.881,9.447],[106.88,5.07,8.662],
    [114,4.41,9.43]]){
    trees.push({...e.point(u,v),h,kind:3,angle:u*.574})
  }
  const lamps=[]
  for(const u of [-12.433,14.691,44.069,54.311,64.079,78.609,89.258]){
    for(const v of [16.82,46.79]){
      const p={...e.point(u+.013*(v-16),v),y:3.294,courtSquare:true}
      lamps.push({u:u+.013*(v-16),v})
      post(p,.141,3.511)
      world.sites.civicLamps.push(p)
    }
  }
  post(courtBasin,courtBasin.r,.719)
  post(courtBasin,.897,3.871)
  // Low stone garden wall and decorative grille face the public square.
  // Break the line at every mapped footway and the wide central approach.
  for(const [x,X] of sovetsWalls)barrier(e.point(x,50.529-.005*x),e.point(X,50.529-.005*X),.151,1.854)
  const blue=edge(p[1].p,2)
  const centre=blue.point(15.677,-14.629)
  for(const u of [10.491,15.687,20.883])post(blue.point(u,.376),.18,4.127)
  awning(world,localFrame(blue.x,blue.z,blue.angle),8.637,22.731,0,1.071,4.037,4.299)
  for(const i of [2236,2237]){
    const d=world.doors[i]
    const normal=localFrame(d.x,d.z,Math.atan2(-d.nx,d.nz))
    reserve(normal.at(-5,2.487),normal.at(5,2.487),6.126)
    reserve(normal.at(0,3.2),normal.at(0,i===2237?8.117:6.227),3.619)
  }
  b.publicOffice={lamps,dome:{...centre,base:p[1].h}}

}

// The OSM way for the west stair starts only 2.47 m from the wall.
// Extend it to reach the lower landing. Move each shared junction once
// in all its member ways, without adding a segment or changing its ID.
export function uspenskayaLandings(data,junction){
  poolWalkway(data,junction)
  if(data.buildings?.[101]?.p[0]!==-455.4)return
  junction(data,[13911,13914],-465.5,391.2,-469.47,389.64)
  junction(data,[13913,13914],-467.2,395.5,-471.16,393.94)
  junction(data,[13912,13914],-468.9,400.1,-472.96,398.51)
}
export const churchFence=[[-20.61,-1.207],[1.227,8.314],[10.939,24.513]]
export const churchGates=[[-.03,8.39],[9.59,8.26]]
export const churchDrums=[[4.824,-16.083,4.562,17.989],[4.662,-3.658,2.426,15.269]]
export function churchLimit(x,z,y){
  if(y<10.729)return undefined
  const dx=x+463.2,dz=z-392.1
  const u=-.365976*dx+.930624*dz,v=-.930624*dx-.365976*dz
  if(y<13.36&&u>=-.17&&u<=9.738&&v>=-25.257&&v<=.11)return true
  if(y<12.181&&u>=-4.542&&u<=14.277&&v>-19.939&&v<-11.873)return true
  for(const [a,d,r,h] of churchDrums){
    const R=r+.139
    if(y>h+r+3.517)continue
    const radius=y<h?R:y>h+r?.094:Math.sqrt(R*R-(y-h)**2)
    if((u-a)**2+(v-d)**2<=radius**2)return true
  }
  return false
}
function parish(world,tools){
  const b=world.buildings[101],chapel=world.buildings[10610],parish=world.buildings[19584]
  if(!b||b.p[0]!==-455.4||!parish||!chapel)return
  const {post,barrier,steps,reserve}=tools
  b.assumption=true
  b.h=10.72
  b.roofHeight=15.04
  chapel.parishChapel=true
  chapel.h=9.33
  chapel.roofHeight=7.21
  parish.parishHome=true
  parish.h=6.639
  parish.roofHeight=5.309
  const e=edge(b.p,10)
  const f=localFrame(e.x,e.z,e.angle)
  steps(world.doors[67],3.186,2.042,13,1.687,5.637)
  for(const [u,d] of churchGates){
    for(const k of [-1,1])post(e.point(u+k*1.392,d),.254,4.631)
    awning(world,f,u-1.6,u+1.6,d-.29,d+.29,2.977,4.632)
  }
  for(const [a,A] of churchFence)barrier(e.point(a,8.412-a*.012),e.point(A,8.412-A*.012),.137,2.272)
  reserve(e.point(-10.49,-10.327),e.point(24.315,-10.327),40.223)
  reserve(e.point(25.551,-10.127),e.point(42.246,-10.127),42.671)
  reserve(e.point(-9.974,8.391),e.point(24.337,8.391),9.739)
  for(const [u,v,h] of [[-13.792,4.66,13.033],[-13.761,-3.667,15.203],[-5.513,2.222,11.383],
    [15.412,2.562,13.384],[21.78,-1.995,12.536],[14.67,-6.84,11.287],[26.356,-12.941,11.286],
    [-13.783,-14.296,12.565]]){
    world.sites.leninCentreTrees?.push({...e.point(u,v),h,kind:3,angle:u*.673})
  }
  const ministry=world.buildings[30028]
  if(ministry?.doors.some(d=>d.id===2333)){
    ministry.ministrySport=true
    ministry.h=12.771
    ministry.roofHeight=4.18
    const front=edge(ministry.p,5)
    reserve(front.point(-1,3.301),front.point(front.length+.79,3.301),6.991)
  }
}

export const museumBase=3.967
export const museumEntrance=localFrame(307,413.2,Math.atan2(-2.8,-7.4))
export const museumColumns=[[-13.235,-1.633],[-14.043,-5.988],[12.647,-1.497],[14.519,-3.502]]
export const museumPines=[[-9.191,2.733,13.787],[-11.456,5.811,15.157],[8.576,3.737,13.623],[12.85,4.369,14.468]]
function artMuseum(world,tools,box){
  const b=world.buildings[3077]
  if(!b||b.p[0]!==290.6)return
  b.h=16.633
  const p=b.p,f=museumEntrance
  const {move,post,reserve,steps}=tools
  const side=(u,d)=>{const a=f.at(u,d);return [a.x,a.z]}
  const left=[...side(-6.679,-8.612),...side(-6.679,-3.838)]
  const right=[...side(6.983,-3.602),...side(6.983,-7.385)]
  const front=p.slice(44,46),end=p.slice(48,50)
  const ground=[...p.slice(0,38),...left,...front,...end,...right,...p.slice(56)]
  const via=q=>{
    const over={...box(q),p:q,base:museumBase,h:b.h}
    world.layers.ceilings.insert(over,over.left,over.top,over.right,over.bottom,5)
    return over
  }
  b.artMuseum=true
  b.groundWings=[{p:ground,...box(ground),h:museumBase}]
  b.upperVias=[via([...p.slice(36,46),...left.slice(2),...left.slice(0,2)]),
    via([...p.slice(48,58),...right.slice(2),...right.slice(0,2)])]
  for(const [x,z] of museumColumns)post(f.at(x,z),.343,museumBase)
  const d=world.doors[727]
  b.name=d.tenants[0].name='Республиканский музей изобразительных искусств'
  move(d,f)
  steps(d,3.218,1.076,7,1.43,3.827)
  awning(world,f,-4.334,4.334,0,1.781,3.796,4.905)
  reserve(f.at(-12.012,2.633),f.at(13.779,2.633),16.039)
  reserve(f.at(-12.733,-4.819),f.at(13.711,-4.819),10)
  for(const [u,z,h] of museumPines)world.sites.leninCentreTrees?.push({...f.at(u,z),kind:3,h,angle:u+.076})
}
export const stageCentre=18.945
function youthTheatre(world,tools){
  const b=world.buildings[3076],d=world.doors[726]
  if(!b||b.p[0]!==510||d?.b!==b)return
  const {move,reserve,steps}=tools
  const e=edge(b.p,6),axis=localFrame(e.x,e.z,e.angle)
  const p=e.point(stageCentre)
  b.teatrYouth=true
  b.h=14.739
  b.roofHeight=12.411
  b.name=d.tenants[0].name='Молодёжный театр на Вознесенской'
  move(d,localFrame(p.x,p.z,e.angle))
  steps(d,5.518,.547,4,1.641,3.122)
  awning(world,axis,stageCentre-5.668,stageCentre+5.668,0,1.643,4.21,5.237)
  reserve(e.point(-7.329,6.064),e.point(42.97,6.064),12.97)
  const wing=world.buildings[13213]
  const cash=world.buildings[13212]
  if(cash?.p[0]===559.5&&cash.spans?.length===1){
    cash.amsterdamHall=true
    cash.h=9.189
  }
  if(wing?.p?.[0]===558.2){
    wing.stageAnnex=true
    wing.h=9.189
  }
  for(const id of [20041,20042,13214]){
    const a=world.buildings[id]
    if(a?.addr?.startsWith('набережная Амстердам,')){
      a.amsterdamHall=true
      a.h=a.levels===2?9.118:12.952
    }
  }
}

export function theatreLimit(b,x,z,y,contains){
  if(y>27.151)return false
  if(y<24.254&&contains(x,z,b.parts[0]))return true
  const dx=x-558.2,dz=z-395.7
  const u=-.058256*dx-.998302*dz,v=.998302*dx-.058256*dz
  if(u<-.157||u>37.877||v>.24||v< -18.3)return false
  if(v< -17.934)return false
  const a=Math.abs(u-stageCentre)
  const h=14.739+Math.min(4.136,-v*.502)
  if(v> -3.72&&a<6.931&&y<26.184-a*1.527)return true
  if(a<6.952&&y<24.691-a*.841)return true
  return y<=h
}
