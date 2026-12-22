import {gable,slope,brick as brickSurface,windowBay} from './cheese.js'
import {steps,pavement,caption} from './venue-parts.js'
import {entryFrame} from './arrival-parts.js'
import {Wall,turn} from './masonry.js'
import {label,plane,panel} from './retail-base.js'
import {faced,cladding,transom,header,lobby} from './shop-signs.js'

const brick=0xab533d,tuff=0xe6dcc8,frame=0x302a2b,cast=0x302d2e,ivt=0xebe4d9
function bay(w,u,d,width,bottom,top,frame,n,variant){
  const h=top-bottom,mid=(top+bottom)*.5
  const i=variant??(8+Math.floor(Math.abs(13*u+5*width))%8)
  w.rect(frame,u,mid,d,width+.153,h+.161)
  panel(w,i,u,mid,d+.019,width-.094,h-.116,0xd4d3d0)
  if(!w.detail)return
  for(let j=1;j<n;j++)w.rect(frame,u+width*(j/n-.5),mid,d+.04,.063,h)
  w.rect(frame,u,top-h*.24,d+.039,width,.067)
  w.box(frame,u,bottom-.043,d+.018,width+.213,.079,.218)
}
function doorWall(g,d,detail){
  const w=new Wall(g.use('plain'),d.x,d.z,Math.atan2(-d.nx,d.nz))
  Object.assign(w,{g,detail,b:d.b,retail:g.use('retail')})
  return w
}
function ironwork(w,u,y,z,length){
  w.box(cast,u,y+.039,z,length,.061,.071)
  w.box(cast,u,y+.953,z,length,.057,.068)
  w.box(cast,u,y+.857,z,length,.028,.049)
  const n=Math.round(length/.476)
  for(let i=0;i<=n;i++){
    const x=u+(i/n-.5)*length
    w.box(cast,x,y+.504,z,.031,.936,.034)
    if(!w.detail||i===n)continue
    for(const k of [-1,1]){
      const center=x+.24+.103*k
      w.ring(cast,center,y+.438,z,.098,.077,7,-.54,turn-.791,1.968)
      w.ring(cast,center,y+.744,z,.074,.054,6,-.19,turn-.97)
    }
  }
}
function stoneSteps(w,d){
  const {offset:u,half,start,depth,count,height}=d.landing
  w.box(0x756b62,u,height*.5,start*.5,half*2,height,start)
  const run=(depth-start)/count
  for(let i=0;i<count;i++){
    const h=(count-i)*height/count,z=start+run*(i+.5)
    w.box(0x736e68,u,h*.5,z,half*2,h,run+.009)
    w.box(0x948e87,u,h,z,half*2,.031,run+.039)
  }
  for(const k of [-1,1]){
    const x=u+k*half
    for(const v of [.14,start,depth-.037]){
      const h=v<depth-.067?height:0
      w.box(cast,x,h+.414,v,.044,.878,.065)
    }
    for(const a of [.07,.747,.836]){
      w.box(cast,x,height+a,start*.57,.048,.036,start*.91)
      w.bar(cast,[x,height+a,start],[x,a,depth],.026,4)
    }
    if(!w.detail)continue
    for(let i=0;i<8;i++){
      const z=.245+.202*i
      const lift=height*Math.min(1,(depth-z)/(depth-start))
      w.box(cast,x,lift+.406,z,.029,.691,.029)
      for(const sign of [-1,1]){
        const v=z+sign*.068
        w.bar(cast,[x,lift+.165,z],[x,lift+.296,v],.014,3)
        w.bar(cast,[x,lift+.296,v],[x,lift+.607,z],.014,3)
      }
    }
  }
}
function doorway(w,d){
  const u=d.landing.offset
  const side=w.detail
  w.box(tuff,u,1.83,.106,4.223,3.663,.131)
  for(const x of [0,u*2]){
    w.rect(frame,x,1.576,.191,1.379,2.388)
    panel(w,x?10:13,x,1.592,.212,1.225,2.186,0xbebdbc)
    w.rect(frame,x-.361,1.591,.228,.045,2.214)
    if(side){
      w.box(0xb9b5b1,x-.284,1.454,.283,.026,.64,.04)
      for(const k of [-1,1])w.box(frame,x-.289,1.465+k*.29,.258,.026,.034,.063)
    }
  }
  const [x,y,z]=w.point(.037,3.121,.189)
  w.g.sign('Альфа-Банк',x,y,z,-w.sin,w.cos,2.073,.412,'#e6dcc8','#cf1b1a')
  label(w,u*2+.969,2.228,.222,.36,.25,'10Д','#284676')
  w.cylinder(0x5b4b42,1.801,3.084,.198,.107,.079,.117,7)
  w.ring(0xffe6a8,1.801,3.104,.263,.102,0,9)
  w.box(0xbeb4a3,u,3.726,.562,4.86,.203,1.318)
  w.box(tuff,u,3.802,1.138,4.883,.164,.206)
  ironwork(w,u,3.896,1.166,4.799)
  for(const k of [-1,1]){
    const x=u+k*2.395
    for(let j=0;j<4;j++)w.box(cast,x,4.372,.19+j*.318,.036,.959,.029)
    w.box(cast,x,4.841,.642,.057,.06,1.111)
  }
  stoneSteps(w,d)
  const X=u-2.27,Z=u+2.27
  for(const x of [X,Z])for(let i=0;i<7;i++)
    faced(w,tuff,1,x,4.001+i*.397,.169,.443,.361)
  for(const x of [u-1.071,u,u+1.071])bay(w,x,.087,.819,3.966,7.169,frame,1)
}
function cafeBay(g,d,detail){
  const v=entryFrame(g,d,detail),y=d.stairs.height
  steps(v,0,d.stairs,true,0xc0ad9b)
  v.box(tuff,0,1.951,.142,2.857,3.222,.307)
  v.rect(frame,0,y+1.291,.307,1.768,2.557)
  panel(v,10,0,y+1.303,.326,1.664,2.384,0x899798)
  v.box(frame,0,y+1.28,.348,.112,2.529,.041)
  v.box(0xd0b398,.158,y+1.123,.417,.051,.572,.063)
  v.box(tuff,0,3.758,.511,3.577,.249,1.207)
  v.box(frame,0,3.267,.293,2.229,.432,.163)
  caption(v,0,3.272,.391,2.157,.399,'THE TOP  •  CAFE','#19191c','#fffdf2')
  ironwork(v,0,3.884,1.049,3.454)
  for(const k of [-1,1]){
    v.box(cast,k*1.73,4.827,.583,.047,.058,.993)
    v.box(cast,k*1.73,3.936,.583,.039,.037,.993)
  }
}
export function alpha(w,s){
  const {g,b,detail}=w
  const far=b.doors.find(d=>d.alternate===s.d.id)
  const cafe=b.doors.find(d=>d.id===1848)
  for(let i=0;i<4;i++){
    const f=plane(g,b,i,detail,'venue'),half=f.width*.5
    brickSurface(f,-half,half,-.117,b.h,i===2)
    f.box(0x55403a,0,.169,.061,f.width,.362,.137)
    if(i===1||i===3){
      f.batch.quad(brick,f.point(-half,b.h),f.point(half,b.h),f.point(0,b.h+4.02),f.point(0,b.h+4.02))
      continue
    }
    const d=i===0?s.d:far,door=doorWall(g,d,detail)
    const a=(d.x-f.x)*f.cos+(d.z-f.z)*f.sin
    const centre=i===2?-1.237:a+d.landing.offset
    slope(f,-half,half,0x513f38)
    gable(f,centre,6.699,1,i===2?0x764331:brick,b.h)
    f.box(tuff,0,b.h-.255,.086,f.width,.449,.334)
    f.box(tuff,0,3.779,.054,f.width+.024,.219,.146)
    doorway(door,d)
    const bounds=i===2?[-6.193,-3.891,centre,1.434]:[-6.055,-3.484,4.556,6.48]
    for(const u of bounds){
      const large=u===centre
      windowBay(f,u,large?5.671:6.085,large?1.597:1.209,large?3.368:2.556,102+i+Math.floor(u))
      if(!large)windowBay(f,u,1.978,1.197,2.028,79+i+Math.floor(u))
    }
    for(const u of [-half+.13,centre-1.916,centre+1.916,half-.13])f.box(tuff,u,b.h*.5,.111,.223,b.h,.143)
    if(detail)for(let k=0;k<26;k++)f.rect(tuff,-half+.169+k*.581,b.h-.559,.04,.282,.197)
    if(i===2){
      if(cafe?.stairs)cafeBay(g,cafe,detail)
      pavement(f,-half,6.212,half,6.212,12.611,0xebe2d5,.012)
    }
  }
  g.use('venue').horizontal(0x4e3e39,b,b.h)
}

