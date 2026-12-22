import {venueWall,flank,doors,caption} from './venue-parts.js'
import {side,face} from './academic-base.js'
import {panel} from './retail-base.js'

const white=0xefece7,silver=0xadb4b5,iron=0x646e73,slate=0x303b43
const red=0xc7232e,deep=0x94252b,dark=0x172125
const crimson='#c7232e',milk='#efece7',hex=c=>'#'+c.toString(16).padStart(6,'0')

function cladding(w,L,h,bright){
  const n=Math.max(1,Math.round(L/(bright?2.36:3.34)))
  const dx=L/n
  for(let i=0;i<n;i++){
    const u=(i+.5)*dx
    if(bright)w.rect(0xecebe6,u,h*.5-.024,0,dx+.004,h+.074)
    else face(w,0xb0bcc1,u,h*.5-.024,0,dx+.004,h+.074,12)
    w.rect(bright?iron:0x7f878a,u,.169,.02,dx+.004,.375)
    w.rect(bright?silver:iron,u,h-.082,.033,dx+.008,.177)
    if(!w.detail)continue
    if(i)w.rect(bright?0xc0c6c7:0x818b93,i*dx,h*.5,.014,.025,h)
    for(let y=.943;y<h-.27;y+=bright?.91:1.415)
      w.rect(bright?0xc7cbcc:0x81898a,u,y,.016,dx,.023)
    w.box(bright?white:0x8e969a,u,h-.04,.041,dx+.057,.088,.16)
  }
}
function shutter(w,x,width,h){
  w.rect(iron,x,h*.5,.065,width+.263,h+.157)
  w.rect(silver,x,h*.5,.087,width,h)
  w.rect(0x596469,x,.077,.109,width,.137)
  w.box(iron,x,h+.126,.092,width+.268,.166,.197)
  if(w.detail)for(let y=.32;y<h-.1;y+=.31)w.rect(0x828d91,x,y,.111,width-.035,.026)
  for(const k of [-1,0,1]){
    w.rect(slate,x+k*.281*width,h*.615,.123,width*.245,.396)
    w.rect(0x48595d,x+k*.281*width,h*.615,.128,width*.215,.313)
  }
}
function workshopGlass(w,x,y,width){
  w.rect(0x737d80,x,y,.045,width+.164,1.722)
  w.rect(white,x,y,.06,width+.113,1.648)
  w.rect(0x486367,x,y,.076,width,1.51)
  for(const k of [-1,1])w.rect(white,x+k*width/6,y,.094,.069,1.52)
  if(w.detail){
    w.rect(silver,x,y+.31,.114,width,.049)
    w.box(iron,x,y-.85,.092,width+.239,.07,.224)
  }
}

export function nolkaWall77(g,b,e,i,detail){
  const w=venueWall(g,b,detail,e),L=e.length
  cladding(w,L,b.h,b.nolkaGarage77)
  if(b.nolkaGarage77){
    // Wide service shutters face the lot. The shorter return carries
    // a red rail above the service hatch in the roadside panorama.
    if(i===1){
      for(const x of [3.23,6.49])shutter(w,x,2.658,2.628)
      doors(w,9.729,.017,.065,1.116,2.281,iron,silver,1)
    }else if(i===0){
      const x=L*.5
      w.rect(iron,x,1.462,.063,3.966,1.487)
      w.rect(slate,x,1.478,.075,3.719,1.346)
      for(let j=-1;j<=1;j++)w.rect(0x83989b,x+1.231*j,1.459,.094,1.169,1.201)
      w.box(red,x,2.372,.174,4.76,.241,.414)
      if(detail)w.box(silver,x,.722,.21,4.074,.095,.513)
    }
    return
  }
  if(i===1){
    for(let j=0;j<5;j++)shutter(w,10.431+4.815*j,3.346,4.084)
    if(!detail){
      doors(w,4.27,.05,.12,1.78,2.249,slate)
      w.box(slate,4.27,3.022,.134,2.73,.886,.182)
      caption(w,4.27,3.022,.246,2.631,.824,'АКПП-12','#303b43')
    }
  }
  if(L<5)return
  const n=Math.max(1,Math.round(L/4.86))
  for(let k=0;k<n;k++){
    const x=(k+.5)*L/n
    workshopGlass(w,x,7.877,Math.min(3.229,L/n-.773))
    if(i!==1&&L>10)workshopGlass(w,x,3.684,Math.min(2.4,L/n-.74))
  }
}

