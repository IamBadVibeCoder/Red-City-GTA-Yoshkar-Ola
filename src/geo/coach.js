import platforms from './coach-data.json' with {type:'json'}
import {edge} from './blocks.js'

function canopy(world,box,geo) {
  const {p,ref}=geo
  const x=(p[0]+p[4])/2,z=(p[1]+p[5])/2
  const ex=edge(p,0),ey=edge(p,1)
  const long=ex.length>ey.length?ex:ey
  const angle=long.angle+((-.322*long.nx+.947*long.nz)*(ref%2?1:-1)<0?Math.PI:0)
  const dx=Math.cos(angle),dz=Math.sin(angle)
  const pos=(u,d)=>({x:x+u*dx-d*dz,z:z+u*dz+d*dx})
  const a=pos(-2.31,-.786),b=pos(2.31,-.786)
  const s={a,b,len:4.62,dx,dz}
  world.layers.fixed.insert({s,r:.471},a.x,a.z,b.x,b.z,5.5)
  for(const k of [-1,1]){
    const q=pos(k*2.365,1.103)
    world.layers.fixed.insert({...q,r:.092},q.x,q.z,q.x,q.z,5.1)
  }
  const span={p,base:2.333,...box(p)}
  world.layers.ceilings.insert(span,span.left,span.top,span.right,span.bottom,5)
  return {...geo,x,z,angle}
}

// A fuel forecourt on Leninsky Prospekt was linked to the nearest large
// building (the bus station) across 65 m of pavement. The source has a site
// polygon, but no building outline. Fit a small kiosk on the north side,
// clear of the service road, and keep the original door and POI numbers.
function fuelKiosk(world,station,box) {
  const main=station.doors.find(d=>d.tenants.some(t=>t.name==='Татнефть'&&t.type==='fuel'))
  const ticket=station.doors.find(d=>d.tenants.some(t=>t.type==='bus_station'))
  if(!main||!ticket||main.tenants.length!==1)return
  const tenant=ticket.tenants.find(t=>t.type==='bus_station')
  const {x,z,nx,nz}=main
  const p={x,z,nx,nz}
  const door={x:x+.952*nx,z:z+.952*nz,nx,nz,b:station,tenants:[],label:station.name,
    id:world.doors.length,theme:'bus_station',extra:true,retailEntry:{door:ticket,tenant,p}}
  const rail=(u,v,d,r)=>{
    const at=t=>({x:x+t*nz+d*nx,z:z-t*nx+d*nz})
    const a=at(u),b=at(v),s={a,b,len:v-u,dx:nz,dz:-nx}
    world.layers.fixed.insert({s,r},a.x,a.z,b.x,b.z,5+r)
  }
  rail(-8.71,-3.525,.282,.041)
  rail(-8.71,-3.525,1.658,.041)
  rail(4.812,6.859,.621,.321)
  const same=world.layers.doors.at(x,z),i=same.indexOf(main)
  if(i>=0)same.splice(i,1)
  station.doors.splice(station.doors.indexOf(main),1,door)
  world.doors.push(door)
  world.layers.doors.insert(door,door.x,door.z)

  const ref=main.tenants[0]
  const angle=Math.atan2(7.3,21.1),ux=Math.cos(angle),uz=Math.sin(angle)
  const point=(u,d)=>[ref.x+u*ux-d*uz,ref.z+u*uz+d*ux]
  const outline=[...point(-8.66,-1.286),...point(-2.237,-1.286),
    ...point(-2.237,-4.146),...point(-8.66,-4.146)]
  const b={id:world.buildings.length,p:outline,...box(outline),name:ref.name,
    type:'kiosk',h:3.609,levels:1,porches:[],doors:[main],estimated:true,branch:'fuel'}
  // Width and orientation of the fuel site follow OSM way 456406966.
  b.forecourt=[...point(-11.17,-4.292),...point(11.17,-4.292)]
  for(const u of [8.885,13.079]){
    const [x,z]=point(u-5.448,-1.098)
    world.layers.fixed.insert({x,z,r:.434},x,z,x,z,5.45)
  }
  const roof=[...point(-9.581,3.257),...point(8.962,3.257),...point(8.962,-3.824),...point(-9.581,-3.824)]
  const cap={p:roof,base:4.32,h:5.011,...box(roof)}
  world.layers.ceilings.insert(cap,cap.left,cap.top,cap.right,cap.bottom,5)
  const [u,v]=point(-5.448,-1.286)
  Object.assign(main,{x:u,z:v,nx:-uz,nz:ux,b,type:'yes',mapped:false})
  ref.building=b.id
  world.buildings.push(b)
  world.layers.doors.insert(main,u,v)
  world.layers.buildings.insert(b,b.left,b.top,b.right,b.bottom,5)
}

export function coachStation(world,box){
  const bus=world.layers.buildings.at(2521,995).find(b=>b.addr==='Ленинский проспект, 4А'&&
    b.name==='Автовокзал Йошкар-Ола'&&b.p.length===8)
  if(!bus)return
  bus.h=5.731
  bus.branch='coach'
  world.sites.coach=bus
  world.sites.coachStands=platforms.map(f=>canopy(world,box,f))
  fuelKiosk(world,bus,box)
}
