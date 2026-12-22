import * as T from 'three'
import {tileUV} from './district-textures.js'
import {shade} from './mesh.js'

// Work in the frame of the longest wall, preserving each OSM vertex.
// Concave gable ends are clipped at the ridge before triangulation.
export function roofFrame(b){
  const p=b.p
  let len=0,u=1,v=0
  for(let i=0;i<p.length;i+=2){
    const x=p[(i+2)%p.length]-p[i],z=p[(i+3)%p.length]-p[i+1],l=Math.hypot(x,z)
    if(l>len){len=l;u=x/l;v=z/l}
  }
  // Some detached homes present their eave to the street, even when
  // the rear extension is longer than the front wall.
  if(b.ridgeEdge!==undefined){
    const i=2*b.ridgeEdge
    const x=p[(i+2)%p.length]-p[i],z=p[(i+3)%p.length]-p[i+1],length=Math.hypot(x,z)
    if(length>.1){u=x/length;v=z/length}
  }
  let x0=Infinity,z0=Infinity,x1=-Infinity,z1=-Infinity,area=0
  const shape=[]
  for(let i=0;i<p.length;i+=2){
    const x=p[i]*u+p[i+1]*v,z=p[i+1]*u-p[i]*v
    x0=Math.min(x,x0);x1=Math.max(x,x1);z0=Math.min(z,z0);z1=Math.max(z,z1)
    area+=p[i]*p[(i+3)%p.length]-p[i+1]*p[(i+2)%p.length]
    shape.push({x,z})
  }
  const span=z1-z0,width=x1-x0
  area=Math.abs(area/2)
  return {x0,x1,z0,z1,span,width,u,v,area,shape,point:(x,y,z)=>[x*u-z*v,y,z*u+x*v]}
}

function cut(points,mid,sign){
  const out=[]
  let a=points.at(-1),d=(a.z-mid)*sign
  for(const b of points){
    const q=(b.z-mid)*sign
    if(d*q<0)out.push({x:a.x+(b.x-a.x)*d/(d-q),z:mid})
    if(q>=0)out.push(b)
    a=b;d=q
  }
  return out
}

