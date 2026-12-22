import {entranceFrame} from '../geo/civic-square.js'
import {cladding,side,band,lead,lampCell,soffitLamp} from './academic-base.js'
import {venueWall,doors,steps,caption,pavement} from './venue-parts.js'
import {Wall,oval} from './masonry.js'

const chalk=0xf5ebd7,ivory=0xd5c49e,steel=0x9ca5a5,white=0xeaece5,light=0xd7d8d1
const dark=0x1e3247,blue=0x2362ad,marine=0x184780,ice=0x3287bc,wine=0x983044
const iron=0x4e575d,paper=0xd5dfe6
const quad=(w,c,a,b,d,e)=>w.batch.quad(c,w.point(...a),w.point(...b),w.point(...d),w.point(...e))

// Opaque reflective curtain wall over the foyer. Each run restarts its
// transoms at a corner in the mapped wall. One tall mullion for every
// couple of panes and shorter pressure plates flush with the glazing.
function glazing(w,u,y,d,W,H,n,rows=1,tint=0x74b0e8){
  w.rect(dark,u,y,d,W,H)
  const dx=W/n,h=H/rows
  const facade=new Wall(w.g.use('curtain'),w.x,w.z,w.angle)
  facade.rect(tint,u,y,d+.026,W-.041,H-.041)
  for(let i=1;i<n;i++){
    const a=u+(i-n*.5)*dx
    w.rect(i%2?0x27445f:0x274d6d,a,y,d+.067,i%2?.054:.079,H+.013)
    if(i%2===0&&w.detail)w.rect(0x60819b,a-.022,y,d+.078,.018,H+.041)
  }
  for(let j=1;j<rows;j++)w.rect(0x263e59,u,y+(j-rows*.5)*h,d+.061,W,.059)
  if(w.detail){
    w.rect(iron,u,y-H*.5,d+.067,W+.113,.076)
    w.rect(steel,u,y+H*.5,d+.069,W+.116,.047)
  }
}
function panels(w,tone,h,material=3){
  const n=w.len
  cladding(w,tone,n*.5,h*.5-.056,.005,n+.046,h+.152,material)
  cladding(w,0x6d7072,n*.5,.249,.043,n+.039,.673,7)
  if(!w.detail)return
  const count=Math.ceil(n/2.016)
  for(let i=1;i<count;i++)w.rect(0x738a9f,n*i/count,h*.5,.022,.018,h-.128)
  const H=Math.round(h/1.351)
  for(let j=1;j<H;++j)w.rect(0x8597a5,n*.5,j*h/H,.023,n+.014,.013)
}
function porthole(w,x,y,d,r=.76){
  w.ring(chalk,x,y,d,r,r*.788,14)
  w.ring(0x4277a3,x,y,d+.005,r*.81,0,14)
  if(!w.detail)return
  w.rect(iron,x,y,d+.034,r*1.606,.042)
  w.rect(iron,x,y,d+.038,.041,r*1.606)
  w.ring(dark,x,y,d+.025,r*.864,r*.783,14)
  w.ring(0xb2cddb,x,y,d+.032,r*.707,r*.666,7,.531,2.573)
}
function arcade(w,n,first){
  const L=w.len
  panels(w,first?white:blue,w.b.h)
  const W=L/n
  for(let j=0;j<n;j++){
    const x=(j+.5)*W
    if(first){
      const p=j%7
      if(p===3){
        w.rect(blue,x,5.602,.04,W-.026,8.678)
        for(let i=1;i<4;i++)porthole(w,x,2.746*i,.076,Math.min(W*.424,.766))
      }else if(p===1||p===6)w.rect(wine,x,5.4,.046,W*.748,9.026)
      else glazing(w,x,4.836,.068,W-.116,7.595,1,3)
    }else{
      glazing(w,x,7.871,.074,W-.086,5.568,1,3,0x94b9d1)
      if(j%3===0)porthole(w,x,2.572,.083,Math.min(1.186,W*.408))
    }
  }
  band(w,.88,.693,marine)
  band(w,w.b.h-.787,1.314,first?wine:marine)
  band(w,w.b.h-.047,.242,first?white:chalk,.273)
}
// The short sawtooth sides at 107A catch the light very differently
// from the long walls of the swimming hall.
function back(w,h,first){
  const M=w.len/2
  panels(w,first?light:0xbfc6bf,h,12)
  if(w.len>3.113){
    const n=Math.max(2,Math.round(w.len/2.391))
    glazing(w,M,h*.654,.09,w.len-.592,h*.329,n,2)
    if(w.len>24){
      for(let j=0;j<n;j++){
        const x=(j+.5)*w.len/n
        if(j%5===1)w.rect(blue,x,2.911,.07,w.len/n,4.767)
        else glazing(w,x,2.707,.059,w.len/n-.561,1.841,1)
      }
    }
  }
  for(const [Y,H,c] of [[.663,.536,marine],[h*.432,.363,blue],[h-.761,1.284,first?wine:marine],[h-.073,.197,white]])band(w,Y,H,c,.129)
}
function tower(w,high,first,show){
  panels(w,first?blue:ivory,high)
  const m=w.len*.5
  if(show){
    glazing(w,m,high*.534,.057,w.len*.636,high*.618,2,7)
    w.box(first?white:blue,m,3.019,.334,w.len*.971,.638,.798)
    glazing(w,m,1.411,.048,w.len*.544,2.571,2,1,0x4d7185)
    w.rect(marine,m,high-.513,.061,w.len*.636,.744)
  }else band(w,3.184,.477,first?white:blue,.16)
  band(w,high-.261,.294,first?wine:white)
  band(w,high-.047,.146,white,.193)
}
function waterFirst(g,b,detail){
  const h=b.h
  for(let i=0;i<b.p.length/2;i++){
    const w=side(g,b,detail,b.p,i),L=w.len
    if(i===3||i===14)arcade(w,7,true)
    else if(i>=4&&i<=6||i>=11&&i<=13)tower(w,h+1.714,true,i===5||i===12)
    else if(i>=7&&i<=10){
      panels(w,marine,h)
      glazing(w,L*.5,2.998,.064,L+.01,3.246,Math.max(2,Math.round(L/1.617)),2,0x587b90)
    }else if(i>20&&i<27)back(w,h,true)
    else{
      panels(w,blue,h)
      const n=Math.max(1,Math.round(L/1.761))
      const q=delta=>glazing(w,L*.5,2.452+delta,.072,L+.001,3.136,n,2,0x82c0dc)
      q(0);q(4.416)
      band(w,4.635,1.254,white)
      band(w,8.939,1.636,wine)
      band(w,h-.548,1.063,white)
    }
  }
}
function waterSecond(g,b,detail){
  const h=b.h
  for(let i=0;i<b.p.length/2;i++){
    const w=side(g,b,detail,b.p,i),L=w.len
    if(i===10||i===19)arcade(w,6,false)
    else if(i===11||i===12||i===17||i===18)tower(w,h+2.041,false,i===12||i===17)
    else if(i>=13&&i<=16){
      panels(w,ivory,h)
      glazing(w,L*.5,2.561,.067,L,3.534,Math.max(1,Math.round(L/1.63)),2,0x9aa9ae)
      glazing(w,L*.5,8.441,.072,L,3.809,Math.max(1,Math.round(L/1.366)),3,0x93c5de)
      band(w,5.962,.574,wine)
      band(w,h-.419,.876,marine)
    }else back(w,h,false)
  }
}
function boxFromEdge(w,c,u,depth,y,width,length,h){
  w.box(c,u,y+h*.5,depth-length*.5,width,h,length)
}
function upperRoof(g,b,w,first){
  g.use('plain').horizontal(steel,b,b.h)
  const props=first?[[-15.392,1.014,5.488],[14.738,.947,5.377]]:[[-14.236,-3.899,5.93],[14.352,-2.971,5.979]]
  for(const [u,d,W] of props){
    const H=first?1.725:2.069
    boxFromEdge(w,first?blue:ivory,u,d-.163,b.h-.069,W-.284,first?4.264:8.439,H)
    boxFromEdge(w,steel,u,d+.069,b.h+H-.13,W+.193,first?4.647:8.679,.156)
  }
  for(let i=0;i<3;i++){
    const x=first?19.06:-23.58
    w.box(0x889397,x,b.h+.418,-19.142-7.724*i,4.011,.983,2.413)
    if(w.detail){
      w.box(0x5d7076,x,b.h+.956,-19.171-7.724*i,3.482,.196,1.913)
      w.box(steel,x,b.h+1.047,-19.182-7.724*i,3.594,.057,1.992)
    }
  }
}
function fascia(w,left,right,d,edge){
  const n=19
  // Bowed balcony and red ribs over the wide central entrance.
  const at=x=>1.378-.01869*(x+.296)**2
  for(let i=0;i<n;i++){
    const a=left+(right-left)*i/n,b=left+(right-left)*(i+1)/n
    const base=at(a),top=at(b),angle=Math.atan2(top-base,b-a)
    const length=Math.hypot(b-a,top-base)
    const [x,,z]=w.point(a,0,base)
    const front=venueWall(w.g,w.b,w.detail,{x,z,angle:w.angle+angle})
    cladding(front,white,length*.5,8.117,.011,length+.019,4.876)
    glazing(front,length*.5,7.192,.042,length,2.407,1,2,0x9fd6f1)
    for(const level of [5.843,8.434,9.943,10.474])front.rect(wine,length*.5,level,.096,length+.007,.119)
    const lip=x=>at(x)-.341
    quad(w,paper,[a,5.68,base],[b,5.68,top],[b,d,lip(b)],[a,d,lip(a)])
    quad(w,light,[a,d,lip(a)],[b,d,lip(b)],[b,d,edge],[a,d,edge])
    quad(w,steel,[a,10.49,base],[b,10.49,top],[b,10.49,edge],[a,10.49,edge])
    if(w.detail){
      const P=a+.167,Q=a-.003
      quad(w,wine,[P,5.682,at(P)+.052],[Q,5.682,at(Q)+.052],[Q,d-.028,lip(Q)+.05],[P,d-.028,lip(P)+.05])
      quad(w,wine,[P,d-.028,lip(P)+.05],[Q,d-.028,lip(Q)+.05],[Q,d-.028,edge],[P,d-.028,edge])
    }
  }
}
function lampshade(w,x,y,d,W,H,c=0xffe6be){
  const A=x-W*.5,B=x+W*.5,L=y-H*.5,T=y+H*.5
  w.retail.quad(c,w.point(A,L,d),w.point(B,L,d),w.point(B,T,d),w.point(A,T,d),lampCell)
}
function vestibule(w,first){
  // A shallow second layer continues the glazed foyer behind the railings.
  // Its panes use a single weather reflection instead of tiling the horizon.
  const glass=new Wall(w.g.use('displayGlass'),w.x,w.z,w.angle)
  const bottom=first?1.179:.813,height=first?3.274:3.573
  const desk=first?0x66765c:0x336993
  for(const k of [-1,1]){
    const x=(first?3.631:2.545)*k,W=first?1.892:1.101
    w.rect(iron,x,bottom+height*.5,.162,W+.143,height+.053)
    w.rect(first?0x8c9782:0xb6ab83,x,bottom+height*.5,.188,W,height)
    w.rect(desk,x,bottom+.54,.202,W,1.135)
    w.rect(creamTop,x,bottom+1.144,.215,W,.114)
    w.rect(desk,x,bottom+height-.267,.241,W,.554)
    lampshade(w,x,bottom+height-.216,.269,W-.21,.086)
    if(w.detail){
      w.rect(0x587079,x,bottom+2.044,.253,W*.523,.851)
      for(let j=0;j<4;j++)w.rect(creamTop,x,bottom+2.317-.119*j,.267,W*.354,.04)
      w.box(dark,x+.228,bottom+1.343,.281,.354,.322,.077)
    }
    glass.rect(0x618b9e,x,bottom+height*.5,.338,W,height)
    w.rect(marine,x,bottom+height-.468,.352,W+.14,.094)
  }
  for(let k=-1;k<=1;k++){
    const x=k*(first?1.743:1.163)
    w.rect(blue,x,4.372,.286,first?1.693:1.124,.244)
    lampshade(w,x,4.371,.312,.519,.063,0xd3e7ed)
  }
}
const creamTop=0xc6c7ae
// The palace roof signs are open metal letters over a wave-shaped strip.
// The drill points below define stroke centrelines in a 4 x 6 cell.
const round=[1.29,0,.37,.681,0,1.869,0,4.14,.37,5.319,1.29,6,2.71,6,3.63,5.319,4,4.14,4,1.869,3.63,.681,2.71,0,1.29,0]
export const capitals={
  В:[[0,0,0,6,2.67,6,3.48,5.57,3.73,4.67,3.4,3.68,2.56,3.12,0,3.12],[2.56,3.12,3.6,2.64,4,1.691,3.67,.66,2.82,0,0,0]],
  О:[round],
  Д:[[0,.06,2,6,4,.06],[-.12,-.687,-.12,0,4.12,0,4.12,-.687]],
  Н:[[0,0,0,6],[4,0,4,6],[0,3.05,4,3.05]],
  Ы:[[0,6,0,0,1.68,0,2.46,.545,2.67,1.633,2.4,2.724,1.584,3.24,0,3.24],[4,6,4,0]],
  Й:[[0,6,0,0,4,6,4,0],[.917,7.421,2,6.973,3.083,7.421]],
  Р:[[0,0,0,6,2.743,6,3.721,5.43,4,4.273,3.645,3.168,2.785,2.589,0,2.589]],
  Е:[[4,6,0,6,0,0,4,0],[0,3.043,3.61,3.043]],
  Ц:[[0,6,0,0,3.792,0,3.792,6],[3.792,0,4.23,0,4.23,-.88]],
  Х:[[0,0,4,6],[0,6,4,0]], И:[[0,6,0,0,4,6,4,0]],
  С:[round.slice(18,-2).concat(round.slice(0,16))],
  П:[[0,0,0,6,4,6,4,0]],
  Т:[[0,6,4,6],[2,6,2,0]],
  А:[[0,0,2,6,4,0],[.713,2.11,3.287,2.11]]
}
function crownName(w,first){
  const words=first?'ВОДНЫЙ ДВОРЕЦ':'ДВОРЕЦ ВОДНЫХ ВИДОВ СПОРТА'
  const W=first?16.473:21.744,D=first?1.509:.294,Y=first?10.866:13.882
  const gap=.61,n=words.replaceAll(' ','').length+words.split(' ').length*gap-gap
  const pitch=W/n,h=pitch*1.04,r=pitch*.081
  const stroke=(x,y,U,V,radius,d,color,depth)=>{
    const dx=U-x,dy=V-y,k=radius/Math.hypot(dx,dy),u=k*dx,v=k*dy
    const p=(s,t,z)=>w.point(x+dx*s+u*(s-.5)*1.312-v*t,y+dy*s+v*(s-.5)*1.312+u*t,z)
    const a=p(0,1,d),b=p(0,-1,d),c=p(1,-1,d),e=p(1,1,d)
    if(!depth)return w.retail.quad(color,a,b,c,e,lampCell)
    w.batch.quad(color,a,b,c,e)
    const A=p(0,1,d-depth),B=p(0,-1,d-depth),C=p(1,-1,d-depth),E=p(1,1,d-depth)
    w.batch.quad(marine,A,E,C,B)
    w.batch.quad(0x5782aa,a,e,E,A)
    w.batch.quad(dark,b,B,C,c)
  }
  let left=-W*.5
  for(const key of words){
    if(key===' '){left+=pitch*gap;continue}
    const x=left+.185*pitch
    w.rect(iron,left+pitch*.5,Y-.149,D-.136,.047,first?.577:1.291)
    for(const line of capitals[key]){
      for(let i=2;i<line.length;i+=2){
        const ax=x+line[i-2]*pitch*.1575,ay=Y+line[i-1]*h/6
        const bx=x+line[i]*pitch*.1575,by=Y+line[i+1]*h/6
        if(w.detail)stroke(ax,ay,bx,by,r*1.287,D-.027,first?chalk:ice,.118)
        stroke(ax,ay,bx,by,r,D,first?0x1c6ac2:0x1b6fc6,0)
      }
    }
    left+=pitch
  }
  // Support rail and two enamel waves, with daylight between the strokes.
  w.box(iron,0,Y-(first?.329:.72),D-.102,22.853,.092,.098)
  const nW=58,stop=first?W*.5:0
  for(let i=0;i<nW;i++){
    const a=(i/nW-.5)*22.134,b=((i+1)/nW-.5)*22.134
    if(Math.abs(a)<stop||Math.abs(b)<stop)continue
    const y=Y-(first?-.316:.449),j=i%2?.054:-.054
    stroke(a,y+j,b,y-j,first?.099:.071,D-.174,blue,0)
  }
}
function lobby(w,d,first){
  const bottom=d.stairs.height,top=first?4.655:4.578
  steps(w,0,d.stairs,true,first?light:steel)
  vestibule(w,first)
  w.box(steel,0,bottom*.5-.063,-.655,d.stairs.half*2,bottom+.096,1.449)
  doors(w,0,bottom,.133,first?5.148:3.806,top-bottom,dark,first?0x7394a4:0xa1b7b7,4)
  if(first){
    fascia(w,-12.669,12.187,4.652,-3.562)
    if(w.detail){
      caption(w,-.196,9.175,1.504,8.533,.719,'Йошкар-Ола','#f9f4e3','#a0233c')
    }
    for(const u of [-12.117,11.624]){
      w.cylinder(chalk,u,-.029,.422,.192,5.074,.196,8)
      for(let j=0;j<3;j++)w.cylinder(blue,u,j*.14,.422,.214,.078,.214,9)
      w.box(0x5c7896,u*.9,4.864,-.691,2.243,.334,3.323)
    }
    for(let i=-1;i<=1;i++)w.box(marine,i*6.79,10.443,.088,.069,1.653,2.384)
  }else{
    w.box(white,0,5.011,-.959,22.94,.852,4.357)
    w.box(steel,0,4.594,-.933,22.75,.082,4.263)
    w.box(wine,0,5.538,-1.03,22.327,.261,4.232)
    for(const u of [-7.812,8.314])w.box(chalk,u,2.323,.196,.413,4.671,.397)
    for(let k=-1;k<=1;k++)w.box(marine,6.661*k,13.717,.19,.097,1.653,.174)
    for(const k of [-1,0,1])w.box(marine,6.661*k,13.326,-1.873,.101,.14,4.268)
  }
  if(w.detail)for(let k=-1;k<=1;k++)soffitLamp(w,k*1.72,first?4.598:4.526,.653,.903,.226,0xe5f1fc)
  crownName(w,first)
}
function lamps(w){
  for(const [u,v] of w.b.sportsClubs.lamps){
    w.cylinder(iron,u,-.087,v,.096,4.159,.062,6)
    if(w.detail)w.cylinder(lead,u,-.087,v,.258,.147,.239,8)
    w.cylinder(iron,u,0,v,.131,.513,.117,6)
    for(const k of [-1,1]){
      const x=u+k*.673
      w.ring(iron,(x+u)*.5,4.065,v,.364,.304,7,0,Math.PI,.795)
      w.cylinder(iron,x,3.891,v,.102,.196,.032,5)
      oval(w,0xffefd7,x,3.734,v,.236,.253,.227,w.detail?7:4)
    }
  }
}
function square(w,first){
  if(first){
    pavement(w,-19.266,6.684,19.226,6.764,13.796,0xd9d3c7,.002)
    pavement(w,1.137,13.184,1.391,25.439,4.778,0xd2cabb,.004)
    pavement(w,-46.5,12.531,54.831,12.773,3.191,light,-.003)
    pavement(w,-52.715,25.188,54.345,25.451,2.835,light,-.005)
    pavement(w,-12.465,5.711,11.816,5.671,1.129,0xa58279,.009)
  }else{
    pavement(w,-17.207,.462,17.796,1.286,11.641,0xd1cdc3,.002)
    pavement(w,-7.433,6.767,7.569,7.028,17.392,0xd4cabe,.006)
    pavement(w,-37.328,-.414,-17.181,-.343,8.081,light,-.003)
    pavement(w,17.665,.961,37.39,1.76,8.1,light,-.003)
    pavement(w,-11.529,5.979,11.833,6.531,.686,0xe3e1d7,.011)
  }
}
export function waterPalace(g,b,detail){
  const {id}=b.sportsClubs,first=id===1110
  const d=b.doors.find(d=>d.id===id)
  const w=venueWall(g,b,detail,entranceFrame(d))
  if(first)waterFirst(g,b,detail)
  else waterSecond(g,b,detail)
  square(w,first)
  upperRoof(g,b,w,first)
  lobby(w,d,first)
  lamps(w)
}
