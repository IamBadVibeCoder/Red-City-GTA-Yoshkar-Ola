import {clearanceTools,awning,localFrame} from './civic-square.js'
import {edge} from './blocks.js'
import {courtApron} from './court-aprons.js'
import {listedBranches} from './branches.js'

const point=(e,u,d)=>{const p=e.point(u,d);return [p.x,p.z]}
const pad=(e,coords)=>coords.flatMap(([u,d])=>point(e,u,d))

export function nolkaNorth77(w,box,contains){
  const workshop=w.buildings[17392]
  if(!w.sites.nolkaWest76||w.sites.nolkaNorth77||workshop?.addr!=='улица Нолька, 2В')return []
  const site=w.sites.nolkaNorth77={firstDoor:w.doors.length,aprons:[],walls:[]}
  const out=listedBranches(w,contains,[['АКПП-12','car_repair','nolkaNorth77',[[workshop.id,workshop.addr,1,4.27]]]])
  if(out.length){
    out[0].branchHours='Mo-Fr 09:00-18:00; Sa 09:00-14:00'
    site.entry=workshop.doors.find(d=>d.tenants.includes(out[0]))
  }
  Object.assign(workshop,{type:'service',roofShape:'flat',nolkaWorkshop77:true})
  Object.assign(w.buildings[23554],{type:'service',roofShape:'flat',nolkaGarage77:true})
  const apron=(p,material='grit',access=false)=>site.aprons.push(courtApron(w,{p,material,access}))

  // Metal shed across the back yard, on the same bearing as the road.
  // Leave the gravel fan at the loading end open to the northern approach.
  const s=w.segments[32668],axis=edge([s.a.x,s.a.z,s.b.x,s.b.z],0)
  const p=pad(axis,[[77.44,-22.94],[90.48,-22.94],[90.48,-51.87],[77.44,-51.87]])
  const shed=site.shed={id:w.buildings.length,p,...box(p),type:'hangar',levels:1,h:5.126,
    nolkaWest76:'shed',doors:[],porches:[],estimated:true,roofShape:'gabled',roofHeight:1.393}
  w.buildings.push(shed)
  w.layers.buildings.insert(shed,shed.left,shed.top,shed.right,shed.bottom,5)
  apron(pad(axis,[[70.6,-2.81],[89.92,-2.81],[89.63,-22.88],[77.35,-22.88],[77.35,-36.22],
    [73.11,-34.42],[71.52,-25.13],[70.19,-17.23],[72.31,-8.25]]),'grit',true)

  const e=edge(workshop.p,1)
  apron(pad(e,[[.039,.039],[e.length-.037,.039],[e.length-.037,1.82],[39.8,1.82],[39.8,6.54],[.13,7.53],[-5.48,5.49],
    [-6.25,1.65],[.039,1.51]]))
  // Apron limits follow the outline of the three paved areas. The two
  // grass islands separate passing traffic from the filling lanes.
  apron([-140.2,4292.2,-135.2,4293.6,-104.2,4310.2,-98.2,4310.2,-89.4,4314.2,
    -83.2,4318.2,-81.8,4330.6,-81.08,4332.4,-80.48,4348.2,-81.41,4348.6,
    -81.74,4363.8,-93.0,4370.2,-100.6,4376.4,-107.4,4367.4,-117.4,4364.4,
    -128.8,4367.2,-134.2,4371.8,-138.8,4372.6,-137.8,4364.0,-132.6,4360.0,
    -125.2,4358.2,-118.4,4357.4,-115.0,4354.4,-114.6,4351.4,-115.2,4321.8,
    -117.4,4317.6,-120.8,4315.8,-125.6,4316.6,-129.8,4319.4,-134.0,4324.6,
    -138.0,4331.6,-139.4,4326.8,-139.2,4306.2],'tar')
  apron([-77.0,4330.8,-69.8,4330.8,-61.8,4330.2,-50.0,4329.8,-46.0,4328.2,
    -43.8,4325.0,-38.8,4331.0,-41.2,4336.4,-46.2,4337.0,-50.8,4337.0,
    -56.6,4338.2,-64.4,4340.6,-69.2,4342.8,-70.0,4331.6,-76.2,4331.8],'tar')
  apron([-137.8,4289.8,-137.6,4282.6,-129.6,4274.4,-121.2,4271.4,-108.2,4271.8,
    -93.0,4276.6,-80.6,4288.6,-66.6,4302.0,-55.6,4312.8,-52.0,4317.0,
    -53.6,4321.6,-58.6,4322.8,-69.6,4318.4,-82.4,4312.4,-111.8,4299.8,
    -101.8,4285.8,-110.4,4279.6,-124.6,4276.4,-131.2,4291.0,-124.6,4295.4,
    -123.8,4297.0,-136.0,4292.8],'tar')
  // Four separate masts on the grass island. The bases stay off both
  // tarmac loops and outside the two approaches to the diesel dispenser.
  const {post}=clearanceTools(w)
  const station=w.buildings[5576]
  station.nolkaFlags77=Array.from({length:4},(_,i)=>{
    const pole={x:-120.63-.471*i,z:4331.166+3.379*i,angle:2.91+i*.073}
    post(pole,.177,7.44)
    return pole
  })

  // On the far side of the drive to 2A the division follows the tree
  // line behind 2B. Keep a pedestrian gate towards the service lane.
  const drive=w.segments[60661]
  if(drive?.a.x===28.5&&drive.b.x===-14.1)
    drive.r={...drive.r,surface:'earth',bareVerge:true,unmarked:true}
  sidorovo(w,site)
  const cottage=w.buildings[17393],front=edge(cottage.p,3),u=front.length*.375
  const offset=8.79,x0=point(front,-13.21,offset),x1=[30.28,4259.12],x2=[52.74,4278.43]
  Object.assign(w.buildings[5567],{type:'house',levels:1,material:'siding',roofShape:'hipped',
    color:'#dbd0c0',roof:'#a4a196',cottageRise:2.763})
  Object.assign(cottage,{type:'house',levels:1,material:'wood',roofShape:'gabled',ridgeEdge:0,nolkaGable77:true,
    color:'#7b5d46',roof:'#463b34',cottageRise:3.757,
    plot:{...front.point(u),angle:front.angle,offset,edge:3,bay:1,bayShift:0,home:true}})
  function run(a,b,color){
    const dx=b[0]-a[0],dz=b[1]-a[1],l=Math.hypot(dx,dz),n=Math.ceil(l/2.39)
    for(let i=0;i<n;i++){
      const t=(i+.5)/n,x=a[0]+t*dx,z=a[1]+t*dz
      const part={x,z,angle:Math.atan2(dz,dx),width:l/n,kind:'picket',h:1.75,finish:1,color,house:cottage.id}
      w.layers.plotFence.insert(part,x,z,x,z,2.6)
      site.walls.push(part)
    }
  }
  const iron=0x59433c
  run(x0,point(front,u-1.153,offset),iron)
  run(point(front,u+1.153,offset-1.42),point(front,8.241,offset-1.42),iron)
  run(x0,x1,iron)
  run(x1,x2,iron)
  run(x2,[34.19,4298.34],iron)
  return out
}

