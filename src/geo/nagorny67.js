import {courtApron} from './court-aprons.js'
import {edge} from './blocks.js'
import {listedBranches} from './branches.js'

// The asphalt on the north of №26Б widens into a single parking apron.
// Leave the end of the service road clear for the grocery and pavement.
export function kirpichnayaLane67(w,vertex){
  const access=w.segments[90425]
  if(access?.r.type!=='service'||access.a.x!==3437.1||access.b.x!==3434.836||w.sites.kirpichnaya67)return
  const stop=access.b,k=stop.links.indexOf(access),along=7.03
  if(k<0||access.len<15)return
  const joint=vertex(access.a.x+access.dx*along,access.a.z+access.dz*along)
  function join(a,b,r){
    const len=Math.hypot(a.x-b.x,a.z-b.z)
    const s={a,b,r,len,dx:(b.x-a.x)/len,dz:(b.z-a.z)/len,id:w.segments.length,freight:0}
    w.segments.push(s)
    a.links.push(s)
    b.links.push(s)
    w.layers.segments.insert(s,a.x,a.z,b.x,b.z,r.width*.5)
    return s
  }
  stop.links.splice(k,1)
  access.b=joint
  access.len=along
  joint.links.push(access)
  const tail=join(joint,stop,access.r)
  stop.links.splice(k,0,stop.links.pop())
  const end=vertex(joint.x+16.23,joint.z+.217)
  const r={type:'service',width:4.29,drive:true,p:[joint.x,joint.z,end.x,end.z]}
  w.roads.push(r)
  w.sites.kirpichnaya67={tail,aisle:join(joint,end,r)}
}

export function kirpichnayaShop67(w,contains,box){
  const site=w.sites.kirpichnaya67,b=w.buildings[13105],d=w.doors[1534]
  if(!site||d?.b!==b||b.addr!=='улица Героев Сталинградской Битвы, 26Б')return []
  const t=d.tenants[0]
  if(t?.name!=='Для тебя'||t.type!=='hairdresser')return []
  const u=2.482
  const branches=listedBranches(w,contains,[['Бакалея','convenience','kirpichnaya67',[[b.id,b.addr,1,u]]]])
  if(!branches.length)return []
  branches[0].branchHours='08:00-19:00'
  const old={id:d.id,name:t.name,type:t.type,x:d.x,z:d.z}
  site.earlier=[{d,t,old}]
  Object.assign(t,{name:'Для Вас',savedTill:[t.x,t.z,t.name].join('|'),searchAlias:t.name})
  const grocery=b.doors.find(entry=>entry.tenants.includes(branches[0]))
  const wall=edge(b.p,3)
  site.grocery=grocery
  site.barber=d
  b.kirpichnaya67={grocery:u,barber:(d.x-wall.x)*wall.nz-(d.z-wall.z)*wall.nx}
  Object.assign(b,{type:'retail',h:7.6,levels:2,roofShape:'gabled'})
  // Only the eastern part carries the storey with two dormers.
  // Interpolate both ends of the seam on the actual cadastral edges.
  const north=edge(b.p,1),fraction=20.12/north.length
  const p=north.point(20.12),q=wall.point(wall.length*(1-fraction))
  const main=[...b.p.slice(0,4),p.x,p.z,q.x,q.z]
  const annex=[q.x,q.z,p.x,p.z,...b.p.slice(4)]
  b.volumes=b.groundWings=[{...b,...box(main),p:main},
    {...b,...box(annex),p:annex,h:3.26,roofShape:'flat',levels:1}]
  b.wingHeights=3.26
  return branches
}

export function kirpichnayaBays67(w){
  const site=w.sites.kirpichnaya67
  if(!site)return []
  publicSquare(w)
  const {aisle:s}=site,t=11.623,d=5.908
  const x=s.a.x+t*s.dx-d*s.dz,z=s.a.z+t*s.dz+d*s.dx
  site.first=w.parking.length
  site.count=3
  const e=edge(w.buildings[13105].p,1)
  const p=(u,v)=>{const a=e.point(u,v);return [a.x,a.z]}
  const tar=(coords,access)=>courtApron(w,{p:coords.flat(),material:'tar',access})
  tar([[3430.3,790.21],[3452.93,790.41],[3452.54,801.976],[3430.07,801.401]],true)
  tar([[3430.07,801.401],[3452.54,801.976],p(-.36,3.54),p(22.78,3.55)],true)
  tar([p(-.36,3.54),p(-.36,0),p(22.78,0),p(22.78,3.55)],false)
  return [[-13105,x,z,Math.atan2(s.dz,s.dx),3,true,'unmarked',.72]]
}

// The two lines in OSM at №35 follow the edges of a single paved walk.
// Preserve both for routing. Keep the two planted verges outside the slab.
function publicSquare(w){
  const b=w.buildings[489],fire=w.buildings[476],depot=w.buildings[13104]
  if(b?.doors?.[0]?.id!==264||fire?.doors?.[0]?.id!==259)return
  Object.assign(b,{h:13.12,roofShape:'flat',ngElevation67:'palace'})
  Object.assign(fire,{h:9.83,roofShape:'hipped',ngElevation67:'fire'})
  Object.assign(depot,{h:5.86,roofShape:'flat',ngElevation67:'grocery'})
  Object.assign(w.buildings[13683],{ngElevation67:'tower',roofShape:'flat'})
  Object.assign(w.buildings[5743],{roofShape:'gabled',roof:'#746e60',roofHeight:2.79})
  const e=edge(b.p,2)
  const slab=(a,p,material='stone')=>courtApron(w,{p:p.flatMap(([u,d])=>{
    const v=a.point(u,d)
    return [v.x,v.z]
  }),material,access:false})
  slab(e,[[.2,0],[36.83,0],[36.83,5.51],[30.64,5.51],[30.64,12.81],
    [26.94,15.95],[27.83,85.62],[18.5,85.92],[17.31,15.95],
    [12.87,12.81],[12.87,5.51],[.2,5.51]])
  slab(e,[[10.38,82.061],[18.426,82.061],[18.5,85.92],[27.83,85.62],[27.77,83.17],[35.2,83.17],
    [35.2,88.39],[10.38,88.93]])
  slab(e,[[-4.67,59.68],[7.35,59.46],[8.46,85.71],[-4.22,85.78]],'tar')
  const east=edge(fire.p,14),store=edge(depot.p,2)
  slab(east,[[16.53,.03],[48.08,.03],[48.08,11.02],[34.67,18.097],
    [32.44,20.18],[23.595,21.983],[17.114,13.89]],'tar')
  slab(store,[[0,.03],[29.481,.03],[29.481,3.346],[18.88,3.439],
    [18.88,5.61],[10.49,5.54],[10.49,3.367],[0,3.312]],'tar')
  const s=edge(fire.p,13)
  slab(s,[[.07,.04],[21.53,.04],[22.35,13.07],[1.33,10.81]],'tar')
}
