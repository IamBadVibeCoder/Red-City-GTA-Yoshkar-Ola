import {stageCentre as m} from '../geo/lenin-centre.js'
import {side,cladding as face,ivory,stone,cream,band,teak,timber,officeGlass} from './academic-base.js'
import {flank,caption,steps,pavement} from './venue-parts.js'
import {lathe,oval} from './masonry.js'

const brick=0xa35038,red=0x9a4932,dark=0x673022,base=0x684039
const blue=0x255386,gold=0xe6bb66,pine=0x286744,fern=0x236045
const white=0xece9de,ink=0x282f34,bronze=0x403531
const plate=(w,c,a,b,d,e)=>w.batch.quad(c,w.point(...a),w.point(...b),w.point(...d),w.point(...e))

function roof(w,l,r,z,Z,y,h,color=pine){
  const A=[l,y,z],B=[r,y,z],C=[r,y,Z],D=[l,y,Z]
  const u=Math.min((r-l)*.398,Math.abs(z-Z)*.312)
  const M=[l+u,y+h,(z+Z)*.5],N=[r-u,y+h,(z+Z)*.5]
  plate(w,color,A,B,N,M)
  plate(w,color,C,D,M,N)
  plate(w,fern,B,C,N,N)
  plate(w,fern,D,A,M,M)
  if(w.detail){
    const n=Math.ceil((r-l)/1.243)
    for(let i=1;i<n;i++){
      const x=l+(r-l)*i/n,v=M[0]+(N[0]-M[0])*i/n
      plate(w,0x378153,[x-.02,y+.019,z],[x+.025,y+.019,z],
        [v+.015,y+h+.021,M[2]],[v-.021,y+h+.021,M[2]])
    }
  }
}

