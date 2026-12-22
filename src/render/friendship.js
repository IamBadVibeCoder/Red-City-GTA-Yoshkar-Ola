import {arcadeDepth,arcadePosts} from '../geo/lenin-centre.js'
import {cladding as face,side,band,timber,oak,teak,iron,ivory,cream,stone,officeGlass,soffitLamp} from './academic-base.js'
import {flank,caption,pavement,doors} from './venue-parts.js'
import {panel} from './retail-base.js'

const brick=0xc46f48,sienna=0xa35036,marble=0xefe9dd,ash=0x716864,glass=0x516374
const q=(w,c,a,b,d,e)=>w.batch.quad(c,w.point(...a),w.point(...b),w.point(...d),w.point(...e))

// Two arcs meet in a point, unlike a semi-circular cap. The same profile
// trims the openings the player walks through and the upper mullions.
function bow(t){return Math.sqrt(1-t*(.69+.31*t))}
function lancet(w,u,y,d,width,h,i,tone=marble,shop=false){
  const n=w.detail?6:4,up=width*.574,top=y+h-up,r=width*.5
  const rim=.142
  w.rect(tone,u,(top+y)/2,d,width+rim*2,top-y+.014)
  w.rect(oak,u,(top+y)/2,d+.021,width+.089,top-y)
  if(shop)panel(w,16+i%8,u,(top+y)/2,d+.033,width,top-y,0xf9dfbc)
  else officeGlass(w,8+i%8,u,(top+y)/2,d+.033,width,top-y,0xbac7cd)
  for(let j=0;j<n;j++){
    const a=2*j/n-1,b=2*(j+1)/n-1,A=bow(Math.abs(a)),B=bow(Math.abs(b))
    const x=u+r*a,X=u+r*b,ya=top+up*A,yb=top+up*B
    q(w,glass,[x,top,d+.018],[X,top,d+.018],[X,yb,d+.018],[x,ya,d+.018])
    q(w,tone,[x,ya,d+.012],[X,yb,d+.012],[u+(r+rim)*b,yb+B*rim,d+.012],[u+(r+rim)*a,ya+A*rim,d+.012])
  }
  w.rect(teak,u,top,d+.056,width+.03,.078)
  w.rect(oak,u,y+h*.494,d+.053,.061,h*.99)
  if(!w.detail)return
  w.box(tone,u,y-.056,d+.032,width+.357,.119,.192)
  if(width>1.3)for(const k of [-1,1]){
    w.rect(teak,u+k*width*.254,(top+y)/2,d+.051,.05,top-y)
    q(w,teak,[u+k*r*.67,top,d+.054],[u+k*r*.74,top,d+.054],[u-k*.036,top+up*.82,d+.054],[u+k*.034,top+up*.82,d+.054])
  }
  w.rect(iron,u,y+(top-y)*.77,d+.054,width,.043)
}

