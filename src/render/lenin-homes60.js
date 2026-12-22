import {Wall} from './masonry.js'
import {venueWall,caption,doors,steps} from './venue-parts.js'
import {course} from './grade-bands52.js'
import {residenceSeed} from './home-lights.js'
import {panel} from './retail-base.js'

const ivory=0xefe9dc,stucco=0xe7bd68,clay=0xbe6c62,caramel=0x9d8b7b
const shade=0x605850

function pane(w,s,face,i,j,k,x,y,width,h,d,n=2){
  const seed=residenceSeed(s.b.id,i,j,k)
  const frame=(seed%13===1&&s.b.year!==2006)?0xa0846d:ivory
  s.rect(shade,x,y,d,width+.15,h+.18)
  s.rect(frame,x,y,d+.013,width,h)
  face(w,30+seed%10,0xacc3cf,x,y,d+.035,width-.177,h-.178,.912,seed)
  if(!s.detail)return
  for(let l=1;l<n;l++)s.rect(frame,x+width*(l/n-.5),y,d+.056,.065,h)
  s.box(0xbbb2a4,x,y-h/2,d+.066,width+.197,.063,.21)
}
function loggia(w,s,face,i,j,k,u,y,width){
  const open=(residenceSeed(s.b.id,i,j,k)%9===3)
  s.box(0x645c57,u,y-1.026,.482,width,.224,1.116)
  s.box(k%2===0?0xc2b59b:0xc9beaa,u,y-.789,.981,width,.603,.148)
  for(const sign of [-1,1])s.box(caramel,u+sign*width*.5,y+.046,.493,.122,2.573,1.08)
  pane(w,s,face,i,j,k,u,y+.334,width-.081,1.729,open?.065:1.065,4)
  if(s.detail){
    s.box(0x857a6b,u,y-.479,1.038,width+.201,.069,.129)
    if(open){
      for(let f=-6;f<=6;f++)s.rect(0x534744,u+width*f/13,y-.287,1.016,.031,.371)
      s.box(0x5c5148,u,y-.124,1.026,width,.059,.071)
    }
  }
  if(k===4)s.box(0x756658,u,y+1.328,.54,width+.286,.129,1.253)
}
function corner59(b,e,i,w,s,face){
  const len=e.length,north=b.id===1235,rear=north?i===1:i===5,front=north?i===3:i===1
  const base=.852,rise=(b.h-base)/5
  const n=front||rear?Math.round(len/3.35):0,dx=len/Math.max(1,n)
  course(face,w,6,0x867869,len,base*.5,0,base)
  for(let k=0;k<5;k++){
    const y=base+(k+.5)*rise
    course(face,w,6,k===0?0xb7a58f:0xcebcaa,len,y,0,rise)
    if(s.detail){
      s.rect(0x887568,len/2,y+rise/2-.022,.025,len,.038)
      for(let j=1;j<n;j++)
        s.rect(0xa58f7c,j*dx,y,.021,.036,rise)
    }
    for(let j=0;j<n;j++){
      const u=(j+.5)*dx
      const stair=rear&&b.porches.find(p=>Math.abs(p.u-u)<=dx*.52)
      const balcony=front&&k>0&&(north?[2,3,8,9,14,15,20,21]:[1,2,6,7,10,11]).includes(j)
      if(stair){
        if(k)pane(w,s,face,i,j,k,stair.u,y-1.181,1.348,1.387,.057)
      }else if(balcony)loggia(w,s,face,i,j,k,u,y,dx-.286)
      else{
        const width=front&&j%3===0?2.104:1.581
        pane(w,s,face,i,j,k,u,y,width,1.648,.049,width>2?3:2)
        if(s.detail&&k>0&&(j*3+k*13+b.id)%21===1){
          s.box(0xc4b296,u-1.072,y-.772,.206,.773,.54,.426)
          s.ring(0x777165,u-1.168,y-.772,.428,.216,.019,10)
        }
      }
    }
    if(!front&&!rear&&len>8&&((north&&i===0)||(!north&&i===0)))
      pane(w,s,face,i,2,k,len*.5,y,1.363,1.575,.045)
  }
  if(!north&&i===2)for(const u of [2.251,10.418])panel(s,12,u,1.706,.076,3.257,1.938,0x91a1ac)
  s.box(0xb9a997,len*.5,b.h-.261,.065,len,.491,.174)
  s.box(0x726655,len*.5,b.h,.116,len,.157,.278)
  if(s.detail&&front&&len>9)
    for(const u of [.671,len-.704])s.cylinder(0x8c827b,u,.214,.112,.079,b.h-.283,.079,6)
}
function corner17(b,e,i,w,s,face){
  const L=e.length,main=b.id===23569,front=main&&i===0,rear=main&&i===9
  const n=front?19:rear?23:L<1.6?0:Math.max(1,Math.round(L/3.14)),dx=L/Math.max(1,n)
  const base=4.214,rise=(b.h-base)/4
  const round=main&&i>=1&&i<=8
  course(face,w,6,round?0x9e8e75:0x833e34,L,base/2,0,base)
  if(rear||round||!main&&i===1){
    for(let j=0;j<n;j++){
      const u=(j+.5)*dx
      if(b.porches.some(p=>p.i===i&&Math.abs(p.u-u)<2.468))continue
      if(dx>2.3)pane(w,s,face,i,j,12,u,2.095,1.688,1.43,.053)
    }
  }
  if(front)for(let j=0;j<n;j++){
    const u=(j+.5)*dx
    if(b.doors.some(d=>d.tenants.length&&Math.abs((d.x-e.x)*e.nz-(d.z-e.z)*e.nx-u)<2.57))continue
    panel(s,8+j%8,u,1.814,.046,dx-.311,2.379,0xa0b0ad)
    if(s.detail){
      s.rect(ivory,u,2.404,.086,dx-.311,.074)
      s.rect(ivory,u,1.81,.087,.068,2.323)
    }
  }
  if(front){
    for(let j=1;j<=6;j++)s.rect(0xcdaf80,L*.5,j*.553,.036,L,.028)
    if(s.detail)for(let u=.753;u<L;u+=.769)s.rect(0x632b2b,u,1.595,.034,.022,3.219)
    s.box(0x743431,L*.5,3.75,.096,L,.504,.162)
    for(let j=0;j<n;j++)if(j%2===0&&Math.abs((j+.137)*dx-31.83)>5.64)
      s.box(0x884339,(j+.137)*dx,1.539,.163,.415,3.072,.317)
  }
  s.box(round?ivory:0x9a5443,L*.5,4.095,.157,L,.251,.387)
  for(let k=0;k<4;k++){
    const y=base+rise*(k+.5)
    course(face,w,3,round?ivory:stucco,L,y,0,rise)
    for(let j=0;j<n;j++){
      const u=(j+.5)*dx
      const inset=(front||rear)&&j%6===2
      if(inset){
        s.rect(k<2?clay:ivory,u,y,.064,dx*1.715,rise)
        if(k===2){
          const q=(x,z)=>s.point(x,y+z,.067)
          for(const d of [-1,1])s.batch.quad(clay,q(u+d*dx*.861,-rise*.5),
            q(u+d*dx*.861,rise*.433),q(u+d*dx*.355,-rise*.276),q(u+d*dx*.287,-rise*.5))
        }
      }
      if(dx<1.69)continue
      if((front||rear)&&j%6===5){
        pane(w,s,face,i,j,k,u,y,1.627,2.202,.113)
        s.box(0xb69a70,u,y-1.161,.413,2.413,.141,.954)
        s.box(0x504237,u,y-.218,.878,2.386,.059,.073)
        if(s.detail){
          for(let l=-6;l<=6;l++)s.rect(0x574b3f,u+l*.188,y-.675,.883,.043,.931)
          for(const d of [-1,1])s.box(0x584638,u+1.177*d,y-.217,.471,.054,.051,.837)
        }
      }else pane(w,s,face,i,j,k,u,y,Math.min(dx-.34,inset?1.682:2.021),1.81,.093,inset?2:3)
    }
    if(!round)s.rect(0xcd9e56,L/2,y+rise*.5-.071,.061,L,.142)
  }
  if(front)roofline17(s,L,b.h)
  s.box(ivory,L/2,b.h-.181,.123,L,.293,.311)
  s.box(0x86715e,L/2,b.h,.191,L,.134,.451)
}
export function leninElevation60(g,b,e,i,detail,face){
  const w=new Wall(g.use('district'),e.x,e.z,e.angle),s=venueWall(g,b,detail,e)
  if(b.leninFinish60==='aggregate')corner59(b,e,i,w,s,face)
  else corner17(b,e,i,w,s,face)
}

