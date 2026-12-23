// Project a frustum onto the XZ plane, ignoring height. Every lower bound
// on Y must be below every upper bound. Combine each such pair with
// positive weights so the Y term cancels, even when the lens is sheared
// for local slopes. Terrain relief can then move vertices vertically by
// any amount without invalidating the rejection.
export class Footprint{
  // Six planes produce at most 3 * 3 pairs.
  lines=new Float64Array(9*3)
  length=0
  add(x,z,c){
    const n=Math.sqrt(x*x+z*z)
    if(n<1e-9)return // Parallel planes give no useful horizontal bound.
    const i=this.length
    this.lines[i]=x/n
    this.lines[i+1]=z/n
    this.lines[i+2]=c/n+.08 // rounding margin for GPU world coordinates
    this.length=i+3
  }
  set(frustum){
    this.length=0
    const planes=frustum.planes
    for(let i=0;i<6;i++){
      const lo=planes[i],a=lo.normal
      if(a.y===0)this.add(a.x,a.z,lo.constant)
      if(a.y<=0)continue
      for(let j=0;j<6;j++){
        const hi=planes[j],b=hi.normal
        if(b.y<0)this.add(a.y*b.x-b.y*a.x,a.y*b.z-b.y*a.z,a.y*hi.constant-b.y*lo.constant)
      }
    }
    return this
  }
  intersectsBox(minX,minZ,maxX,maxZ){
    const l=this.lines
    for(let i=0;i<this.length;i+=3){
      const x=l[i],z=l[i+1]
      if(x*(x<0?minX:maxX)+z*(z<0?minZ:maxZ)+l[i+2]<0)return false
    }
    return true
  }
  intersectsCircle(x,z,radius){
    const l=this.lines
    for(let i=0;i<this.length;i+=3){
      if(l[i]*x+l[i+1]*z+l[i+2]<-radius)return false
    }
    return true
  }
}
