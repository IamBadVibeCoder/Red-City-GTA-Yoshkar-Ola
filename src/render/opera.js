import {opera,operaPosts,frontSoffit,operaPorch} from '../geo/opera.js'
import {Wall,lathe} from './masonry.js'
import {face,side,band,timber} from './academic-base.js'
import {venueWall,steps,pavement,caption,flank} from './venue-parts.js'

const ivory=0xf5ebd7,cream=0xe7d8c4,rust=0xd38c58,red=0xc37d48,granite=0x6d433c
const bronze=0x644233,slate=0x414045,base=0x482f2b,glass=0x475967,green=0x3e7660
const metal=0x315e4e,brass=0xb88a43,lead=0x657077
const {height:threshold,half,start,depth,count}=operaPorch

function brick(w,c,u,y,d,width,h){
  const n=Math.max(1,Math.round(h/3.137))
  for(let i=0;i<n;i++)face(w,c,u,y+((i+.5)/n-.5)*h,d,width,h/n+.001,0,.924)
}
function granitePanel(w,u,y,d,width,h){
  const n=Math.ceil(width/3.572)
  for(let i=0;i<n;i++)face(w,granite,u+((i+.5)/n-.5)*width,y,d,width/n+.002,h,2,.782)
}

function windowPane(w,u,y,d,width,h,arched=false,frame=ivory){
  const half=width*.5
  if(arched){
    w.arch(frame,u,y-.083,d,width+.361,h+.332,half+.17,7)
    w.arch(bronze,u,y,d+.04,width,h,half,7)
    w.arch(glass,u,y+.086,d+.064,width-.153,h-.188,half-.091,7)
    w.rect(bronze,u,y+h-half,d+.097,width,.071)
  }else{
    w.rect(frame,u,y+h*.5,d,width+.279,h+.35)
    w.rect(bronze,u,y+h*.5,d+.031,width,h)
    w.rect(glass,u,y+h*.5,d+.047,width-.16,h-.192)
    w.rect(bronze,u,y+h*.69,d+.078,width,.072)
  }
  const ph=arched?h-half:h
  const hash=Math.abs(Math.round(u*61+y*74))
  const value=[23,21,26,21,24,29,25,23][hash%8]
  const tone=[0xc0caca,0xb6b8bf,0x939fa1,0xcacdd2][hash%4]
  face(w,tone,u,y+ph*.5,d+.073,width-.168,ph-.151,value,.854,2+hash%509)
  if(!w.detail)return
  w.rect(bronze,u,y+h*.47,d+.099,.061,h*.949)
  w.rect(cream,u,y-.105,d+.109,width+.366,.157)
  if(width>1.82)w.rect(bronze,u,y+h*.351,d+.124,width,.063)
}

function door(w,x,y,d){
  w.arch(cream,x,y,d,2.52,3.027,.889)
  w.arch(0x583524,x,y,d+.031,2.251,2.897,.792)
  w.arch(0x362729,x,y,d+.054,1.971,2.702,.732)
  timber(w,x,y,d+.089,1.842,2.151)
  if(w.detail)w.bar(brass,[x,y+2.291,d+.237],[x,y+2.654,d+.237],.029,4)
}

