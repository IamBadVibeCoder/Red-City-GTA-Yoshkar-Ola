import {edge} from '../geo/blocks.js'
import {streetSides,mostOffset} from '../geo/prospect.js'
import {promenade} from '../geo/parkway.js'
import {arcade} from '../geo/bruges-passages.js'
import {opening} from './bruges-court.js'
import {residenceSeed} from './home-lights.js'
import {venueWall,caption,doors,pavement,flank,steps} from './venue-parts.js'
import {sash} from './river-front.js'
import {panes} from './arrival-parts.js'

const ivory=0xffefda,stone=0xe6ccad,granite=0x93806e,brick=0xb45237,red=0x983925,umber=0x67332b
const moss=0x287a48,green=0x245d44,ink=0x323838,iron=0x414245,bronze=0xad8647,slate=0x50595a
function face(v,a,b,base,h,d=.006,tint=0xffe6de){
  const u=(b-a)/1.92,t=(h-base)/1.81
  v.g.use('brick').quad(tint,v.point(a,base,d),v.point(b,base,d),v.point(b,h,d),v.point(a,h,d),[0,0,u,0,u,t,0,t],.743)
}
function doorBay(v,u,r=1.94){
  const [x,,z]=v.point(u,0,0)
  return v.b.doors.some(d=>(x-d.x)**2+(z-d.z)**2<r*r)
}
function base(v,L,H){
  v.rect(granite,L*.5,.34,.024,L,.716)
  v.rect(stone,L*.5,.682,.044,L,.096)
  v.rect(red,L*.5,H-.383,.066,L,.397)
  v.box(ivory,L*.5,H-.197,.069,L+.043,.166,.233)
  v.box(green,L*.5,H-.067,.123,L+.143,.123,.291)
}
function gutter(v,x,h){
  v.rect(umber,x-.068,h*.49,.112,.23,h-.37)
  if(!v.detail)return
  v.cylinder(ivory,x,.241,.287,.066,h-.543,.066,5)
  v.cylinder(stone,x,h-.469,.287,.073,.276,.162,6)
  v.bar(ivory,[x,.279,.287],[x,.196,.471],.068,5)
  for(let y=.677;y<h-.53;y+=2.75)v.box(iron,x,y,.282,.145,.041,.134)
}
function roof(v,L,H,rise=2.914,depth=12.99,shade=moss){
  const ridge=-depth*.49
  const p=(u,d,y)=>v.point(u,H+y,d)
  v.batch.quad(shade,p(0,.234,0),p(L,.234,0),p(L,ridge,rise),p(0,ridge,rise))
  v.batch.quad(green,p(0,ridge,rise),p(L,ridge,rise),p(L,-depth,.023),p(0,-depth,.023))
  for(const u of [0,L])v.batch.quad(red,p(u,0,0),p(u,ridge,rise),p(u,-depth,0),p(u,-depth,0))
  v.box(green,L*.5,H+rise,ridge,L+.104,.126,.253)
  if(!v.detail)return
  const n=Math.ceil(L/.95)
  for(let j=0;j<n;j++){
    const u=L*(j+.5)/n
    v.batch.quad(green,p(u-.019,.231,.019),p(u+.019,.231,.019),p(u+.019,ridge,rise+.016),p(u-.019,ridge,rise+.016))
  }
}
function rear(v,L,H,index){
  if(L<2.117)return
  const k=Math.round(L/3.37),n=H>11?4:H>8.142?3:2
  for(let j=0;j<k;j++){
    const u=(j+.5)*L/k
    for(let i=0;i<n;i++){
      if(!i&&doorBay(v,u))continue
      const y=.989+i*(H-.562)/n
      const h=(H-.562)/n-.967
      if(v.detail)sash(v,u,y,.084,1.183,h,false,residenceSeed(v.b.id,index,j,i))
      else v.rect(ink,u,y+h*.5,.062,1.261,h)
    }
  }
  if(v.detail&&L>16)gutter(v,.198,H)
}
// Concave shoulders and a shallow rounded pediment with a folded green
// cap. The profile is closed at the rear so it also reads from above.
function scroll(v,u,H,w,h,tone,cap){
  const profile=[[-1,0],[-.871,.031],[-.782,.091],[-.694,.203],[-.604,.43],
    [-.56,.536],[-.486,.601],[-.321,.66],[-.248,.708],[-.211,.832],[-.179,.914],[-.109,.978],[0,1]]
  const path=profile.concat(profile.slice(0,-1).reverse().map(([x,y])=>[-x,y]))
  const p=(i,d,k=0)=>v.point(u+path[i][0]*w*.5,H+h*path[i][1]+k,d)
  const q=(i,d)=>v.point(u+path[i][0]*w*.5,H-.245,d)
  const step=v.detail?1:3
  for(let i=0;i<path.length-1;i+=step){
    const j=i+step
    v.batch.quad(tone,q(i,.268),q(j,.268),p(j,.268),p(i,.268))
    v.batch.quad(red,p(j,-.209),p(i,-.209),q(i,-.209),q(j,-.209))
    v.batch.quad(cap,p(i,.311,.043),p(j,.311,.043),p(j,-.212,.043),p(i,-.212,.043))
    v.batch.quad(cap,p(i,.311,.064),p(j,.311,.064),p(j,.311,-.059),p(i,.311,-.059))
  }
}
function canopy(v,x,y,d,w){
  const pt=(k,l)=>v.point(x+k*w*.5,y-l*.367,d+l*.671)
  v.batch.quad(0x23553f,pt(-1,0),pt(1,0),pt(1,1),pt(-1,1))
  v.rect(green,x,y-.437,d+.676,w,.139)
  if(!v.detail)return
  for(const k of [-1,1]){
    const a=pt(k,0),b=pt(k,1),c=v.point(x+k*w*.5,y-.439,d)
    v.batch.quad(0x234337,a,b,c,c)
  }
}
function akashevo(v,L,H){
  const count=v.b.id===13884?4:2,width=L/count
  v.box(red,L*.5,3.546,.072,L,.124,.161)
  v.rect(umber,L*.5,3.425,.063,L,.067)
  v.rect(umber,L*.5,H-.376,.072,L,.062)
  for(let j=0;j<count;j++){
    const x=(j+.5)*width
    scroll(v,x,H,width*.6,3.301,brick,moss)
    v.box(red,x,3.859,.087,5.547,6.314,.266)
    face(v,x-2.707,x+2.707,.738,H-.097,.225,0xffcec1)
    if(v.b.id===13884&&(j===1||j===3)){
      v.ring(stone,x,H+.856,.316,.993,0,15)
      v.ring(green,x,H+.856,.338,.925,0,15)
      if(j===1)caption(v,x,H+.831,.357,1.712,.467,'Акашево','#224c39','#f9f0e2')
      else{
        v.ring(0xb44536,x,H+.85,.366,.417,0,12,0,Math.PI,1.461)
        v.box(stone,x,H+.742,.366,.112,.647,.022)
      }
    }else{
      v.arch(umber,x,H+.027,.324,1.136,1.609)
      v.arch(ink,x,H+.105,.351,.892,1.398)
      v.rect(bronze,x,H+.623,.396,.063,1.061)
    }
    for(let q=-2;q<=2;q++){
      const a=x+q*width*.19,d=Math.abs(q)<2?.261:.142
      const color=v.b.id===20313?0x574139:0x49332b
      for(const row of [0,1]){
        if(!row&&doorBay(v,a,2.1))continue
        const y=row?5.227:1.829,h=row?2.287:2.124
        v.rect(0x853825,a,y,d,1.498,h+.449)
        v.rect(color,a,y,d+.02,1.281,h+.201)
        if(v.detail)panes(v,a,y,d+.055,1.079,h,color,0x93a2a3)
        else v.rect(ink,a,y,d+.048,1.085,h)
        if(!row&&v.b.id===13884)canopy(v,a,3.257,d+.035,1.581)
      }
    }
    const a=x-width*.5+.132
    gutter(v,a,H)
    v.box(brick,a,3.771,.072,.583,H-.313,.223)
    if(v.detail)for(let k=0;k<6;k++)v.rect(umber,x+(k-2.5)*.735,3.731,.234,.088,.14)
  }
}
function railing(v,x,y,width,d){
  v.box(stone,x,y,d*.5,width+.113,.136,d+.029)
  v.box(iron,x,y+.917,d,width,.061,.041)
  v.rect(iron,x,y+.196,d,width,.053)
  const n=8
  if(v.detail){
    for(let j=0;j<n;j++)v.rect(iron,x+(j/(n-1)-.5)*width,y+.532,d,.036,.761)
    for(const k of [-1,1])v.box(iron,x+k*width*.5,y+.911,d*.5,.046,.048,d)
  }
}
function housing(v,L,H){
  const b=v.b,medium=b.id===28859
  const n=medium?4:3,count=b.id===28860?8:medium?4:2,width=L/count
  for(let j=0;j<count;j++){
    const x=(j+.5)*width,pale=(j+b.id)%4===1
    const tone=pale?0x874238:j%2?0x993926:0xb34b36
    const tall=(j+b.id)%3===1
    if(pale){
      v.rect(tone,x,H*.5,.082,width,H-.313)
      for(const y of [H-.45,3.649,7.176])v.box(ivory,x,y,.153,width,.259,.203)
    }else if(j%2){
      face(v,x-width*.5,x+width*.5,.836,H-.416,.076,0xffd0c3)
    }
    const a=x-width*.5+.154
    v.box(pale?ivory:tone,a,H*.5,.136,.283,H,.307)
    if(j%2===0)gutter(v,a+.142,H)
    const tit=x+(j%2?.054:-.028)
    if(tall){
      scroll(v,tit,H,width*.698,3.285,tone,moss)
    }else{
      const k=width*.349
      v.batch.quad(tone,v.point(x-k,H-.279,.247),v.point(x+k,H-.279,.247),
        v.point(x,H+3.312,.247),v.point(x,H+3.312,.247))
      for(const i of [-1,1]){
        v.bar(green,[x+k*i,H,.256],[x,H+3.291,.256],.124,4)
        v.bar(stone,[x+k*i,H-.193,.265],[x,H+3.093,.265],.071,4)
      }
    }
    if(j%3===0){
      v.cylinder(green,x,H+3.157,.159,.149,.71,.041,6)
      v.cylinder(bronze,x,H+3.775,.157,.081,.289,.003,6)
    }
    v.arch(ivory,x,H+.185,.341,1.219,1.621)
    v.arch(ink,x,H+.281,.375,.972,1.382)
    for(let k=-1;k<=1;k++){
      const u=x+k*width*.297,wide=!k&&pale
      for(let i=0;i<n;i++){
        if(!i&&doorBay(v,u,1.859))continue
        const y=i*(H-.144)/n
        const balcony=i>0&&(k===0&&j%3===0||k!==0&&j%4===2)&&i<3
        const low=balcony?.275:.981
        sash(v,u,y+low,.17,wide?1.662:1.367,balcony?2.491:1.864,false,residenceSeed(b.id,streetSides[b.id],j*3+k,i))
        if(balcony)railing(v,u,y+.235,wide?2.002:1.796,.732)
        if(v.detail){
          v.box(ivory,u,y+(balcony?2.915:3.006),.243,1.892,.142,.191)
          v.rect(stone,u,y+(balcony?2.961:3.061),.362,.196,.289)
        }
      }
    }
  }
}
function stripe(v,L,H,n,spar){
  const pitch=L/n
  for(let j=0;j<n;j++){
    const x=(j+.5)*pitch
    const tone=j%2?slate:brick
    v.rect(tone,x,H*.5,.103,pitch,H-.031)
    if(j%2){
      for(let k=0;k<Math.floor(H/.463);k++)v.rect(ivory,x,.265+.463*k,.125,pitch,.183)
      if(spar)v.rect(iron,x,1.806,.168,pitch-.722,2.426)
    }
    scroll(v,x,H,pitch*.923,spar?3.11:3.937,tone,ivory)
    v.ring(iron,x,H+1.104,.316,.536,0,12)
    v.ring(ivory,x,H+1.104,.335,.561,.441,12)
    for(const l of [-1,1])v.box(ivory,x+l*(pitch*.5-.148),H*.5,.126,.232,H,.24)
    v.box(stone,x,3.372,.192,pitch,.152,.181)
    const count=Math.floor(pitch/2.426)
    for(let k=0;k<count;k++){
      const u=x+((k+.5)/count-.5)*(pitch-.565)
      for(const i of [0,1]){
        if(!i&&doorBay(v,u))continue
        const y=i?4.322:.751,h=i?1.776:2.121
        if(!i&&spar)panes(v,u,y+h*.5,.204,2.161,h,iron)
        else sash(v,u,y,.223,1.332,h,false,residenceSeed(v.b.id,0,j*3+k,i))
      }
    }
  }
}
function yardKiosk(g,b,detail){
  // A small 9 × 9 m detached OSM structure, with no mapped visitor door.
  // Keep the surrounding service road clear, including the corner by no. 4.
  const H=3.463
  g.use('venue').horizontal(slate,b,H)
  for(let i=0;i<4;i++){
    const e=edge(b.p,i),v=venueWall(g,b,detail,e),L=e.length
    face(v,0,L,-.043,H,0,0xedd8c8)
    base(v,L,H)
    if(i===2){
      for(const x of [2.717,6.218]){
        v.rect(granite,x,1.383,.086,2.808,2.796)
        v.rect(slate,x,1.33,.115,2.649,2.644)
        v.box(ink,x,1.344,.125,.042,2.664,.03)
        if(detail)for(let j=0;j<11;j++)v.rect(ink,x,1.794+j*.067,.14,1.442,.035)
      }
    }else for(const x of [1.764,4.421,7.293]){
      v.rect(umber,x,2.542,.033,1.217,.656)
      v.rect(iron,x,2.536,.062,1.075,.524)
      if(detail)for(let j=0;j<6;j++)v.rect(ink,x,2.354+j*.074,.092,1.067,.037)
    }
    if(i===1||i===3)gutter(v,.167,H)
    v.box(iron,L*.5,H,.018,L+.236,.133,.284)
    pavement(v,0,.512,L,.512,1.107,0xb5b0a7)
  }
  g.use('venue').box(0x566064,b.x,3.565,b.z,8.94,.209,8.86,promenade.angle)
}

