import {schoolDoor70} from './school70.js'
import {edge} from './blocks.js'
import {lay} from './walk.js'
import {listedBranches} from './branches.js'
import {clearanceTools,localFrame,entranceFrame,awning} from './civic-square.js'

// Centreline through the elbow of ul. Pobedy. u increases towards Shumelyova,
// d towards the school. Coordinates of the cranes and furniture are estimates.
export const victory=localFrame(-8084.2,264.1,1.63798)
export const cranes=localFrame(-8096.671,295.494,victory.angle-Math.PI)
export const pondPath=[
  [-8070.7,128.96],[-8036.55,129.56],[-8025.86,138.9],[-8025.86,197.29]
]
export const frames=[6.4,11.46,20.2,25.9]
export const shrubRails=[[116,142],[149.5,184],[190,196]]
const north=localFrame(...pondPath[0],Math.atan2(.6,34.15))
const east=localFrame(...pondPath[2],Math.PI*.5)

function lane(world,works){
  const {post,barrier,reserve}=works
  const site=world.sites.ruem={trees:[],lamps:[],seats:[]}
  const tree=(a,h,kind)=>{
    if(world.structural(a.x,a.z,.52)||world.riverBank(a.x,a.z))return
    site.trees.push({...a,h,kind,angle:Math.abs(a.x+a.z)%6.28})
  }
  const lamp=(at,y,kind)=>{
    const record={...at,y,ruem:true,kind}
    site.lamps.push(record)
    world.sites.civicLamps.push(record)
    post(at,.087,y+.15)
  }
  // Keep the entire walk clear except for two 1.6 m openings in
  // the green strip beside the pavement outside Pobedy, 11.
  for(const [a,b]of [[7,44.89],[46.49,53.84],[55.44,97]])
    reserve(victory.at(a,12.61),victory.at(b,12.61),17)
  for(const t of [45.69,54.64]){
    reserve(victory.at(t-.8,7.14),victory.at(t+.8,7.14),6.06)
    reserve(victory.at(t-.8,16.46),victory.at(t+.8,16.46),9.3)
  }
  reserve(victory.at(99,15.78),victory.at(206,15.78),5.24)
  const crossing=localFrame(-8104.121,464.835,victory.angle+Math.PI*.5)
  for(const t of frames)post(victory.at(201.62,t),.114,t===11.46||t===20.2?5.12:2.592)
  awning(world,crossing,5.06,13.8,-.4,.4,4.91,5.16)
  awning(world,crossing,0,5.06,-.4,.4,2.391,2.595)
  awning(world,crossing,13.8,19.5,-.4,.4,2.391,2.595)
  for(const [a,b] of shrubRails)barrier(victory.at(a,5.46),victory.at(b,5.46),.055,.938)
  for(const u of [17.12,47.7,74.9,117.7,150.5,185])lamp(victory.at(u,12.615),4.057,'plaza')
  for(const side of [-1,1])barrier(cranes.at(-1.68,side*.897),cranes.at(1.68,side*.897),.99,.64)
  post(cranes,.615,5.67)
  for(const u of [3.38,28.27])lamp(north.at(u,-2.636),3.614,'walk')
  for(const u of [5.033,27.56,46.438])lamp(east.at(u,-2.636),3.614,'walk')
  for(const [path,len,first] of [[north,33,1.704],[east,56,1.906]]){
    reserve(path.at(-3,0),path.at(len+3,0),1.628)
    for(const u of [14.3,36.48])if(u<len-2){
      const a=path.at(u,-1.558)
      site.seats.push({...a,angle:path.angle})
      barrier(path.at(u-.87,-1.558),path.at(u+.87,-1.558),.294,.982)
    }
    for(let i=0,u=first;u<len;i++,u+=5.76){
      const a=u+Math.sin(i*3.23)
      tree(path.at(a,1.851-.27*Math.cos(i*2.56)),8.7+Math.sin(i)*1.69,i%3?0:2)
      if(Math.abs(a-14.3)>2.58&&Math.abs(a-36.48)>2.58)
        tree(path.at(a,-2.275+Math.cos(i)*.27),10.18+Math.sin(i*2.11)*1.73,0)
    }
  }
  reserve(north.at(34.15,0),east.at(0,0),1.628)
  // Leave a clear approach to the library. Its road is northwest of
  // the entrance and the pedestrian connection bends along the lawn.
  for(const x of [-8045.65,-8041.64,-8037.53,-8027.14,-8022.1,-8017.53])
    tree({x,z:85.7+.036*(x+8046)},9.356+1.246*Math.cos(x),3)
  for(let i=0;i<5;i++){
    const a=104.18+i*19.923
    tree(victory.at(a,10.03),8.6+Math.cos(i)*1.16,i%2)
  }
  const ni=entranceFrame(world.buildings[10399].doors[1])
  for(const side of [-1,1])lamp(ni.at(6.367*side,9.188),3.184,'research')
}
export function ruemIndex(world,contains){
  if(world.doors[1292]?.b.id!==10399||world.doors[1243]?.b.id!==8948||
    world.doors[1855]?.b.id!==20426||world.buildings[10401]?.doors.length||
    !world.sites.civicLamps)return []
  const tenants=listedBranches(world,contains,[
    ['Марийский НИИСХ','office','marniish',[[10399,'улица Победы, 10',2,7.1]]],
    ['Руэмская средняя общеобразовательная школа','school','med-school',[[8934,'улица Шумелёва, 14',1,11.38]]],
    ['Руэмская детская школа искусств','school','med-art',[[10438,'улица Победы, 2',4,6.92]]]
  ])
  if(tenants.length!==3)return tenants
  const works=clearanceTools(world),{move,steps,reserve}=works
  const b=world.buildings[10401],d=world.doors[1855]
  d.b.doors.splice(d.b.doors.indexOf(d),1)
  b.doors.push(d)
  d.b=b
  d.tenants[0].building=b.id
  // The mapped points of worship belong to different polygons: the older
  // hall first, then the brick church. Both doors face the village street.
  for(const [id,i,u] of [[1243,0,28.6],[1855,2,3.16],[1856,2,6.02]]){
    const door=world.doors[id],face=edge(door.b.p,i),p=face.point(u)
    move(door,localFrame(p.x,p.z,face.angle))
  }
  for(const [id,key] of [[7404,'post'],[10399,'institute'],[8948,'lyceum'],[10438,'art'],
    [8934,'school'],[10401,'chapel'],[20426,'church'],[23209,'block'],[8943,'brick']]){
    const b=world.buildings[id]
    b.ruem=key
    if(key==='church')b.h=6.216
    if(key==='brick'){
      // OSM here only says building=yes. The street photograph and the
      // Mingkh directory both imply more than our fallback three floors.
      b.levels=5
      b.h=16.1
    }
    if(key==='block'||key==='brick')continue
    for(const d of b.doors){
      if(key==='school')schoolDoor70(world,d)
      const frame=entranceFrame(d)
      const width=id===8948?2.45:id===8934?2.33:id===10401?1.121:1.524
      const high=id===8948||id===10399||id===20426
      steps(d,width,high?.573:.407,high?4:3,1.584,high?2.986:2.535)
      if(key==='church'){
        // West portico has a real opening on its centre line. Approximate
        // stepped roof and cupolas by several bounded ray volumes.
        for(const sign of [-1,1])works.barrier(frame.at(2.369*sign,.122),frame.at(2.369*sign,1.598),.507,3.8)
        awning(world,frame,-2.985,2.985,0,1.96,4.355,5.63)
        awning(world,frame,-4.637,4.637,-19.588,-10.045,6.21,12.598)
        awning(world,frame,-2.152,2.152,-16.844,-12.531,12.598,17.702)
        awning(world,frame,-1.416,1.416,-4.616,-1.562,12.804,17.104)
      }else if(key==='school'){
        for(const sign of [-1,1])for(const x of [2.4,8.925])works.post(frame.at(x*sign,1.421),.236,3.332)
        awning(world,frame,-9.727,9.727,0,1.897,3.219,8.314)
      }else if(key==='institute'&&d.id!==1292){
        for(const sign of [-1,1])works.post(frame.at(4.867*sign,1.667),.105,3.17)
        awning(world,frame,-5.216,5.216,0,1.905,2.972,3.456)
      }
      const dest=lay(world,d)?.path.at(-1)
      if(dest){
        const {x,z}=dest
        const size=id===8948?6.816:id===8934?15.9:id===10401?2.585:3.072
        const a=frame.at(0,1.92)
        d.publicWalk={a,x,z,size}
        reserve(a,{x,z},size+1.21)
      }
      reserve(frame.at(0,-.12),frame.at(0,3.54),width*2+2.557)
    }
  }
  lane(world,works)
  for(const id of [10399,23209,8943])world.buildings[id].ruemGreen=world.sites.ruem
  return tenants
}

export function ruemShops(world){
  if(!world.sites.ruem)return
  const {reserve}=clearanceTools(world)
  for(const id of [10395,10412,10435,13272]){
    const b=world.buildings[id],d=b?.doors[0]
    if(!d||d.extra||d.stairs||b.doors.length!==1)continue
    b.ruem='shop'
    if(id===13272){
      // Long narrow L-shaped pavilion. OSM w372579259 has no level count.
      b.h=6.68
      b.levels=2
    }
    const ends=lay(world,d)?.path
    if(!ends)continue
    const a=ends[0],{x,z}=ends.at(-1),size=id===13272?4.359:2.825
    if(Math.hypot(a.x-x,a.z-z)>.116){
      d.publicWalk={a:{x:a.x,z:a.z},x,z,size}
      reserve(a,{x,z},size+.982)
    }
  }
}
