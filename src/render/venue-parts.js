import {Wall} from './masonry.js'
import {panel} from './retail-base.js'

export function venueWall(g,b,detail,p){
  const w=new Wall(g.use('venue'),p.x,p.z,p.angle)
  Object.assign(w,{g,b,detail,retail:g.use('retail')})
  return w
}
export function flank(w,u,d,angle){
  const [x,,z]=w.point(u,0,d)
  return venueWall(w.g,w.b,w.detail,{x,z,angle:w.angle+angle})
}
export function glint(w,x,y,d,width,h,tint){
  const [a,,b]=w.point(x,0,d)
  const pane=new Wall(w.g.use('curtain'),a,b,w.angle)
  pane.rect(tint,0,y,0,width,h)
}
export function caption(w,x,y,d,width,h,text,bg,ink){
  const [a,,b]=w.point(x,0,d)
  w.g.sign(text,a,y,b,-w.sin,w.cos,width,h,bg,ink)
}
// Each riser shares the back with the previous step. The stone cap
// and the soil cover its other two horizontal faces. Avoid drawing
// buried surfaces on the long shopping frontage in Medvedevo.
export function facingBlock(w,color,u,y,v,width,height,depth,cap=true){
  const at=(s,t,k)=>w.point(u+s*width*.5,y+t*height*.5,v+k*depth*.5)
  const a=at(-1,-1,-1),b=at(1,-1,-1),f=at(1,-1,1),g=at(-1,-1,1)
  const A=at(-1,1,-1),B=at(1,1,-1),F=at(1,1,1),G=at(-1,1,1)
  w.batch.quad(color,f,b,B,F,undefined,.8)
  w.batch.quad(color,g,f,F,G,undefined,.8)
  w.batch.quad(color,a,g,G,A,undefined,.8)
  if(cap){
    w.batch.quad(color,A,G,F,B)
    w.batch.quad(color,b,f,g,a)
  }
}
// The top of a five-sided post fits two quads, with a repeated vertex
// for the final triangle. The flat cap retains its own upward normal.
function railPost(w,cast,x,y,d,r,h,t){
  const at=(i,height,radius)=>w.point(x+Math.cos(2*Math.PI*i/5)*radius,height,d+Math.sin(2*Math.PI*i/5)*radius)
  const lid=Array.from({length:5},(_,i)=>at(i,y+h,t))
  for(let i=0;i<5;i++){
    const j=(i+1)%5
    w.batch.quad(cast,at(j,y,r),at(i,y,r),lid[i],lid[j],undefined,.72)
  }
  w.batch.quad(cast,lid[4],lid[3],lid[2],lid[1])
  w.batch.quad(cast,lid[4],lid[1],lid[0],lid[0])
}
export function steps(w,u,p,rail=true,tone=0xa7a19a,cast=0x5c6262){
  const {start,depth,half,height,count}=p
  w.box(tone,u,height/2-.012,start*.5,half*2,height+.022,start)
  const stride=(depth-start)/count
  for(let i=0;i<count;i++){
    const d=start+(i+.5)*stride,h=(1-i/count)*height
    if(w.b?.id===8290){
      facingBlock(w,0x736d63,u,h*.5-.017,d,half*2,h+.033,stride+.007,false)
      facingBlock(w,tone,u,h-.009,d,half*2+.02,.034,stride+.053,true)
    }else{
      w.box(0x736d63,u,h*.5-.017,d,half*2,h+.033,stride+.007)
      w.box(tone,u,h-.009,d,half*2+.02,.034,stride+.053)
    }
  }
  if(!w.detail||!rail)return
  for(const k of [-1,1]){
    const x=u+half*k
    for(const y of [.51,.905]){
      w.bar(cast,[x,y+height,.07],[x,y+height,start],.029)
      w.bar(cast,[x,y+height,start],[x,y,depth],.029)
    }
    for(const d of [.14,start,depth-.073]){
      const y=d<depth-.228?height:0
      if(w.b?.id===8290){
        railPost(w,cast,x,y,d,.028,.91,.029)
        railPost(w,cast,x,y,d,.063,.057,.058)
      }else{
        w.cylinder(cast,x,y,d,.028,.91,.029,5)
        w.cylinder(cast,x,y,d,.063,.057,.058,5)
      }
    }
  }
}
export function doors(w,x,y,d,width,h,color=0x4a4b49,tint=0xb3cad0,n=2){
  w.rect(color,x,y+h*.5,d,width,h)
  const pane=width/n-.104
  for(let i=0;i<n;++i){
    const u=x+width*((i+.5)/n-.5)
    panel(w,8+i%6,u,y+h*.491,d+.026,pane,h-.189,tint)
    w.rect(color,u,y+.394,d+.04,pane,.067)
    w.rect(color,u,y+h-.436,d+.04,pane,.063)
    if(!w.detail)continue
    const a=u+(i%2?-1:1)*(pane*.5-.108)
    w.box(0xdacdb9,a,y+1.066,d+.076,.033,.404,.061)
    for(const h0 of [.16,1.73])w.rect(0x506365,u-pane*.5-.026,h0+y,d+.057,.029,.227)
  }
}
export function pavement(w,x,z,u,d,width,tone=0xdad7d0,y=-.008){
  const [a,,b]=w.point(x,0,z),[c,,e]=w.point(u,0,d)
  w.g.use('paving').strip(tone,a,b,c,e,width,y,3.588,.06)
}
