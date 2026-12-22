import {listedBranches,movePoint} from './branches.js'
import {edge} from './blocks.js'
import {commonJunction} from './chavayn.js'
import {indexNumberedHomes} from './medvedevo-homes41.js'
import {courtApron} from './court-aprons.js'

// The bend behind No. 154 was on the landings. Keep the street and the
// diagonal footpath joined, and leave the north and south through lanes intact.
export const eshpayaDrives=[
  // The through route between Nos. 139 and 141 cuts across both doorsteps of 141
  // if it is projected as a single line running along the end of the east bays.
  [[237,13629],-470.8,-376.9,-467.6,-375.73],
  [[13629,18614],-472.7,-371.8,-469.47,-370.62],
  [[13629],-477.6,-358,-474.49,-356.87],
  [[236,13629],-489.1,-325.6,-486.29,-324.57],
  [[8969,15807],-618.5,-276.9,-615.78,-275.95],
  [[3701,15807],-600.8,-324.1,-599.21,-323.55],
  [[3699,4032],-522.6,-357,-522.94,-356.04],
  [[3699],-544.3,-365.8,-546.96,-366.85],
  // Opposite the end wall of Pobedy 4 the actual distance between brick
  // corners is 3.84 m, too narrow for two simultaneous conventional lanes.
  [[13628],-361.7,-495.9,-361.23,-495.77],
  [[13628,1374],-371.6,-468,-372.18,-468.20],
  [[3699,15896],-537.2,-384.8,-539.25,-385.55],
  [[3699],-521.5,-426.6,-524,-427.51]
]

export function eshpayaCourt(data){
  if(data.buildings?.[126]?.p?.[0]!==-525.4||data.roads?.[3699]?.p?.[0]!==-514.7)return
  for(const [ids,x,z,u,v]of eshpayaDrives)commonJunction(data,ids,x,z,u,v)
}

export function eshpayaFit(s){
  if(s.id===24738||s.id===75422)s.r={...s.r,width:s.id===24738?2.78:2.58,fitted:true}
  if(s.id===12161||s.id===12105)s.r={...s.r,width:3.85}
}

export const eshpayaProfiles=[
  [130,'улица Якова Эшпая, 135',4,2,[[0,6.82,2992],[0,24.95,null],[0,40.3,2993],[0,57.91,2994]]],
  [285,'улица Якова Эшпая, 137',4,2,[[2,8.28,3242],[2,26.41,null],[2,40.88,3243],[2,59.53,3244]]],
  [127,'улица Якова Эшпая, 139',4,2,[[0,6.86,null],[0,24.47,null]]],
  [125,'улица Якова Эшпая, 141',4,2,[[0,4.77,2984],[4,3.66,null]]],
  [3098,'улица Якова Эшпая, 156Б',6,3,[[2,10.87,5139],[2,26.73,null]]],
  [779,"бульвар Победы, 6",4,2,[[1,11.36,4118],[1,28.97,null],[1,49.56,4119]]],
  [126,'улица Якова Эшпая, 154',5,2,[[2,6.69,2985],[2,23.27,null],[2,37.92,2986],[2,57.27,2987]]]
]

export function eshpaya61(w,contains){
  if(!w.sites.chekhova60||w.sites.eshpaya61)return
  const first=w.doors.length
  indexNumberedHomes(w,{first,profiles:eshpayaProfiles},'eshpaya61')
  if(first===w.doors.length)return
  // Before the service lane moved, No. 141 opened midway along the recessed
  // wall. Keep that saved position even if automatic porch selection changes.
  const prior=edge(w.buildings[125].p,2)
  w.doors[2984].previousPorch=prior.point(prior.length*.5,.956)
  const school=pushkinSchool(w)
  const [flower]=listedBranches(w,contains,[
    ['Аромат','florist','aromat61',[[130,'улица Якова Эшпая, 135',2,37.28]]]
  ])
  const site=w.sites.eshpaya61={first,count:w.doors.length-first,aprons:[],school}
  const cloth=w.doors[397]
  if(cloth?.b.id===779&&cloth.tenants[0]?.name==='Радуга')movePoint(w.layers.doors,cloth,onWall(cloth.b,3,39.69))
  site.cloth=cloth
  if(flower){
    flower.branchHours='09:00-21:00'
    site.aromat=w.buildings[130].doors.find(d=>d.tenants.includes(flower))
    site.aromat.aromat61=true
  }
  // The door of Raduga sits on a wide paved area, level with both its
  // neighbours. Keep the two shop stairs and the busier footway clear.
  for(const [id,i,u,v,width] of [[779,3,0,45.72,7.32],[130,2,34.94,40.81,5.07],
    [19536,0,36.16,47.51,8.87],[286,15,.05,2.77,7.56]]){
    const wall=edge(w.buildings[id].p,i)
    const p=[wall.point(u,-.02),wall.point(v,-.02),wall.point(v,width),wall.point(u,width)]
    site.aprons.push(courtApron(w,{p:p.flatMap(({x,z})=>[x,z]),material:'stone'}))
  }
  if(school){
    const e=edge(school.door.b.p,0)
    const p=[[23.68,1.36],[36.16,1.36],[36.16,8.87],[47.51,8.87],[47.51,10.18],
      [34.39,10.18],[34.39,18.96],[33.52,20.23],[27.83,20.23],[23.68,17.82]]
    const outline=p.flatMap(([u,d])=>{const q=e.point(u,d);return [q.x,q.z]})
    site.aprons.push(courtApron(w,{p:outline,material:'stone'}))
  }
  for(const [id,,,steps,entries]of eshpayaProfiles)for(const [i,u]of entries){
    const wall=edge(w.buildings[id].p,i)
    const p=[wall.point(u-1.09,-.02),wall.point(u+1.09,-.02),wall.point(u+1.09,4.73),wall.point(u-1.09,4.73)]
    site.aprons.push(courtApron(w,{p:p.flatMap(({x,z})=>[x,z]),material:'stone',kerbs:[1,3]}))
  }
}