const green=0x1d614c,coping=0xa9a197
export function module60(g,d,detail){
  const w=venueWall(g,d.b,detail,{x:d.x,z:d.z,angle:Math.atan2(-d.nx,d.nz)})
  const s=d.stairs,bottom=s.height,start=1.367,z=s.half*2
  // Full-height retaining walls close the cut on both sides, including
  // long views where individual handles and seams disappear.
  const length=s.depth,middle=start-length*.5
  w.box(0x878685,middle,bottom*.5,-.056,length+.14,-bottom+.12,.133)
  w.box(0x787777,middle,bottom*.5,z+.024,length+.15,-bottom+.051,.119)
  w.box(0x97918b,start+.01,bottom*.5,s.half,.105,-bottom+.119,z+.096)
  w.box(coping,middle,.066,z+.026,length+.18,.163,.213)
  w.box(coping,start,.066,s.half,.207,.163,z)
  w.box(0xb9b4ac,0,bottom-.052,s.half,s.start+.088,.118,z+.225)
  const run=(s.depth-s.start)/s.count,rise=-bottom/s.count
  for(let i=0;i<s.count;i++){
    const u=start-s.start-(i+.5)*run
    w.box(0xaba296,u,bottom+rise*(i-.5),s.half,run+.009,rise+.016,z+.12)
    if(detail)w.box(0x867969,u-run*.5,bottom+rise*i,s.half,.036,.023,z+.041)
  }
  doors(w,0,bottom,.049,1.568,2.218,0xe9e9df,0x93aeb3,1)
  for(const height of [.33,.641,1.052]){
    w.box(green,middle,height,z,length,.047,.061)
    w.box(green,start,height,s.half,.06,.053,z+.05)
  }
  for(let i=0;i<=7;i++)w.cylinder(green,start-i*length/7,.142,z,.041,.948,.041,6)
  for(let i=0;i<=3;i++)w.cylinder(green,start,.142,i*z/4,.041,.948,.041,6)
  w.bar(0xa57452,[start-s.depth,1.01,.108],[start-s.start,bottom+1,.108],.046)
  w.rect(0xe4c64e,-1.053,-.646,.044,.263,.512)
  w.box(0x512120,-1.335,1.287,.073,4.925,.876,.167)
  caption(w,-.923,1.276,.181,3.669,.739,'М О Д У Л Ь','#431f26','#e1f6fc')
  w.ring(0xffdf6c,-3.281,1.276,.187,.442,0,20)
  w.ring(0x45495b,-3.281,1.276,.196,.39,.357,20)
  caption(w,-3.281,1.276,.217,.481,.379,'М','#fed462','#1c3970')
  for(const u of [-2.349,.067]){
    w.box(0xe9e5d6,u,2.676,.086,2.223,1.786,.226)
    panel(w,12,u,2.701,.208,2.062,1.585,0xa9b8ba)
    w.rect(ivory,u,2.65,.231,2.081,.077)
    if(detail)for(let k=0;k<4;k++){
      w.rect(k===3?0xc09951:0xe9c748,u-.736+k*.482,2.258,.242,.389,.639)
      w.rect(0x534b40,u-.736+k*.482,2.411,.251,.305,.104)
    }
  }
  if(detail){
    w.bar(0xbcbeb6,[-4.718,4.077,.218],[-4.718,1.665,.218],.091)
    w.bar(0xbcbeb6,[-4.718,1.665,.218],[-5.427,.587,.218],.091)
  }
}
export function archShop60(g,d,detail){
  const w=venueWall(g,d.b,detail,{x:d.x,z:d.z,angle:Math.atan2(-d.nx,d.nz)})
  const s=d.stairs
  steps(w,0,s,true,0xb7af9f)
  w.box(0x69312e,0,1.621,.072,3.134,3.317,.257)
  w.ring(0x63302b,0,3.328,.207,1.564,0,21,0,Math.PI)
  w.ring(0x301f1f,0,3.328,.221,1.427,0,21,0,Math.PI)
  w.ring(0x6291ab,0,3.328,.239,1.272,0,21,0,Math.PI)
  doors(w,0,s.height,.274,2.527,2.373,0xd8d6cb,0x94a9ac)
  w.ring(0xc49359,0,3.335,.301,1.45,1.409,20,0,Math.PI)
  w.box(0x494549,3.874,3.551,.231,4.764,.854,.483)
  caption(w,3.869,3.573,.495,4.442,.662,'Красное&Белое','#40383b','#ffdfd6')
}

