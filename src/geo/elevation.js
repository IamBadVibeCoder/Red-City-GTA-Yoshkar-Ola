import {localField} from './druzhba.js'
import grades from './grades48.json' with {type:'json'}
import northwest from './grades50.json' with {type:'json'}
import downtown from './grades53.json' with {type:'json'}
import northSlope from './grades54.json' with {type:'json'}
import sport from './grades55.json' with {type:'json'}
import north from './grades57.json' with {type:'json'}
import friendship from './grades62.json' with {type:'json'}
import grid from './relief-grid.json' with {type:'json'}

// Absolute elevations, kept separate from floor()'s local bridge, roof and
// stair offsets. No change of datum in save files or interior coordinates.
const {x:left,z:top,w,h,step}=grid
const values=new Float32Array(w*h)
{
  const packed=atob(grid.rows)
  let pos=0
  for(let i=0;i<values.length;i+=w){
    let sample=packed.charCodeAt(pos++)*256+packed.charCodeAt(pos++)
    values[i]=sample*.25
    for(let j=1;j<w;j++){
      sample+=packed.charCodeAt(pos++)<<24>>24
      values[i+j]=sample*.25
    }
  }
}
// The same survey residuals in centimetres apply to the terrain texture,
// physics, profile and map. Nodes are calibrated through the spline.
for(const corrections of [grades,northwest,downtown,northSlope,sport,north,friendship])
  for(const [x,z,cm] of corrections)values[(z-top)/step*w+(x-left)/step]+=cm*.01
// 32 m cells mix the playing surface with the stand roofs. Level the
// stadium on the common source nodes for physics, atlas and shader.
for(let j=Math.floor((-1000-top)/step);j<(-610-top)/step;j++)
  for(let i=Math.floor((-1090-left)/step);i<(-717-left)/step;i++){
    const {u,v}=localField(left+i*step,top+j*step)
    const radius=Math.hypot(Math.max(0,Math.abs(u)-42),v)
    const t=Math.max(0,Math.min(1,(radius-96)/46))
    const k=j*w+i
    values[k]=98.25+(values[k]-98.25)*t*t*(3-2*t)
  }
function cubic(a,b,c,d,t){
  // Cubic B-spline. C2 continuity avoids steering or pitching jumps at seams.
  return ((a+4*b+c)+t*(3*(c-a)+t*(3*(a-2*b+c)+t*(3*(b-c)+d-a))))/6
}
const row=(i,t)=>cubic(values[i-1],values[i],values[i+1],values[i+2],t)
export function elevation(x,z){
  const u=Math.min(w-3,Math.max(1,(x-left)/step))
  const v=Math.min(h-3,Math.max(1,(z-top)/step))
  const i=Math.floor(u),j=Math.floor(v),t=u-i,k=j*w+i
  return cubic(row(k-w,t),row(k,t),row(k+w,t),row(k+2*w,t),v-j)
}

// At knot positions the B-spline reduces to a fixed nine-tap filter.
// The texture and relief map can sample these directly without four cubic
// evaluations and a coordinate conversion per node.
export function terrainNode(i,j){
  const k=Math.max(1,Math.min(w-3,i))+w*Math.max(1,Math.min(h-3,j))
  return (16*values[k]+4*(values[k-1]+values[k+1]+values[k-w]+values[k+w])+
    values[k-w-1]+values[k-w+1]+values[k+w-1]+values[k+w+1])/36
}

// The hill above Lebedeva exceeds a 7% road grade. Bound the residual
// radar artefacts, while preserving the rise on the actual street.
// The spline has already removed discontinuities between adjacent
// samples. A second 48 m moving average hid the short approaches to
// intersections. Measure the same 20 m tangent for lens and chassis.
const reach=10
const clampGrade=g=>Math.max(-.095,Math.min(.095,g))
export function gradient(x,z,out={}){
  const dx=(elevation(x+reach,z)-elevation(x-reach,z))/(2*reach)
  const dz=(elevation(x,z+reach)-elevation(x,z-reach))/(2*reach)
  out.x=clampGrade(dx)
  out.z=clampGrade(dz)
  return out
}
export function uphill(x,z,yaw){
  const dx=Math.sin(yaw)*reach,dz=-Math.cos(yaw)*reach
  return clampGrade((elevation(x+dx,z+dz)-elevation(x-dx,z-dz))/(2*reach))
}
