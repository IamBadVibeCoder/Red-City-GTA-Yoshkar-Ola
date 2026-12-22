import {entranceFrame} from '../geo/civic-square.js'
import {venueWall,steps,caption,doors,pavement} from './venue-parts.js'
import {side,face,band,sash,cream,ivory,stone,iron,lead,brass} from './academic-base.js'

const marigold=0xf5dfaa,plinth=0x9b8470,lintel=0xc6b58c,sand=0xe6c6a9
const grey=0x75797c,matte=0xb9c7ce,lightGrey=0xddd8d0,concrete=0xcac1b2

// Roof and soffit use the full concave ring, including the returns where
// two lecturing wings meet. A part with a raised sill keeps its lower void.
function cap(g,q,y,low=false){
  const b=g.use('venue')
  b.horizontal(lead,{p:q.p},y)
  if(low)b.horizontal(0x9c988d,{p:q.p},low)
}
function entrance(g,b,detail,d,label){
  const w=venueWall(g,b,detail,entranceFrame(d))
  const library=d.tenants[0]?.type==='library'
  w.box(iron,0,1.533,.189,3.713,3.103,.307)
  doors(w,0,.052,.364,2.77,2.933,library?0x3e4b54:ivory,matte)
  w.box(lead,0,3.183,.61,4.561,.177,1.644)
  w.box(0x282f38,0,3.645,.155,4.108,.82,.321)
  caption(w,0,3.642,.338,3.949,.641,label,'#2d3741','#fff1d8')
  if(!detail)return
  w.box(0xe5d199,1.63,1.947,.356,.337,.472,.072)
  pavement(w,0,.021,0,4.351,4.37,0xe2dfd8,-.012)
}

function stucco(w,h,lo=0,tone=marigold){
  const count=Math.ceil(w.len/8.812)
  for(let i=0;i<count;i++){
    const u=w.len*(i+.5)/count
    face(w,tone,u,(h+lo)*.5,0,w.len/count+.023,h-lo+.029,3,.966)
  }
  band(w,h-.14,.231,ivory,.192)
  band(w,h+.026,.098,lead,.317)
}
const officeWindows=[20,21,23,25,26,29,24,21,28,23]
function squareBlock(w,tone,h,n,low=0){
  stucco(w,h,low,tone)
  if(!low)band(w,.563,1.129,plinth,.143)
  const height=h-low
  if(height<2||w.len<2.31)return
  const gap=height/n,count=Math.max(1,Math.floor(w.len/3.37))
  const width=Math.min(w.len/count-.39,1.893)
  for(let i=0;i<count;i++){
    const u=w.len*(i+.5)/count,[x,,z]=w.point(u,0)
    const door=w.b.doors.some(d=>Math.hypot(d.x-x,d.z-z)<2.363)
    for(let j=door?1:0;j<n;j++){
      const v=low+(j+.553)*gap
      const tile=officeWindows[(i*3+j*13)%officeWindows.length]
      face(w,0xd7d8d0,u,v,.061,width,gap*.483,tile,.934)
      if(w.detail&&j<2)w.rect(cream,u,v-gap*.241,.103,width+.161,.088)
    }
  }
}

function glassLobby(w,y,d,width,h,n){
  w.rect(iron,0,y+h*.5,d,width,h)
  const tw=width/n
  for(let i=0;i<n;i++){
    const u=tw*(i+.5-n/2)
    face(w,0xd5cfb6,u,y+h*.481,d+.052,tw-.086,h*.894,31+i%3,.717)
    w.rect(iron,u,y+.241,d+.072,tw-.061,.093)
    w.rect(lead,u,y+h-.471,d+.071,tw-.061,.12)
    if(w.detail){
      const offset=tw*(i%2?-.362:.362)
      w.box(0xdacdb9,u+offset,y+1.173,d+.124,.045,.583,.073)
      w.box(grey,u+offset,y+.901,d+.092,.048,.045,.083)
      w.box(grey,u+offset,y+1.445,d+.092,.048,.045,.083)
    }
  }
}

