import {placeNumberedPorch,pairPorches} from './medvedevo-homes41.js'
import {edge} from './blocks.js'
import {sections} from './edge-homes43.js'
import {courtApron} from './court-aprons.js'

const friendship='улица Дружбы, 77',yan='улица Яна Крастыня, 4'
// Building, wall, longitudinal station (null keeps the OSM point),
// stair number, permanent ID, number of outside treads.
export const westStairs61=[
  [16,4,66.97,1,null,3],[16,4,41.24,2,null,3],[16,4,11.97,3,null,3],
  [14,4,2.638,4,null,3],[14,1,1.995,5,null,2],[14,23,9.57,6,2876,3],
  [15,0,12.83,7,null,3],
  [21,5,null,1,2526,2],[21,5,26.505,2,null,2],
  [20,20,null,3,2525,2],[20,0,null,4,2521,3],[20,0,null,5,2522,3],
  [20,0,null,6,2523,3],[20,0,81.412,7,null,2],[20,3,null,8,2524,2],
  [20,0,2.152,3,null,2]
]

export function westArches61(w,box,contains){
  if(!w.sites.century61||w.sites.westArches61)return
  const homes=[14,15,16,17,20,21].map(i=>w.buildings[i])
  if(homes.some((b,i)=>!b||b.addr!==(i<4?friendship:yan)||b.levels!==9||b.volumes))return
  const a=w.buildings[20],c=w.buildings[21]
  if(a.parts?.length!==5||c.parts?.length!==1)return
  for(const [id,i,u,n,key] of westStairs61){
    const b=w.buildings[id]
    if(i*2>=b.p.length||u!=null&&u>edge(b.p,i).length-1.6)return
    if(key==null)continue
    const d=w.doors[key],p=d?.porch
    if(d?.b!==b||!p||d.opposite||Boolean(p.estimated)!==(u!=null)||p.ref&&Number(p.ref)!==n)return
  }
  const service=w.buildings[30258]
  if(service?.p[0]===-3814.8&&!service.addr&&!service.doors.length)
    Object.assign(service,{cornerUtility:true,roofShape:'flat',type:'service'})
  const site=w.sites.westArches61={first:w.doors.length,aprons:[]}
  for(const b of homes){
    b.structure='brick'
    b.west61=b.id<20?'bay':'red'
    b.suburbHome='west61'
    b.roofShape='flat'
    if(b.id<20){
      b.year=1994
      b.levels=10
      b.h=31.64
    }
    for(const span of b.spans||[])span.h=b.h
  }
  for(const [id,i,x,n,key,count] of westStairs61){
    const b=w.buildings[id],e=edge(b.p,i)
    const p=key==null?null:w.doors[key].porch
    const u=x??((p.x-e.x)*e.nz-(p.z-e.z)*e.nx)
    placeNumberedPorch(w,b,i,u,n,key,count,'west61')
    if(id===20&&n===3)(p||b.porches.at(-1)).side=key==null?'court':'street'
  }
  pairPorches(a)
  // The mapped roof of section 3 covers half the through passage. Only
  // its overhead span continues past the wall above the footpath.
  a.parts[3]={...a.parts[3],p:[...a.p.slice(0,2),...a.parts[3].p.slice(6,16),...a.p.slice(44)]}
  c.h=19.1
  c.levels=6
  c.parts=[{p:c.p,h:18.6,base:0}]
  a.spans[0].h=16
  for(const b of [a,c]){
    sections(b,box,contains)
    for(const [j,v] of b.volumes.entries()){
      v.westWing=j
      v.suburbHome='west61'
    }
  }
  for(const b of homes)for(const d of b.doors){
    if(!d.porch)continue
    const p=d.porch,e=edge(b.p,p.i)
    const seg=b.id===14?[85910,85911,85912][p.stairNo-4]:
      b.id===15?85913:b.id===16?85909:b.id===21?88208:p.stairNo===8?88230:p.side==='street'?null:88229
    if(!seg)continue
    const s=w.segments[seg]
    const depth=((s.a.z-p.z)*s.dx-(s.a.x-p.x)*s.dz)/(p.nz*s.dx-p.nx*s.dz)
    if(!(depth>.7&&depth<13))continue
    const polygon=[[-1,0],[1,0],[1,depth+.2],[-1,depth+.2]].flatMap(([u,z])=>{
      const v=e.point(p.u+u,z)
      return [v.x,v.z]
    })
    site.aprons.push(courtApron(w,{p:polygon,material:'stone'}))
  }
}

// Pockets border the two service drives. Each row has an independent
// paved apron ending before the cross paths and the two narrow arches.
export function westBays61(w){
  if(!w.sites.chavaynaLots61||w.sites.westBays61||w.buildings[16]?.addr!==friendship)return []
  const site=w.sites.westBays61={first:w.parking.length,count:0,areas:[]}
  const out=[]
  for(const [house,id,d,u,n]of [
    [14,20814,5.977,19.36,8],
    [14,20816,6.037,10.155,4],
    [14,20818,6.041,15.777,6],
    [16,20818,-5.916,17.713,5],
    [16,20819,-5.916,15.507,7],
    [16,20819,6.04,18.262,8],
    [20,23552,-6.018,22.386,6],
    [20,23552,-6.018,46.845,5]
  ]){
    const s=w.segments[id],side=Math.sign(d)
    const at=(a,b)=>[s.a.x+s.dx*a-s.dz*b,s.a.z+s.dz*a+s.dx*b]
    out.push([-house,...at(u,d),Math.atan2(s.dz,s.dx)+(side<0?Math.PI:0),n,true,'unmarked',.72])
    const A=u-n*1.42-.163,B=u+n*1.42+.163
    const a=side*(s.r.width*.5-.087),b=d+side*2.965
    site.areas.push(courtApron(w,{p:[...at(A,a),...at(A,b),...at(B,b),...at(B,a)]}))
    site.count+=n
  }
  return out
}