function entry(w){
  const {b,detail}=w
  const stairs=b.doors[0].stairs
  steps(w,0,stairs,false,0xb7aa9e)
  pavement(w,-half+.081,2.784,half-.081,2.784,5.548,0xb8a79a,threshold+.008)
  const stride=(depth-start)/count
  for(let i=0;i<count;i++){
    const y=threshold*(1-i/count),d=start+stride*(i+.5)
    pavement(w,-half+.049,d,half-.049,d,stride-.032,0xcdc0ae,y+.026)
    w.rect(slate,0,y-.051,d+stride*.5+.011,half*2,.087)
  }
  for(const k of [-1,1]){
    const x=k*half
    w.box(0x393631,x,.578,4.78,.241,1.169,1.595)
    for(let i=0;i<count;i++){
      const y=threshold*(1-i/count),d=start+stride*(i+.5)
      w.box(base,x,y*.5+.038,d,.209,y+.146,stride+.033)
      w.box(slate,x,y+.095,d,.227,.072,stride+.052)
    }
    w.bar(slate,[x,threshold+.689,4.215],[x,threshold+.689,start],.036,5)
    w.bar(slate,[x,threshold+.689,start],[x,.728,depth],.033,5)
    for(let i=0;i<8;i++){
      const d=4.318+i*.588,y=threshold*Math.min(1,(depth-d)/(depth-start))
      w.cylinder(slate,x,y,d,.022,.688,.022,4)
    }
  }
  // The wings enclose a deep vestibule. The upper front passes over the
  // three doors. Two freestanding piers and the side walls support it.
  for(const u of operaPosts){
    w.box(granite,u,2.695,3.651,.699,3.403,1.023)
    w.box(base,u,1.232,3.662,.753,.322,1.074)
    granitePanel(w,u,2.779,4.169,.693,3.073)
    w.box(brass,u,2.567,4.185,.527,1.023,.074)
    if(detail)for(let j=0;j<6;j++)w.rect(0x695335,u,2.795-j*.103,4.235,.393-j*.033,.035)
  }
  w.box(base,.26,(frontSoffit+threshold)*.5,-.102,10.451,frontSoffit-threshold+.009,.205)
  w.box(0x8c766a,.26,frontSoffit+.036,2.071,10.723,.077,4.215)
  for(const k of [-1,1]){
    w.box(granite,.262+5.183*k,2.626,2.046,.237,4.003,4.17)
    const f=flank(w,.262+5.056*k,2.046,k*Math.PI*.5)
    granitePanel(f,0,2.687,.022,4.153,3.279)
    if(detail)for(const d of [1.223,3.064]){
      w.cylinder(brass,k*2.293,4.261,d,.221,.115,.22,6)
      w.cylinder(0xffdda3,k*2.293,4.225,d,.173,.077,.182,6)
    }
  }
  for(const u of [-3.21,.087,3.598])door(w,u,threshold+.003,.066)
  for(const k of [-1,1]){
    const u=k*7.644+.247
    w.box(granite,u,2.191,3.934,5.16,4.411,.438)
    w.box(base,u,.227,4.113,5.188,.538,.219)
    granitePanel(w,u,2.411,4.169,5.096,3.893)
    windowPane(w,u,.921,4.188,.928,2.814)
    w.box(brass,u-k*1.711,2.771,4.209,.482,.328,.074)
  }
  for(const u of [-8.721,-5.941,-3.011,.023,3.132,6.113,8.937]){
    w.cylinder(cream,u,4.238,4.186,.097,.171,.144,5)
  }
  const short=-8.927
  if(detail){
    w.box(0x49332b,short,2.611,4.253,.983,1.056,.139)
    caption(w,short,2.859,4.333,.918,.188,'Э. САПАЕВ','#3b2923','#e5cc93')
    caption(w,short,2.616,4.334,.903,.161,'ОПЕРА','#3b2923','#f9de8d')
    caption(w,short,2.389,4.334,.871,.162,'И БАЛЕТ','#3b2923','#f9de8d')
  }
}

function trimSpan(w,u,y,d,width,h){
  w.rect(cream,u,y,d,width,h)
  if(w.detail){
    w.rect(ivory,u,y,d+.026,width-.152,h-.127)
    w.rect(cream,u,y,d+.054,width-.227,h-.227)
  }
}

function pilaster(w,u,d,bottom,h,width=.336){
  w.box(ivory,u,bottom+h*.5,d,width,h,width*.741)
  w.box(cream,u,bottom+h-.22,d+.036,width+.128,.338,width*.849)
  if(!w.detail)return
  w.box(ivory,u,bottom+.134,d+.032,width+.113,.239,width*.823)
  w.box(ivory,u,bottom+h-.056,d+.042,width+.262,.127,width*1.07)
}

