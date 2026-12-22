import {listedBranches} from './branches.js'
import {clearanceTools,localFrame} from './civic-square.js'
import {edge} from './blocks.js'
import {courtApron} from './court-aprons.js'
import {indexNumberedHomes} from './medvedevo-homes41.js'

// Shumelyova 22. Split the old driveway at the west entrance to the
// parking court, leaving the eastern blind end short of the blue kiosk.
export function shumelyovaLane(w,vertex){
  const access=w.segments[23720]
  if(!w.sites.mosolova71||w.sites.shumelyova73||access?.a.x!==-8387.2||
     access.b.x!==-8392.1||access.r.type!=='service')return
  const stop=access.a,k=stop.links.indexOf(access),along=22.311
  if(k<0||access.len<70)return
  const joint=vertex(access.a.x+access.dx*along,access.a.z+access.dz*along)
  function join(a,b,r){
    const len=Math.hypot(a.x-b.x,a.z-b.z)
    const s={a,b,r,len,dx:(b.x-a.x)/len,dz:(b.z-a.z)/len,id:w.segments.length,freight:0}
    w.segments.push(s)
    a.links.push(s)
    b.links.push(s)
    return s
  }
  const index=s=>w.layers.segments.insert(s,s.a.x,s.a.z,s.b.x,s.b.z,s.r.width*.5)
  stop.links.splice(k,1)
  // The longer section keeps 23720 and the original approach to no. 22.
  access.a=joint
  access.len-=along
  joint.links.push(access)
  const head=join(stop,joint,access.r)
  stop.links.splice(k,0,stop.links.pop())
  index(head)
  const end=vertex(-8321.18,483.147)
  const r={type:'service',width:4.54,drive:true,unmarked:true,p:[joint.x,joint.z,end.x,end.z]}
  w.roads.push(r)
  const aisle=join(joint,end,r)
  w.sites.shumelyova73={head,tail:access,aisle,pads:[],groups:[]}
  // Keep the new road out of the doorway estimator until old keys exist.
  return ()=>index(aisle)
}

// Numbered entrances from the address cards, measured on the west wall
// of №24 and east walls of №25 and №24A. The first pair shares a local
// offset from the old OSM blocks. Keep their intact cadastral footprints.
export const shumelyovaEntries73=[
  [8938,'улица Шумелёва, 24',5,2,[[2,9.69,5828],[2,24.58,null],[2,40.60,5829],[2,52.23,5830]]],
  [8937,'улица Шумелёва, 25',5,2,[[0,11.46,5824],[0,26.94,5825],[0,42.97,null],[0,54.55,5826],[0,73.33,5827],[0,88.8,null]]],
  [13269,'улица Шумелёва, 24А',2,2,[[0,17,6254],[0,32.94,6255]]]
]

export function shumelyovaHomes(w){
  const site=w.sites.shumelyova73
  if(!site||!w.sites.sosny72||site.firstDoor!=null)return
  site.firstDoor=w.doors.length
  indexNumberedHomes(w,{first:site.firstDoor,profiles:shumelyovaEntries73},'shumelyova73')
  if(w.doors.length!==site.firstDoor+3)return
  for(const id of [8942,7397,8938,8937,13269])w.buildings[id].shumelyova73=true
  pavement(w,site)
}

export function shumelyovaBays(w){
  const site=w.sites.shumelyova73
  if(!site||site.first!=null)return []
  site.first=w.parking.length
  site.count=0
  const out=[]
  for(const [house,s,t,d,n]of [
    [8942,site.aisle,13.053,5.91,4],
    [8942,site.aisle,23.302,5.91,3],
    [8942,site.aisle,32.31,5.91,2],
    [8942,site.aisle,51.229,5.91,5],
    [7397,site.tail,36.25,-6.105,4],
    [7397,w.segments[23723],12.49,-6.012,3],
    [8938,w.segments[23727],41.96,-6.16,3]
  ]){
    const side=Math.sign(d),yaw=Math.atan2(side*s.dz,side*s.dx)
    const x=s.a.x+s.dx*t-s.dz*d,z=s.a.z+s.dz*t+s.dx*d
    out.push([-house,x,z,yaw,n,true,'unmarked',.72])
    site.groups.push({house,id:s.id,t,d,n})
    site.count+=n
  }
  return out
}

