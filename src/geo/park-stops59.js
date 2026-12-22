import {courtApron} from './court-aprons.js'
import {localFrame,awning,clearanceTools} from './civic-square.js'

// Coordinates are measured from the centre of the adjacent lane of traffic.
// Keep each stop record in place, including the direction used in old saves.
const locations=[
  [321,'Центральный парк культуры и отдыха',211.13,-254.251,-1.217356,.362,9.096,2.528,10.82],
  [30,'Театральная',54.441,172.989,-1.217806,1.815,10.789,4.608,14.126],
  [306,'Театральная',69.172,133.018,1.923935,0,9.89,0,13.053],
  [232,'Центральная',279.109,-439.579,1.921602,0,11.148,0,15.123]
]
export function parkStops59(w){
  if(!w.sites.stopPosts57||w.sites.parkStops59)return
  const sites=w.sites.parkStops59=[],posts=w.sites.stopPosts57
  const {barrier,reserve}=clearanceTools(w)
  for(const [id,name,x,z,angle,u,d,h,far]of locations){
    const road=localFrame(x,z,angle),q=w.stops[id],c=road.at(u,d)
    if(q?.name!==name||Math.hypot(q.x-c.x,q.z-c.z)>5)return
    const f=localFrame(c.x,c.z,angle+Math.PI),{at}=f
    const flower=id===30,a=flower?-.685:h,depth=flower?1.31:.776
    const left=id===232?-9.2:-6.85,right=id===232?4.782:8.924
    const p=[road.at(left,3.54),road.at(right,3.54),road.at(right,far),road.at(left,far)]
    courtApron(w,{p:p.flatMap(p=>[p.x,p.z]),material:'stone',access:false})
    if(id===321)posts.set(q,{sign:road.at(-5.342,6.413),bin:road.at(3.355,7.912)})
    if(id===30)posts.set(q,{sign:road.at(-3.866,6.238),bin:road.at(7.434,8.267)})
    if(id===306)posts.set(q,{sign:road.at(-3.434,6.528),bin:road.at(4.203,7.913)})
    sites.push({...f,id,h,a,depth})
    if(!h)continue
    barrier(at(-h,-depth),at(h,-depth),.057,2.448)
    for(const v of flower?[-h,a,h]:[-h,h])barrier(at(v,-depth),at(v,depth),.061,2.448)
    if(flower){
      barrier(at(a,depth),at(h,depth),.062,2.448)
      awning(w,f,a,h,-depth,depth,0,2.448)
    }
    barrier(at(-h+.531,.336-depth),at(a-.531,.336-depth),.223,.459)
    awning(w,f,-h-.16,h+.16,-depth-.148,depth+.21,2.448,2.747)
    reserve(at(-h-.24,0),at(h+.24,0),depth+1.23)
  }
}