function medallion(w){
  const y=8.428
  w.ring(0x977659,0,y,.578,2.367,0,23)
  w.ring(cream,0,y,.661,2.327,0,23)
  w.ring(lintel,0,y,.675,1.92,1.786,21)
  w.ring(brass,0,y,.712,1.531,1.471,21)
  // Open book with embossed leaves and the date of the university.
  for(const k of [-1,1]){
    w.batch.quad(ivory,w.point(0,y-.756,.781),w.point(k*1.193,y-.419,.768),
      w.point(k*1.193,y+.556,.76),w.point(0,y+.171,.781))
    w.bar(brass,[0,y-.799,.816],[1.244*k,y-.482,.806],.058,4)
    if(w.detail)for(let i=0;i<5;i++){
      const a=i/4*.95+.151
      w.bar(lintel,[k*1.57*Math.cos(a),y-1.422*Math.sin(a),.738],
        [k*1.713*Math.cos(a-.219),y-1.598*Math.sin(a-.197),.735],.049,4)
    }
  }
  caption(w,0,y+1.049,.766,1.311,.511,'1972','#efdfbb','#73502b')
}
function roundPortico(g,b,detail){
  const d=b.doors[0],w=venueWall(g,b,detail,entranceFrame(d))
  steps(w,0,d.stairs,false,0xb3a99c)
  const floor=d.stairs.height
  glassLobby(w,floor,.088,3.391,2.803,3)
  pavement(w,-2.631,1.83,2.631,1.83,3.597,0x9d8c77,floor+.008)
  for(const k of [-1,1]){
    w.box(0x80552f,2.627*k,2.21,.049,.742,.632,.299)
    w.rect(0xba8d45,2.627*k,2.21,.201,.677,.565)
    caption(w,2.627*k,2.353,.208,.578,.132,k>0?'МарГУ':'1972','#b98b49','#452f1f')
    if(detail)for(let i=0;i<5;i++)w.rect(0x6d4c30,2.627*k,2.216-i*.047,.211,.498-i*.051,.019)
    w.box(plinth,k*2.761,.355,2.48,.21,.728,4.994)
    w.box(stone,k*2.761,.758,2.48,.241,.077,5.097)
    w.cylinder(ivory,k*3.761,.024,3.142,.526,3.454,.471,14)
    w.cylinder(stone,k*3.761,.012,3.142,.641,.394,.596,14)
    w.cylinder(cream,k*3.761,3.23,3.142,.518,.246,.621,14)
  }
  cap(g,b.parts[2],4.121,3.457)
  for(let i=0;i<b.parts[2].p.length/2;i++){
    const f=side(g,b,detail,b.parts[2].p,i)
    f.rect(0xffedc4,f.len*.5,3.794,0,f.len+.015,.683)
    band(f,4.091,.119,cream,.115)
  }
  w.box(0x895033,0,3.789,4.091,6.52,.62,.148)
  caption(w,0,3.791,4.186,6.293,.543,'МАРИЙСКИЙ ГОСУДАРСТВЕННЫЙ УНИВЕРСИТЕТ','#6e422b','#fff5dc')
  for(let i=-1;i<=1;i++)sash(w,2.18*i,5.368,.283,1.584,1.749,i+4,0x87989e,true)
  medallion(w)
  caption(w,0,11.419,.458,5.466,.946,'МарГУ','#eed9a3','#704b2e')
  w.cylinder(grey,0,12.41,-5.511,.046,5.67,.048,5)
  for(let i=0;i<3;i++)w.box([0xe5e4d8,0x31538a,0xb6322e][i],1.062,17.796-.452*i,-5.511,2.12,.452,.037)
}

export function mariUniversity(g,b,detail){
  const [office,tower]=b.parts
  const height=14.61
  cap(g,office,height)
  for(let i=0;i<office.p.length/2;i++){
    const w=side(g,b,detail,office.p,i)
    if(i===1)continue
    if(i>2){
      squareBlock(w,marigold,height,4)
      continue
    }
    stucco(w,height)
    band(w,.626,1.267,0xb59776,.174)
    const n=i?3:12
    for(let j=0;j<n;j++){
      const u=w.len*(j+.5)/n
      for(let k=0;k<4;k++){
        const y=k*3.308+2.316
        sash(w,u,y,.037,2.139,1.762,j+k*4,matte,true)
        if(detail&&k)w.rect(0x9e886b,u,y-1.087,.077,2.605,.102)
      }
      w.box(ivory,w.len*j/n,6.981,.058,.256,13.114,.206)
    }
    band(w,13.653,.28,cream,.36)
  }
  cap(g,tower,12.775)
  for(let i=0;i<tower.p.length/2;i++){
    if(i===8)continue
    const w=side(g,b,detail,tower.p,i)
    stucco(w,12.771)
    band(w,.538,1.14,plinth,.083)
    band(w,11.997,.132,ivory,.173)
    band(w,3.889,.267,ivory,.212)
    if(i===7||i===9){
      for(let j=0;j<4;j++)for(let k=0;k<3;k++){
        sash(w,w.len*(j+.5)/4,2.139+3.516*k,.033,2.022,1.799,j+3*k)
      }
    }else if(i===0||i===6){
      for(let k=0;k<3;k++)sash(w,w.len*.5,2.36+k*3.441,.062,1.305,1.642,k+1)
    }
  }
  roundPortico(g,b,detail)
  entrance(g,b,detail,b.doors[1],'СВЕТЛАНА')
}

