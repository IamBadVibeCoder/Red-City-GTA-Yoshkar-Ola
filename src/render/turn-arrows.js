import {streetMarks} from '../geo/street-marks.js'

// A pair of rows belongs to the whole way. The many short segments
// introduced at stop lines and entrances must not each repeat the arrows.
const layouts=new WeakMap()
function approach(w,r,tags){
  const spans=[],rows=new Map()
  let length=0
  for(let i=2;i<r.p.length;i+=2){
    const x=r.p[i-2],z=r.p[i-1],len=Math.hypot(r.p[i]-x,r.p[i+1]-z)
    spans.push({x,z,len,at:length,dx:(r.p[i]-x)/len,dz:(r.p[i+1]-z)/len})
    length+=len
  }
  for(const dir of [1,-1]){
    const lanes=tags[dir>0?3:4]
    if(!lanes)continue
    const pair=[]
    for(const distance of [32,58]){
      const base=dir>0?length-distance:distance
      const part=spans.find(p=>base>=p.at&&base<=p.at+p.len)
      if(!part)break
      const t=base-part.at
      // Only a straight, uninterrupted 5 m footprint is usable.
      if(t<.25||t>part.len-.25||t+5*dir<.25||t+5*dir>part.len-.25)break
      const x=part.x+part.dx*(t+2.5*dir),z=part.z+part.dz*(t+2.5*dir)
      if(w.near(x,z,10,'crossings').some(q=>(q.x-x)**2+(q.z-z)**2<100))break
      const edge=spans[dir>0?spans.length-1:0]
      if(part.dx*edge.dx+part.dz*edge.dz<.94)break
      pair.push({part,t,lanes,dir})
    }
    if(pair.length!==2)continue
    for(const row of pair){
      const key=row.part.x+','+row.part.z
      if(!rows.has(key))rows.set(key,[])
      rows.get(key).push(row)
    }
  }
  layouts.set(r,rows)
  return rows
}

// ГОСТ Р 51256, Б.5. Bits from left to right are 1, 2 and 4.
// The handedness reverses on the return approach, including lane order.
function arrow(batch,s,y,t,side,dir,bits){
  const at=(d,u)=>{
    const x=t+d*dir,z=side+u*dir
    return [s.a.x+s.dx*x-s.dz*z,y,s.a.z+s.dz*x+s.dx*z]
  }
  const face=(a,b,c,d=c)=>batch.quad(0xf4eee2,a,b,c,d)
  const straight=bits&2,stem=straight?2.95:3.60
  face(at(0,-.075),at(0,.075),at(stem,.075),at(stem,-.075))
  if(straight)face(at(stem,-.375),at(stem,.375),at(5,0))
  for(const k of [-1,1]){
    if(!(bits&(k<0?1:4)))continue
    const h=straight?.35:2.6
    const p=(u,v)=>at(h+u,k*v)
    face(p(0,0),p(.6,.6),p(1.6,.6),p(1,0))
    face(p(-.1,.6),p(1.1,.9),p(2.4,.6))
  }
}

export function turnArrows(g,s,y){
  const r=s.r,tags=streetMarks(g.world,r)
  if(!tags||(!tags[3]&&!tags[4])||tags[2]&4||r.speed>60||r.bridge)return
  const rows=layouts.get(r)||approach(g.world,r,tags)
  const road=s.source||s,offset=s.offset||0
  const list=rows.get(road.a.x+','+road.a.z)
  if(!list)return
  for(const {part,t,lanes,dir} of list){
    if(t<offset||t>=offset+s.len||Math.abs(part.len-road.len)>.01)continue
    for(let i=0;i<lanes.length;i++){
      const side=dir*r.width*(.5-(lanes.length-i-.5)/r.lanes)
      arrow(g.use('stripes'),s,y+.013,t-offset,side,dir,Number(lanes[i]))
    }
  }
}
