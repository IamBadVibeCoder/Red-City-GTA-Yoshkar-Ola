import {edge} from './blocks.js'
import {listedBranches} from './branches.js'
import {localFrame,clearanceTools,entranceFrame,awning} from './civic-square.js'

const buildings={
  12153:['institute',14.912],20389:['lyceum',14.91],
  13204:['mfc',12.797],13205:['westWing',12.797],13206:['eastWing',12.797],
  13201:['incubator',12.402],13202:['archive',12.418],13203:['annex',12.418],13200:['join',11.064]
}
// The OSM way is the path centre. Width of the arch is estimated from the
// street photos, not equated to the 1.8 metre strip of mapped footway.
function mfcPassage(centre,wing,index,pair,other,r,sill){
  const span=centre.spans[index]
  const [a,b]=pair.map(i=>edge(centre.p,i))
  const [c,d]=other.map(i=>edge(wing.p,i))
  const origin={x:(a.x+c.x)/2,z:(a.z+c.z)/2}
  const sign=index===0?1:-1,offset=r*sign
  const angle=Math.atan2(sign*(a.z-c.z),sign*(a.x-c.x))
  const frame=localFrame(origin.x,origin.z,angle),{at}=frame
  const depth=Math.hypot((b.x+d.x)*.5-frame.x,(b.z+d.z)*.5-frame.z)
  const place=(shell,i,u,v)=>{
    const p=at(u,v)
    shell.p[i*2]=p.x;shell.p[i*2+1]=p.z
  }
  place(centre,pair[0],offset,0);place(centre,pair[1],offset,-depth)
  place(wing,other[0],-offset,0);place(wing,other[1],-offset,-depth)
  if(index===1)place(centre,11,offset,.065)
  span.p=[at(-r,0),at(r,0),at(r,-depth),at(-r,-depth)].flatMap(p=>[p.x,p.z])
  span.base=sill
  span.h=centre.h
  span.gateway={frame,u:0,r,sill,depth}
}

export function prepareAcademy(data){
  const bs=data.buildings
  if(bs[13204]?.addr!=='улица Эшкинина, 8'||bs[13204].spans?.length!==2||
    bs[12153]?.name!=='Институт iSpring'||bs[20392]?.p?.[0]!==980)return
  for(const [id,[tag,h]] of Object.entries(buildings)){
    const b=bs[id]
    b.academy=tag
    b.h=h
    for(const s of b.spans||[])s.h=h
  }
  bs[20392].h=8.78
  mfcPassage(bs[13204],bs[13206],0,[8,7],[2,3],1.832,2.573)
  mfcPassage(bs[13204],bs[13205],1,[12,13],[3,2],2.171,3.167)
}
const campuses=[
  ['Институт iSpring','university','ispring-objects',[
    [20389,'улица Эшкинина, 8А',1,32.297],
    [12153,'улица Эшкинина, 8Б',3,8.376]
  ]],
  ['Государственный архив Республики Марий Эл','government','archive-rme',[[13202,'улица Эшкинина, 10В',7,17.063]]],
  ['Бизнес-инкубатор РМЭ','office','bink12',[[13201,'улица Эшкинина, 10Б',0,34.298]]]
]
export function academyIndex(w,contains){
  if(!w.buildings[13204]?.academy)return []
  const added=listedBranches(w,contains,campuses)
  const hall=w.buildings[20389].doors.find(d=>d.tenants.some(t=>t.source==='ispring-objects'))
  if(hall)added.push(...listedBranches(w,contains,[['Лицей «Инфотех»','school','infotech12',[[hall.b.id,hall.b.addr,hall.id]]]]))
  const {move,steps,reserve,post}=clearanceTools(w)
  const m=w.doors[1561],e=edge(m.b.p,10),p=e.point(5.317)
  move(m,localFrame(p.x,p.z,e.angle))
  steps(m,1.53,.494,3,1.88,2.865)
  const frame=entranceFrame(m)
  awning(w,frame,-2.61,2.61,.146,3.009,3.717,4.087)
  for(const k of [-1,1])post(frame.at(k*2.174,2.464),.139,3.785)
  const cup=w.doors[1848]
  steps(cup,1.157,.421,3,1.78,2.747)
  for(const id of [12153,20389,13201,13202]){
    const b=w.buildings[id],d=b.doors.find(d=>d.tenants[0]?.source)
    if(!d)continue
    if(id===13201)steps(d,1.57,.428,3,1.819,2.761)
    if(id===20389){
      steps(d,2.014,.456,3,1.819,2.947)
      awning(w,entranceFrame(d),-7.804,7.804,.019,1.048,3.278,14.894)
    }
  }
  for(const [id,i,reach] of [
    [20389,1,18.837],[12153,3,18.836],[13204,10,19.042],[13204,13,4.023],[13204,6,5.044],
    [13205,3,18.767],[13206,1,13.305],[13201,0,4.632],[13201,2,13.514],[13202,5,13.42],
    [13202,7,4.526],[20392,2,13.244]
  ]){
    const f=edge(w.buildings[id].p,i)
    reserve(f.point(-1.3,reach*.5),f.point(f.length+1.3,reach*.5),reach+.122)
  }
  return added
}
