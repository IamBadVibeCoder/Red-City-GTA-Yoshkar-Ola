// Facade coordinates are metres measured to the right, up and out of a wall.
// All the small mouldings share geometry buffers with the larger surfaces.
export const ivory=0xffeedb, stone=0xe6cfb0, red=0xad462d, dark=0x792f22, green=0x236749,
  metal=0x273238, windowColor=0x243546, gold=0xe8a943
export const turn=2*Math.PI
export class Wall{
  constructor(batch,x,z,angle,offset=0){
    this.batch=batch
    this.angle=angle
    this.cos=Math.cos(angle)
    this.sin=Math.sin(angle)
    this.x=x-this.sin*offset
    this.z=z+this.cos*offset
  }
  point(u,y,d=0){return [this.x+u*this.cos-d*this.sin,y,this.z+u*this.sin+d*this.cos]}
  box(c,u,y,d,w,h,depth){
    this.batch.box(c,...this.point(u,y,d),w,h,depth,this.angle)
  }
  cylinder(c,u,y,d,r,h,t=r,n=8){
    this.batch.cylinder(c,...this.point(u,y,d),r,h,t,n,this.angle)
  }
  rect(c,u,y,d,w,h){
    const l=u-w/2,r=u+w/2,b=y-h/2,t=y+h/2
    this.batch.quad(c,this.point(l,b,d),this.point(r,b,d),this.point(r,t,d),this.point(l,t,d))
  }
  ring(c,u,y,d,r,inner=0,n=12,start=0,end=turn,aspect=1){
    const at=(a,k)=>this.point(u+Math.cos(a)*k,y+Math.sin(a)*k*aspect,d)
    let p=at(start,r),q=at(start,inner)
    for(let i=1;i<=n;i++){
      const a=start+(end-start)*i/n,x=at(a,r),z=at(a,inner)
      this.batch.quad(c,p,x,z,q)
      p=x;q=z
    }
  }
  arch(c,u,y,d,w,h,rise=w/2,n=7){
    const base=y+h-rise
    this.rect(c,u,(y+base)/2,d,w,base-y+.006)
    this.ring(c,u,base,d,w/2,0,n,0,Math.PI,2*rise/w)
  }
  // Arched bay with chamfered reveal, iron mullions and a stone sill.
  bay(u,y,d,w,h,frame=ivory,glass=windowColor,wide=false){
    const t=Math.min(w*.14,h*.082)
    this.arch(frame,u,y,d,w,h)
    this.arch(glass,u,y+t,d+.022,w-t*2,h-t*2)
    if(wide){
      this.box(frame,u,y-.02,d+.034,w+.14,.12,.19)
      this.rect(0x736359,u,y+h*.63,d+.04,w-t*2,.058)
      if(w>1)this.rect(0x826f5c,u,y+h*.49,d+.04,.063,h-2.2*t)
    }
  }
  crenels(u,y,d,width,n,high=.48,bright=ivory){
    const pitch=width/n
    this.box(bright,u,y-.04,d,width,.18,.27)
    for(let i=0;i<n;++i){
      const x=u+(i-(n-1)*.5)*pitch
      this.box(bright,x,y+high*.5,d,pitch*.57,high,.29)
    }
  }
  // Gables consist of real stepped brickwork and a contrasting stone cap.
  gable(u,y,d,w,h,n,color=red,trim=ivory){
    const step=h/n
    for(let i=0;i<n;++i){
      const width=w*(1-(i/(n-.1)))
      this.box(color,u,y+(i+.5)*step,d,width,step+.005,.41)
      for(const sign of [-1,1]){
        const overhang=i===n-1?width/2:w/(2*n)
        this.box(trim,u+sign*(width-overhang)/2,y+(i+1)*step,d,overhang+.12,.14,.53)
      }
    }
  }
  bar(c,a,b,r=.04,n=5){
    tube(this.batch,c,this.point(...a),this.point(...b),r,r,n)
  }
}

export function radial(batch,x,z,r,n,angle,fn){
  for(let i=0;i<n;i++)fn(new Wall(batch,x,z,angle+turn*i/n,r),i)
}

// Tapered polygonal section between two arbitrary points.
export function tube(batch,c,a,b,r,t=r,n=7){
  let x=b[0]-a[0],y=b[1]-a[1],z=b[2]-a[2]
  const len=Math.hypot(x,y,z)
  if(len<.0001)return
  x/=len;y/=len;z/=len
  const w=Math.hypot(x,z)
  const u=w>.0001?-z/w:1,v=w>.0001?x/w:0
  const point=(p,R,i)=>{
    const C=Math.cos(turn*i/n)*R,S=Math.sin(turn*i/n)*R
    return [p[0]+u*C+y*v*S,p[1]+(z*u-x*v)*S,p[2]+v*C-y*u*S]
  }
  let p=point(a,r,0),q=point(b,t,0)
  for(let i=1;i<=n;i++){
    const P=point(a,r,i),Q=point(b,t,i)
    batch.quad(c,p,P,Q,q)
    p=P;q=Q
  }
}

// Revolved, optionally elliptical profile. Each ring is [height, radius,
// longitudinal radius, lateral offset, longitudinal offset] in wall space.
export function lathe(f,c,x,y,z,profile,n=12){
  let p=null
  for(const [h,r,s=r,u=0,v=0] of profile){
    const q=[]
    for(let j=0;j<n;j++)q.push(f.point(x+u+Math.cos(j*turn/n)*r,y+h,z+v+Math.sin(j*turn/n)*s))
    if(p)for(let j=0;j<n;j++){
      const i=(j+1)%n
      f.batch.quad(c,p[i],p[j],q[j],q[i])
    }
    p=q
  }
}
export function oval(f,c,x,y,z,w,h,d=w,n=8){
  lathe(f,c,x,y,z,[[-h,0],[-h*.74,w*.72,d*.72],[0,w,d],[h*.74,w*.72,d*.72],[h,0]],n)
}
export function crown(batch,x,y,z,r,color=gold,angle=0){
  const f=new Wall(batch,x,z,angle)
  lathe(f,color,0,y,0,[[0,r*.62],[.25*r,r*.87],[.65*r,r],[r,r*.94],[1.35*r,r*.64],[1.7*r,r*.2],[1.98*r,.05*r]],12)
  for(const [level,height,width] of [[2.52,1.3,.085],[2.67,.074,.83],[2.98,.074,.42]]){
    f.box(color,0,y+level*r,0,r*width,r*height,.083*r)
  }
  f.bar(color,[-.28*r,y+2.35*r,0],[.28*r,y+2.13*r,0],.04*r)
}

export function spire(batch,x,y,z,r,h,angle=0,steps=8,tip=true){
  batch.cylinder(0x193e36,x,y-.14,z,r+.1,.19,r+.1,steps,angle)
  batch.cylinder(green,x,y,z,r,h,0,steps,angle)
  for(let i=0;i<steps;i++){
    const a=angle+i*turn/steps
    tube(batch,0x679578,[x+Math.cos(a)*r,y,z+Math.sin(a)*r],[x,y+h,z],.032,.021,3)
  }
  if(tip){
    batch.cylinder(metal,x,y+h-.1,z,.034,1.1,.022,6)
    batch.cylinder(gold,x,y+h+.6,z,.11,.17,.071,7)
  }
}
