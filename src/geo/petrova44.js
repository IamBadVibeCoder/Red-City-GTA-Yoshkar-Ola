import {lay} from './walk.js'
import {indexNumberedHomes} from './medvedevo-homes41.js'
import survey from './petrova44.json' with {type:'json'}

// The two footprints on either side of an arch share one stair sequence.
// Each wall distance is measured from the first vertex of the OSM edge.
// These are positions fitted to the map pins, not surveyed thresholds.
const panels={3216:'grey',3217:'grey',29746:'ochre',6305:'red',6306:'red',208:'red',23714:'ochre'}

export function petrovaHomes(w){
  if(w.doors.length!==survey.first)return
  indexNumberedHomes(w,survey,'petrova44')
  for(const [id] of survey.profiles){
    const b=w.buildings[id]
    if(b?.suburbHome!=='petrova44')continue
    b.type='apartments'
    b.structure=panels[id]?'panel':'brick'
    if(panels[id])b.petrovaPanel=panels[id]
    b.surveyedPorches??=b.porches.length
    if(id===3216)roundPassage(w,b,43194,2.025)
    if(id===6305)roundPassage(w,b,51786,2.34)
    if(id===13193)roundPassage(w,b,51952,2.34,51953,3.102,.698)
  }
}

// The western openings are semicircular. No. 28 has a flatter crown.
// The chords and orientation follow the service roads crossing the split outlines.
// gatewayCeiling uses this same local basis for capsules and sight lines.
function roundPassage(w,b,id,r,last=id,sill=2.41,rise=r){
  const first=w.segments[id],final=w.segments[last],span=b.spans?.[0]
  if(!first?.r.passage||!final?.r.passage||!span)return
  const {a}=first,{b:end}=final
  if(Math.hypot(a.x+end.x-2*span.x,a.z+end.z-2*span.z)>.15)return
  const dx=end.x-a.x,dz=end.z-a.z,front=Math.hypot(dx,dz)
  const frame={x:a.x,z:a.z,c:dz/front,s:-dx/front,angle:Math.atan2(-dx,dz)}
  span.gateway={frame,u:0,r,sill,rise,back:0,front,top:b.h}
  span.base=sill
}

// A diagonal line straight from a door to its nearest road cuts across
// one handrail. On the deep flights reach the foot first, then turn.
export function petrovaWalks(w){
  for(const [id,n] of [[13115,4],[23677,2]]){
    const d=w.buildings[id]?.doors.find(d=>d.porch?.suburb==='petrova44'&&d.porch.stairNo===n)
    if(!d)continue
    const s=w.sites.courtyardSteps.find(s=>s.porch===d.porch)
    const base=s.at(0,s.depth+.53)
    const rest=lay(w,{...base,nx:s.nx,nz:s.nz,extra:true})
    if(rest)d.measuredWalk={...rest,path:[s.at(0,.956),...rest.path],depth:.956}
  }
}

// No. 18A. The OSM turn was 2.97 m beyond the arch, cutting across
// both adjoining entrance flights. Move the shared junction 2.42 m
// along the passage axis. Keep the two drives and footway connected.
export function petrovaJunction(w){
  if(w.buildings[3216]?.addr!=='улица Петрова, 18А')return
  const refs=[[1402,14],[6741,2],[13829,4]]
  if(!refs.every(([k,i])=>w.roads[k]?.p[i]===1936.1&&w.roads[k].p[i+1]===-36))return
  for(const [k,i] of refs){
    const road=w.roads[k]
    road.p=road.p.slice()
    road.p[i]=1938.37
    road.p[i+1]=-35.165
  }
}
