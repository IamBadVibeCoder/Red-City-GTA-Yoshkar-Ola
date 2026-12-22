import {indexNumberedHomes} from './medvedevo-homes41.js'
import {awning,clearanceTools,localFrame} from './civic-square.js'
import {courtApron} from './court-aprons.js'
import {edge} from './blocks.js'

// The map pins follow the bend, from the dairy end to the west. Six
// original door identifiers remain attached to this address in order.
const block=[402,'улица Карла Либкнехта, 100',10,4,[
  [4,17.92,null,3],[5,13.07,3479,4],[6,15.65,3480,3],
  [6,41.29,3481,4],[6,66.43,3482,5],[6,91.74,3483,5],[6,116.7,3484,5]
]]
const group={first:8146,profiles:[block]}

export function liebknecht100(w){
  if(w.doors.length!==group.first)return
  indexNumberedHomes(w,group,'liebknecht100')
  const b=w.buildings[402]
  if(b?.suburbHome!=='liebknecht100')return
  b.surveyedPorches=7
  b.liebknecht=true
  const {barrier}=clearanceTools(w)
  for(const p of b.porches){
    const n=p.stairNo
    const f=localFrame(p.x,p.z,Math.atan2(-p.nx,p.nz))
    const {at}=f
    const length=n===1?2.77:n===3?2.92:3.12
    const left=n===2?-2.86:-3.24,right=1.31
    const top=3.48,base=n<=3?2.54:3.08
    p.lobby={length,left,right,top,base}
    // Full-height box to the left of the steps. Do not mask the
    // opening itself or the small exterior landing at the foot.
    awning(w,f,left,right,0,length,base,top)
    barrier(at(-1.156,0),at(-1.156,length-.134),.135,base)
    barrier(at(left+.142,0),at(left+.142,length-.134),.142,base)
    barrier(at(left+.142,length-.134),at(-1.156,length-.134),.135,base)
    barrier(at(1.174,0),at(1.174,length-.134),.136,base)
    if(n===4){
      // A low extension clad in horizontal siding occupies the next bay.
      const end=5.53,v=2.92
      awning(w,f,right,end,0,v,2.77,3.215)
      barrier(at(right,v-.127),at(end-.127,v-.127),.127,2.77)
      barrier(at(end-.127,0),at(end-.127,v-.127),.127,2.77)
    }
    if(n===7){
      const s=w.sites.courtyardSteps.find(step=>step.porch===p)
      s.ramp={...s,count:0,depth:4.08,edge:-.184}
    }
    const points=[at(left-.32,0),at(right+.36,0),at(right+.36,length+.98),at(left-.32,length+.98)]
    courtApron(w,{p:points.flatMap(q=>[q.x,q.z]),material:'stone'})
  }
  const corner=edge(b.p,4),bend=edge(b.p,5)
  for(const [wall,from,to,outer] of [[corner,3.1,corner.length+2,6.42],[bend,-1.47,bend.length+1.6,6.87]]){
    const p=[wall.point(from,3.57),wall.point(to,3.57),wall.point(to,outer),wall.point(from,outer)]
    courtApron(w,{p:p.flatMap(q=>[q.x,q.z]),material:'stone'})
  }
  // The rack stands on the projecting kerb, beside the asphalt and
  // outside the gangway between the two wings.
  const rack=corner.point(10.49,4.52)
  w.sites.bikeRacks=[{...rack,angle:corner.angle}]
  const front=edge(b.p,6)
  const band=[front.point(-.36,3.8),front.point(front.length+.46,3.8),
    front.point(front.length+.46,5.35),front.point(-.36,5.35)]
  courtApron(w,{p:band.flatMap(q=>[q.x,q.z]),material:'stone'})
}

// The arms around Pavlenko 53 join at opposite ends of a short piece
// of driveway. A single shared node forced vehicles back through a
// 163-degree hairpin. Preserve the edge count and street graph IDs.
export function liebknechtDrive(w){
  const r=w.roads[6544]
  if(r?.p[12]!==2882.2||r.p[14]!==2987.6||w.buildings[402]?.addr!==block[1])return
  const north=w.roads[3569],south=w.roads[8712]
  if(north?.p.at(-2)!==2873.3||south?.p.at(-2)!==2873.3||r.p[10]!==2873.3)return
  const west=[2874.14,86.63],east=[2884.08,87.33]
  south.p.splice(-2,2,...west)
  north.p.splice(-2,2,...east)
  r.p.splice(10,6,...west,...east,2987.98,123.51)
  w.sites.libDrive=true
}

const strips=[
  [41977,1,20.8,5],[41977,1,43.6,4],
  [41977,-1,10.8,3],[41977,-1,46.6,5],[41977,-1,88.8,9],
  [41979,-1,16.3,5]
]
const local=(s,u,v)=>[s.a.x+s.dx*u-s.dz*v,s.a.z+s.dz*u+s.dx*v]
export function liebknechtParking(w){
  if(!w.sites.libDrive||!w.sites.nurseryAisle)return []
  return strips.map(([id,side,u,count])=>{
    const s=w.segments[id]
    return [-402,...local(s,u,6.024*side),Math.atan2(side*s.dz,side*s.dx),count,true,'unmarked']
  })
}
export function liebknechtPaving(w){
  if(!w.sites.libDrive||!w.sites.nurseryAisle)return
  courtApron(w,{p:[2985.54,122.34,3004.48,119.18,3009.14,110.574,
    3012.03,111.49,3010.1,117.019,3011.65,124.9,3002.9,131.37,2998,131.686,
    2993.71,130.23,2982.36,126.45]})
  courtApron(w,{p:[2902.62,94.883,2904.26,88.154,2916.99,92.768,2914.38,99.582]})
  for(const [id,side,u,count] of strips){
    const s=w.segments[id],a=u-count*1.42-.24,b=u+count*1.42+.24
    courtApron(w,{p:[...local(s,a-.67,2.163*side),...local(s,b+.67,2.163*side),
      ...local(s,b,8.925*side),...local(s,a,8.925*side)],kerbs:[1,3],access:false})
  }
}
