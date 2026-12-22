import {edge} from './blocks.js'
import {indexNumberedHomes} from './medvedevo-homes41.js'
import {courtApron} from './court-aprons.js'
import {clearanceTools,awning,entranceFrame} from './civic-square.js'
import survey from './petrova44.json' with {type:'json'}
import before from './homes41.json' with {type:'json'}

// The 12Б lobby is recessed into the return between the point block and
// the panel slab. Give the first bay of the slab to the point block. The
// outside boundary and the wall facing the courtyard remain continuous.
const joint=9.62
export function petrovaCorner(w){
  if(w.sourceSha256!==before.source)return
  const slab=w.buildings[519],tower=w.buildings[520],drive=w.roads[15066]
  if(slab?.p[6]!==1971.9||tower?.p[14]!==1971.9||tower.p.length!==34||
     drive?.p[4]!==2073.7||w.buildings[557]?.p[0]!==2052)return
  // Autofitted doors for these two wings depend on the length of
  // the wall. Recover their release 43 positions before splitting it.
  const front=edge(slab.p,3),end=edge(tower.p,8)
  const previous=Array.from({length:5},(_,i)=>front.point((i+.5)*front.length/5,.956))
  previous.push(end.point(end.length*.5,.956))
  const a=front.point(joint),b=edge(slab.p,1)
  const c=b.point(b.length-joint)
  tower.p=[...tower.p.slice(0,16),a.x,a.z,c.x,c.z,...slab.p.slice(4,6),...tower.p.slice(16)]
  slab.p=[...slab.p.slice(0,4),c.x,c.z,a.x,a.z]
  // The return beside the Chavayna 14 loading wall was less than a
  // van's turning radius from the corner of the service lane.
  const loading=w.roads[3562]
  if(loading?.p[4]===1869.7&&loading.p[5]===372.6)loading.p.splice(4,2,1868.8,370.3)
  drive.width=4.36
  drive.unmarked=true
  w.sites.petrovaCorner={previous}
}

const homes=[
  [519,'улица Петрова, 12',9,1,[[3,21-joint,3705],[3,43-joint,3706],[3,66.04-joint,3707],[3,87.85-joint,3708],[3,109.85-joint,3709]]],
  [520,'улица Петрова, 12Б',11,2,[[7,5.67,3710]]],
  [557,'улица Петрова, 12А',9,1,[[2,9.43,3775],[2,35.44,3776],[2,61.44,3777],[2,86.22,3778],[2,111,3779]]]
]

export function petrovaEntrances(w){
  if(!w.sites.petrovaCorner||w.doors.length<survey.first)return
  indexNumberedHomes(w,{first:w.doors.length,profiles:homes},'petrova12')
  if(w.buildings[520].suburbHome!=='petrova12')return
  for(const [i,p] of w.sites.petrovaCorner.previous.entries())w.doors[3705+i].previousPorch=p
  for(const [id] of homes){
    const b=w.buildings[id]
    if(b.suburbHome!=='petrova12')continue
    b.type='apartments'
    b.surveyedPorches=b.porches.length
    if(id===520)continue
    b.petrovaPanel='grey'
    const {barrier}=clearanceTools(w)
    for(const p of b.porches){
      const hall=entranceFrame(p)
      const width=id===519?1.423:2.541,len=id===519?1.83:1.946
      p.petrovaHall={width,len}
      awning(w,hall,-width,width,0,len,2.684,2.881)
      for(const side of [-1,1]){
        const u=(width-.079)*side
        barrier(hall.at(u,.025),hall.at(u,len-.083),.079,2.684)
      }
    }
  }
}

// Only short bays opposite the entrances. The wooded half of the 12А
// frontage, fire access at the corner and the pitches remain open.
const rows=[
  [520,81448,-1,9.64,3],
  [519,81449,1,74.4,6],
  // The original OSM lot already supplies eleven bays from 5.9 to
  // 34.3 m on the 12A frontage. Continue it beyond, not on top.
  [519,81449,1,17.97,5],
  [519,81449,1,52.191,4],
  [557,81450,1,40.561,2]
]
const local=(s,u,v)=>[s.a.x+s.dx*u-s.dz*v,s.a.z+s.dz*u+s.dx*v]
export function petrova12Parking(w){
  if(!w.sites.petrovaCorner||!w.sites.nurseryAisle)return []
  return rows.map(([id,n,side,u,count])=>{
    const s=w.segments[n]
    return [-id,...local(s,u,side*5.935),Math.atan2(side*s.dz,side*s.dx),count,true,'unmarked']
  })
}

export function petrova12Paving(w){
  if(!w.sites.petrovaCorner||!w.sites.nurseryAisle)return
  for(const [,n,side,u,count] of rows){
    const s=w.segments[n],a=u-count*1.42-.23,b=u+count*1.42+.23
    courtApron(w,{p:[...local(s,a-.72,2.095*side),...local(s,b+.72,2.095*side),
      ...local(s,b,8.92*side),...local(s,a,8.92*side)],kerbs:[1,3],access:false})
  }
  // Keep the apron of the older row next to the new pavement.
  const row=w.segments[81450]
  courtApron(w,{p:[...local(row,3.98,2.035),...local(row,36.64,2.035),
    ...local(row,36.31,11.38),...local(row,4.212,11.38)],access:false})
  for(const [n,from,to] of [[81449,-.38,1.31],[81450,-1.16,.19]]){
    const s=w.segments[n]
    courtApron(w,{p:[...local(s,from,-2.16),...local(s,s.len+to,-2.16),
      ...local(s,s.len+to,-4.074),...local(s,from,-4.074)],material:'stone',kerbs:[0]})
  }
}

export function petrovaRink(w){
  if(!w.sites.petrovaCorner)return
  const p=w.sites.recreation?.find(q=>q.area===1225)
  if(!p||w.areas[1225]?.p[0]!==1975.5)return
  const {post,barrier}=clearanceTools(w)
  p.redBoards=[]
  p.walks=[]
  p.lamps=[[-17.74,-16.31],[15.51,-16.7],[-14.64,16.79],[16.69,16.26]]
  const rim=w.areas[p.area].p
  for(let i=0;i<rim.length/2;i++){
    const wall=edge(rim,i),high=wall.length<33
    const add=(a,b)=>{
      const start=wall.point(a),end=wall.point(b)
      p.redBoards.push({start,end,len:b-a,angle:wall.angle,high})
      barrier(start,end,.078,high?2.871:1.168)
    }
    if(i===4||i===10){
      const u=i===4?wall.length-8.6:wall.length-7.4
      add(0,u-1.22)
      add(u+1.22,wall.length)
      p.walks.push({a:wall.point(u,-.28),b:wall.point(u,4.52),width:2.44})
    }else add(0,wall.length)
  }
  for(const [u,v] of p.lamps)post({x:p.x+p.c*u-p.s*v,z:p.z+p.s*u+p.c*v},.149,9.78)
}