function tiles(w,lo,hi,base,height){
  cladding(w,lo,hi,base,base+height,0xdbdcd9,1,.041)
  if(!w.detail)return
  const n=Math.round((hi-lo)/1.01)
  for(let i=1;i<n;i++)w.rect(0xacaead,lo+i*(hi-lo)/n,base+height/2,.056,.017,height)
  for(let i=base+.71;i<base+height;i+=.71)w.rect(0xacaead,(lo+hi)*.5,i,.056,hi-lo,.014)
}
function blue(w,L,H,k=1){
  const width=H-L,u=(L+H)*.5
  tiles(w,L,H,0,4.22)
  w.box(0x5b6165,u,.21,.038,width,.397,.088)
  for(const [x,a] of [[(L-1.265)*.5,-1.265-L],[(H+1.265)*.5,H-1.265]]){
    if(a<.7)continue
    bay(w,x,.124,a-.471,.526,3.128,0x76828b,Math.max(1,Math.floor(a/1.26)),x>0?9:27)
  }
  lobby(w,3,2.061,2.704,0xced3d5,.13)
  w.box(0x3d474e,.068,3.982,.838,5.041,.362,1.809)
  w.box(0x909a9d,.068,4.141,.886,5.114,.137,1.913)
  w.box(0x145cb6,u,3.532,.139,width-.042,.596,.153)
  header(w,0,3.518,.341,2.763,.459,'ВТБ Банк','#1459aa',0x145cb6)
  label(w,-1.511,2.816,.219,.58,.291,k===1?'22/2':'88','#204780')
  if(w.detail){
    for(let i=0;i<3;i++)w.rect(0x83aee1,-1.562-.041*i,3.69-i*.117,.262,.312,.061)
    for(let i=-1;i<=1;i++)w.cylinder(0xffedcc,i*1.391,3.779,.994,.091,.028,.091,6)
    w.rect(0x3b577a,1.137,1.683,.291,.316,.428)
    for(let i=0;i<7;i++)w.rect(ivt,1.137,1.832-i*.052,.295,.259,.017)
  }
}
export function library(w,s){
  const {g,detail}=w,low=g.world.buildings[28872]
  for(let i=0;i<low.p.length/2;i++){
    const f=plane(g,low,i,detail),v=f.width*.5
    tiles(f,-v,v,0,low.h)
    f.box(0x707073,0,.22,.077,f.width,.451,.16)
    f.box(0xafb4b5,0,low.h-.116,.085,f.width+.086,.22,.244)
    if(f.width<7||i===0)continue
    const n=Math.floor(f.width/3.346)
    for(let j=0;j<n;j++){
      const x=(j-(n-1)*.5)*f.width/n
      bay(f,x,.118,Math.min(f.width/n-.63,2.95),5.113,8.369,0xf2eee2,3,j%3?11:13)
      if(i===5||Math.abs(x+5.88)<2.06)continue
      transom(f,x,.118,Math.min(f.width/n-.64,2.866),.674,3.037,0,0xd1dad5,3)
    }
    f.box(0xa6afb2,0,4.286,.104,f.width,.21,.247)
  }
  w.batch.horizontal(0x696970,low,low.h)
  blue(w,-5.831,7.43)
  for(const u of [-20.038,-16.24,-12.401])bay(w,u,.123,3.144,.64,3.19,0xdad7cd,3,u< -18?12:20)
  for(let i=0;i<9;i++){
    const x=-21.932+i*1.773
    w.rect([0x4b8c89,0xd49d45,0xbb5535][i%3],x,3.851,.117,1.734,.289)
  }
}
export function corner(w,s){blue(w,s.lo,s.hi,2)}
