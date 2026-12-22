import {edge} from './blocks.js'
import {courtApron} from './court-aprons.js'

// Preserve the two service roads, their endpoints, junctions and links.
// Move the north turn around the re-entrant sawmill wall and use the
// wider side of the gravel strip behind the concrete plant at No. 6.
export const nolkaBends76=[
  [[17534],64.5,4247.6,63.79,4246.57],
  [[17534],98.2,4221.4,96.86,4219.05],
  [[7731],260.7,4476.3,261.91,4477.83],
  [[7731],274.1,4461.7,276.09,4462.93]
]

const point=(e,u,d)=>{const q=e.point(u,d);return [q.x,q.z]}
const strip=(e,t,d,a,h)=>[...point(e,t,d),...point(e,t,h),...point(e,a,h),...point(e,a,d)]

export function nolkaWest76(w,box){
  const site=w.sites.nolkaWest76
  if(!site||site.shed)return
  const outpost=w.doors[1725]
  if(outpost?.b.id===18997&&outpost.tenants[0]?.name==='Ozon')outpost.tenants[0].branchHours='08:00-20:00'
  // Mill and workshops. Keep the existing outlines and distinguish the
  // two occupied floors of the plant frontage from the large halls.
  function hall(id,kind,type,h,rise,levels=1){
    const b=w.buildings[id]
    Object.assign(b,{nolkaWest76:kind,type,levels,h,roofHeight:rise,roofShape:rise?'gabled':'flat'})
  }
  hall(19235,'mill','industrial',7.834,1.352)
  hall(5569,'mill','warehouse',6.811,1.053)
  hall(5610,'boiler','industrial',5.762,0)
  hall(5603,'garage','garages',3.391,.342)
  hall(19233,'shed','hangar',4.551,1.289)
  hall(5611,'concrete','industrial',7.09,1.157,2)
  hall(5593,'store','warehouse',4.132,.624)
  hall(5601,'store','warehouse',6.23,.745)
  hall(5609,'hangar','hangar',5.761,.971)
  // The axis of the second hangar follows the existing metal shed west
  // of the boiler house. The south-east loading end faces the shared yard.
  const e=edge(w.buildings[19233].p,1)
  const p=strip(e,.878,3.98,24.49,15.46)
  const shed=site.shed={id:w.buildings.length,p,...box(p),type:'hangar',levels:1,h:4.162,doors:[],porches:[],
    estimated:true,nolkaWest76:'shed',roofShape:'gabled',roofHeight:1.381}
  w.buildings.push(shed)
  w.layers.buildings.insert(shed,shed.left,shed.top,shed.right,shed.bottom,5)
  function apron(p,material='grit'){
    site.aprons.push(courtApron(w,{p,material,access:false}))
  }
  apron([239.2,4339.81,233.37,4333.46,223.16,4320.95,226.98,4316.14,238.31,4303.21,
    244.63,4298.63,252.81,4306.75,239.35,4325.79,243.71,4332.54])
  const workshop=edge(w.buildings[5603].p,0)
  apron(strip(workshop,.333,.04,workshop.length-.324,2.4))
  const siding=edge(w.buildings[5601].p,0)
  apron(strip(siding,.25,.035,siding.length-.26,2.57))
  const road=w.segments[47676],axis=edge([road.a.x,road.a.z,road.b.x,road.b.z],0)
  apron([point(axis,16.09,2.21),point(axis,17.92,10.36),point(axis,26.64,10.36),point(axis,29.52,2.21)].flat())
  const shop=edge(w.buildings[5611].p,7)
  apron(strip(shop,.15,.06,shop.length-.21,2.23),'stone')
  apron(strip(shop,11.31,2.23,13.43,25.342))
  // Loose gravel at the gate and the unpainted parking court. The
  // public approach joins the same drive as the eastern gate.
  apron([[11.31,25.342],[10.14,27.47],[4.32,27.79],[4.53,30.961],
    [33.19,30.54],[45.7,34.07],[57.21,38.67],[59.316,32.06],
    [47.43,28.69],[37.33,26.37],[13.43,26.82],[13.43,25.342]]
    .flatMap(([u,d])=>point(shop,u,d)))
  function fence(id,side,a,c,d,color,height){
    const wall=edge(w.buildings[id].p,side),n=Math.ceil((c-a)/2.384)
    for(let i=0;i<n;i++){
      const {x,z}=wall.point(a+(c-a)*(i+.5)/n,d)
      const part={x,z,angle:wall.angle,width:(c-a)/n,h:height,kind:'picket',finish:1,color,house:id}
      w.layers.plotFence.insert(part,x,z,x,z,2.6)
      site.walls.push(part)
    }
  }
  // Photographed compound gates open to the service aisle at the east,
  // with the pedestrian break aligned to the administration wing.
  fence(5611,7,-4.73,11.24,21.11,0x964f3f,1.721)
  fence(5611,7,13.51,25.24,21.11,0x9ca6a0,1.721)
  fence(5611,7,25.24,32.31,21.11,0x6a807c,1.721)
  // 1A already has a usable side entrance and garden gate. The turquoise
  // fence and the roof window face the street, on a different wall.
  const cottage=w.buildings[5591]
  Object.assign(cottage,{nolkaWest76:'attic',type:'house',levels:1,h:3.475,material:'siding',
    color:'#dbd3bc',roof:'#634636',cottageRise:3.722,ridgeEdge:3,roofShape:'hipped'})
  fence(5591,3,-4.963,15.46,10.122,0x277473,1.672)
  // 25A is a single storey beneath a high iron roof. Keep the two
  // setbacks of the outline and align the gate to the long street wall.
  const b=w.buildings[5594],front=edge(b.p,3),u=front.length*.5
  Object.assign(b,{nolkaWest76:'garden',type:'house',levels:1,h:3.455,material:'siding',
    color:'#b6b2a8',roof:'#777572',cottageRise:3.724,ridgeEdge:3,roofShape:'gabled',
    plot:{...front.point(u),angle:front.angle,offset:8.294,edge:3,bay:2,bayShift:0,home:true}})
  fence(5594,3,-7.413,-1.34,8.294,0x683836,1.823)
  fence(5594,3,2.34,u-1.153,8.294,0xbbb8aa,1.823)
  fence(5594,3,u+1.153,20.44,8.294,0xbbb8aa,1.823)
  fence(5594,3,20.44,27.28,8.294,0x683836,1.823)
  apron(strip(front,-1.34,4.432,2.34,15.802))
}

export function nolkaParking76(w){
  if(!w.sites.nolka75||w.sites.nolkaWest76||w.buildings[5611]?.addr!=='улица Нолька, 6')return []
  const site=w.sites.nolkaWest76={walls:[],aprons:[],groups:[]}
  const s=w.segments[47676],t=22.36,d=6.471
  site.first=w.parking.length
  site.groups.push({id:s.id,n:3})
  return [[-5611,s.a.x+s.dx*t-s.dz*d,s.a.z+s.dz*t+s.dx*d,Math.atan2(s.dz,s.dx),3,true,'gravel',.535]]
}
