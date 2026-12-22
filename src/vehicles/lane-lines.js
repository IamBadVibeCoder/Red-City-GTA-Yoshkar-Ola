import {forkCut} from '../render/road-forks73.js'
import {paintedLanes} from '../life/lanes.js'
import {course,paintRun} from '../render/stripe-flow.js'
import {streetMarks,dividingLine} from '../geo/street-marks.js'

// The direction and endpoints below are always those of the source
// roadway. No shifted nodes enter the routing or vehicle simulation.
function trim(s,node,side,sign){
  let cut=forkCut(s,node,side)
  for(const other of node.links){
    if(other===s||!other.r.drive||other.r.type==='service')continue
    const cross=s.dx*other.dz-s.dz*other.dx
    if(Math.abs(cross)<.42)continue
    const run=s.dx*other.dx+s.dz*other.dz
    const hit=side*run/cross*sign
    cut=Math.max(cut,hit+(other.r.width*.5+.35)/Math.abs(cross))
  }
  return cut
}

function lanes(group,s,y,twoWay){
  const road=s.source||s,r=road.r,w=r.width,section=paintedLanes(road)
  const tags=streetMarks(group.world,r)
  if(tags?.[2]&4)return
  if(twoWay?w<5.9:!section)return
  const offset=s.offset||0,run=course(group.world,road)
  const paint=group.use('stripes'),cuts=[]
  const x=s.a.x+s.dx*s.len*.5,z=s.a.z+s.dz*s.len*.5
  for(const q of group.world.near(x,z,s.len*.5+14,'crossings')){
    const u=q.x-s.a.x,v=q.z-s.a.z
    if(Math.abs(s.dx*v-s.dz*u)>w*.5+1)continue
    cuts.push(s.dx*u+s.dz*v)
  }
  cuts.sort((a,b)=>a-b)
  function line(a,b,side){
    if(b-a<.001)return
    paintRun(group,s,paint,0xece7da,y+.011,a,b,side)
  }
  function mark(side,solid=false){
    const start=trim(road,road.a,side,1)-offset,end=road.len-trim(road,road.b,side,-1)-offset
    if(solid){
      let a=Math.max(0,start)
      const b=Math.min(end,s.len)
      for(const cross of cuts){
        line(a,Math.min(cross-2.27,b),side)
        a=Math.max(a,cross+2.27)
      }
      line(a,b,side)
      return
    }
    const length=r.speed>60?4:2,period=4*length
    // A surface-bound dash must be clipped and resumed on the next
    // mesh. Logical layout visitors still receive each complete dash once.
    const split=!!paint.road
    const base=run.phase-offset
    const first=base+Math.ceil((-(split?length:0)-base)/period)*period
    for(let d=first;d<s.len;d+=period){
      if((!run.a&&d<start)||(!run.b&&d+length>end))continue
      if(cuts.some(c=>c>d-4&&c<d+length+4))continue
      line(Math.max(d,0),Math.min(d+length,split||!s.source?s.len:Infinity),side)
    }
  }
  if(twoWay){
    const centre=dividingLine(group.world,r)
    const n=tags?.[0]&&tags[1]?r.lanes:section?2*section.count:!r.lanes&&w>=12?4:2
    if(n===2)return mark(0)
    for(const sign of [-1,1])mark(centre+sign*.15,true)
    for(let i=1;i<n;i++){
      const side=w*(i/n-.5)
      if(Math.abs(side-centre)>.01)mark(side)
    }
  }else for(let i=1;i<section.count;i++)mark(section.w*(i-section.count*.5))
}

export function paintLanes(group,s,y){
  if(s.r.oneway)lanes(group,s,y,false)
}
export function paintTwoWay(group,s,y){
  if(!s.r.oneway)lanes(group,s,y,true)
}