function roofline17(s,L,h){
  const zinc=0x46525f,slate=0x364459
  // Steep sheet metal skirt on the street side, behind the dormers.
  for(let j=0;j<24;j++){
    const u=j*L/24,v=(j+1)*L/24
    s.batch.quad(zinc,s.point(u,h-.05,0),s.point(v,h-.05,0),s.point(v,h+2.614,-1.15),s.point(u,h+2.614,-1.15))
    if(s.detail)s.bar(0x243546,[u,h,.065],[u,h+2.593,-1.13],.034)
  }
  // Complete the mansard over the straight section, stopping short
  // of the rounded corner and of the wall along the drive-through.
  const A=s.point(0,h,0),B=s.point(L,h,0),C=s.point(L,h,-14.761),D=s.point(0,h,-15.86)
  const E=s.point(0,h+2.614,-1.15),F=s.point(L,h+2.614,-1.15)
  const G=s.point(L,h+2.614,-13.613),H=s.point(0,h+2.614,-14.711)
  const P=s.point(4.428,h+3.796,-7.854),Q=s.point(L-4.428,h+3.796,-7.628)
  s.batch.quad(slate,C,D,H,G)
  s.batch.quad(zinc,B,C,G,F)
  s.batch.quad(zinc,D,A,E,H)
  s.batch.quad(zinc,E,F,Q,P)
  s.batch.quad(slate,G,H,P,Q)
  s.batch.quad(slate,F,G,Q,Q)
  s.batch.quad(zinc,H,E,P,P)
  for(const x of [3.51,12.761,18.181,32.841,38.262,46.368,53.647,59.731]){
    s.box(0xc8ac83,x,h+1.103,-.42,3.867,2.251,1.163)
    s.box(zinc,x,h+2.245,-.577,4.264,.206,1.731)
    s.arch(ivory,x,h+.078,.198,3.176,1.971,.604)
    s.arch(0x495b6e,x,h+.13,.237,2.932,1.822,.579)
    for(const side of [-1,1])s.rect(ivory,x+side*.597,h+.974,.251,.079,1.661)
  }
  const mid=25.146
  const crown=u=>h+2.606+1.89*(1+Math.cos(Math.PI*u/5.186))*.5
  for(let j=0;j<20;j++){
    const a=5.186*(j/10-1),b=5.186*((j+1)/10-1)
    const y=crown(a),v=crown(b)
    s.batch.quad(0xdaba86,s.point(mid+a,h-.02,.294),s.point(mid+b,h-.02,.294),
      s.point(mid+b,v,.294),s.point(mid+a,y,.294))
    s.batch.quad(0xcab693,s.point(mid+b,h,-1.202),s.point(mid+a,h,-1.202),
      s.point(mid+a,y,-1.202),s.point(mid+b,v,-1.202))
    s.batch.quad(zinc,s.point(mid+a,y,.294),s.point(mid+b,v,.294),
      s.point(mid+b,v,-1.202),s.point(mid+a,y,-1.202))
    if(j===0||j===19){
      const x=mid+(j?b:a)
      s.batch.quad(0xcab693,s.point(x,h,-1.202),s.point(x,h,.294),s.point(x,h+2.606,.294),s.point(x,h+2.606,-1.202))
    }
    s.bar(ivory,[mid+a,y,.324],[mid+b,v,.324],.126)
    s.bar(zinc,[mid+a,y+.129,.329],[mid+b,v+.129,.329],.076)
  }
  for(const side of [-1,1]){
    s.arch(ivory,mid+side*1.766,h+.078,.358,2.175,2.886,1.044)
    s.arch(0x486074,mid+side*1.766,h+.172,.379,1.948,2.638,.976)
    s.rect(ivory,mid+side*1.635,h+1.321,.407,.084,2.171)
    s.rect(ivory,mid+side*4.355,h-4.857,.263,.421,9.26)
    s.box(0xcab693,mid+side*4.355,h-.27,.124,.513,.32,.591)
  }
  for(const x of [8.387,42.115]){
    s.rect(0xece7d9,x,h+.952,.228,3.91,2.502)
    s.ring(0xece7d9,x,h+2.215,.23,1.956,0,18,0,Math.PI,.468)
    s.ring(0x96948f,x,h+1.091,.277,.955,.893,24)
    s.ring(0x5d6162,x,h+.64,.289,.292,0,15)
  }
}
