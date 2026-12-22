import {sign} from './finish.js'

// In the stairwell the two half-landings share a footprint. The last
// elevation distinguishes a descent from an ascent, including on the turn.
// Vertical coordinates are relative to the storey currently on screen.
const rail=0x42494c,oak=0x755541,riser=0x938e85,lip=0xd4cbb8
const x0=-5.511,x1=-1.751,center=(x1+x0)*.5
const bottom=.278,top=-2.461,back=-4.211,front=2.337
const span=bottom-top,count=9,run=span/count
const left=(x0+center)*.5,right=(x1+center)*.5
const inside=(x,z)=>x<x1&&z<front&&z>back
const lerp=t=>Math.max(0,Math.min(1,t))

export function stairwell(room,home){
  const k=room.kit,{levels,level,rise}=home
  const half=rise*.5,step=half/count,width=x1-x0
  const high=level<levels,low=level>1
  const tint=home.lining||0xc4bda9
  const mesh=(color,x,a,b,w,z,Z)=>{
    k.box(color,x,(a+b)*.5,(z+Z)*.5,w,b-a,Z-z)
  }
  const divider=(x,z,Z)=>{
    mesh(tint,x,-rise,rise+2.882,.144,z,Z)
    room.block(x,(z+Z)*.5,.146,Z-z)
  }
  divider(x0,back,front)
  divider(x1,back,bottom-.047)
  for(const z of [back,front]){
    k.box(tint,center,1.4,z,width,2*rise+3,.138)
    room.block(center,z,width,.139)
  }
  // The railing is continuous up to the edge of the half-turn.
  room.block(center,(top+bottom)*.5,.137,span-.021)
  const frontLevel=(floor,y)=>{
    if(floor>levels||floor<1)return
    mesh(riser,center,y-.164,y,width,bottom,front)
    mesh(lip,center,y-.012,y+.008,width,bottom,front-.104)
    k.box(0x5e7065,center,y+1.538,front-.084,1.628,.769,.041)
    sign(room,center,y+1.537,front-.112,1.594,.738,Math.PI,0x356452,'Этаж '+floor)
    k.box(rail,x0+.112,y+1.057,1.292,.059,.046,1.822)
    k.lamp(0xffefd5,center,y+2.547,front-.109,.462,.119,.108)
    // Only the active corridor is loaded. Close the adjacent stair
    // openings with a short recess until the player reaches a landing.
    if(floor!==level){
      mesh(tint,x1+.476,y-.16,y+rise+.014,.163,bottom-.063,front)
      mesh(riser,x1+.241,y-.214,y,.538,bottom,front)
      mesh(lip,x1+.241,y+rise-.197,y+rise-.019,.538,bottom,front)
      for(const z of [bottom,front-.052])k.box(tint,x1+.257,y+rise*.5,z,.582,rise,.093)
    }
    const panel=floor>level
    if(panel)mesh(tint,center,y+2.896,y+3.035,width,back,front)
  }
  frontLevel(level,0)
  frontLevel(level+1,rise)
  frontLevel(level-1,-rise)
  const wall=(elevation,n)=>{
    mesh(riser,center,elevation-.174,elevation,width,back,top)
    mesh(lip,center,elevation-.009,elevation+.01,width-.036,back+.034,top)
    const z=back+.117
    k.box(rail,center,elevation+1.431,z,1.439,1.578,.099)
    for(const s of [-1,1])k.lamp(0xaaa998,center+s*.334,elevation+1.431,z+.064,.603,1.401,.048)
    k.box(0xdcd6c7,center,elevation+.612,z+.034,1.586,.096,.326)
    for(const x of [left,right])sign(room,x,elevation+1.74,z+.03,.693,.348,0,0x3e5960,
      (x===left?'← ':'→ ')+(x===left?n:n+1))
  }
  if(high)wall(half,level)
  if(low)wall(-half,level-1)
  function flight(x,y,s){
    const W=width*.5-.065
    const a=bottom,b=top
    const railX=center+(x===left?-.042:.042)
    const trace=(offset,colour,w)=>{
      const h=half*s
      k.box(colour,railX,y+h*.5+offset,(a+b)*.5,w,w,Math.hypot(span,h),0,0,Math.atan2(h,span))
    }
    for(let i=0;i<count;i++){
      const t=(i+.5)/count,z=a-t*span,h=y+t*half*s
      mesh(riser,x,h-.213,h-.014,W,z-run*.5,z+run*.5)
      k.box(lip,x,h-.008,z,W,.034,run+.009)
      k.box(0x756557,x,h+.013,z+s*run*.362,W-.037,.008,.032)
      k.rod(rail,railX,h+.447,z,.036,.928,.036)
    }
    trace(.201,rail,.035)
    trace(.837,rail,.053)
    trace(.934,oak,.075)
  }
  if(high){
    flight(left,0,1)
    flight(right,rise,-1)
  }
  if(low){
    flight(right,0,-1)
    flight(left,-rise,1)
  }
  // Guard the unused half-flight on the top and the ground floor only.
  if(!high||!low){
    const x=!high?left:right
    k.box(rail,x,.983,bottom,width*.475,.068,.071)
    for(let i=0;i<8;i++)k.rod(rail,x+(i-3.5)*.216,.49,bottom,.032,.981,.032)
    if(!low)mesh(0x9c988e,right,-.1,.017,width*.5,back,bottom)
  }
  if(!high)mesh(tint,center,2.875,3.015,width,back,front)
  const height=(x,z,previous=0)=>{
    if(!inside(x,z))return 0
    const side=x<center?1:-1
    const t=lerp((bottom-z)/span)
    let y=side*t*half
    if(side*(y-previous)>half)y-=side*rise
    return y
  }
  function obstacle(x,z,r,previous=0){
    if(!inside(x,z))return false
    const lane=x<center?1:-1
    if(z<bottom+r&&z>bottom-.36&&Math.abs(previous)<.5&&
      (lane===1&&!high||lane===-1&&!low))return true
    const h=height(x,z,previous)
    return Math.abs(h-previous)>.447||h>0&&!high||h<0&&!low
  }
  function finish(p){
    if(!inside(p.x,p.z)||p.z<bottom-.018)return 0
    return Math.abs(p.ground)>.95*rise?Math.sign(p.ground):0
  }
  return {x0,x1,center,left,right,top,bottom,back,front,high,low,inside,height,obstacle,finish}
}
