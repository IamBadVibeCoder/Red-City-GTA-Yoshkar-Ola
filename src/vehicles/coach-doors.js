import * as T from 'three'
import {Batch} from '../render/mesh.js'
import {paintMat,glassMat} from './materials.js'
import {commuters} from './chassis.js'

// Follow the belt line, the sloping A/C pillar and the cut-out over
// the wheel arch. The same four offsets feed the doorway fragment mask.
export function coachOpening(data,key,corners,portal){
  const spec=commuters[data.style]
  if(!spec)return portal
  const front=key<2
  const {hinge,end}=portal
  const h=spec.sill+.05
  const toe=spec.span*.5-spec.wheel-(spec.allTerrain?.117:.094)
  const edge=new T.Vector4(
    front?Math.max(0,-toe-hinge):0,
    front?0:Math.max(0,end-toe),
    front?Math.max(0,corners[3][2]-hinge-.012):0,
    front?0:Math.max(0,end-corners[2][2]+.018))
  return {...portal,h,edgeCurve:edge,wheel:spec.wheel,corners}
}

export const slopeShader=`
    float y=rcDoorPos.y;
    float w=clamp((y-rcDoorWheel-.093)/(rcDoorWheel+.052),0.,1.);
    float toe=sqrt(max(0.,1.-w*w));
    vec4 lead=rcDoorPos.x>0.?rcEdges[1]:rcEdges[0];
    vec4 trail=rcDoorPos.x>0.?rcEdges[3]:rcEdges[2];
    float slope=clamp((y-rcDoorBelt)/max(.234,frontDoor.w-rcDoorBelt),0.,1.);
    frontDoor.xy+=vec2(1.,-1.)*(toe*lead.xy+slope*lead.zw);
    slope=clamp((y-rcDoorBelt)/max(.234,rearDoor.w-rcDoorBelt),0.,1.);
    rearDoor.xy+=vec2(1.,-1.)*(toe*trail.xy+slope*trail.zw);
`

function span(p,y){
  const arc=Math.min(1,Math.max(0,(y-p.wheel-.093)/(p.wheel+.052)))
  const toe=Math.sqrt(1-arc*arc)
  const rake=Math.min(1,Math.max(0,(y-p.h)/(p.top-p.h)))
  const {x,y:back,z,w}=p.edgeCurve
  return [p.hinge+x*toe+z*rake,p.end-back*toe-w*rake]
}

function interpolate(a,b,t){
  const q=[]
  for(let i=0;i<a.length;i++)q.push(a[i]+(b[i]-a[i])*t)
  return q
}
function cut(points,dist){
  let a=points.at(-1),d=dist(a)
  const out=[]
  for(const b of points){
    const e=dist(b)
    if((d>=0)!==(e>=0))out.push(interpolate(a,b,d/(d-e)))
    if(e>=0)out.push(b)
    a=b;d=e
  }
  return out
}