// The long west elevation has 13 bays, each with a wide full-height
// structural pier and a much narrower vertical trim below each pair.
const volH=19.68
function entranceFront(w,L){
  const pitch=L/13
  const x0=30.662
  for(let j=0;j<13;j++)face(w,sand,pitch*(j+.5),volH/2,0,pitch+.018,volH+.015,3,.956)
  band(w,.261,.557,0xb7aaa0,.127)
  band(w,volH-.214,.347,lightGrey,.217)
  band(w,volH+.071,.189,lead,.328)
  for(let j=0;j<13;j++){
    const u=(j+.5)*pitch
    if(j!==0&&j!==12){
      for(const k of [-1,1]){
        const x=u+pitch*k*.248
        if(Math.abs(x-x0)<2.441)continue
        face(w,0x8d9797,x,1.691,.049,pitch*.494,2.849,(j*7+k+8)%7+30,.822)
        if(w.detail)w.rect(iron,x,2.319,.078,pitch*.49,.082)
      }
      w.box(iron,pitch*j,1.61,.083,.167,3.231,.168)
    }
    for(let i=0;i<4;i++){
      const y=4.939+i*3.092
      for(const k of [-1,1]){
        const x=u+pitch*k*.236
        face(w,0xf4eee2,x,y,.063,2.395,1.797,officeWindows[(j*5+i*3+k+10)%10],.94)
        if(w.detail)w.rect(ivory,x,y-.941,.107,2.547,.084)
      }
      if(w.detail)w.box(lightGrey,u,y-.124,.151,.194,2.321,.194)
      else w.rect(lightGrey,u,y-.124,.163,.194,2.321)
      if(w.detail&&(i*6+j*13)%7===2&&i>0){
        const x=u+1.213
        w.box(stone,x,y-1.199,.236,.813,.544,.378)
        w.ring(0x67696a,x,y-1.198,.448,.204,0,8)
        w.ring(0xb3b6b5,x,y-1.195,.454,.131,.118,7)
      }
    }
    for(let i=-1;i<=1;i++)w.rect(ivory,u+1.621*i,17.327,.071,1.263,1.398)
    w.box(0xe5e3d7,pitch*j,11.23,.12,.329,15.92,.351)
    w.box(0xdbd6c6,pitch*j,3.09,.324,.381,.427,.741)
  }
  w.box(lightGrey,L-.192,11.256,.109,.349,15.917,.384)
}
function electronicSign(g,b,detail){
  const d=b.doors[0],w=venueWall(g,b,detail,entranceFrame(d))
  steps(w,0,d.stairs,false,0xb4aa9d)
  glassLobby(w,d.stairs.height,.136,4.042,2.751,4)
  pavement(w,-7.006,.885,7.006,.885,1.754,0x9c8b7b,d.stairs.height+.007)
  w.box(lead,0,3.182,1.074,22.341,.197,2.281)
  w.box(lightGrey,0,3.297,1.173,22.63,.163,2.441)
  if(detail)for(let i=-7;i<=7;i++)w.cylinder(i%3?iron:0xffe6ac,1.453*i,3.021,1.819,.135,.117,.138,6)
  w.box(iron,.073,5.887,.644,21.917,2.884,.514)
  w.box(0xc3b7a3,.073,5.887,.788,22.221,3.147,.169)
  caption(w,-2.208,6.459,.953,9.174,.953,'ПОВОЛЖСКИЙ ГОСУДАРСТВЕННЫЙ','#2c3233','#f3efe3')
  caption(w,-2.208,5.284,.956,9.191,1.066,'ТЕХНОЛОГИЧЕСКИЙ УНИВЕРСИТЕТ','#2c3233','#f3efe3')
  caption(w,6.658,5.881,.954,7.577,1.297,'ВОЛГАТЕХ','#312c29','#ffb253')
  w.ring(0xc7ac75,-8.836,5.877,.929,1.036,.861,19)
  w.ring(0x3f79aa,-8.836,5.877,.941,.816,0,19)
  w.bar(0xbaa150,[-9.402,5.906,.985],[-8.976,5.424,.985],.091,4)
  w.bar(0xbaa150,[-8.976,5.424,.985],[-8.258,6.465,.985],.093,4)
  for(const k of [-1,1])w.box(lead,k*6.454,3.91,.54,.106,1.146,.21)
  pavement(w,-30.301,2.073,46.719,2.073,4.312,0xcfbeb0,-.013)
}

export function volgaUniversity(g,b,detail){
  for(const [j,q] of b.parts.entries()){
    const height=j===0?volH:j===4?15.56:q.h
    cap(g,q,height,q.base||false)
    for(let i=0;i<q.p.length/2;i++){
      if(j===0&&i===21)continue
      const w=j===0&&i===20?
        side(g,b,detail,[136.3,329.7,106,402.4],0):side(g,b,detail,q.p,i)
      if(j===0&&i===20){
        entranceFront(w,w.len)
        continue
      }
      if(w.len<.23)continue
      const low=q.base||0,levels=j===0?5:j===4?3:Math.max(1,Math.round((height-low)/3.41))
      squareBlock(w,j===4?0xf0e6d3:sand,height,levels,low)
      if(j===0&&i===22){
        for(let l=0;l<=19;l++){
          const u=w.len*l/19
          w.box(ivory,u,11.163,.098,.514,15.844,.231)
        }
        band(w,3.97,.162,lightGrey,.293)
        band(w,17.108,.211,stone,.279)
      }
    }
  }
  electronicSign(g,b,detail)
  entrance(g,b,detail,b.doors[1],'НАУЧНО-ТЕХНИЧЕСКАЯ БИБЛИОТЕКА')
}