export function roofs(g,b,profile,detail){
  const {cap,peak,roofTile,hip,frame}=profile
  const {span,width,x0,x1,z0,z1,point,u,v}=frame
  const bat=g.use('district'),s=g.use('plain'),h=b.h
  const mid=(z0+z1)*.5
  if(!peak||b.holes?.length||b.p.length>48||span<1.46||width<1.57){
    s.horizontal(cap,b,h+.012)
    if(detail&&width>=8&&span>=5&&b.levels>=3&&frame.area/(span*width)>.92){
      const o=g.use('details')
      const a=Math.atan2(v,u),n=Math.ceil(width/24)
      for(let j=0;j<n;j++){
        const x=x0+(j+.53)*width/n
        o.box(0x958779,...point(x,h+.56,mid),1.85,1.121,1.25,a)
        o.box(0x66615a,...point(x,h+1.173,mid),2.1,.132,1.46,a)
      }
    }
    return
  }
  const uv=tileUV(roofTile)
  const ridgeY=h+peak, rim=.245
  const board=profile.soffit
  let shape=frame.shape
  const gambrel=b.roofShape==='gambrel'
  const rectangular=shape.length===4&&frame.area/(span*width)>.936
  if(rectangular) {
    // A continuous overhang on all four sides. The fascia is dark below.
    const extra=hip?Math.min(span*.43,width*.371):0
    const a=point(x0-rim,h,z0-rim),b=point(x1+rim,h,z0-rim),c=point(x1+rim,h,z1+rim),d=point(x0-rim,h,z1+rim)
    const p=point(x0+extra-rim,ridgeY,mid),q=point(x1-extra+rim,ridgeY,mid)
    s.quad(0x514638,a,d,c,b)
    if(gambrel){
      // A steep lower slope and a shorter pitch above the break.
      // Keep the end walls closed in both levels of detail.
      const dz=(span*.5+rim)*.77,y=h+.64*peak
      const A=point(x0-rim,y,mid-dz),B=point(x1+rim,y,mid-dz)
      const C=point(x1+rim,y,mid+dz),D=point(x0-rim,y,mid+dz)
      bat.quad(cap,a,b,B,A,uv)
      bat.quad(cap,A,B,q,p,uv)
      bat.quad(cap,c,d,D,C,uv)
      bat.quad(cap,C,D,p,q,uv)
      for(const [l,r,L,R,t] of [[d,a,D,A,p],[b,c,B,C,q]]){
        bat.quad(cap,l,r,R,L,uv)
        bat.quad(cap,L,R,t,t,uv)
      }
    }else{
      bat.quad(cap,a,b,q,p,uv)
      bat.quad(cap,c,d,p,q,uv)
      if(hip){
        bat.quad(cap,d,a,p,p,uv)
        bat.quad(cap,b,c,q,q,uv)
      }else{
        bat.quad(profile.tint,d,a,p,p,tileUV(profile.tile))
        bat.quad(profile.tint,b,c,q,q,tileUV(profile.tile))
      }
    }
    if(!hip){
      if(detail&&peak>1.3){
        const o=g.use('details')
        for(const x of [x0-rim-.041,x1+rim+.041]){
          const gable=(c,y,w,r)=>o.box(c,...point(x,y,mid),w,r,.084,Math.atan2(-u,v))
          gable(board,h+peak*.461,1.154,.863)
          gable(0x493f3b,h+peak*.464,.934,.645)
          for(let k=-1;k<=1;k++)gable(0x8a785f,h+peak*.464+k*.161,.959,.051)
        }
      }
    }
    if(detail){
      const o=g.use('details')
      for(const [x,y] of [[a,b],[b,c],[c,d],[d,a]])o.quad(board,x,y,[y[0],h-.134,y[2]],[x[0],h-.134,x[2]])
    }
  }else{
    // Ridge intersections also split the vertical gable band. This keeps
    // corners of L-shaped cottages sealed without bridging the inner yard.
    const top=p=>point(p.x,h+peak*(1-2*Math.abs(p.z-mid)/span),p.z)
    for(const side of [-1,1]){
      const poly=cut(shape,mid,side)
      if(poly.length<3)continue
      const triangles=T.ShapeUtils.triangulateShape(poly.map(p=>new T.Vector2(p.x,p.z)),[])
      const surface=poly.map(top)
      for(const [i,j,k] of triangles){
        const uv=[]
        for(const id of [i,j,k,k])uv.push(
          tileUV(roofTile)[0]+(poly[id].x-x0)/width*.0974,
          tileUV(roofTile)[1]+.0974*(1-2*Math.abs(poly[id].z-mid)/span))
        bat.quad(cap,surface[i],surface[j],surface[k],surface[k],uv)
      }
      for(let i=0;i<poly.length;i++) {
        const j=(i+1)%poly.length,a=poly[i],b=poly[j]
        if(Math.abs(a.z-mid)<.01&&Math.abs(b.z-mid)<.01)continue
        bat.quad(profile.tint,point(a.x,h,a.z),point(b.x,h,b.z),surface[j],surface[i],tileUV(profile.tile))
      }
    }
  }
  if((detail||profile.chimney)&&width>4.5&&span>3.1&&frame.area/(span*width)>.78){
    const o=g.use(detail?'details':'plain'),x=x0+width*.351,z=mid+span*.119,a=Math.atan2(v,u)
    const top=ridgeY+.46
    o.box(profile.tile===4?0x975743:0xa9977b,...point(x,(h+top)/2,z),.658,top-h,.523,a)
    o.box(shade(cap,.65),...point(x,top+.061,z),.786,.145,.652,a)
  }
}