function mainElevation(w){
  const d=4.156
  w.box(red,.25,10.11,4.008,20.659,11.377,.271)
  w.box(cream,.257,4.591,4.151,21.246,.291,.687)
  for(const y of [4.833,7.916,11.116,14.61,15.791])w.box(ivory,.258,y,d,20.857,.188,.407)
  const pitch=3.478
  for(let i=-1;i<=1;i++){
    const u=.242+i*pitch
    brick(w,rust,u,10.177,d+.058,pitch+.01,10.853)
    w.rect(ivory,u,8.251,d+.127,2.536,6.706)
    windowPane(w,u,5.397,d+.151,2.002,2.334)
    windowPane(w,u,8.551,d+.151,2.002,2.187)
    windowPane(w,u,11.788,d+.134,2.045,2.347,true)
    trimSpan(w,u,8.119,d+.193,2.026,.573)
    trimSpan(w,u,11.318,d+.194,2.053,.652)
    w.ring(cream,u,15.188,d+.184,.697,0,10,0,Math.PI*2,.576)
    w.ring(ivory,u,15.202,d+.223,.55,0,10,0,Math.PI*2,.578)
    w.rect(rust,u,16.046,d+.12,2.261,.697)
    w.ring(cream,u,16.401,d+.144,1.091,0,12,0,Math.PI,.499)
    w.ring(bronze,u,16.399,d+.183,1.112,1.032,12,0,Math.PI,.522)
    trimSpan(w,u,16.161,d+.16,1.909,.287)
  }
  for(let i=0;i<4;i++){
    const u=.245+(i-1.5)*pitch
    pilaster(w,u,d+.21,4.881,6.212)
    pilaster(w,u,d+.217,11.127,3.51,.419)
    w.box(ivory,u,15.247,d+.196,.432,1.033,.353)
  }
  for(const k of [-1,1]){
    const x=.25+7.721*k
    brick(w,red,x,11.272,d+.053,5.121,13.027)
    for(const y of [5.327,8.641])windowPane(w,x,y,d+.157,1.014,2.147)
    for(const j of [-1,1]){
      pilaster(w,x+j*.973,d+.231,4.879,6.355,.297)
      w.box(cream,x+j*1.857,11.166,d+.118,.412,13.317,.315)
    }
    w.ring(ivory,x,12.784,d+.157,.898,.565,15)
    w.ring(bronze,x,12.784,d+.181,.596,0,15)
    w.ring(glass,x,12.784,d+.194,.478,0,15)
    w.rect(cream,x,12.784,d+.222,1.041,.051)
    w.rect(cream,x,12.784,d+.225,.05,1.073)
    w.arch(ivory,x,13.89,d+.144,2.471,1.381)
    w.arch(rust,x,13.891,d+.176,2.046,.979)
    trimSpan(w,x,16.764,d+.198,2.417,.617)
  }
}

