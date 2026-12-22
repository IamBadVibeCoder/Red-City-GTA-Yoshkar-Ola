import {edge} from './blocks.js'
import {courtApron} from './court-aprons.js'

// Two pitched roofs and two lower garages stand between 23 and 27.
// Use the street bearing for all four independent footprints and gates.
// u increases to the west, d measures setback south of the street.
export function molodyozhnaya68(w,box){
  const home=w.buildings[23202],road=w.segments[36993]
  if(!w.sites.pobedy67||w.sites.molodyozhnaya68||!home?.plot||
    home.addr!=='Молодёжная улица, 29А'||Math.abs(road?.a?.x+8262.9)>.1)return
  const site=w.sites.molodyozhnaya68={first:w.buildings.length,houses:[],garages:[],walls:[],aprons:[]}
  const frame=edge([road.a.x,road.a.z,road.b.x,road.b.z],0)
  const point=(u,d)=>frame.point(u,-d)
  const rect=(a,d,c,l)=>[[a,d],[c,d],[c,l],[a,l]].flatMap(([u,v])=>{
    const p=point(u,v)
    return [p.x,p.z]
  })
  function apron(a,d,c,l,material='stone'){
    site.aprons.push(courtApron(w,{p:rect(a,d,c,l),material,access:d<=3.25}))
  }
  function fence(b,a,c,d,tint=0x594139){
    const len=c-a,n=Math.ceil(len/2.42)
    for(let i=0;i<n;++i){
      const {x,z}=point(a+len*(i+.5)/n,d)
      const part={x,z,angle:frame.angle,width:len/n,h:b===home?1.77:1.923,
        kind:'picket',finish:1,color:tint,house:b.id}
      w.layers.plotFence.insert(part,x,z,x,z,2.6)
      site.walls.push(part)
    }
  }
  function add(key,a,d,c,l,garage=false){
    const p=rect(a,d,c,l)
    const b={id:w.buildings.length,p,...box(p),doors:[],porches:[],estimated:true,
      type:garage?'garage':'detached',material:'brick',color:'#e4cfa1',roof:'#523f3b',
      levels:garage?1:2,h:garage?3.12:6.62,roofShape:garage?'gabled':'hipped',
      cottageRise:garage?.621:1.75,molodyozhnaya68:key}
    if(!garage)b.addr='Молодёжная улица, 25'
    w.buildings.push(b)
    w.layers.buildings.insert(b,b.left,b.top,b.right,b.bottom,5)
    const group=garage?site.garages:site.houses
    group.push(b)
    return b
  }
  // An offset porch allows the gate and the door to line up with
  // separate parts of the forecourt without crossing a garage jamb.
  function gate(b,i,u,shift,depth){
    const wall=edge(b.p,i)
    const n=Math.max(1,Math.round(wall.length/3.033))
    b.plot={...wall.point(u),angle:wall.angle,offset:depth,edge:i,
      bay:Math.floor(n*(u+shift)/wall.length),bayShift:shift,home:true}
  }
  const east=add('east',76.21,18.55,84.83,30.77)
  const west=add('west',88.94,18.55,97.86,31.25)
  add('single',74.81,10.43,79.48,16.33,true)
  add('double',91.04,10.43,99.14,16.33,true)
  gate(east,0,81.29-76.21,0,8.12)
  gate(west,0,87.84-88.94,2.51,8.12)
  fence(east,82.64,86.49,10.43)
  fence(west,89.19,91.04,10.43)
  apron(74.48,3.21,99.59,10.43,'grit')
  apron(79.48,10.43,91.04,16.33)
  apron(74.81,16.33,99.14,18.55)
  // The mapped 29А has the same footprint and shared roof as the
  // two halves visible at 29. Keep its saved address and contour.
  Object.assign(home,{otherAddress:'Молодёжная улица, 29',type:'house',levels:2,
    h:6.53,material:'brick',color:'#ada69a',roof:'#746564',cottageRise:1.89,
    roofShape:'hipped',molodyozhnaya68:'pair'})
  const neighbour=w.buildings[23203]
  if(neighbour?.addr==='Молодёжная улица, 27'&&neighbour.plot?.home)
    Object.assign(neighbour,{material:'siding',roofShape:'gabled',cottageRise:2.79,roof:'#534c49',color:'#e4dfd5'})
  const wall=edge(home.p,1)
  const portal=wall.point(4.51),d=10.14
  const setback=(road.a.x-portal.x)*frame.nx+(road.a.z-portal.z)*frame.nz
  const off=(setback-d)/(wall.nx*frame.nx+wall.nz*frame.nz)
  gate(home,1,4.51,0,off)
  const gates=[4.51,10.51].map(u=>{
    const q=wall.point(u,off)
    return (q.x-frame.x)*road.dx+(q.z-frame.z)*road.dz
  })
  site.houses.push(home)
  for(const [a,c]of [[124.16,gates[0]-1.23],[gates[0]+1.23,gates[1]-1.23],[gates[1]+1.23,158.64]])
    fence(home,a,c,d,0x89918a)
  for(const u of gates){
    apron(u-1.11,3.21,u+1.11,d,'grit')
    apron(u-.74,d,u+.74,22.47)
  }
}
