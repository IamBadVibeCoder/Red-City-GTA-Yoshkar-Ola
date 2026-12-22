import {listedBranches} from './branches.js'
import {edge,residential} from './blocks.js'
import {clearanceTools} from './civic-square.js'

// Entries are sorted after all earlier survey batches. The OSM entrance nodes at
// No. 18 and all older approach IDs remain intact. u runs along the wall in m.
const sections=[
  [49,1,2], [555,2,4], [556,1,1], [7828,1,4], [7828,0,2],
  [6266,5,4], [6267,0,2], [6267,1,1]
]
const types={
  panel:[48,49,550,551,555,556,7828], ship:[527,6262,6266,6267],
  tower:[6265,6264], stores:[20088], arches:[3222], annex:[22086,22087]
}

// The arc facing the courtyard rests on a line of concrete piers. Keep the
// existing outline for the upper flats, cut only the shadow of the colonnade
// out of the street level. Both collisions and the radar use the lower ring.
function colonnade(w,box,b,tools){
  const {p}=b,base=4.71,inset=[]
  b.arcPiers=[]
  for(let i=14;i<=19;i++){
    const a=edge(p,i-1),e=edge(p,i)
    const s=Math.hypot(a.nx+e.nx,a.nz+e.nz)
    const nx=(a.nx+e.nx)/s,nz=(a.nz+e.nz)/s
    inset.push(e.x-nx*6.37,e.z-nz*6.37)
    if(i===14||i===19)continue
    const pier={x:e.x-.53*nx,z:e.z-.53*nz,angle:Math.atan2(-nx,nz)}
    tools.post(pier,.51,base)
    b.arcPiers.push(pier)
  }
  const q=[...p.slice(0,30),...inset,...p.slice(38)]
  const ring=p.slice(28,40)
  for(let i=inset.length-2;i>=0;i-=2)ring.push(inset[i],inset[i+1])
  const over={...box(ring),p:ring,base,h:b.h}
  b.groundWings=[{p:q,...box(q),h:base}]
  b.upperVias=[over]
  w.layers.ceilings.insert(over,over.left,over.top,over.right,over.bottom,5)
  for(let i=14;i<19;i++){
    const e=edge(p,i)
    tools.reserve(e.point(-.56,1.6),e.point(e.length+.56,1.6),16.01)
  }
}
export function sombathei(w,box,contains){
  if(!w.borderCore||w.buildings[6265]?.addr!=='Ленинский проспект, 16')return
  const tools=clearanceTools(w)
  for(const [type,ids] of Object.entries(types)){
    for(const id of ids)w.buildings[id].sombathei=type
  }
  // Assign the verified residential use here, after the base door allocation.
  for(const id of [...types.panel,...types.ship,...types.tower,3222])w.buildings[id].type='apartments'
  const shops=w.buildings[20088]
  shops.addr='Ленинский проспект, 16А'
  for(const d of shops.doors)for(const t of d.tenants)t.addr||=shops.addr
  const b=w.buildings[22086]
  b.addr='бульвар Чавайна, 8'
  for(const d of b.doors)for(const t of d.tenants)t.addr||=b.addr
  w.sombatheiOutlets=listedBranches(w,contains,[['Шокта','dairy','shokta-16a',[[20088,shops.addr,1819]]]])
  for(const id of [764,765,995,996,1815,1816,1817,1818,1819,1820,1890,1891]){
    const d=w.doors[id]
    tools.reserve(d,{x:d.x+d.nx*6.047,z:d.z+d.nz*6.047},7.475)
  }
  colonnade(w,box,w.buildings[6265],tools)
  rink(w,tools)
  for(const [id,i,n] of sections){
    const b=w.buildings[id],e=edge(b.p,i)
    for(let j=0;j<n;j++){
      for(const delta of [0,1.35,-1.35,2.7,-2.7]){
        const u=(j+.5)*e.length/n+delta
        const p={...e.point(u),nx:e.nx,nz:e.nz,i,u,estimated:true}
        if(!residential(w,b,p,.956))continue
        b.porches.push(p)
        tools.reserve(e.point(u,0),e.point(u,4.38),3.29)
        break
      }
    }
  }
}

// In September 2026 the city repaired the rink at Kirova 9. Use the
// existing OSM outline, including the unequal end chamfers. Split the
// boards at the gates so the visible access paths are actually open.
export const rinkDoors=[
  [1,.491,3.376], [4,.317,1.665], [6,.515,3.428], [8,.664,1.781]
]
export const rinkLamps=[[-15.7,-16.37],[13.31,-16.37],[-12.94,16.33],[17.47,16.33]]
function rink(w,tools){
  const pitch=w.sites.recreation?.find(p=>p.area===1736)
  if(!pitch)return
  const p=w.areas[pitch.area].p
  pitch.redBoards=[]
  pitch.walks=[]
  for(let i=0;i<p.length/2;i++){
    const e=edge(p,i),d=rinkDoors.find(r=>r[0]===i)
    const high=i!==4&&i!==8
    function add(a,b){
      const start=e.point(a),end=e.point(b)
      pitch.redBoards.push({start,end,len:b-a,angle:e.angle,high})
      tools.barrier(start,end,.078,high?2.871:1.168)
    }
    if(!d){add(0,e.length);continue}
    const u=e.length*d[1]
    add(0,u-d[2]*.5)
    add(u+d[2]*.5,e.length)
    const reach=high?5.4:i===8?3.7:8.633
    const a=e.point(u,-.974),b=e.point(u,reach)
    tools.reserve(a,b,d[2]+.086)
    pitch.walks.push({a,b,width:d[2]})
  }
  const at=(u,v)=>({x:pitch.x+u*pitch.c-v*pitch.s,z:pitch.z+u*pitch.s+v*pitch.c})
  for(const [u,v] of rinkLamps)tools.post(at(u,v),.149,9.78)
  tools.reserve(at(-33.9,0),at(34.1,0),31.6)
  w.sites.rinkTrees=[]
  for(const [u,v,h] of [[37.4,6.12,10.96],[39.1,10.44,12.67],[37.6,13.69,11.73]]){
    const p=at(u,v)
    if(!w.structural(p.x,p.z,.87)&&!w.retailWalk(p.x,p.z,.451))w.sites.rinkTrees.push({...p,h,kind:3,angle:h})
  }
}