function lantern(w,u){
  const x=.252+u,d=2.042
  w.box(red,x,10.751,d,5.23,14.248,4.14)
  const k=Math.sign(u),f=flank(w,x+2.656*k,d,-k*Math.PI/2)
  brick(f,rust,0,11.277,.027,4.076,13.226)
  windowPane(f,0,.883,.161,.977,2.891)
  for(const y of [5.159,8.52])windowPane(f,0,y,.131,1.32,2.464)
  for(const j of [-1,1])pilaster(f,1.439*j,.177,4.665,6.488)
  f.ring(cream,0,12.746,.164,.707,.55,13)
  f.ring(glass,0,12.746,.159,.581,0,13)
  trimSpan(f,0,16.609,.213,2.219,.718)
  for(const y of [4.811,11.341,13.915,15.653,17.92,18.212]){
    const step=y>17
    w.box(cream,x,y,d,step?5.949:5.476,step?.28:.188,step?4.929:4.573)
  }
  w.box(ivory,x,18.557,d,6.16,.313,5.266)
  const at=(k,y,j,v)=>w.point(x+(2.282-.953*v)*k,y,d+(1.947-.864*v)*j)
  for(const k of [-1,1]){
    w.batch.quad(green,at(-1,18.705,k,0),at(1,18.705,k,0),at(1,20.782,k,1),at(-1,20.782,k,1))
    w.batch.quad(metal,at(k,18.705,-1,0),at(k,18.705,1,0),at(k,20.782,1,1),at(k,20.782,-1,1))
  }
  w.box(green,x,20.741,d,2.772,.129,2.307)
  w.ring(ivory,x,19.498,4.211,.738,0,14)
  w.ring(bronze,x,19.497,4.232,.451,0,13)
  w.ring(glass,x,19.496,4.254,.386,0,13)
  w.cylinder(lead,x,20.671,d,.054,1.916,.011,4)
  if(w.detail)w.cylinder(brass,x,20.741,d,.144,.186,.08,6)
}

function display(w){
  const u=w.len-4.682,d=1.035
  w.cylinder(slate,u,0,d,.137,3.717,.137,7)
  w.box(lead,u,3.606,d,3.993,2.273,.241)
  w.box(0x51384a,u,3.606,d+.099,3.833,2.109,.123)
  caption(w,u,4.102,d+.177,3.607,.42,'ОПЕРА И БАЛЕТ','#51384a','#fff3d4')
  caption(w,u,3.486,d+.179,2.974,.481,'Э. САПАЕВ','#51384a','#ffd57f')
  if(w.detail)caption(w,u,2.899,d+.18,2.813,.288,'ОСЕННИЙ СЕЗОН','#51384a','#ffecda')
}

function returnWall(w){
  const length=w.len
  w.rect(granite,length*.5,2.241,0,length+.039,4.609)
  w.rect(red,length*.5,10.177,0,length+.039,11.882)
  if(length<3.19)return
  const n=Math.max(1,Math.floor(length/3.412))
  for(let i=0;i<n;i++){
    const u=(i+.5)*length/n
    brick(w,rust,u,10.186,.027,length/n+.016,11.762)
    for(let j=0;j<4;j++){
      if(j===0&&i===0&&length>13)continue
      face(w,0xb4b5a8,u,j*3.393+2.691,.083,1.27,1.956,j%3===0?29:21)
    }
  }
  band(w,.32,.697,base)
  band(w,4.491,.274,cream)
  band(w,15.731,.451,ivory,.284)
}

