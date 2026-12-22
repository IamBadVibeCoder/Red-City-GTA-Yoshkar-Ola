import {stoikaU} from '../geo/bars66.js'
import {side,face,sash,soffitLamp} from './academic-base.js'
import {caption,doors,steps} from './venue-parts.js'
import {panel} from './retail-base.js'

const white=0xefe9dc,trim=0xcabda7,brick=0xbe9169,umber=0x704638
const walnut=0x412b22,navy=0x223339,iron=0x403b35,glass=0xaec3c7

function upper(w,n,len){
  const pitch=len/n
  w.box(trim,len*.5,3.456,.09,len,.301,.342)
  w.box(white,len*.5,3.625,.106,len,.078,.426)
  w.box(white,len*.5,9.713,.103,len,.235,.358)
  w.box(trim,len*.5,9.554,.069,len,.105,.271)
  for(let i=0;i<=n;i++){
    const u=i*pitch
    w.box(white,u,6.557,.083,.423,5.941,.284)
    if(w.detail){
      for(const y of [3.827,9.332])w.box(trim,u,y,.137,.546,.218,.268)
      for(const y of [3.95,9.183])w.box(white,u,y,.144,.579,.081,.318)
    }
    if(i===n)continue
    const c=u+pitch*.5,wid=pitch*.583
    w.rect(white,c,5.632,.039,wid+.12,3.915)
    for(const [j,y,h] of [[0,5.231,1.169],[1,8.03,1.953]]){
      const p=y-h/2
      w.rect(iron,c,y,.062,wid+.111,h+.101)
      panel(w,8+i%6,c,y,.087,wid,h,glass)
      w.rect(white,c,y+(j?-.102:.211),.118,wid,.057)
      if(!w.detail)continue
      w.box(trim,c,p-.064,.089,wid+.184,.08,.173)
      for(const x of [-.5,.5])w.rect(white,c+wid*x,y,.113,.071,h+.069)
    }
    if(w.detail){
      w.box(0x858780,c,6.395,.13,.163,.418,.191)
      soffitLamp(w,c,6.178,.143,.157,.16)
    }
  }
}