function openArch(w,u,pitch,d){
  const n=w.detail?8:4
  const spring=2.79,R=pitch/2,r=R-.236
  const x=d+.21,m=d-.21
  for(let j=0;j<n;j++){
    const a=2*j/n-1,b=2*(j+1)/n-1,A=bow(Math.abs(a)),B=bow(Math.abs(b))
    const ya=spring+1.463*A,yb=spring+1.463*B,L=u+r*a,H=u+r*b
    const l=u+R*a,h=u+R*b
    q(w,stone,[L,ya,m],[H,yb,m],[H,yb,x],[L,ya,x])
    q(w,cream,[L,ya,x],[H,yb,x],[h,yb+B*.167,x],[l,ya+A*.167,x])
    q(w,marble,[l,ya+A*.167,x],[h,yb+B*.167,x],[h,4.914,x],[l,4.914,x])
    if(w.detail){
      q(w,ash,[L,ya,m],[H,yb,m],[h,4.871,m],[l,4.871,m])
      q(w,0xbda993,[l,ya+A*.166,x+.015],[h,yb+B*.166,x+.015],[h,yb+B*.218,x+.015],[l,ya+A*.218,x+.015])
    }
  }
  for(const sign of [-1,1]){
    const v=u+pitch*.25*sign
    lancet(w,v,5.064,x+.008,.796,2.351,2)
    if(w.detail){
      w.rect(ash,v,5.473,x+.086,.831,.794)
      for(let j=-2;j<3;j++)w.rect(ivory,v+j*.166,5.457,x+.113,.076,.766)
      w.rect(cream,v,5.865,x+.14,1.262,.113)
      const D=.496,y=7.993
      q(w,0xded7cd,[v-D,y,x+.018],[v,y-D,x+.018],[v+D,y,x+.018],[v,y+D,x+.018])
      q(w,0xf6f1e7,[v-D+.11,y,x+.023],[v,y-D+.11,x+.023],[v+D-.11,y,x+.023],[v,y+D-.11,x+.023])
    }
  }
}
function column(w,x,d){
  w.cylinder(ivory,x,-.059,d,.217,2.924,.193,w.detail?8:4)
  w.box(stone,x,.111,d,.477,.279,.465)
  w.box(cream,x,2.747,d,.548,.123,.561)
  if(w.detail){
    w.cylinder(0xd0c7bb,x,2.547,d,.191,.177,.307,8)
    w.cylinder(cream,x,.252,d,.254,.093,.203,7)
  }
}
function flower(w,u,y,d){
  w.ring(marble,u,y,d,.611,.449,12)
  if(!w.detail)return
  for(let i=0;i<4;i++){
    const a=Math.PI*.5*i
    w.ring(cream,u+Math.cos(a)*.194,y+Math.sin(a)*.194,d+.009,.148,.027,6)
  }
}
function parapet(w,length,h,d){
  w.box(marble,length/2,h-.057,d,length+.28,.166,.428)
  if(w.detail){
    const n=Math.ceil(length/.32)
    for(let i=0;i<=n;i++)w.rect(0x9a9993,length*i/n,h+.38,d,.028,.774)
    for(const y of [.274,.672,.757])w.rect(0x8c8f89,length/2,h+y,d,length,.038)
  }
}

function facade(w,count,step,d,main){
  const reach=step*count,x=d+.21,h=w.b.h
  const centre=reach*.5
  w.box(0x978d7b,centre,4.868,d-1.024,reach+.11,.201,2.467)
  face(w,marble,centre,6.854,x,reach+.026,3.8,3)
  face(w,brick,centre,(h+8.74)/2,x,reach+.026,h-8.74,0,.94)
  for(const y of [4.93,8.794])w.box(cream,centre,y,x,reach+.177,.165,.343)
  parapet(w,reach,h,x)
  for(let i=0;i<=count;i++){
    const u=i*step
    if(main||i)column(w,u,d)
    if(i===count)continue
    openArch(w,u+step*.5,step,d)
    if(i%2!==0)continue
    const v=u+step
    const centreBay=main&&i===8
    if(centreBay){
      w.box(marble,v,13.43,x+.038,4.014,9.28,.347)
      w.box(stone,v,8.784,x+.484,3.094,.181,1.099)
      w.rect(ash,v,9.35,x+1.012,2.783,1.049)
      for(let k=-6;k<=6;k++)w.rect(marble,v+k*.203,9.35,x+1.028,.116,1.085)
      w.box(ivory,v,9.911,x+1.012,2.901,.143,.172)
      w.arch(marble,v,16.81,x+.158,2.481,1.712,.796)
      for(const sign of [-1,1])w.box(0xb8a897,v+sign*1.874,13.38,x+.259,.114,9.382,.132)
    }
    const offset=x+(centreBay?.232:.026)
    lancet(w,v,9.661,offset,2.643,3.919,i)
    if(!centreBay)flower(w,v,14.986,x+.042)
  }
}
function returnWall(w,u,d,turn,depth){
  const a=flank(w,u,d,turn)
  face(a,marble,depth*.5,6.808,0,depth,3.988)
  face(a,sienna,depth*.5,12.969,0,depth,8.384,0)
  a.box(stone,depth*.5,4.837,0,depth,.227,.28)
  a.box(cream,depth*.5,8.819,0,depth,.172,.31)
  parapet(a,depth,w.b.h,0)
}
export function houseOfFriendship(g,b,detail){
  const {step,reach}=b.friendship
  const w=side(g,b,detail,b.p,5)
  const d=arcadeDepth
  const east=flank(w,reach,d,-Math.PI/2)
  // Two perpendicular galleries share the corner column.
  facade(w,arcadePosts,step,d,true)
  facade(east,4,step,0,false)
  returnWall(w,-.02,-.18,Math.PI/2,d+.397)
  returnWall(east,step*4,-.014,-Math.PI/2,d+.511)
  w.box(0x827169,reach/2,b.h-.082,d*.402,reach+.32,.142,3.325)
  east.box(0x827169,step*2,b.h-.081,-1.318,step*4+.26,.148,3.146)
  for(let i=0;i<6;i++){
    const a=side(g,b,detail,b.p,i),len=a.len
    const fore=i===5
    const shade=fore?0x834e36:sienna
    face(a,shade,len/2,b.h/2-.039,-.012,len+.023,b.h+.083,0,.893)
    face(a,0x443832,len/2,.196,.007,len+.031,.555,7)
    if(fore){
      for(let j=0;j<17;j++){
        const u=(j+.5)*step
        if(j===8||j===9){
          timber(a,u,0,.022,2.122,2.597)
          a.arch(teak,u,2.543,.026,2.152,1.175,1.167)
          a.arch(glass,u,2.573,.054,1.947,.999,.98)
        }else lancet(a,u,.966,.014,1.434,2.872,j)
      }
      if(detail){
        caption(a,step*10.089,1.82,.041,.88,.665,'Дом дружбы','#956642')
        caption(a,len-.919,2.838,.059,1.174,.41,'Ленинский • 26Б','#225486')
        for(let j=1;j<18;j+=2){
          a.box(0xc5ac84,j*step,4.727,1.242,.827,.068,.211)
          soffitLamp(a,j*step,4.676,1.242,.803,.186)
        }
      }
    }else{
      const n=Math.max(1,Math.floor(len/2.771))
      for(let j=0;j<n;j++){
        const u=(j+.5)*len/n
        lancet(a,u,1.103,.026,1.024,2.429,j)
        if(i===0&&u<step*4-d)continue
        if(i===0||i===4){
          lancet(a,u,5.639,.026,1.195,2.324,j)
          if(!(j%2))lancet(a,u,9.832,.026,2.121,3.411,j)
        }else if(len>5.6&&j%2){
          for(let k=0;k<2;k++)officeGlass(a,10+(j+k)%5,u,6.96+k*4.394,.019,1.331,2.397,0xb9c4c6)
        }
      }
      band(a,4.851,.117,ivory)
      band(a,8.795,.137,ivory)
      band(a,b.h-.054,.131,ivory)
    }
  }
  g.use('plain').horizontal(0x776b61,b,b.h)
  pavement(w,-8.589,3.808,58.74,3.808,8.03,0xd8ccc0,-.014)
  pavement(w,54.305,-11.44,54.305,2.636,7.927,0xddceb9,-.016)
  pavement(w,-.417,1.168,reach+.34,1.168,2.572,0x90847a,-.008)
}