function avenue(w,stage=false){
  const length=w.len
  const n=stage?8:12
  const gap=length/n
  const middle=stage?4:6
  granitePanel(w,length*.5,2.264,.011,length+.037,4.706)
  w.rect(red,length*.5,10.215,0,length+.044,11.693)
  for(const [h,y,c] of [[.617,.271,base],[.228,4.419,ivory],[.316,4.636,cream],[.277,11.574,ivory],
    [.23,13.757,cream],[.307,15.583,ivory],[.25,15.876,cream],[.176,16.135,lead]]){
    band(w,y,h,c,.473)
  }
  for(let i=0;i<n;i++){
    const u=(i+.5)*gap,x=i*gap
    const pavilion=i===0||i===n-1||i===middle
    const gate=!stage&&i===4
    brick(w,rust,u,10.056,.032,gap+.023,11.739)
    if(i)pilaster(w,x,.198,4.747,6.918,.328)
    if(pavilion){
      w.box(red,u,10.081,.067,gap,11.149,.233)
      w.box(ivory,u,11.613,.237,gap+.207,.401,.413)
      w.arch(ivory,u,13.874,.212,gap-.381,1.795)
      w.arch(rust,u,13.939,.239,gap-.862,1.367)
      windowPane(w,u,12.155,.256,1.721,1.762)
      for(const y of [5.218,8.48])windowPane(w,u,y,.271,1.811,2.532)
    }else{
      const k=i===middle-1||i===n-2
      if(k)windowPane(w,u,5.336,.106,1.987,5.552,true)
      else{
        windowPane(w,u,5.314,.091,1.804,2.413)
        windowPane(w,u,8.691,.128,1.794,2.282,true)
      }
      windowPane(w,u,11.943,.18,1.659,1.271)
      w.ring(ivory,u,14.663,.226,.84,0,9,0,Math.PI*2,.581)
      if(w.detail)w.ring(cream,u,14.66,.25,.631,0,8,0,Math.PI*2,.529)
      trimSpan(w,u,8.165,.112,2.34,.573)
    }
    if(i){
      if(w.detail)w.box(cream,x,13.531,.199,.437,3.611,.411)
      else w.rect(cream,x,13.531,.223,.43,3.611)
    }
    if(gate){
      door(w,u,.106,.066)
      w.box(lead,u,3.329,.413,gap+.377,.194,1.147)
    }else windowPane(w,u,.937,.077,1.183,2.871,!pavilion)
    if(w.detail&&i%3===2){
      w.cylinder(lead,x+1.236,.091,.433,.056,14.884,.06,5)
      w.box(lead,x+1.236,.182,.558,.139,.142,.315)
    }
  }
  for(let i=0;i<=n;i+=2){
    w.box(cream,i*gap,16.569,.044,.291,.762,.336)
    if(w.detail)w.cylinder(ivory,i*gap,16.917,.044,.188,.289,0,5)
  }
  w.box(cream,length*.5,16.714,0,length+.26,.071,.107)
  if(!stage)display(w)
  pavement(w,.029,1.97,length-.034,1.97,4.008,0xbdb6a4,-.014)
}

function serviceCourt(w){
  const pitch=w.len/5
  granitePanel(w,w.len*.5,2.146,.017,w.len+.022,4.472)
  w.rect(rust,w.len*.5,10.222,0,w.len+.024,11.77)
  for(let i=0;i<5;i++){
    const u=pitch*(i+.5)
    brick(w,rust,u,10.189,.028,pitch+.01,11.653)
    pilaster(w,u-pitch/2,.132,4.705,6.768)
    windowPane(w,u,5.167,.104,1.835,2.311)
    windowPane(w,u,8.327,.104,1.944,2.56,true)
    windowPane(w,u,11.81,.121,1.326,1.511)
    if(i===0||i===4)windowPane(w,u,.924,.106,1.064,2.573)
    else{
      w.rect(base,u,2.457,.114,pitch-.449,3.071)
      door(w,u,.912,.136)
    }
  }
  for(const y of [4.526,11.34,13.827,15.843])band(w,y,.31,ivory,.479)
}

// The court doorway is a staff entrance, distinct from the visitor lobby.
// Leave the mapped service road and the barrier's approach unobstructed.
function southEntry(w){
  const u=w.len*.5
  for(let i=0;i<5;i++){
    const h=(5-i)*.1824
    w.box(granite,u,h/2-.019,1.343+i*.241,9.183,h+.039,.254)
    w.box(cream,u,h-.02,1.343+i*.241,9.192,.048,.29)
  }
  w.box(granite,u,.445,.617,9.189,.934,1.213)
  if(w.detail)for(const k of [-1,1]){
    w.bar(slate,[u+4.49*k,1.792,.091],[u+4.49*k,1.792,1.201],.029,4)
    w.bar(slate,[u+4.49*k,1.792,1.201],[u+4.49*k,.933,2.507],.031,4)
  }
}