function onWall(b,i,u){
  const e=edge(b.p,i)
  return {...e.point(u),i,u,nx:e.nx,nz:e.nz}
}

function pushkinSchool(w){
  const door=w.doors[1773],front=w.buildings[19536],north=w.buildings[286]
  const tenant=door?.tenants.find(t=>t.type==='school')
  if(!tenant||door.b.id!==19537||front?.p?.[0]!==-629.5||north?.p?.[0]!==-704.9)return
  // The gymnasium occupies the main frontage, the link and the north
  // teaching block. The yard side of the link has no visitors' entrance.
  const link=door.b
  link.doors.splice(link.doors.indexOf(door),1)
  front.doors.push(door)
  movePoint(w.layers.doors,door,{...onWall(front,0,41.87),b:front})
  movePoint(w.layers.pois,tenant,{building:front.id,addr:north.addr,
    x:door.x-door.nx*2.7,z:door.z-door.nz*2.7})
  front.addr=north.addr
  door.exitLabel='На улицу Якова Эшпая'
  const p=onWall(north,15,1.54)
  const extra={...p,...edge(north.p,15).point(p.u,.84),b:north,id:w.doors.length,
    tenants:[],theme:'school',extra:true,label:tenant.name,exitLabel:'В северный двор',
    retailEntry:{door,tenant,p},alternate:door.id}
  door.otherBuildingExit=extra
  w.doors.push(extra)
  north.doors.push(extra)
  w.layers.doors.insert(extra,extra.x,extra.z)
  for(const b of [link,front,north])b.pushkin61=true
  // The main gate faces the existing crossover. The railings run
  // in front of the school garden, behind a separate avenue of lindens.
  const gate=edge(front.p,0),panels=[]
  for(const [a,b]of [[4.29,27.78],[33.56,79.24]]){
    const n=Math.ceil((b-a)/2.4),width=(b-a)/n
    for(let i=0;i<n;++i){
      const {x,z}=gate.point(a+(i+.5)*width,20.23)
      const part={x,z,angle:gate.angle,width,h:1.524,kind:'picket',finish:3,color:0x40473f}
      w.layers.plotFence.insert(part,x,z,x,z,2.6)
      panels.push(part)
    }
  }
  return {door,extra,panels}
}

export function eshpayaSteps(w,steps){
  const s=w.sites.eshpaya61
  if(!s)return
  if(s.school){
    const {door,extra}=s.school
    steps(door,1.08,1.85,1.57,.412,3,door,false)
    steps(extra.retailEntry.p,.836,1.42,1.24,.26,2,extra,false)
  }
  if(s.aromat)steps(s.aromat,1.09,1.972,1.16,.551,4,s.aromat,false)
  if(s.cloth)steps(s.cloth,.91,1.68,1.21,.418,3,s.cloth,false)
}

// In the three yards cars stand parallel to the trees. The edges are
// surfaced but the individual spaces do not have painted lines.
export function eshpayaParking(w){
  if(w.buildings[130]?.addr!=='улица Якова Эшпая, 135'||w.sites.eshpayaParking)return
  const site=w.sites.eshpayaParking={first:w.parking.length,count:0,areas:[]}
  for(const [id,side,start,end,slots] of [
    [12161,-1,7.3,44.34,[12.78,21.43,30.84,39.86]],
    [12105,-1,6.2,25.15,[11.45,20.06]],
    [83753,1,15.5,26.67,[20.12]]
  ]){
    const {a,dx,dz,r}=w.segments[id],near=r.width*.5-.034,centre=r.width*.5+1.903
    const point=(u,d)=>[a.x+u*dx-side*d*dz,a.z+u*dz+side*d*dx]
    site.areas.push(courtApron(w,{material:'tar',access:false,kerbs:[1,2,3],p:[
      ...point(start-1.6,near),...point(end+1.6,near),...point(end,centre+1.58),...point(start,centre+1.58)]}))
    for(const t of slots){
      const [x,z]=point(t,centre),bay={x,z,yaw:Math.atan2(dx*side,-dz*side),parallel:true,occupancy:.72}
      w.parking.push(bay)
      w.layers.parking.insert(bay,x,z)
      site.count++
    }
  }
}
