import {clearanceTools} from './civic-square.js'
import {edge} from './blocks.js'
import {indexNumberedHomes} from './medvedevo-homes41.js'
import {courtApron} from './court-aprons.js'

const point=(s,t,d=0)=>[s.a.x+s.dx*t-s.dz*d,s.a.z+s.dz*t+s.dx*d]

// Open gravel yards at the university forestry office and two pairs
// of flats. Use the original through road on the run past 45 and 47.
// Keep both ends and the order of the links at the existing junctions.
export function nolkaLanes75(w,vertex){
  const lane=w.segments[60684]
  if(!w.sites.shumelyova73||w.sites.nolka75||lane?.a.x!==886.8||lane.b.z!==5171)return
  const {a,b}=lane,first=a.links.indexOf(lane),last=b.links.indexOf(lane)
  if(first<0||last<0||!lane.r.drive)return
  const xs=[37.425,104.508,143.84]
  const starts=xs.map(t=>vertex(...point(lane,t)))
  const ends=xs.map((t,i)=>vertex(...point(lane,t,[31.852,29.383,30.591][i])))
  const site=w.sites.nolka75={main:[],lanes:[],pads:[],groups:[],firstSegment:w.segments.length}
  function join(a,b,r,old){
    const len=Math.hypot(a.x-b.x,a.z-b.z)
    const s=old||{id:w.segments.length,freight:0}
    Object.assign(s,{a,b,len,r,dx:(b.x-a.x)/len,dz:(b.z-a.z)/len})
    a.links.push(s)
    b.links.push(s)
    if(!old)w.segments.push(s)
    return s
  }
  a.links.splice(first,1)
  b.links.splice(last,1)
  const nodes=[a,...starts,b]
  for(let i=0;i<4;i++)site.main.push(join(nodes[i],nodes[i+1],lane.r,i===1?lane:null))
  a.links.splice(first,0,a.links.pop())
  b.links.splice(last,0,b.links.pop())
  for(let i=0;i<3;i++){
    const u=starts[i],v=ends[i]
    const road={type:'service',width:4.22,drive:true,unmarked:true,surface:'gravel',p:[u.x,u.z,v.x,v.z]}
    w.roads.push(road)
    site.lanes.push(join(u,v,road))
  }
  const index=s=>w.layers.segments.insert(s,s.a.x,s.a.z,s.b.x,s.b.z,s.r.width*.5)
  for(const s of site.main)if(s!==lane)index(s)
  // Legacy stair selection must see the same street as before.
  return ()=>site.lanes.forEach(index)
}

export function nolkaBays75(w,addRows){
  const site=w.sites.nolka75
  if(!site||site.first!==undefined)return
  site.first=w.parking.length
  function strip(s,start,end,side,width){
    const pt=(t,d)=>point(s,t,d*side)
    const street=s.r.width*.5-.093
    const p=[pt(start-.971,street),pt(start,street+1.271),pt(start,width-.637),
      pt(start+.753,width),pt(end-.753,width),pt(end,width-.637),
      pt(end,street+1.271),pt(end+.971,street)]
    site.pads.push(courtApron(w,{p:p.flat(),material:'grit',access:false}))
  }
  const west=w.segments[47689],u=14.892
  const [x,z]=point(west,u,-5.988)
  strip(west,5.458,24.326,-1,8.993)
  site.groups.push({id:west.id,n:6,parallel:false})
  addRows([[-18995,x,z,Math.atan2(-west.dz,-west.dx),6,true,'gravel',.61]])
  function parallel(i,side,at){
    const s=site.lanes[i]
    strip(s,at[0]-3.521,at.at(-1)+3.521,side,5.417)
    site.groups.push({id:s.id,n:at.length,parallel:true})
    for(const t of at){
      const [x,z]=point(s,t,side*3.914)
      const bay={x,z,yaw:Math.atan2(s.dx*side,-s.dz*side),parallel:true,occupancy:.59}
      w.parking.push(bay)
      w.layers.parking.insert(bay,x,z)
    }
  }
  parallel(1,1,[18.831])
  parallel(2,1,[13.421,21.624])
  parallel(2,-1,[13.421,21.624])
  site.count=w.parking.length-site.first
}

export function nolka75(w,box){
  const site=w.sites.nolka75
  if(!site)return
  walks(w,site)
  for(const id of [18967,18995,18996,18997,19001,19002])w.buildings[id].nolka75=true
  // Detached metal shed among the vegetable gardens south of number 38.
  // Its ridge points towards the main street. Keep the gate on the back.
  const e=edge(w.buildings[18967].p,3)
  const p=[[19.52,20.841],[23.979,20.841],[23.979,13.964],[19.52,13.964]]
    .flatMap(([u,d])=>{const q=e.point(u,d);return [q.x,q.z]})
  const shed=site.shed={id:w.buildings.length,p,...box(p),type:'shed',levels:1,h:2.537,
    roofShape:'gabled',roofHeight:.892,doors:[],porches:[],estimated:true,nolka75:'shed'}
  w.buildings.push(shed)
  w.layers.buildings.insert(shed,shed.left,shed.top,shed.right,shed.bottom,5)
  // The grey pad seen from the southern street at Shumelyova 31.
  const pad=w.segments[36994]
  const at=(t,d)=>point(pad,t,d)
  courtApron(w,{p:[...at(15.423,-15.31),...at(23.577,-15.31),
    ...at(23.577,-10.25),...at(15.423,-10.25)],material:'stone',access:false})
  // The number of staircases and material come from the house register.
  // The entrances are on opposite end walls, at bearings 44° and 224°.
  const b=w.buildings[5600]
  if(b?.addr!=='улица Нолька, 2'||b.doors.length)return
  Object.assign(b,{nolka75:true,type:'apartments',structure:'brick',year:1980,h:6.8,levels:2,roofShape:'hipped',roofHeight:1.824})
  site.firstDoor=w.doors.length
  indexNumberedHomes(w,{first:site.firstDoor,profiles:[[5600,b.addr,2,2,[[1,8.441,null],[7,7.882,null]]]]},'nolka75')
  // Leave the second flight straight ahead before turning towards the
  // road. A direct diagonal would cross the lateral edge of the steps.
  const second=b.doors[1]
  if(second?.porch?.i===7){
    const wall=edge(b.p,7),u=second.porch.u
    const path=[wall.point(u,.956),wall.point(u,3.951),wall.point(-1.3,3.951)]
    second.measuredWalk={path,road:w.segments[11665],depth:.956}
    const {reserve}=clearanceTools(w)
    for(let i=1;i<path.length;i++)reserve(path[i-1],path[i],1.53)
  }
}

// Pavement runs behind the clipped trees, broken by the three drives.
// At the back of each block gravel connects the landing to a side lane.
function walks(w,site){
  const pt=(t,d)=>point(site.main[0],t,d)
  const rect=(a,b,c,h,material='stone')=>{
    site.pads.push(courtApron(w,{p:[...pt(a,b),...pt(c,b),...pt(c,h),...pt(a,h)],material,access:false}))
  }
  for(const [a,c] of [[6.94,35.32],[39.53,102.4],[106.61,141.73],[145.95,179.03]])
    rect(a,8.19,c,9.233)
  rect(32.26,21.79,35.32,23.24)
  rect(76.95,9.23,78.33,11.57)
  for(const [a,c,b] of [[39.53,61.93,23.95],[71.97,102.4,23.84],
    [109.94,138.39,24.32],[149.264,179.26,25.42]]){
    rect(a,b-1.11,c,b+1.11,'grit')
  }
}