// The fly tower and both domes are centred on the OSM building parts.
// The short ribs, balustrades and cupola finials are modelled by hand.
function stageHouse(g,b,detail){
  for(const [i,y] of [[1,16.05],[5,24.78]]){
    const q=b.parts[i]
    g.use('venue').horizontal(green,q,q.h)
    for(let j=0;j<4;j++){
      const w=side(g,b,detail,q.p,j)
      w.rect(red,w.len/2,(y+q.h)*.5,0,w.len+.034,q.h-y+.149)
      band(w,q.h-.181,.316,cream,.329)
      band(w,q.h+.092,.231,green,.541)
      const n=i===1?6:4
      for(let k=0;k<n;k++){
        const u=(k+.5)*w.len/n
        if(detail)w.box(cream,u-w.len/n*.5,(y+q.h)*.5,.04,.22,q.h-y,.193)
        if(i===1){
          windowPane(w,u,20.631,.117,1.256,2.959,true)
          if(detail)trimSpan(w,u,18.733,.161,1.402,.743)
        }else w.rect(lead,u,26.569,.171,1.085,.711)
      }
    }
  }
}

function crowning(g,b,detail){
  const w=new Wall(g.use('venue'),0,0,0)
  for(const [i,x,z,r] of [[2,39.9,101.56,10.093],[0,18.647,114.339,5.863]]){
    const q=b.parts[i],h=q.roofHeight,y=q.h
    const n=detail?22:14
    lathe(w,metal,x,y,z,[[0,r],[h*.352,r*.97],[h*.695,r*.793],[h*.898,r*.523],[h,.097]],n)
    w.cylinder(ivory,x,y+.419,z,r+.23,.269,r+.246,n)
    for(let k=0;k<n;k+=2){
      const a=k*Math.PI*2/n
      const pt=(t,s)=>w.point(x+(r*s+.078)*Math.cos(a),y+t*h,z+(r*s+.078)*Math.sin(a))
      if(detail)for(const [v,t,X,Z] of [[0,1,.352,.97],[.352,.97,.695,.793],[.695,.793,.898,.523],[.898,.523,1,.01]]){
        w.bar(green,pt(v,t),pt(X,Z),.083,4)
      }
    }
    w.cylinder(brass,x,y+h-.117,z,.079,1.537,.021,5)
  }
}

export function operaHouse(g,b,detail){
  const w=venueWall(g,b,detail,opera)
  const roof=g.use('venue')
  roof.horizontal(lead,{p:b.operaRing},16.13)
  for(let i=0;i<b.operaRing.length/2;i++){
    if(i===7)continue
    const f=side(g,b,detail,b.operaRing,i)
    if(i===5||i===9)avenue(f,i===9)
    else if(i===4){
      serviceCourt(f)
      southEntry(f)
    }else returnWall(f)
  }
  for(const i of [6,7]){
    const q=b.parts[i]
    roof.horizontal(metal,q,q.h+.176)
    for(let j=0;j<q.p.length/2;j++){
      const f=side(g,b,detail,q.p,j)
      f.rect(red,f.len*.5,17.356,.034,f.len+.035,2.581)
      band(f,18.621,.244,ivory,.312)
    }
  }
  entry(w)
  mainElevation(w)
  lantern(w,-7.72)
  lantern(w,7.72)
  stageHouse(g,b,detail)
  crowning(g,b,detail)
  // Flagstones join the diagonal stair to both sidewalk centrelines.
  for(let i=-16;i<=16;i++){
    const x=i*.811,end=Math.min(19.9+x*.889,27.331-x*1.087)
    const a=4.02-Math.max(0,Math.abs(x)-9.86)*1.011
    pavement(w,x,a,x,end,.815,0xd4c4ae,-.016)
  }
  g.use('paving').strip(0xe4ddca,9.246,142.181,46.491,154.872,9.721,-.017,3.453,.047)
  g.use('paving').strip(0xd0c3b6,9.561,151.436,47.375,164.548,5.822,-.015,3.498,.061)
  g.use('tar').strip(0xd1cdc9,9.103,146.667,44.969,159.198,7.127,-.003,4.523,.219)
  for(const k of [-1,1]){
    // Keep the visible curb stops off the adjoining service road.
    const u=k*6.085
    w.cylinder(0xb2b0a7,u,.037,5.203,.239,.133,.119,7)
  }
}
