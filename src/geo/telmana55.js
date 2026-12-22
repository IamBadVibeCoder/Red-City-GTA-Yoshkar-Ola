import {localFrame,awning,clearanceTools} from './civic-square.js'
import {courtApron} from './court-aprons.js'
import {edge} from './blocks.js'
import {indexNumberedHomes} from './medvedevo-homes41.js'

// Distances run along the outside edge of each existing footprint. An
// address with a low shared roof can have several individual entrances.
export const eastHomes55=[
  [2436,'улица Тельмана, 25',1,2,[
    [2,6.10737,5090],[3,10.18,null],[0,6.76,null]]],
  [2664,'улица Тельмана, 27',1,2,[
    [2,6.02,null],[0,7.14,null]]],
  [1277,'улица 8 Марта, 59',5,3,[
    [1,7.21,4939],[1,24.31,4940],[1,39.18,null],[1,56.28,4941]]],
  [1279,'улица 8 Марта, 59А',5,3,[
    [0,10.69,4942],[0,25.05,4943],[0,39.4,null],[0,52.63,4944]]]
]

export function eastHomes(w){
  if(!w.sites.zoya54||w.sites.eastHomes55)return
  const first=w.doors.length
  indexNumberedHomes(w,{first,profiles:eastHomes55},'east55')
  if(w.doors.length===first)return
  w.sites.eastHomes55={first,count:w.doors.length-first}
  const a=w.buildings[2436],b=w.buildings[2664]
  Object.assign(a,{material:'wood',roof:'#885d4d',roofShape:'hipped'})
  Object.assign(b,{year:1959,material:'wood',roof:'#655849',roofShape:'hipped'})
  w.sites.eastHomes55.front=telmanaFence(w,a)
  const wall=edge(b.p,1),f=localFrame(wall.x,wall.z,wall.angle)
  const {barrier}=clearanceTools(w)
  // Two metal garage leaves on the short red brick extension. The
  // openings into the narrower side yards are outside this rectangle.
  b.garage55=f
  awning(w,f,.06,8.52,.012,2.658,0,3.012)
  for(const u of [.11,8.47])barrier(f.at(u,0),f.at(u,2.584),.078,3.03)
  barrier(f.at(.11,2.584),f.at(8.47,2.584),.078,3.03)
  const apron=[]
  for(const [u,d]of [[.54,2.661],[8.46,2.661],[8.894,5.808],[.124,5.83]]){
    const q=f.at(u,d)
    apron.push(q.x,q.z)
  }
  courtApron(w,{p:apron,material:'grit',access:true})
  const end=edge(w.buildings[1279].p,3)
  barrier(end.point(7.085,.372),end.point(10.921,.372),.377,.802)
  const school=w.doors[296]
  if(school?.b?.id===588&&school.b.addr==='улица 8 Марта, 19'){
    school.school55=school.b.school55=true
    const entry=localFrame(school.x,school.z,Math.atan2(-school.nx,school.nz))
    awning(w,entry,-3.45,3.45,.02,4,3.96,4.18)
    const {post}=clearanceTools(w)
    for(const x of [-3.161,3.161])for(const v of [.137,3.704])post(entry.at(x,v),.091,3.95)
  }
  const t=w.buildings[2583]
  if(t?.addr!=='улица Тюленина, 19'||t.parts||t.doors.length)return
  Object.assign(t,{type:'house',levels:2,h:6.14,material:'brick',color:'#bc713f',
    roof:'#57483a',roofShape:'hipped',cottageRise:1.574,bitvy51:true,tyulenina55:true})
  const e=edge(t.p,2)
  const front=localFrame(e.x,e.z,e.angle)
  awning(w,front,7.88,e.length,.018,1.306,2.574,3.167)
  clearanceTools(w).post(front.at(6.009,1.083),.039,2.456)
  t.bitvyNumber={...e.point(7.783),nx:e.nx,nz:e.nz}
  const p=[]
  for(const [u,d]of [[8.24,.05],[15.917,.05],[16.745,3.664],[7.969,3.725]]){
    const q=e.point(u,d)
    p.push(q.x,q.z)
  }
  courtApron(w,{p,material:'grit',access:true})
}

// The northern frontage at no. 25. Leave both returns open at the
// side gates. Individual spans use the usual breakable picket layer.
function telmanaFence(w,b){
  const front=edge(b.p,1),sections=[]
  if(!w.layers.plotFence)return sections
  const n=10,width=front.length/n
  for(let i=0;i<n;i++){
    const p={...front.point((i+.5)*width,4.76),angle:front.angle,width,h:1.757,
      kind:'picket',finish:2,color:i<2?0x67332b:0x874238,house:b.id}
    w.layers.plotFence.insert(p,p.x,p.z,p.x,p.z,2.6)
    sections.push(p)
  }
  return sections
}