const pine=0x28583b
function pizzaGable(w,u,width){
  const h=w.b.h
  const edge=(x,y)=>[u+width*x,h+y,.138]
  const outline=[[-.5,.22],[-.424,.322],[-.379,.461],[-.31,1.17],[-.222,1.264],[-.19,1.823],[-.136,1.853],[-.113,2.233],[-.077,2.507],[0,2.674]]
  for(const k of [-1,1]){
    for(let i=0;i<outline.length-1;i++){
      const [x,y]=outline[i],[X,Y]=outline[i+1]
      const a=edge(x*k,y),b=edge(X*k,Y)
      q(w,sienna,edge(x*k,-.078),edge(X*k,-.078),b,a)
      q(w,ivory,a,b,edge((X-.013)*k,Y+.143),edge((x-.013)*k,y+.143))
      q(w,pine,a,b,[b[0],b[1],-.32],[a[0],a[1],-.32])
    }
  }
  for(let i=-1;i<=1;i++){
    w.rect(cream,u+i*.568,h+.796,.171,.469,.934)
    w.rect(iron,u+i*.568,h+.783,.193,.275,.711)
  }
  w.ring(cream,u,h+2.031,.163,.277,.038,9)
}
function pizzaSign(w,u,y,d,width){
  const x=u-width*.438
  w.box(0x782d11,x,y,d,.616,.617,.13)
  w.ring(0xff6d12,x,y,d+.066,.307,.022,14)
  w.ring(ivory,x-.024,y+.032,d+.074,.163,0,10)
  w.ring(iron,x+.039,y+.047,d+.085,.046,0,7)
  if(w.detail)caption(w,u+.434,y,d+.082,width-.913,.581,'Додо Пицца','#814125')
}
export function dodo(g,b,detail){
  const h=b.h
  for(let i=0;i<4;i++){
    const w=side(g,b,detail,b.p,i),n=w.len
    const brickSide=i===3||i===2
    face(w,0xaf5533,n*.5,h/2-.046,-.016,n+.039,h+.096,0,.924)
    face(w,0x604735,n*.5,.135,.006,n+.029,.391,7)
    for(const y of [4.311,h-.21])band(w,y,y===4.311?.129:.327,ivory,.227)
    if(detail){
      band(w,h-.51,.072,cream)
      const count=Math.floor(n/1.001)
      for(let j=0;j<count;j++)w.rect(stone,(j+.5)*n/count,h-.37,.131,.153,.177)
      for(const x of [.212,n-.212])for(let j=0;j<16;j++)w.rect(ivory,x,.593+j*.514,.019,j%2?.287:.441,.457)
    }
    if(i===3||i===1){
      face(w,marble,3.505,4.687,.034,6.153,8.568)
      for(let j=0;j<6;j++){
        const x=j<4?1.32+j*1.463:9.474+(j-4)*2.376
        if(j>3)w.rect(cream,x,4.531,.022,1.867,8.329)
        for(let level=0;level<2;level++){
          const y=.952+4.259*level
          lancet(w,x,y,.063,1.018,2.518,j+level,ivory,i===3&&level===0)
          if(j<4&&detail)for(let k=-2;k<=2;k++)w.rect(stone,x+k*.207,y-.331,.14,.08,.54)
        }
      }
      pizzaGable(w,3.496,6.186)
      if(i===3)pizzaSign(w,10.664,4.051,.174,4.955)
      if(i===3)pavement(w,-4.876,2.589,n+4.314,2.589,5.432,0xcac0b1,-.013)
    }else{
      const door=b.doors.find(d=>d.id===1613)
      const u=i===2?(door.x-w.x)*w.cos+(door.z-w.z)*w.sin:5.278
      const mid=n*.5
      for(const c of [n-u,mid,u]){
        face(w,marble,c,4.639,.021,5.568,8.56)
        pizzaGable(w,c,5.843)
        for(let j=-1;j<2;j++)lancet(w,c+j*1.341,5.234,.053,.879,2.612,j+2)
      }
      for(let j=0;j<26;j++){
        const x=(j+.5)*n/26
        const matched=Math.min(Math.abs(x-u),Math.abs(x-mid),Math.abs(x-(n-u)))<2.66
        if(!matched){
          w.rect(cream,x,4.597,.014,1.816,8.431)
          lancet(w,x,5.232,.057,1.097,2.524,j)
        }
        if(Math.abs(x-u)<2.302)continue
        lancet(w,x,.944,.059,1.051,2.515,j+1,ivory,brickSide)
      }
      if(i===2){
        w.box(0xc8beac,u,3.603,.703,5.346,.357,1.672)
        w.box(0x682f20,u,3.954,.774,5.338,.673,1.558)
        pizzaSign(w,u,3.97,1.559,4.951)
        w.box(cream,u,4.316,.782,5.386,.078,1.607)
        doors(w,u,0,.106,2.413,2.765,0x653021,0xffddb4)
        w.rect(0xe6b980,u,3.004,.095,2.546,.384)
        if(detail){
          caption(w,u+1.988,2.337,.103,1.026,.336,'Ленинский • 26А','#1c5384')
          const end=flank(w,u+2.719,1.49,-Math.PI/2)
          end.ring(0xea661c,.743,3.948,0,.301,.046,10)
        }
      }else doors(w,u,.02,.082,1.746,2.409,0x67422b)
      pavement(w,-.37,1.624,n+.12,1.624,3.526,0xd1bcab,-.015)
    }
    const r=i===0||i===2?5.124:4.71
    q(w,pine,[-.193,h,.213],[n+.193,h,.213],[n-r,h+2.518,-r],[r,h+2.518,-r])
    if(detail){
      const count=Math.floor(n/1.02)
      for(let j=1;j<count;j++){
        const t=j/count
        q(w,0x387454,[n*t-.032,h+.021,.213],[n*t+.031,h+.021,.213],
          [r+(n-2*r)*t+.023,h+2.535,-r],[r+(n-2*r)*t-.023,h+2.535,-r])
      }
    }
  }
  const cap=side(g,b,detail,b.p,2)
  cap.box(pine,cap.len*.5,h+2.489,-6.861,cap.len-8.892,.135,4.531)
  g.use('plain').horizontal(0x6a4538,b,h)
}