export function nolkaGable77(g,b,e,detail){
  const w=venueWall(g,b,detail,e)
  const x=e.length*.5
  w.box(0x563e33,x,b.h+1.567,.19,1.969,1.986,.503)
  w.rect(0xe5ddd4,x,b.h+1.565,.461,1.817,1.844)
  for(const k of [-1,1]){
    w.rect(0x586160,x+.42*k,b.h+1.572,.486,.768,1.662)
    w.rect(silver,x+.42*k,b.h+1.889,.501,.768,.054)
  }
  if(detail)w.box(0xd6cfc6,x,b.h+.625,.393,2.151,.084,.401)
}

function marketGlass(w,u,width,count){
  const step=width/count
  w.rect(slate,u,1.389,.054,width+.169,2.117)
  for(let i=0;i<count;i++){
    const x=u+((i+.5)/count-.5)*width
    panel(w,10+(i+3)%6,x,1.389,.072,step-.072,1.979,0x829ea4)
    if(w.detail)w.rect(iron,x,2.042,.118,step,.055)
  }
  w.box(red,u,2.571,.135,width+.253,.175,.273)
  if(w.detail){
    w.box(iron,u,.33,.109,width+.238,.09,.247)
    w.rect(white,u,2.563,.282,width+.034,.038)
  }
}

function flag77(g,b,p,detail){
  const w=venueWall(g,b,detail,p),n=8
  if(!detail){
    w.box(iron,0,3.717,0,.135,7.44,.135)
    for(const k of [-1,1]){
      const f=flank(w,.624,0,k<0?Math.PI:0)
      f.rect(red,0,5.541,0,1.14,3.604)
      f.rect(white,0,3.566,0,1.14,.383)
    }
    return
  }
  w.cylinder(silver,0,-.074,0,.174,.395,.144,8)
  w.cylinder(0x838991,0,.244,0,.078,7.216,.054,8)
  w.box(iron,.596,7.367,0,1.221,.056,.059)
  const warp=(x,y)=>w.point(.075+x*1.084,7.326-3.892*y-.093*x*y,
    (.024+y*.188)*Math.sin(7.657*x-y*1.74+p.z))
  const fabric=w.g.use('plain')
  for(let i=0;i<n;++i){
    const l=i/n,r=(i+1)/n
    const stripe=(t,a,c)=>{
      const A=warp(l,t),B=warp(r,t),C=warp(r,a),D=warp(l,a)
      fabric.quad(c,A,B,C,D)
      fabric.quad(c,A,D,C,B)
    }
    const tone=i%3===2?0xa71826:red
    stripe(0,.067,tone)
    stripe(.067,.093,white)
    stripe(.093,.879,tone)
    stripe(.879,1,white)
  }
}

export function nolkaShop77(g,b,d,detail){
  for(const p of b.nolkaFlags77||[])flag77(g,b,p,detail)
  for(let i=0;i<b.p.length/2;i++){
    const w=side(g,b,detail,b.p,i),L=w.len
    cladding(w,L,b.h,true)
    if(i===3){
      // The portal is to the left of the midpoint, aligned with the
      // entrance rather than the centre of the original footprint.
      const u=(d.x-w.x)*w.cos+(d.z-w.z)*w.sin
      const left=u-2.23,right=u+2.23
      marketGlass(w,left*.5+.156,left-.658,3)
      marketGlass(w,(L+right)*.5-.196,L-right-.716,5)
      w.box(red,u,1.621,.19,3.966,3.266,.436)
      w.rect(slate,u,1.27,.421,3.188,2.55)
      for(const k of [-1,1]){
        panel(w,k<0?14:11,u+k*1.295,1.263,.44,.47,2.414,0x526d73)
        w.box(deep,u+k*1.678,1.277,.52,.163,2.534,.331)
      }
      doors(w,u,.024,.467,2.037,2.459,slate,0x68828a)
      caption(w,u,2.872,.438,3.586,.493,'МИНИМАРКЕТ',crimson)
      if(detail){
        w.box(white,u,2.565,.499,3.196,.059,.342)
        w.rect(white,u+.487,1.57,.553,.459,.339)
        w.rect(deep,u+.487,1.703,.568,.456,.073)
        for(const y of [1.476,1.548,1.614])w.rect(iron,u+.484,y,.574,.34,.026)
        w.box(iron,L-1.54,3.091,.066,.991,.224,.151)
      }
      caption(w,L-1.54,3.091,.154,.921,.183,'12009','#43505d')
    }else if(i===0){
      const x=L*.5
      w.rect(0x747c7d,x,1.367,.044,L-.712,2.445)
      if(detail)for(let y=.265;y<=2.546;y+=.114)w.rect(silver,x,y,.067,L-.834,.029)
      marketGlass(w,x,4.217,3)
      w.box(red,x,2.582,.192,L-.499,.157,.262)
      caption(w,x,1.344,.134,1.667,.58,'КОФЕ','#303b43')
    }else if(i===1){
      doors(w,3.471,.012,.049,1.243,2.33,iron,silver,1)
      if(detail)for(let k=0;k<3;k++){
        w.rect(slate,L-2.1-1.326*k,2.263,.025,.933,.638)
        for(let j=0;j<5;j++)w.rect(silver,L-2.1-1.326*k,2.041+.113*j,.039,.885,.035)
      }
    }else marketGlass(w,L*.49,L-1.13,7)
  }
  g.use('plain').horizontal(iron,b,b.h+.006)
}