// Limit the short parallel pull-offs to the already paved side of the
// eastern lane. The reversing paths must not cross a nozzle approach.
export function nolkaParking77(w){
  if(!w.sites.nolkaWest76||w.sites.nolkaParking77||w.doors[873]?.b.id!==5576)return []
  const site=w.sites.nolkaParking77={first:w.parking.length,groups:[]}
  const lane=w.segments[71797]
  const side=Math.atan2(-lane.dx,lane.dz)
  for(const t of [14.36,22.64]){
    const d=-3.912,x=lane.a.x+t*lane.dx-d*lane.dz,z=lane.a.z+t*lane.dz+d*lane.dx
    const bay={x,z,yaw:side,parallel:true,occupancy:.42}
    w.parking.push(bay)
    w.layers.parking.insert(bay,x,z)
    site.groups.push({id:lane.id,t,d,n:1,parallel:true})
  }
  const s=w.segments[71796],t=9.426,d=-7.409
  site.groups.push({id:s.id,t,d,n:1})
  return [[-5576,s.a.x+s.dx*t-s.dz*d,s.a.z+s.dz*t+s.dx*d,Math.atan2(-s.dz,-s.dx),1,true,'unmarked',.63]]
}

// The №14-С platform and sign stay where they were. Its covered bench
// is behind the footway, to the left when viewed from the main road.
function sidorovo(w,site){
  const q=w.stops[368],s=w.segments[4387]
  if(q?.name!=='Сидорово'||q.x!==6.8||q.z!==4358.2||s.r.name!=='улица Нолька')return
  const p=localFrame(s.a.x,s.a.z,Math.atan2(s.dz,s.dx))
  const centre=p.at(-3.25,-6.91)
  const f=site.shelter=localFrame(centre.x,centre.z,p.angle),{at}=f
  const {barrier,reserve}=clearanceTools(w)
  barrier(at(-1.85,-.713),at(1.85,-.713),.057,2.139)
  for(const x of [-1.85,1.85])barrier(at(x,-.713),at(x,.766),.052,2.139)
  barrier(at(-1.741,-.378),at(1.741,-.378),.234,.464)
  reserve(at(-1.98,0),at(1.98,0),1.984)
  // Reuse the cross section in the mesh. The overhead test has a
  // separate span for each rise, keeping the entrance lower than the crown.
  const roof=f.roof=[]
  for(let i=0;i<=8;i++){
    const d=(i-4)*.231
    roof.push([d,2.576-.531*d*d])
    if(i){
      const [a,y]=roof[i-1],[b,h]=roof[i]
      awning(w,f,-2.019,2.019,a,b,Math.min(y,h)-.057,Math.max(y,h)+.027)
    }
  }
  const pad=[at(-2.39,-1.13),at(2.42,-1.13),at(2.351,2.18),at(-2.39,2.18)]
  site.aprons.push(courtApron(w,{p:pad.flatMap(p=>[p.x,p.z]),material:'grit',access:false}))
}