function pavement(w,site){
  const pt=(s,t,d)=>[s.a.x+s.dx*t-s.dz*d,s.a.z+s.dz*t+s.dx*d]
  const at=(e,u,v)=>[e.x+u*e.nz+v*e.nx,e.z-u*e.nx+v*e.nz]
  const pad=(points,kerbs,material='tar')=>{
    site.pads.push(courtApron(w,{p:points.flat(),kerbs,material,access:false}))
  }

  // The concrete footway on the north edge is independent of the
  // asphalt aisle. Leave the two narrow gaps alongside poplars in front
  // of №22, and a wide turning area at the corner of №24.
  function pocket(s,start,end,back,kerbs=[1,2,4,5]){
    const sign=Math.sign(back),lip=sign*(s.r.width*.5-.098)
    pad([pt(s,start-1.228,lip),pt(s,start,3.717*sign),
      pt(s,start,back-sign*.57),pt(s,start+.61,back),
      pt(s,end-.61,back),pt(s,end,back-sign*.57),
      pt(s,end,sign*3.717),pt(s,end+1.228,lip)],kerbs)
  }
  pocket(site.aisle,6.178,36.977,8.936)
  pocket(site.aisle,43.383,59.087,8.936,[])
  pocket(site.tail,30.472,44.417,-9.193)
  pocket(w.segments[23723],5.173,19.812,-9.175)
  pocket(w.segments[23727],35.617,50.99,-9.272)
  // Older spaces next to the elevated heating line at №25А.
  pocket(w.segments[42418],103.884,116.293,-9.114)

  function path(b,i,lo,hi){
    const e=edge(b.p,i)
    const strip=(a,c,l,h)=>pad([at(e,a,l),at(e,c,l),at(e,c,h),at(e,a,h)])
    strip(.072,e.length-.072,lo,hi)
    for(const p of b.porches){
      if(p.i!==i)continue
      const half=Math.min(1.194,e.length-p.u-.083)
      strip(p.u-half,p.u+half,.119,lo)
    }
  }
  path(w.buildings[8942],1,2.532,4.583)
  path(w.buildings[7397],0,2.182,3.922)
  path(w.buildings[8938],2,2.137,3.986)
  path(w.buildings[8937],0,2.237,4.08)
  path(w.buildings[13269],0,2.107,3.848)

  // West of №23, a separate pedestrian route runs past the rows of
  // red loggias. Finish it at the existing footway before Shumelyova.
  const e=edge(w.buildings[7397].p,2)
  pad([at(e,-22.844,6.367),at(e,e.length+.886,6.367),
    at(e,e.length+.862,8.028),at(e,-22.837,8.028)])
}

// Shumelyova 22A. The one-storey white kiosk has two bevels facing the
// street. The separate blue vending cabinet is next to the pavement.
export function salon73(w,contains,box){
  const site=w.sites.shumelyova73,b=w.buildings[16927]
  if(!site||b?.addr!=='улица Шумелёва, 22А'||b.p.length!==12||b.doors.length)return []
  // Translate the six original vertices together. On the old parcel,
  // the measured salon door was north of even the bevelled corner.
  const old=b.p,u=1.927,front=edge(old,4).point(u)
  const p=old.map((v,i)=>v-(i%2?front.z-482.59:front.x+8312.65))
  Object.assign(b,{p,...box(p)})
  const rows=listedBranches(w,contains,[['Парикмахерская','hairdresser','salon73',[[16927,b.addr,4,u]]]])
  if(!rows.length){
    Object.assign(b,{p:old,...box(old)})
    return []
  }
  rows[0].branchHours='Mo-Fr 09:00-19:00; Sa 09:00-16:00'
  const f=localFrame(-8316.071,480.176,edge(p,2).angle)
  Object.assign(b,{type:'retail',h:3.119,roofShape:'flat',waterKiosk73:f})
  site.kiosk=b
  site.salon=b.doors[0]
  const {barrier,reserve,post}=clearanceTools(w)
  const street=w.segments[68923],angle=Math.atan2(street.dz,street.dx)
  const verge=localFrame(street.a.x,street.a.z,angle)
  const pole=verge.at(9.891,6.598),foot=verge.at(7.857,6.598)
  const lamp=verge.at(25.742,6.598),sign=verge.at(22.773,6.117)
  post(pole,.144,8.03)
  post(lamp,.138,8.842)
  post(sign,.048,2.68)
  barrier(foot,verge.at(8.469,6.598),.139,2.154)
  site.street={pole,foot,lamp,sign,angle}
  // A pedestrian sign on the eastern panorama lines up with the diagonal
  // path next to the salon, west of the northern driveway.
  const centre=32.64,mark=site.crossing=verge.at(centre,0)
  w.crossings=[...w.crossings,mark]
  w.layers.crossings.insert(mark,mark.x,mark.z)
  const link=[[-1.42,2.964],[1.42,2.964],[1.42,5.291],[-4.82,14.861],
    [-7.238,14.861],[-1.42,4.781]].map(([t,d])=>verge.at(centre+t,d))
  site.pads.push(courtApron(w,{p:link.flatMap(({x,z})=>[x,z]),material:'stone',access:true}))
  const a=f.at(-.584,0),c=f.at(.584,0)
  barrier(a,c,.566,2.428)
  reserve(a,c,1.22)
  const pad=[[-8317.46,477.72],[-8306.25,478.53],
    p.slice(4,6),p.slice(6,8),p.slice(8,10),p.slice(10,12),
    [-8315.422,486.058],[-8319.681,484.772],[-8319.61,481.357]]
  site.pads.push(courtApron(w,{p:pad.flat(),material:'stone',access:false}))
  return rows
}