function bay(w,x,y,d,width,h,j){
  const tone=j%3===0?0xc0c5c6:0xb4bfce
  w.rect(white,x,y,d,width+.297,h+.391)
  w.rect(ink,x,y,d+.017,width+.071,h+.116)
  officeGlass(w,8+(j%8),x,y,d+.041,width-.068,h-.064,tone)
  if(!w.detail)return
  w.rect(ink,x,y,d+.073,.061,h)
  w.rect(ink,x,y+h*.234,d+.079,width,.079)
  w.box(white,x,y-h/2-.157,d+.042,width+.414,.128,.239)
  w.rect(cream,x,y+h*.5+.171,d+.099,width+.422,.181)
}
function curl(w,u,d,b,width,h,tiers){
  // Paired scrolled verges in the red parapets. The top spans remain
  // masonry, leaving room below the crowns for the white mullions.
  for(let i=0;i<tiers;i++){
    const len=width*(1-.793*(i/tiers)),t=h/tiers
    const y=b+(i+.5)*t
    w.box(brick,u,y,d,len,t+.019,.419)
    for(const k of [-1,1]){
      const x=u+len*.5*k
      w.rect(white,x-k*.081,y,d+.244,.183,t+.019)
      w.ring(ivory,x-k*.194,y+t*.439,d+.246,.194,.079,7)
    }
    w.box(white,u,y+t*.45,d+.061,len+.126,.091,.474)
  }
  w.ring(brick,u,b+h,d+.112,.576,0,9,0,Math.PI,.966)
  w.ring(white,u,b+h,d+.175,.657,.519,9,0,Math.PI,.977)
  w.arch(white,u,b+.124,d+.267,.893,h*.756,.447)
  w.arch(red,u,b+.16,d+.285,.588,h*.636,.314)
}
function corner(w,x,z,base,r){
  const h=base+3.038
  w.cylinder(red,x,1.043,z,r,base-.796,r,8)
  w.cylinder(white,x,base-.228,z,r*1.04,.261,r*1.12,8)
  w.cylinder(brick,x,base,z,r*1.039,2.994,r,8)
  for(let i=0;i<6;i++){
    const a=2*Math.PI*i/8,radius=r*.971
    const wall=flank(w,x-Math.sin(a)*radius,z+Math.cos(a)*radius,a)
    wall.arch(white,0,base+.397,.024,.827,1.983,.42)
    wall.arch(0x592f24,0,base+.425,.049,.561,1.789,.289)
  }
  w.cylinder(ivory,x,h-.219,z,r,.224,r*1.175,8)
  lathe(w,pine,x,h,z,[[0,r*1.213],[.593*r,r*1.069],[.991*r,.564*r],[1.121*r,0]],10)
  w.cylinder(stone,x,h+r,z,.056,.861,.031,6)
  if(w.detail)w.cylinder(gold,x,h+r+.687,z,.154,.197,.025,7)
}
function crest(w){
  const R=5.177
  w.ring(white,m,14.516,.41,R+.315,0,22,0,Math.PI,.906)
  w.ring(blue,m,14.515,.445,R,.023,22,0,Math.PI,.914)
  for(const k of [-1,1]){
    for(let i=0;i<5;i++){
      const x=m+k*(.74+.486*i),y=18.178-i*.349
      w.ring(gold,x,y,.482,.072,.018,4)
    }
    if(!w.detail)continue
    for(let j=0;j<4;j++){
      const x=m+k*2.841,t=.079*j
      plate(w,0xdeb675,[x,16.937,.487],[x+k*.762,17.386-t,.487],[x+k*1.122,17.594-t,.487],[x,16.883-t,.487])
    }
    w.ring(gold,m+k*2.644,17.226,.502,.216,.106,9)
  }
  // Three independent bronze figures over the mezzanine. The silhouette
  // follows the ensemble above the theatre entrance.
  const n=w.detail?6:4
  for(let i=-1;i<=1;i++){
    const x=m+1.182*i,y=15.826-i*i*.293
    w.bar(bronze,[x-.536,y-.131,.639],[x+.511,y-.038,.631],.062,n)
    w.cylinder(bronze,x,y-.133,.617,.292,.731,.164,n)
    oval(w,bronze,x,y+.764,.651,.154,.219,.183,n)
    if(!w.detail)continue
    for(const k of [-1,1]){
      w.bar(bronze,[x+.122*k,y-.037,.657],[x+.183*k,y-.448,.867],.089,n)
      w.bar(bronze,[x+.144*k,y+.371,.664],[x+.397*k,y+.105,.775],.068,n)
    }
  }
}
function portal(w,entry){
  const s=entry.stairs
  steps(w,m,s,true,0x96594b)
  const d=1.583
  for(const k of [-1,1]){
    const x=m+k*5.423
    w.box(base,x,2.292,.764,.42,4.593,1.679)
    const r=flank(w,x+k*.219,.821,-Math.PI*.5*k)
    r.arch(white,0,.796,.033,1.376,3.407,.71)
    r.arch(ink,0,.874,.061,1.131,3.119,.576)
    r.rect(white,0,2.406,.094,.069,2.931)
  }
  w.box(white,m,5.151,.792,11.347,.268,1.794)
  w.box(base,m,4.779,.774,11.266,.589,1.749)
  w.box(0x523c32,m,4.391,.799,11.271,.191,1.712)
  for(const k of [-1,0,1]){
    const x=m+k*3.59
    const B=s.height
    timber(w,x,B,.141,2.14,2.846)
    w.arch(ink,x,B+2.797,.125,2.224,1.26,1.144)
    w.ring(white,x,B+2.823,.188,1.281,1.088,9,0,Math.PI,.919)
    w.bar(0x664737,[x,B+2.791,.159],[x,B+3.885,.159],.047)
    w.ring(white,x,3.077,d+.041,1.837,1.589,12,0,Math.PI,.937)
    w.ring(base,x,3.074,d+.065,1.579,1.324,12,0,Math.PI,.943)
    w.ring(ivory,x,3.072,d+.087,1.349,1.17,11,0,Math.PI,.947)
    for(const sign of [-1,1]){
      const p=x+sign*1.511
      w.box(base,p,1.813,d-.313,.457,2.574,.711)
      w.rect(white,p-sign*.218,1.811,d+.093,.218,2.621)
      if(w.detail)for(let i=0;i<8;i+=2)w.rect(white,p-sign*.153,.761+i*.294,d+.117,.421,.295)
    }
  }
  if(w.detail)caption(w,m-6.02,2.39,.216,.816,.93,'Театр','#8b5d3c')
}
function facade(w){
  const h=w.b.h
  const n=w.len
  face(w,brick,n*.5,h/2-.044,-.029,n+.044,h+.104,0,.881)
  face(w,base,n*.5,.763,.007,n+.03,1.604,7)
  const wings=[3.04,5.54,8.084,10.644,27.167,29.604,32.091,34.557]
  for(let i=0;i<wings.length;i++)for(let j=0;j<3;j++)
    bay(w,wings[i],2.866+j*4.307,.047,1.101,2.196,i+j)
  for(const y of [5.067,9.363,13.859,h-.198])band(w,y,y===h-.198?.356:.195,ivory,.29)
  for(const x of [1.617,9.345,m-6.889,m+6.903,30.85,35.791])w.box(white,x,7.595,.094,.361,14.087,.347)
  for(let i=0;i<3;i++){
    const x=m+(i-1)*3.211
    for(let j=0;j<2;j++)bay(w,x,7.239+j*4.377,.094,2.341,3.281,i+j)
    w.rect(white,x+1.579,9.417,.141,.231,8.913)
  }
  for(const k of [-1,1]){
    const x=m+k*5.632
    for(const j of [0,1]){
      w.rect(white,x,7.217+j*4.327,.146,1.289,3.997)
      w.arch(0xc0beba,x,5.591+j*4.327,.181,.817,3.176,.471)
    }
    curl(w,m+k*10.591,.071,h-.303,2.852,2.411,3)
  }
  // Stepped cheeks carry a much higher, barrel-shaped roof over the stage.
  for(let i=0;i<4;i++){
    const W=13.934-i*2.869,Y=h-.654+i*2.219
    w.box(brick,m,Y+1.14,-1.633,W,2.304,3.622)
    w.box(white,m,Y+2.226,-.016,W+.256,.177,.504)
    for(const k of [-1,1])w.box(marble,m+k*(W*.5-.13),Y+1.079,.224,.233,2.263,.118)
  }
  curl(w,m,.014,h+8.063,4.751,2.636,2)
  crest(w)
  portal(w,w.b.doors.find(o=>o.id===726))
  roof(w,-.059,n+.172,.146,-17.919,h-.186,4.146)
  w.box(brick,m,h+1.563,-17.476,13.736,3.809,.371)
  roof(w,m-6.988,m+6.947,-.143,-17.71,h+3.295,7.012)
  for(const k of [-1,1])w.box(brick,m+k*6.676,16.266,-8.591,.521,3.529,16.896)
  corner(w,n-1.82,-1.526,h-.79,1.682)
  corner(w,1.22,-1.402,h-2.674,1.32)
  pavement(w,-6.733,4.856,40.939,4.856,10.521,0xd7c9b9,.004)
}
const marble=0xe4ddca
function actorYard(w,i){
  const n=w.len,H=w.b.h
  face(w,brick,n*.5,H/2-.024,.008,n+.061,H+.139,0)
  face(w,base,n*.5,.653,.03,n+.037,1.433,7)
  for(const y of [5.171,9.516,H-.121])band(w,y,.191,ivory,.207)
  const bays=Math.floor(n/2.578)
  if(n<2.1)return
  for(let j=0;j<bays;j++){
    const x=n*(j+.5)/bays
    for(let k=0;k<3;k++){
      const y=2.923+k*4.297
      bay(w,x,y,.06,1.097,2.159,j+k)
    }
  }
  if(n>11.1){
    const x=n*.5
    curl(w,x,.016,H-.131,7.463,4.302,3)
    for(const k of [-1,1])w.rect(white,x+k*3.692,H*.557,.246,.353,H*.94)
  }
  if(i===3)pavement(w,-.1,2.18,w.len,2.18,4.671,0xd1c4b8,.003)
}
function upper(g,b,detail){
  const shell=b.parts[0]
  for(let i=0;i<4;i++){
    const w=side(g,b,detail,shell.p,i)
    face(w,brick,w.len*.5,18.001,.018,w.len+.022,6.661,0)
    w.box(white,w.len*.5,20.938,.062,w.len+.32,.37,.398)
    for(let j=0;j<w.len;j+=3.283)w.rect(ivory,j,18.084,.097,.238,5.927)
    if(i===0)roof(w,-.2,w.len+.251,.17,-15.682,21.204,2.727)
    corner(w,1.163,-1.062,20.628,1.239)
  }
  g.use('plain').horizontal(fern,shell,21.146)
}
export function youthTheatre(g,b,detail){
  const front=side(g,b,detail,b.p,6)
  facade(front)
  for(let i=0;i<b.p.length/2;i++)if(i!==6)actorYard(side(g,b,detail,b.p,i),i)
  const west=side(g,b,detail,b.parts[0].p,2)
  // The reconstructed west gables cover the rounded bays of the mapped
  // old theatre. The footprint stays unchanged at street level.
  for(const [u,z] of [[6.892,4.22],[18.356,3.93]]){
    const w=flank(west,u,z,0)
    w.box(brick,0,12.612,-1.357,6.934,4.389,2.704)
    for(const k of [-1,1])w.rect(ivory,k*3.184,12.641,.04,.232,4.227)
    curl(w,0,.057,b.h-.042,7.071,4.661,3)
    w.arch(white,0,10.876,.064,1.717,3.593,.857)
    w.arch(ink,0,11.167,.089,1.433,3.009,.751)
  }
  g.use('plain').horizontal(0x3d5947,b,b.h+.006)
  upper(g,b,detail)
}

