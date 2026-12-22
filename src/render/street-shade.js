import * as T from 'three'
import {forestTile} from '../geo/wood.js'
import avenue from './uraeva.json' with {type:'json'}

// Fixed world UVs, four wrapped cells in either direction. A change of
// neighbourhood replaces only cells entirely beyond the fade radius.
const side=48,scale=3,n=side*scale,period=4*side,width=n*4
export const shadePeriod=period
const slot=i=>i&3
const cell=(i,j)=>slot(i)+slot(j)*4
const {floor,ceil,max,min}=Math
const falloff=new Uint8Array(1024)
for(let i=0;i<falloff.length;i++){
  const t=Math.sqrt(i/falloff.length)
  falloff[i]=255*(.57*(1-t)**2+.43*Math.exp(-t*14))
}
const trees=avenue.set.filter(a=>a[0]==='birch').map(([,x,,z,,h])=>({x,z,h}))

// Scan the footprint segments, including the inner edges of open courts.
// Do the distance math in local coordinates for small sub-pixel increments.
function cast(pixels,X,Z,x,z,dx,dz,r,power,verge=false){
  const u=max(0,ceil(min(x,x+dx)-r)),v=min(n-1,floor(max(x,x+dx)+r))
  const a=max(0,ceil(min(z,z+dz)-r)),b=min(n-1,floor(max(z,z+dz)+r))
  if(u>v||a>b)return
  const factor=1024/(r*r),inv=1/(dx*dx+dz*dz||1)
  for(let j=a;j<=b;j++){
    const y=j-z,h=y*dz,base=(Z+j)*width+X
    for(let i=u;i<=v;i++){
      const c=i-x,t=min(1,max(0,(c*dx+h)*inv))
      const q=((c-dx*t)**2+(y-dz*t)**2)*factor
      if(q<1024){
        const shade=verge?min(255,(1024-q)*1.6):falloff[q|0]*power
        const at=(base+i)*2+Number(verge)
        if(shade>pixels[at])pixels[at]=shade
      }
    }
  }
}

function raster(w,pixels,i,j){
  const X=slot(i)*n,Z=slot(j)*n
  for(let y=Z;y<Z+n;y++)pixels.fill(0,(y*width+X)*2,(y*width+X+n)*2)
  const left=i*side,top=j*side
  const U=x=>(x-left)*scale-.5,V=z=>(z-top)*scale-.5
  const buildings=w.near(left+.5*side,top+.5*side,side*.5+7,'buildings')
  for(const b of buildings){
    if(b.wheel||b.base>1.3||b.right<left-7||b.left>left+side+7||b.top>top+side+7||b.bottom<top-7)continue
    const radius=scale*min(6.7,1.52+(b.h||4)*.42)
    for(const p of [b.p,...(b.holes||[])])for(let a=p.length-2,c=0;c<p.length;a=c,c+=2){
      const x=U(p[a]),z=V(p[a+1])
      cast(pixels,X,Z,x,z,U(p[c])-x,V(p[c+1])-z,radius,.98)
    }
  }
  // G records disturbed soil and worn edges, including ends of cul-de-sacs.
  for(const s of w.near(left+.5*side,top+.5*side,side*.5+16,'segments')){
    if(s.r.bridge||s.r.river||s.r.passage)continue
    const radius=scale*(s.r.width*.5+(s.r.drive?.84:.55))
    const x=U(s.a.x),z=V(s.a.z)
    cast(pixels,X,Z,x,z,U(s.b.x)-x,V(s.b.z)-z,radius,1,true)
  }
  if(!w.structural)return
  function plant(q){
    const x=U(q.x),z=V(q.z),r=scale*min(6.5,.63*q.h)
    if(x<-r||x>=n+r||z<-r||z>=n+r)return
    cast(pixels,X,Z,x,z,0,0,r,1)
  }
  for(const t of trees)plant(t)
  for(let u=floor((left-5)/128);u<=floor((left+side+5)/128);u++)
    for(let v=floor((top-5)/128);v<=floor((top+side+5)/128);v++)
      for(const q of forestTile(w,u,v).plants)plant(q)
}

export class StreetShade{
  slots=new Array(16)
  queue=[]
  constructor(world){
    this.world=world
    this.bytes=new Uint8Array(width*width*2)
    this.texture=new T.DataTexture(this.bytes,width,width,T.RGFormat)
    const t=this.texture
    t.wrapS=t.wrapT=T.RepeatWrapping
    t.minFilter=t.magFilter=T.LinearFilter
    t.generateMipmaps=false
  }
  update(p){
    const i=Math.round(p.x/side),j=Math.round(p.z/side)
    if(this.i!==i||this.j!==j){
      const jump=this.i==null||Math.abs(i-this.i)>1||Math.abs(j-this.j)>1
      this.i=i;this.j=j
      this.queue.length=0
      for(let x=i-2;x<i+2;x++)for(let z=j-2;z<j+2;z++){
        const old=this.slots[cell(x,z)]
        if(!old||old.x!==x||old.z!==z)this.queue.push({x,z})
      }
      if(jump)while(this.queue.length)this.bake()
    }
    if(this.queue.length)this.bake()
    if(this.dirty&&!this.queue.length){
      this.dirty=false
      this.texture.needsUpdate=true
    }
  }
  bake(){
    const t=this.queue.pop()
    raster(this.world,this.bytes,t.x,t.z)
    this.slots[cell(t.x,t.z)]=t
    this.dirty=true
  }
}