export function nolkaCanopy77(w,L){
  w.rect(white,L*.5,5.144,0,L+.012,1.011)
  if(L<10){
    caption(w,L*.5,5.158,.048,2.902,.657,'ЛУКОЙЛ',milk,'#a81022')
    for(const k of [-1,1])for(let n=0;n<3;n++){
      const u=L*.5+k*(2.201+n*.26)
      for(const s of [-1,1]){
        const v=u-.129*k
        const y=5.161+s*.323
        const corners=[w.point(u-.057,y,.042),w.point(u+.057,y,.042),
          w.point(v+.057,5.161,.042),w.point(v-.057,5.161,.042)]
        w.batch.quad(red,...(s===1?corners.reverse():corners))
      }
    }
  }else{
    w.box(red,L*.5,5.205,.042,L-.137,.872,.133)
    w.rect(deep,L*.5,4.84,.113,L-.224,.068)
    w.box(white,L*.5,5.205,.144,L-.344,.109,.082)
    w.box(red,L-2.313,5.204,.181,3.884,.824,.103)
    caption(w,L-2.313,5.221,.243,3.651,.736,'ЛУКОЙЛ',crimson)
  }
  if(w.detail)w.box(silver,L*.5,5.63,.036,L+.065,.061,.118)
}

function dials(v,labels){
  v.rect(dark,0,1.159,.018,1.89,1.733)
  v.rect(white,0,1.69,.035,1.854,.652)
  v.rect(iron,0,1.229,.042,.729,.593)
  v.rect(dark,0,1.29,.049,.595,.394)
  v.rect(0xbde2bd,0,1.374,.055,.504,.077)
  v.rect(0xc0e2bd,0,1.231,.055,.503,.077)
  for(let i=0;i<labels.length;i++){
    const [tag,col]=labels[i],s=i<labels.length/2?-1:1
    const x=labels.length===1?.655:s*.499+(i-(labels.length-1)*.5)*.216
    caption(v,(i-(labels.length-1)*.5)*.362,1.837,.067,.331,.225,tag,hex(col))
    v.rect(col,x,1.308,.054,.145,.371)
    v.rect(silver,x,1.413,.063,.071,.153)
    v.rect(dark,x,1.094,.068,.084,.269)
    const t=x+s*.091
    v.bar(dark,[x,1.12,.069],[t,.541,.102],.026,4)
    v.bar(dark,[t,.541,.102],[x,.427,.066],.026,4)
  }
  // Same 415 mm offset and 1.287 m height as the hose anchor in fuelBay.
  v.ring(0xe4bd7d,0,1.287,.033,.072,.036,8)
}
export function nolkaColumn77(w,u,z,numbers,labels,fast){
  w.box(slate,u,.082,z,1.107,.194,3.687)
  w.box(silver,u,.178,z,1.02,.083,3.607)
  w.box(white,u,1.145,z,.759,1.878,2.03)
  w.box(iron,u,.614,z,.783,.851,2.061)
  for(const k of [-1,1]){
    w.cylinder(slate,u,-.034,z+k*1.829,.558,.196,.558,8)
    w.cylinder(silver,u,.153,z+k*1.829,.516,.064,.516,8)
    if(!fast){
      w.box(white,u,2.422,z+k*1.52,.83,4.472,.609)
      w.box(red,u,4.275,z+k*1.52,.843,.07,.622)
      w.box(iron,u,.285,z+k*1.52,.871,.21,.65)
    }
  }
  // The fourth, narrow island has a freestanding pylon and no canopy.
  if(fast){
    w.box(white,u,2.358,z+1.512,.774,4.328,.594)
    w.box(red,u,4.414,z+1.512,.801,.251,.626)
    w.box(red,u,2.304,z+1.756,.784,4.226,.104)
  }else{
    w.box(red,u,3.558,z,.153,1.093,2.547)
    w.box(iron,u,2.058,z,.827,.14,2.069)
  }
  for(const k of [-1,1]){
    const v=flank(w,u+k*.382,z,-k*Math.PI/2),number=String(numbers[k])
    const x=-k*1.511
    v.rect(slate,0,.672,.027,1.93,.89)
    if(fast)caption(v,x,3.65,.042,.519,.567,number,milk,crimson)
    else{
      v.rect(slate,0,3.569,-.29,2.382,.954)
      v.rect(iron,0,3.761,-.267,2.283,.389)
      v.rect(red,0,3.169,-.261,2.318,.051)
      for(const sign of [-1,1])caption(v,sign*x,3.798,.046,.388,.385,number,milk,crimson)
    }
    if(!w.detail)continue
    dials(v,fast?labels.slice(-1):labels)
    caption(v,0,.707,.068,.584,.621,number,'#18262f')
    if(!fast){
      v.rect(white,0,3.562,-.249,1.419,.066)
      v.rect(silver,-.16,3.405,-.246,1.845,.051)
      for(const sign of [-1,1]){
        const u=sign*1.22
        v.rect(red,u,3.539,.04,.055,1.097)
        v.rect(0xc1c5c6,u,2.208,.036,.034,1.504)
      }
    }
  }
}

