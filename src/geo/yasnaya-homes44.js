import {indexNumberedHomes,pairPorches} from './medvedevo-homes41.js'
import {edge} from './blocks.js'
import {courtApron} from './court-aprons.js'
import {clearanceTools} from './civic-square.js'

// A pair of entrances opens onto the same first-floor landing. The last
// stairwell is set into the corner beside the taller east wing.
export const yasnayaHomes={first:8131,profiles:[
  [29814,'улица Дмитрия Средина, 9А',12,4,[
    [0,10.05,7058],[0,29.4,7059],[0,48.2,7060],[0,68.6,7061],[0,87.4,7062],
    [0,103.05,null],[4,110.2,null],[4,90.4,null],[4,72.1,null],[4,51.7,null],[4,32.9,null]
  ]]
]}

function pave(w,e,a,b,c,d,material='tar',kerbs){
  const p=[]
  for(const [u,v] of [[a,b],[c,b],[c,d],[a,d]]){
    const q=e.point(u,v)
    p.push(q.x,q.z)
  }
  courtApron(w,{p,material,kerbs,access:false})
}

function rearWalk(w,b){
  const wall=edge(b.p,4)
  // The actual path continues to the north-west parking pocket. The
  // terrain east of the building is a dirt path, not a road for traffic.
  pave(w,wall,-6.45,4.92,133.7,7.68,'tar',[[0,0,139.61],[2,.54,140.15]])
  const reserve=clearanceTools(w).reserve
  for(const d of b.doors){
    const p=d.porch
    if(p?.suburb!=='yasnaya44')continue
    if(p.stairNo<=6){
      if(p.stairNo<6)p.side='court'
      continue
    }
    p.stairNo-=6
    p.side='street'
    const west=p.u>64
    const road=w.segments[west?54768:75019]
    const path=[wall.point(p.u,.956),wall.point(p.u,6.3),wall.point(west?133.3:-6.3,6.3)]
    d.measuredWalk={path,road,depth:.956}
    // Avoid painting several coincident strips for the common walk.
    p.shortWalk=true
    pave(w,wall,p.u-1.071,.11,p.u+1.071,4.92,'stone')
    reserve(path[0],path[1],1.53)
    reserve(path[1],path[2],1.53)
  }
  pairPorches(b)
}

function serviceWing(w,b){
  const e=edge(b.p,5)
  const L=e.length,top=3.12
  const lines=[[.6,.01,.6,3.54],[.6,3.54,L-.7,3.54],[L-.7,3.54,L-.7,.01]]
  // The compact service block meets the facade, leaving both end walks
  // clear of its vents and the road on the western side.
  for(const [x,z,u,v] of lines){
    const a=e.point(x,z),b=e.point(u,v),len=Math.hypot(u-x,v-z)
    const s={a,b,len,dx:(b.x-a.x)/len,dz:(b.z-a.z)/len}
    w.layers.fixed.insert({s,r:.064,top},a.x,a.z,b.x,b.z,5.1)
  }
  for(const d of [.63,1.77,2.91]){
    const a=e.point(1.22,d),b=e.point(L-1.32,d),len=L-2.54
    const s={a,b,len,dx:(b.x-a.x)/len,dz:(b.z-a.z)/len}
    w.layers.fixed.insert({s,r:.592,top},a.x,a.z,b.x,b.z,5.62)
  }
}

function school(w,b){
  const wall=edge(b.p,0)
  const fence=w.sites.schoolFence=[]
  // Panel endpoints leave space for the west footway, the short return
  // road and the two pedestrian gates. Each panel keeps its own damage.
  const row=(u,v,x,z)=>{
    const a=wall.point(u,v),b=wall.point(x,z)
    const len=Math.hypot(x-u,z-v),n=Math.ceil(len/2.42)
    const angle=Math.atan2(b.z-a.z,b.x-a.x)
    for(let i=0;i<n;i++){
      const t=(i+.5)/n
      const q=wall.point(u+(x-u)*t,v+(z-v)*t)
      const panel={...q,width:len/n,angle,h:1.53,kind:'picket',finish:3,color:0x35844b}
      w.layers.plotFence.insert(panel,q.x,q.z,q.x,q.z,2.6)
      fence.push(panel)
    }
  }
  row(0,.15,-1.947,.15)
  row(-1.947,.15,-1.947,8.48)
  row(-1.947,11.67,-1.947,37.31)
  row(-1.947,37.31,50.7,37.31)
  row(53.66,37.31,110.19,37.31)
  row(110.19,37.31,110.19,11.67)
  row(110.19,8.48,110.19,.15)
  row(110.19,.15,105.14,.15)
  pave(w,wall,-1.947,8.52,110.19,11.63,'tar',[[2,2,54],[2,56,110]])
  pave(w,wall,-3.33,8.79,-1.947,11.27,'stone')
  pave(w,wall,110.19,8.79,111.16,11.27,'stone')
  pave(w,wall,3.65,4.57,101.39,6.52,'stone')
  pave(w,wall,50.96,6.52,53.42,8.52,'stone')
  pave(w,wall,50.96,11.63,53.42,37.25,'stone')
  // A diagonal extension meets the short spur from the southern lane.
  const {a,dx,dz}=w.segments[49996]
  const foot=t=>({x:a.x+dx*t+dz*24.6,z:a.z+dz*t-dx*24.6})
  const link=[wall.point(50.96,37.25),wall.point(53.42,37.25),foot(50.7),foot(49.2)]
  courtApron(w,{p:link.flatMap(q=>[q.x,q.z]),material:'stone',access:false})
  for(const u of [12.93,52.19,91.46]){
    pave(w,wall,u-1.62,0,u+1.62,4.57,'stone')
  }
}

export function yasnayaCourts(w){
  if(w.doors.length!==yasnayaHomes.first||!w.layers.plotFence)return
  const b=w.buildings[29814],a=w.buildings[23767]
  if(a?.addr!=='улица Дмитрия Средина, 7А'||a.p.length!==8||b?.p.length!==12)return
  indexNumberedHomes(w,yasnayaHomes,'yasnaya44')
  if(b.suburbHome!=='yasnaya44')return
  rearWalk(w,b)
  serviceWing(w,b)
  school(w,a)
}
