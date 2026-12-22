import {edge} from './blocks.js'
import {clearanceTools,localFrame} from './civic-square.js'
import {lay} from './walk.js'

// The Yandex entrance marker faces east (105.34°) into the courtyard.
// In the school pictures the public leaf is just left of the middle
// support. Extrude the central block only above the covered landing.
export function kuyarSchool(world,box){
  const d=world.doors[1265],b=world.buildings[9644]
  if(!b||d?.b!==b||b.addr!=='Садовая улица, 20'||b.p[12]!==5890.4||b.p.length!==36)return
  const p=b.p,e=edge(p,6),width=e.length,half=width/2,inset=2.236,soffit=3.291
  const point=(u,v)=>{const a=e.point(u,v);return [a.x,a.z]}
  const part=(p,h,base=0)=>({p,h,base,...box(p)})
  const court=[...point(0,-inset),...point(width,-inset)]
  const spine=part([...p.slice(0,2),...p.slice(10,12),...court,...p.slice(16,18),...p.slice(30)],b.h)
  const left=part(p.slice(0,12),3.716)
  const right=part(p.slice(16,32),6.742)
  const over=part([...court.slice(0,2),...p.slice(12,16),...court.slice(2)],b.h,soffit)
  b.groundWings=[spine,left,right]
  b.walkOver=over
  b.parts=[spine,left,right]
  world.layers.ceilings.insert(over,over.left,over.top,over.right,over.bottom,5)

  const tools=clearanceTools(world),entrance=width*.393,q=e.point(entrance,-inset)
  tools.move(d,localFrame(q.x,q.z,e.angle))
  const centre=e.point(half,-inset),frame=localFrame(centre.x,centre.z,e.angle)
  const stairs=d.stairs={...centre,nx:e.nx,nz:e.nz,at:frame.at,approach:entrance-half,
    half:half-.098,height:.399,count:3,start:2.266,depth:3.119,porch:d}
  world.sites.courtyardSteps.push(stairs)
  const posts=[.39,half,width-.39]
  for(const u of posts)tools.post(e.point(u,-.319),.392,soffit)
  b.kuyarSchool={inset,soffit,posts,entrance}
  // Keep the walk in the open space between the school and the nearby
  // houses. Use the same path for the pedestrian layer and the pavement.
  const approach=lay(world,d,true)
  if(approach){
    d.measuredWalk=approach
    for(let i=1;i<approach.path.length;i++)
      tools.reserve(approach.path[i-1],approach.path[i],4.79)
  }
  tools.reserve(e.point(-7.91,7.99),e.point(width+3.51,7.99),18.62)
}
