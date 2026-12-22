import {edge} from './blocks.js'
import {courtApron} from './court-aprons.js'
import {indexNumberedHomes} from './medvedevo-homes41.js'
import {retirePorch} from './retire-porch69.js'
import {installRetail} from './retail47.js'
import {movePoint} from './branches.js'

export const orayaEntries75=[
  [5714,'улица Орая, 47',2,1,[[0,11.261,5348]]],
  [5720,'улица Орая, 49',2,2,[[0,10.26,5354],[4,2.395,5355]]],
  [873,'улица Орая, 51',6,3,[[0,20.82,4230],[0,50.619,4232]]],
  [874,'улица Орая, 53',2,2,[[0,5.67,null],[0,22.568,null]]]
]
const commercial=[
  [873,[
    [0,'mania',0,30.322,[['Мания','09:00-20:00','hairdresser']]],
    [0,'space',0,44.216,[['Пространство by M','Mo-Fr 09:00-17:00','beauty']]]
  ]],
  [868,[
    [467,'roads',11,35.356,[['Марий Эл Дорстрой','Mo-Fr 08:00-12:00,13:00-17:00']]],
    [0,'norwood',1,3.559,[['Норвуд','Mo-Fr 08:00-17:00','company']]]
  ]]
]
const prior={467:[357.678,-1340.039]}
const rename=[[467,'ДК ГУ "Марийскавтодор"','Марий Эл Дорстрой','community_centre','office']]

function pave(w,b,i,l,r,depth){
  const e=edge(b.p,i)
  return courtApron(w,{p:[e.point(l),e.point(r),e.point(r,depth),e.point(l,depth)].flatMap(p=>[p.x,p.z]),material:'stone',access:false})
}
export function orayaEast75(w,contains){
  if(!w.sites.oraya74||w.sites.orayaEast75||w.doors[467]?.b?.addr!=='улица Орая, 51А'||
    w.doors[4231]?.b?.id!==873||!w.doors[4231].porch?.estimated)return []
  const first=w.doors.length
  indexNumberedHomes(w,{first,profiles:orayaEntries75},'orayaEast75')
  if(w.doors.length!==first+2)return []
  const site=w.sites.orayaEast75={first,doors:[],earlier:[],gates:{},paving:[]},out=[]
  const b=w.buildings[873],office=w.buildings[868]
  // Keep the address of the formerly estimated middle stair in old saves.
  retirePorch(w,w.doors[4231],w.doors[4230])
  b.mansard75=true
  Object.assign(office,{type:'office',structure:'brick',h:7.94})
  for(const [id]of orayaEntries75){
    const home=w.buildings[id]
    home.type='apartments'
    home.structure='brick'
  }
  for(const [id,rows]of commercial)installRetail(w,w.buildings[id],rows,contains,out,'orayaEast75',prior,rename)
  for(const d of site.doors)site.gates[d.orayaEast75.key]=d
  for(const {d,t}of site.earlier){
    const x=d.x-d.nx*2.83,z=d.z-d.nz*2.83
    if(contains(x,z,d.b))movePoint(w.layers.pois,t,{x,z})
  }
  site.paving.push(pave(w,b,0,17.796,53.025,2.927),pave(w,office,11,26.843,40.252,3.736))
  return out
}
export function eastSteps75(w,steps){
  if(!w.sites.orayaEast75)return
  const {roads,mania,norwood,space}=w.sites.orayaEast75.gates
  if(roads)steps(roads,2.612,3.213,1.688,.812,5,roads,true)
  if(mania)steps(mania,1.382,1.847,1.266,.326,2,mania,false)
  if(norwood)steps(norwood,1.101,1.777,1.203,.313,2,norwood,false)
  if(space)steps(space,1.681,2.14,1.318,.35,2,space,false)
}

// Visitor parking on the opposite side of the access lane from the
// office steps and the short rank east of the two studios.
export function orayaParking75(w){
  if(!w.sites.orayaBays74||w.sites.orayaParking75||w.buildings[873]?.addr!=='улица Орая, 51')return []
  const site=w.sites.orayaParking75={first:w.parking.length,count:0,areas:[]},out=[]
  // Parallel bays along 53 face the same direction as their near lane.
  const west=w.segments[1431],yaw=Math.atan2(west.dz,west.dx)+Math.PI/2
  const side=(u,v)=>[west.a.x+u*west.dx-v*west.dz,west.a.z+u*west.dz+v*west.dx]
  for(const u of [6.921,15.416,23.91]){
    const [x,z]=side(u,4.14)
    const bay={x,z,yaw,parallel:true,occupancy:.802}
    w.parking.push(bay)
    w.layers.parking.insert(bay,x,z)
    site.count++
  }
  for(const [a,b,material]of [[2.103,5.592,'tar'],[5.592,7.218,'stone']]){
    const p=[side(1.944,a),side(32.657,a),side(32.657,b),side(1.944,b)].flat()
    site.areas.push(courtApron(w,{p,material,access:false}))
  }
  for(const [id,u,v,n]of [[25032,15.92,5.63,5],[25032,29.011,5.64,3],[93049,14.971,-5.682,4]]){
    const s=w.segments[id],angle=Math.atan2(s.dz,s.dx)
    const at=(t,a)=>[s.a.x+t*s.dx-a*s.dz,s.a.z+t*s.dz+a*s.dx]
    const [x,z]=at(u,v)
    out.push([-868,x,z,angle+(v<0?Math.PI:0),n,true,'unmarked',.72])
    const r=1.42*n+.22,lo=2.078*Math.sign(v),hi=v+2.931*Math.sign(v)
    const p=[at(u-r,lo),at(u+r,lo),at(u+r,hi),at(u-r,hi)].flat()
    site.count+=n
    site.areas.push(courtApron(w,{p,material:'tar',kerbs:[1,3],access:false}))
  }
  return out
}