export function sidorovoShelter77(g,x,z,within,detail){
  const f=g.world.sites.nolkaNorth77?.shelter
  if(!f||Math.abs(x-f.x)>92||Math.abs(z-f.z)>92||!within(f.x,f.z))return
  const w=venueWall(g,null,detail,f)
  const steel=0x46525e,blue=0x487897,light=0x6894b1,pale=0xb3b6b3
  for(const u of [-1.85,1.85]){
    for(const d of [-.713,.766])w.box(steel,u,1.114,d,.067,2.25,.069)
    for(const y of [.698,2.074])w.box(steel,u,y,.026,.076,.064,1.506)
    w.box(pale,u,1.389,.026,.042,1.324,1.426)
    if(detail)for(let i=1;i<12;i++)
      w.box(silver,u,1.383,-.715+i*.123,.061,1.316,.029)
  }
  for(const u of [-.617,.617])w.box(steel,u,1.387,-.714,.054,1.429,.067)
  w.box(pale,0,1.394,-.728,3.717,1.336,.037)
  for(const d of [-.713,.766])w.box(steel,0,2.091,d,3.773,.073,.064)
  w.box(steel,0,.703,-.713,3.746,.072,.062)
  for(const x of [-1.54,0,1.54]){
    w.box(steel,x,.212,-.395,.078,.426,.109)
    w.box(steel,x,.389,-.398,.083,.05,.472)
  }
  for(const d of [-.528,-.378,-.228])w.box(0x66544a,0,.442,d,3.451,.049,.142)
  if(detail){
    for(let i=1;i<33;i++)w.box(silver,-1.846+i*.111,1.387,-.695,.022,1.321,.023)
    for(const u of [-1.851,1.851]){
      w.box(steel,u,1.376,.035,.063,1.332,.042)
      w.box(steel,u,2.216,.025,.073,.058,1.414)
    }
  }
  for(let i=1;i<f.roof.length;i++){
    const [a,y]=f.roof[i-1],[b,h]=f.roof[i]
    const course=d=>[w.point(-2.019,y+d,a),w.point(-2.019,h+d,b),
      w.point(2.019,h+d,b),w.point(2.019,y+d,a)]
    w.batch.quad(blue,...course(-.043).reverse())
    w.batch.quad(i<5?light:blue,...course(.008))
    for(const u of [-2.008,2.008])
      w.bar(blue,[u,y-.027,a],[u,h-.027,b],.043,5)
    if(detail)for(const u of [-1.85,-.617,.617,1.85])
      w.bar(steel,[u,y-.071,a],[u,h-.071,b],.023,4)
  }
}