function portico(w,d,x,title){
  timber(w,x,.012,.072,1.749,2.414)
  w.ring(white,x,2.447,.134,1.141,.879,11,0,Math.PI,.874)
  w.ring(ink,x,2.454,.106,.881,.037,9,0,Math.PI,.824)
  w.box(white,x,3.511,.417,2.789,.284,.957)
  if(w.detail)caption(w,x,3.344,.903,2.591,.347,title,'#73422a')
}
function march(w,color,high,house){
  const n=Math.max(1,Math.floor(w.len/2.343)),step=w.len/n,H=w.b.h
  const address=w.b.doors?.find(d=>Math.abs((d.x-w.x)*w.sin-(d.z-w.z)*w.cos)<.11&&w.sin*d.nx<.02)
  const u=address?(address.x-w.x)*w.cos+(address.z-w.z)*w.sin:1e6
  const front=u>=0&&u<=w.len&&address
  face(w,color,w.len/2,H/2-.029,.009,w.len+.021,H+.093,0,.843)
  face(w,base,w.len/2,.407,.029,w.len+.018,.891,7)
  for(let k=0;k<n;k++){
    const x=(k+.5)*step
    for(let j=0;j<high;j++){
      if(j===0&&front&&Math.abs(u-x)<1.76)continue
      const y=2.722+j*3.864
      if(house&&j===0)w.arch(ivory,x,y-1.439,.067,1.763,3.027,.894)
      bay(w,x,y,.101,1.131,2.064,k+j)
    }
    if(k%3===0&&w.detail)w.rect(white,x-step*.5+.092,H*.5,.091,.171,H)
  }
  if(front)portico(w,address,u,address.id===1566?'Монета.ru':'Дом актёра')
  for(let j=1;j<=high;j++)band(w,j===high?H-.157:4.437+(j-1)*3.867,.172,ivory,.267)
}
function passage(g,b,detail){
  const s=b.spans[0]
  g.use('plain').horizontal(0x714939,s,s.base)
  g.use('plain').horizontal(0x275335,s,s.h)
  for(let i=0;i<s.p.length/2;i++){
    const w=side(g,b,detail,s.p,i)
    face(w,brick,w.len/2,(s.base+s.h)*.5,.008,w.len+.042,s.h-s.base+.017,0)
    if(w.len<9){
      bay(w,w.len*.5,5.429,.04,.966,1.761,5)
      w.ring(cream,w.len/2,3.787,.179,w.len*.58,w.len*.51,9,0,Math.PI,.646)
      band(w,6.636,.174,ivory)
    }
  }
}
export function stageNeighbours(g,b,detail){
  const cash=b.id===13212,house=b.id===13214
  const levels=b.levels??2
  for(let i=0;i<b.p.length/2;i++){
    const w=side(g,b,detail,b.p,i)
    const shade=i===0||house?brick:0x984830
    march(w,shade,levels,house)
    if(i===0||cash&&i===4){
      if(i===0||cash){
        const n=Math.max(1,Math.floor(w.len/9.873))
        for(let j=0;j<n;j++){
          const x=w.len*(j+.5)/n
          curl(w,x,.009,b.h-.206,Math.min(w.len*.899,6.974),j%2?2.492:3.629,3)
        }
      }
      if(i===0&&!cash&&!b.stageAnnex)pavement(w,-.088,2.828,w.len+.097,2.828,5.875,0xcac0b1,.002)
    }
    if(b.stageAnnex&&i===3)curl(w,w.len*.5,.048,b.h-.296,5.831,2.325,2)
    if(cash&&i===4){
      roof(w,-.07,w.len+.09,.071,-14.634,b.h,3.651)
      pavement(w,-.26,1.441,w.len+.264,1.441,3.118,0xd0c3b4,.002)
    }
  }
  if(!cash){
    const w=side(g,b,detail,b.p,0)
    roof(w,-.12,w.len+.12,.083,b.id===20042?-33.599:-11.506,b.h-.012,3.277)
  }else passage(g,b,detail)
  g.use('plain').horizontal(pine,b,b.h+.012)
}