// Dark brick and pale stone frame with a shallow wrought-iron balcony.
// Keep the autumn facade free of the winter decorations in the entrance photo.
function mostEntrance(v,d){
  const y=d.stairs.height,iron=0x232226,brown=0x8c6454
  face(v,-3.39,3.39,0,6.86,.13,brown)
  v.rect(stone,0,3.53,.18,6.78,.44)
  v.rect(stone,0,6.53,.18,6.78,.2)
  v.rect(ivory,0,1.77,.201,2.81,3.54)
  v.arch(iron,0,y,.226,2.28,2.64,.94,12)
  v.ring(stone,0,y+1.7,.237,1.26,1.14,12,0,Math.PI,.823)
  doors(v,0,y,.254,1.57,2.15,iron,0x899493)
  for(const s of [-1,1]){
    v.box(stone,s*3.23,3.41,.148,.22,6.82,.238)
    v.box(stone,s*1.21,5.08,.148,.203,2.76,.238)
    for(const level of [0,1]){
      const u=s*2.293,h=1.84+level*3.19
      v.rect(ivory,u,h,.218,1.082,1.961)
      v.rect(iron,u,h,.237,.852,1.63)
      v.rect(level?0x435064:0x93806e,u,h,.247,.749,1.546)
      v.rect(iron,u,h+.394,.26,.81,.068)
    }
  }
  doors(v,0,3.68,.209,1.263,2.311,iron,0x6a8292)
  v.box(stone,0,3.61,.574,3.273,.248,1.249)
  for(const h of [3.771,4.657])v.box(iron,0,h,1.148,3.203,.049,.043)
  for(const s of [-1,1])v.box(iron,s*1.57,4.657,.68,.052,.054,.966)
  for(let i=-6;i<=6;i++){
    v.rect(iron,i*.26,4.214,1.149,.033,.89)
    if(v.detail)for(const h of [4.035,4.402])
      v.ring(iron,i*.26,h,1.15,.122,.102,9,0,Math.PI*2,1.416)
  }
  caption(v,0,3.342,.269,2.012,.224,'Р Е С Т О Б А Р','#e6ccad','#231e1a')
  caption(v,-2.253,3.023,.238,1.761,.238,'Воскресенский пр-т  17','#29537e','#ffffff')
  v.box(0x44332f,0,7.035,.307,2.34,.874,.157)
  caption(v,0,7.035,.397,2.161,.787,'МОСТ','#44332f','#ffffff')
  v.rect(0xcf3539,-.249,7.408,.42,.394,.071)
  steps(v,0,d.stairs,false,0x686865)
  if(v.detail)gutter(v,-3.113,6.741)
}