// Extract only the triangles of the moving leaf on the first opening.
// Retain the paint normals, mirror, chrome trim, seals and real glazing.
// The closed, instanced and distant cars never pay for this cut.
function skin(source,p,pivot,glass){
  const limit=source.userData.cabinCuts?.[0][0]??source.index.count
  const {position,normal,color,uv}=source.attributes
  const indices=source.index.array
  const positions=[],normals=[],colors=[],tex=[],idx=[]
  const clip=[
    q=>q[0]*p.side-p.threshold,
    q=>q[1]-p.low,q=>p.top-q[1],
    q=>q[2]-span(p,q[1])[0],q=>span(p,q[1])[1]-q[2],
  ]
  function vertex(i){
    return [position.getX(i),position.getY(i),position.getZ(i),
      normal.getX(i),normal.getY(i),normal.getZ(i),
      color.getX(i),color.getY(i),color.getZ(i),uv.getX(i),uv.getY(i)]
  }
  function outside(a,b,c){
    if(position.getX(a)*p.side<p.threshold&&position.getX(b)*p.side<p.threshold&&position.getX(c)*p.side<p.threshold)return true
    if(Math.max(position.getZ(a),position.getZ(b),position.getZ(c))<p.hinge||
       Math.min(position.getZ(a),position.getZ(b),position.getZ(c))>p.end)return true
    return Math.max(position.getY(a),position.getY(b),position.getY(c))<p.low||
      Math.min(position.getY(a),position.getY(b),position.getY(c))>p.top
  }
  for(let i=0;i<limit;i+=3){
    const a=indices[i],b=indices[i+1],c=indices[i+2]
    if(outside(a,b,c))continue
    let points=[vertex(a),vertex(b),vertex(c)]
    for(const plane of clip){
      points=cut(points,plane)
      if(points.length<3)break
    }
    if(points.length<3)continue
    const base=positions.length/3
    for(const v of points){
      positions.push(v[0]-pivot,v[1],v[2]-p.hinge)
      normals.push(v[3],v[4],v[5])
      colors.push(v[6],v[7],v[8])
      tex.push(v[9],v[10])
    }
    for(let j=2;j<points.length;j++)idx.push(base,base+j-1,base+j)
  }
  // The door card, grip and bright latch face into the cabin.
  if(!glass){
    const b=new Batch(),s=p.side
    const levels=[p.low,p.wheel+.084,p.wheel+.182,p.h-.131,p.h-.034,p.h]
    const xy=(y,d)=>span(p,y).map(z=>[-s*d,y,z-p.hinge])
    for(let i=1;i<levels.length;i++){
      const lo=levels[i-1],hi=levels[i]
      const [a,d]=xy(lo,.077),[e,f]=xy(hi,.077)
      const [g,h]=xy(lo,.008),[u,v]=xy(hi,.008)
      b.quad(i===levels.length-1?0x11151a:0x282a2d,a,d,f,e)
      b.quad(0x171b21,g,a,e,u)
      b.quad(0x171b21,d,h,v,f)
      if(i===1)b.quad(0x15191e,a,g,h,d)
      if(i===levels.length-1)b.quad(0x161b1f,e,f,v,u)
    }
    b.box(0x414044,-s*.101,p.h-.221,p.w*.5,.087,.054,p.w*.58)
    b.box(0x838585,-s*.099,p.h-.119,p.w*.315,.036,.027,.142)
    b.box(0x17191b,-s*.119,p.h-.175,p.w*.363,.043,.071,.047)
    // The painted body keeps its fixed B pillar. A narrow independent
    // window channel travels with the door glass, including when broken.
    const corners=p.corners
    const cap=(u,v)=>{
      const x0=corners[0][0]+u*(corners[1][0]-corners[0][0])
      const x1=corners[3][0]+u*(corners[2][0]-corners[3][0])
      const y=p.h+(p.top-p.h)*v
      const [a,d]=span(p,y)
      return [x0+(x1-x0)*v-pivot,y,a+(d-a)*u-p.hinge]
    }
    const ink=0x13181d
    for(const dir of [0,1]){
      const other=dir===0?.033:.967
      b.quad(ink,cap(dir,0),cap(other,0),cap(other,1),cap(dir,1))
    }
    b.quad(ink,cap(0,1),cap(1,1),cap(1,.967),cap(0,.967))
    const inner=b.geometry()
    const base=positions.length/3
    positions.push(...b.pos)
    normals.push(...inner.attributes.normal.array)
    colors.push(...b.rgb)
    tex.push(...b.tex)
    for(const i of b.idx)idx.push(i+base)
    inner.dispose()
  }
  const geo=new T.BufferGeometry()
  geo.setAttribute('position',new T.Float32BufferAttribute(positions,3))
  geo.setAttribute('normal',new T.Float32BufferAttribute(normals,3))
  geo.setAttribute('color',new T.Float32BufferAttribute(colors,3))
  geo.setAttribute('uv',new T.Float32BufferAttribute(tex,2))
  geo.setIndex(idx)
  return geo
}
export function coachDoor(data,p){
  const pivot=p.side*(p.edge+.023)
  p.threshold=data.width-.241
  const group=new T.Group()
  const trim=new T.Mesh(skin(data.detailed,p,pivot,false),paintMat)
  trim.castShadow=trim.receiveShadow=true
  const glass=new T.Mesh(skin(data.detailed.glass,p,pivot,true),glassMat)
  group.add(trim,glass)
  group.position.set(pivot,0,p.hinge)
  return group
}