function garland(w,u,d,len){
  if(!w.detail)return
  const n=Math.ceil(len/.224)
  for(let i=0;i<n;i++){
    const x=u+(i+.5)*len/n,dy=.048*Math.sin(i*1.713)
    w.rect(0xffcb76,x,2.597+dy,d,.052,.077)
    soffitLamp(w,x,2.558+dy,d,.055,.067)
  }
}
function veranda(w){
  w.box(0x857663,6.55,.14,1.531,13.191,.296,3.077)
  w.box(0x312c29,6.55,2.782,1.537,13.482,.24,3.263)
  w.box(navy,6.55,2.729,3.143,13.536,.186,.19)
  for(let i=0;i<4;i++){
    const u=1.644+i*3.276
    w.box(walnut,u,1.412,2.939,3.326,2.314,.192)
    panel(w,12+i%4,u,.805,3.058,3.052,.847,0x899691)
    panel(w,8+i%5,u,1.92,3.065,3.055,1.171,0x817566)
    w.box(white,u,.805,3.08,3.137,.046,.039)
    w.box(walnut,u,1.288,3.072,3.254,.088,.192)
    if(w.detail)for(let k=0;k<8;k++)w.rect(0x877668,u-1.42+.4*k,2.352,3.09,.358,.051)
  }
  garland(w,0,3.249,13.1)
  for(const [x,y] of [[6.51,4.291],[6.51,5.363],[5.98,7.621],[5.98,8.624]]){
    w.box(0xc0beb0,x,y,.319,.96,.744,.582)
    if(!w.detail)continue
    w.ring(0x616268,x-.067,y,.624,.304,0,11)
    for(let i=-2;i<=2;i++)w.rect(0xa6a6a4,x-.062,y+i*.092,.641,.478,.02)
  }
}
function porch(w){
  const {detail}=w,u=stoikaU
  w.box(walnut,u,1.326,-.309,3.082,2.616,.592)
  doors(w,u,.204,.014,1.531,2.296,walnut,0x756451)
  for(const k of [-1,1])panel(w,13,u+1.123*k,1.328,.023,.572,2.18,0x89887b)
  steps(w,u,w.b.doors.find(d=>d.bar66?.key==='stoika').stairs,false,0x79675a)
  w.box(navy,u,2.907,.076,3.393,.612,.405)
  // Sloping fascia, with letters on its boulevard face.
  w.batch.quad(navy,w.point(u-1.693,3.206,.271),w.point(u+1.693,3.206,.271),
    w.point(u+1.693,3.213,.271),w.point(u-1.693,3.479,.271))
  garland(w,u-1.61,.305,3.227)
  if(detail){
    caption(w,u+.15,2.895,.322,2.711,.502,'НА, СТОЙ-КА!','#213138','#ffb229')
    w.ring(0xe4c181,u-1.397,2.934,.32,.201,0,12)
    w.ring(0x275659,u-1.397,2.934,.338,.17,0,12)
    w.rect(0xf6edd7,u-1.388,2.979,.352,.098,.172)
    w.rect(white,u+.342,1.689,.089,.148,.221)
  }
}
function summer(w){
  const u=22.069
  w.box(0xa89783,u,.064,1.149,6.323,.132,2.303)
  w.box(0x8e7456,u,.456,2.077,6.229,.794,.306)
  w.box(0x415635,u,.878,2.078,6.21,.183,.309)
  w.box(0x49332b,u,3.05,.81,6.353,.15,1.73)
  for(const s of [-1,1])w.box(0x653f33,u+2.903*s,1.559,1.412,.312,3.047,.368)
  for(let j=0;j<4;j++){
    const x=u-2.2+1.477*j
    w.cylinder(iron,x,.136,.977,.057,.651,.058,6)
    w.cylinder(trim,x,.787,.977,.427,.054,.428,10)
    if(w.detail)for(const k of [-1,1]){
      w.box(white,x+k*.525,.363,1.046,.306,.413,.317)
      w.box(trim,x+k*.673,.691,1.044,.067,.37,.325)
    }
  }
  w.cylinder(white,24.731,.122,1.862,.035,2.266,.034,6)
  w.cylinder(0xc9ae6b,24.731,1.121,1.862,.182,.721,.107,9)
  w.cylinder(0xe4cc89,24.731,1.842,1.862,.249,1.144,.026,9)
  w.cylinder(0xdac483,24.731,1.169,1.862,.105,1.461,.047,6)
  if(!w.detail)return
  for(let k=0;k<6;k++)w.box(trim,u,.157+.118*k,2.239,6.246,.103,.042)
  for(let j=0;j<14;j++){
    const x=u-2.916+.445*j
    w.ring([0xd57542,0xd7b953,0xd6c6b7,0xa8485d][j%4],x,.971+.052*Math.sin(j),2.209,.09,0,6)
  }
}
function front(w){
  upper(w,7,w.len)
  for(let i=0;i<7;i++){
    const x=1.867+i*3.706
    w.box(umber,i*3.706,1.707,.082,.49,3.443,.297)
    if(i<2)continue
    if(i===4&&w.b.boulevard67){
      const d=w.b.doors.find(d=>d.boulevard67?.key==='atmosfera')
      if(d){
        const {u}=d.boulevard67
        w.box(walnut,u,1.642,.065,3.271,3.269,.107)
        doors(w,u,.508,.139,1.661,2.079,trim,0x35312d)
        if(d.stairs)steps(w,u,d.stairs,false,0xaca298)
        w.box(iron,u,2.903,.166,3.119,.621,.219)
        w.box(white,u,3.282,.5,3.246,.112,.996)
        if(w.detail){
          caption(w,u-.177,2.918,.288,2.531,.444,'ATMOSFERA','#222626','#f4e3b8')
          caption(w,u,2.672,.289,1.069,.148,'L O U N G E','#222626','#e1d3ac')
          w.rect(0xdeb32c,u+1.231,2.898,.284,.429,.484)
          soffitLamp(w,u,3.222,.88,2.688,.07)
        }
        continue
      }
    }
    w.arch(walnut,x,.143,.042,3.157,2.939,.392)
    panel(w,10+i%6,x,1.475,.069,2.96,2.176,0x968470)
    w.rect(iron,x,1.441,.086,.099,2.349)
  }
  w.box(0x32473a,3.512,1.751,.038,6.361,3.19,.103)
  doors(w,3.011,.016,.127,2.384,2.412,white,glass)
  for(const [x,width] of [[1.056,1.176],[5.51,2.338]])panel(w,3,x,1.264,.116,width,2.269,0xb7b8ad)
  w.box(0x24604a,3.591,2.847,.169,6.631,.72,.312)
  if(w.detail)caption(w,3.263,2.859,.344,4.927,.662,'Пятёрочка','#22603e','#fffcee')
  for(const x of [10.337,13.356,16.726])w.box(iron,x,10.214,.072,.077,.71,.084)
  w.box(0x982e27,13.517,10.467,.046,7.024,.854,.107)
  if(w.detail)caption(w,13.521,10.485,.121,6.997,.841,'Пятёрочка','#a42723','#ffede2')
  summer(w)
  porch(w)
}

export function grandExterior66(g,b,detail){
  g.use('plain').horizontal(0x82786d,b,b.h)
  for(let i=0;i<b.p.length/2;i++){
    const w=side(g,b,detail,b.p,i),len=w.len
    face(w,i===9?brick:0xa27b67,len*.5,b.h*.5,0,len+.012,b.h,1)
    w.box(umber,len*.5,.221,.016,len+.016,.475,.107)
    if(i===9)front(w)
    else if(i===10){
      face(w,brick,2.518,6.561,.019,5.03,5.928,1)
      upper(w,2,5.031)
      veranda(w)
      for(let j=0;j<2;j++)sash(w,11.774,4.941+j*2.868,.03,1.682,1.176,j,glass,true)
    }else if(i===3){
      // Entrance to the pub from the back courtyard.
      const d=b.doors.find(d=>d.id===481)
      const u=(d.x-w.edge.x)*w.edge.nz-(d.z-w.edge.z)*w.edge.nx
      for(let j=0;j<3;j++)for(let k=0;k<3;k++){
        const x=(j+.5)*len/3
        if(k===0&&Math.abs(x-u)<2.78)continue
        sash(w,x,1.732+3.033*k,.035,1.874,1.587,j+k,glass,true)
      }
      w.box(walnut,u,1.391,.067,2.833,2.789,.173)
      doors(w,u,.02,.162,1.77,2.281,0x362d26,0x786952)
      w.box(0x244136,u,2.843,.352,3.396,.634,.759)
      if(detail){
        caption(w,u,2.879,.756,3.209,.514,'ПАБ  БУЛЬДОГ','#244136','#ffdb95')
        soffitLamp(w,u,2.517,.516,1.366,.089)
      }
    }else{
      const n=Math.floor(len/3.619)
      for(let j=0;j<n;j++)for(let k=0;k<3;k++)
        sash(w,(j+.5)*len/n,1.732+3.033*k,.035,1.874,1.587,j+k,glass,true)
    }
  }
}