function entrance(g,b,d,detail){
  const v=venueWall(g,b,detail,{...d,angle:Math.atan2(-d.nx,d.nz)})
  if(d.tenants[0]?.source==='restobarmost'&&d.stairs)return mostEntrance(v,d)
  const entry=d.porch?'home':d.id===1570?'spar':d.id===2012?'clinic':d.extra?'hall':d.id===1670?'dance':'office'
  const color=entry==='office'?0x375146:entry==='spar'?0xb12e22:entry==='clinic'?0x377f83:ink
  const label={dance:'КАСКАД',office:'Акашево',clinic:'УМНЫЙ ДОКТОР',spar:'SPAR'}[entry]
  const depth=d.porch||d.extra?1.017:0
  const width=entry==='home'?1.308:entry==='spar'?2.394:1.923
  const h=entry==='home'?2.219:2.442
  v.box(umber,0,h*.5,-depth*.5,width+.613,h+.191,depth+.344)
  v.box(ivory,0,h*.5,.073,width+.318,h+.13,.274)
  doors(v,0,.033,.223,width,h,color,entry==='home'?0x695848:0x9cbabc,entry==='home'?1:2)
  if(label){
    const W=entry==='clinic'?3.621:2.988
    v.box(color,0,h+.514,.249,W+.086,.673,.504)
    caption(v,0,h+.514,.511,W,.626,label,entry==='clinic'?'#327c81':entry==='office'?'#204c37':entry==='spar'?'#a4332b':'#323739','#fff7db')
  }else{
    v.box(iron,0,h+.191,.398,width+.642,.124,1.076)
    v.box(stone,0,h+.247,.436,width+.717,.092,1.134)
    if(detail){
      v.box(iron,-width*.5-.089,1.301,.221,.112,.229,.056)
      v.rect(bronze,-width*.5-.089,1.329,.256,.068,.106)
    }
  }
  if(detail){
    v.box(granite,0,.043,.363,width+.465,.103,.681)
    v.box(stone,0,.109,.347,width+.377,.072,.624)
    if(!d.extra||entry==='hall')caption(v,width*.5+.147,2.127,.286,.449,.307,b.prospect,'#27537a','#fff6db')
  }
}
function blade(v,x){
  const y=5.163
  for(const a of [-1,1]){
    const f=flank(v,x+a*.118,.843,-a*Math.PI*.5)
    f.box(0xb22c2a,0,y,-.089,.719,2.902,.163)
    for(const [i,t] of [...'SPAR'].entries())
      caption(f,0,y+.981-i*.652,.017,.656,.643,t,'#b12d26','#fffbf1')
    f.ring(ivory,0,y+1.846,.023,.386,0,14)
    f.ring(moss,0,y+1.846,.037,.316,.257,14)
    f.batch.quad(moss,f.point(-.19,y+1.773,.05),f.point(.19,y+1.773,.05),
      f.point(0,y+2.039,.05),f.point(0,y+2.039,.05))
  }
  for(const h of [4.316,6.485])v.box(iron,x,h,.427,.122,.113,.981)
}
export function prospectFacade(g,b,detail){
  if(b.prospect==='yard')return yardKiosk(g,b,detail)
  const spar=b.id===13216,flats=b.type==='apartments'
  const H=flats?b.id===28859?13.957:10.761:spar?6.818:7.365
  const front=streetSides[b.id]
  g.use('venue').horizontal(slate,b,H)
  for(let i=0;i<b.p.length/2;i++){
    const e=edge(b.p,i),L=e.length
    if(L<.113)continue
    const v=venueWall(g,b,detail,e)
    const passage=b.id===28860&&i===0||b.id===28861&&i===3
    if(passage)continue
    face(v,0,L,-.082,H,.004,flats?0xffefe3:0xffe6de)
    if(L<1.38)continue
    base(v,L,H)
    const active=i===front
    if(!active&&!(spar&&i===0||b.id===13219&&i===4)){
      if(!(b.id===13884&&i===3||b.id===20313&&(i===1||i===3)||b.id===28859&&i===3||
        b.id===28861&&i===0))rear(v,L,H,i)
      if(i===0&&flats||!i&&b.id===20313)pavement(v,0,1.023,L,1.023,2.158)
      continue
    }
    const curb=spar?5.074:4.71
    pavement(v,0,curb*.5,L,curb*.5,curb+.079,0xe6d4bb)
    if(active)roof(v,L,H,flats?2.667:3.027,12.949,b.id===13219?slate:moss)
    if(flats)housing(v,L,H)
    else if(spar||b.id===13219){
      if(spar&&active&&b.doors.some(d=>d.tenants[0]?.source==='restobarmost')){
        // The old shop stripe has a different bay pitch. Keep its cornice
        // and windows clear of the second tenant's portal and nameplate.
        const start=mostOffset+3.39
        scroll(v,mostOffset,H,6.57,3.11,0x73463b,ivory)
        stripe(flank(v,start,0,0),L-start,H,2,spar)
      }else stripe(v,L,H,Math.round(L/9.512),spar)
      if(spar&&active)blade(v,L-2.536)
    }else akashevo(v,L,H)
  }
  if(spar){
    // Paved threshold at the chamfer above the southern bend.
    const e=edge(b.p,10),v=venueWall(g,b,detail,e)
    pavement(v,-4.315,3.519,e.length+3.976,3.519,7.263,0xdacbb7,-.013)
    const a=edge(b.p,0),m=venueWall(g,b,detail,a)
    pavement(m,0,6.925,a.length,6.925,4.963,0xccbda7,-.017)
  }
  if(b.id===28860)opening(venueWall(g,b,detail,arcade.frame),arcade)
  for(const d of b.doors)entrance(g,b,d,detail)
}
