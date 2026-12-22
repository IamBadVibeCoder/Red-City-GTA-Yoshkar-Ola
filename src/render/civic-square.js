import {edge} from '../geo/blocks.js'
import {art} from '../geo/venues.js'
import {galleryMonuments,artPots} from '../geo/civic-square.js'
import {lathe,turn} from './masonry.js'
import {venueWall,flank,doors,caption,glint,pavement,steps} from './venue-parts.js'
import {pane,arcade,cornice,roof} from './gallery.js'

const brick=0xab4c34,green=0x5d7242,ivory=0xfffaeb,cream=0xe6d7bf,iron=0x343936,
  shadow=0x827464,glass=0x41494e,gold=0xe2b870,marble=0xeaded4,gray=0x706966

function flagstones(w){
  // Separate inlaid strips around the paving between the buildings, including
  // a darker octagonal surround of the Leonid memorial. Keep the drive clear.
  const pink=0xb48474,sand=0xe7dacc
  for(const d of [4.215,4.987,32.74,33.52]){
    pavement(w,-108.228,d,53.42,d,.523,pink,-.013)
    pavement(w,-108.229,d+.389,53.421,d+.389,.251,sand,-.015)
  }
  for(const u of [-107.99,-55.558,-52.284,5.189,51.016,53.092]){
    pavement(w,u,-.065,u,40.393,.52,pink,-.012)
    pavement(w,u-.572,-.065,u-.572,40.393,.309,sand,-.011)
  }
  for(const [name,p] of Object.entries(galleryMonuments)){
    const c=venueWall(w.g,w.b,w.detail,p),east=name==='leonid'
    const r=east?5.932:name==='cannon'?3.376:5.148
    if(!east){
      for(const k of [-1,1]){
        pavement(c,-r,k*(r-.517),r,k*(r-.517),.611,sand)
        pavement(c,k*(r-.236),-r,k*(r-.236),r,.608,sand,-.007)
        pavement(c,k*(r-.7),-r+.813,k*(r-.7),r-.813,.369,pink,-.009)
      }
    }else{
      for(let j=0;j<8;j++){
        const a=turn*(j+.5)/8,b=a+turn/8
        for(const [v,col,wd,y] of [[r,0xbbaa9c,.624,-.008],[r-.61,sand,.628,-.007],[r-1.153,pink,.495,-.006]]){
          pavement(c,Math.cos(a)*v,Math.sin(a)*v,Math.cos(b)*v,Math.sin(b)*v,wd,col,y)
        }
      }
    }
  }
  for(const [x,z] of artPots){
    lathe(w,cream,x,0,z,[[0,.312],[.126,.297],[.193,.167],[.267,.154],[.344,.267],[.597,.358],[.606,.405],[.663,.412],[.67,.323]],10)
    w.cylinder(0x45623e,x,.592,z,.349,.165,.292,8)
    if(w.detail)for(let i=0;i<8;i++){
      const a=i*turn/8
      w.cylinder(i%3?0xcb7037:0xe9b052,x+.208*Math.cos(a),.73,z+.206*Math.sin(a),.048,.079,.094,5)
    }
  }
}
function doorFrame(w,d){
  return venueWall(w.g,w.b,w.detail,{...d,angle:Math.atan2(-d.nx,d.nz)})
}
function mainDoor(w,d,head,name,fill,ink){
  const h=d.stairs?.height??0
  if(h)steps(w,0,d.stairs,true,0xb8a79a)
  w.rect(iron,0,h+1.388,.086,head,2.798)
  doors(w,0,h,.138,head-.349,2.674,0x684d40,0xb3c3cf,head>5?6:2)
  w.box(cream,0,h+2.983,.264,head+.764,.544,.593)
  caption(w,0,h+2.964,.578,head+.352,.502,name,fill,ink)
}
function arcades(g,b,detail){
  const s=b.arcade,{length:L,count:n,h}=s,t=L/n,east=s.k>0
  const w=venueWall(g,b,detail,{...art.at(s.x,s.z),angle:art.angle+s.k*Math.PI/2})
  const back=east?-19.483:-15.485,col=east?green:brick
  const arc=flank(w,0,1.651,0)
  w.batch.horizontal(0x3f634b,b,b.h)
  for(const p of b.spans??[]){
    for(let i=0;i<p.p.length/2;i++){
      const a=edge(p.p,i)
      if(!a.length)continue
      const v=venueWall(g,b,detail,a)
      v.rect(brick,a.length*.5,(h+p.base)*.5,.008,a.length,h-p.base)
      v.box(cream,a.length*.5,p.base+.085,.018,a.length,.177,.169)
      if(a.length>9)for(let j=0;j<3;j++)for(const y of [5.712,11.475])
        pane(v,(j+.5)*a.length/3,y,.045,1.566,2.389,detail)
    }
    w.batch.horizontal(0xa48671,p,p.base)
    w.batch.horizontal(0x426544,p,h)
  }
  for(let i=0;i<b.p.length/2;i++){
    const a=edge(b.p,i),len=a.length
    if(len<.01)continue
    const v=venueWall(g,b,detail,a)
    const isArcade=Math.cos(a.angle-w.angle)>.983&&len>24
    v.rect(isArcade?0x865240:brick,len*.5,h*.5,.007,len,h)
    v.rect(0x703d31,len*.5,.538,.015,len,1.07)
    v.box(cream,len*.5,h-.189,.029,len,.276,.278)
    if(isArcade||len<2.577)continue
    const q=Math.max(1,Math.round(len/3.54))
    for(let j=0;j<q;j++){
      const x=(j+.5)*len/q,p=a.point(x)
      const entry=b.doors.find(d=>Math.hypot(d.x-p.x,d.z-p.z)<3.05)
      if(!entry)pane(v,x,.853,.045,1.839,2.903,detail)
      for(let y=5.413;y<h-2.441;y+=3.507){
        if(detail)pane(v,x,y,.048,1.417,2.329)
        else v.rect(glass,x,y+.932,.068,1.461,2.282)
      }
    }
    if(len>9)for(const x of [.289,len-.289]){
      v.rect(cream,x,h*.5,.073,.278,h-.35)
      if(detail)for(let y=.32;y<h-.44;y+=1.072)v.rect(ivory,x,y,.103,.525,.498)
    }
  }
  const cap=east?4.959:4.584
  arc.box(col,L*.5,(h+cap)*.5,-.873,L,h-cap,2.094)
  arc.box(cream,L*.5,cap-.069,-.833,L,.162,2.066)
  cornice(arc,0,L,.244,cap+.128)
  cornice(arc,-.154,L+.154,.24,h-.19)
  if(east)cornice(arc,0,L,.216,10.783)
  for(let i=0;i<=n;i++){
    const x=i*t
    const pi=east?ivory:cream
    arc.box(0x734937,x,.435,0,.739,.901,.819)
    arc.box(pi,x,1.651,0,.533,1.611,.628)
    arc.box(cream,x,2.518,0,.768,.187,.812)
    arc.box(pi,x,(cap+2.638)/2,0,.471,cap-2.486,.516)
    if(!i||i===n||east){
      arc.box(pi,x,(cap+h)*.5,.207,.216,h-cap,.227)
      if(detail)arc.box(pi,x,h-.512,.25,.396,.25,.391)
    }
    if(i===n)continue
    const u=x+t/2
    if(east){
      arcade(arc,x+.191,x+t-.191,.288,2.577,2.103,cap,.545,.126,detail)
      arc.arch(brick,u,5.187,.182,t-.424,5.268)
      arc.ring(ivory,u,8.263,.21,(t-.384)*.5,(t-.643)*.5,detail?14:7,0,Math.PI)
      arc.ring(cream,u,9.443,.254,.421,0,9)
      for(const k of [-1,1]){
        pane(arc,u+k*.841,5.517,.235,1.315,3.519,detail)
        pane(arc,u+k*.945,11.342,.203,1.424,2.625,false)
      }
      arc.rect(ivory,u,12.598,.248,.17,2.775)
      arc.ring(ivory,u,12.624,.261,.343,0,8)
      if(detail)for(let j=0;j<11;j++)arc.rect(ivory,x+(j+.5)*t/11,5.637,.33,.109,.799)
      arc.rect(ivory,u,6.042,.351,t,.111)
    }else{
      const R=(t-.474)*.5
      for(let j=0;j<8;j++){
        const pt=(i,d,high)=>arc.point(u+R*Math.cos(i*Math.PI/8),high?cap:2.529+1.866*Math.sin(i*Math.PI/8),d)
        arc.batch.quad(cream,pt(j,.259),pt(j+1,.259),pt(j+1,.259,true),pt(j,.259,true))
        if(detail)arc.batch.quad(0xa08976,pt(j,.259),pt(j,-.326),pt(j+1,-.326),pt(j+1,.259))
      }
      arc.ring(ivory,u,2.529,.285,R+.135,R,9,0,Math.PI,1.87/R)
      for(const y of [5.517,9.484,13.445]){
        for(const k of [-1,1]){
          const a=u+k*.863
          if(detail)pane(arc,a,y,.196,1.447,2.802)
          else arc.arch(glass,a,y,.22,1.466,2.806,.726,5)
        }
        arc.rect(cream,u,y+.988,.294,.154,2.339)
      }
    }
    if(!east||i!==1){
      pane(w,u,.627,.093,2.742,3.465,detail)
      w.rect(iron,u,2.532,.209,2.564,.104)
    }
  }
  roof(w,-.07,L+.12,back,1.933,h-.057,false,detail)
  for(const d of b.doors){
    const v=doorFrame(w,d)
    if(d.id===1131){
      doors(v,0,0,.123,2.168,2.84,0x28694b,0xbfdfd1)
      v.arch(0x56817e,0,2.827,.112,2.162,1.176)
      v.box(cream,0,5.65,1.914,4.793,.723,.278)
      caption(v,0,5.653,2.082,4.634,.632,'СБЕРБАНК','#efede0','#237052')
    }else{
      const state=d===g.world?.sites?.publicSquare?.mn||!east
      mainDoor(v,d,state?3.581:2.137,state?'МИНПРИРОДЫ МАРИЙ ЭЛ':d.tenants[0].name,
        state?'#732f24':'#72503a','#ffda94')
      if(state)pavement(v,0,0,0,8.05,18.3,0xd1c2b9)
    }
  }
}
function flags(w,x,y,d){
  const cream=0xf6f2ec
  for(const k of [-1,1]){
    const u=x+k*.895
    w.cylinder(0x80766b,u,y-.22,d,.046,4.608,.039,6)
    w.cylinder(gold,u,y+4.357,d,.099,.149,.032,5)
    const colors=k<0?[0xb1463c,0x325892,cream]:[0xbc4734,cream,cream]
    for(let i=0;i<3;i++)for(let j=0;j<3;j++){
      const point=(a,b)=>w.point(u-.611*a,y+2.945+.39*b-.056*a-.097*Math.sin(a),d+.193*Math.sin(2*a))
      w.batch.quad(colors[i],point(j,i),point(j+1,i),point(j+1,i+1),point(j,i+1))
    }
  }
}
function glassPane(w,x,y,d,width,h,white=true,ac=false){
  const c=white?ivory:0x8c6853
  w.rect(shadow,x,y,d,width+.137,h+.167)
  w.rect(c,x,y-.016,d+.022,width+.051,h+.04)
  if(!w.detail){
    w.rect(glass,x,y-.023,d+.054,width-.107,h-.088)
    return
  }
  glint(w,x,y-.018,d+.057,width-.126,h-.096,0x9caab5)
  w.rect(c,x-.153,y,d+.079,.072,h)
  w.rect(c,x,y+.437,d+.092,width,.072)
  w.box(cream,x,y-h*.5-.037,d+.067,width+.084,.079,.173)
  if(ac){
    const u=x-width*.5-.331
    w.box(0x908883,u,y-.346,d+.217,.849,.542,.461)
    w.rect(0xe4ddca,u,y-.338,d+.459,.831,.501)
    w.ring(0x87887c,u-.149,y-.334,d+.478,.199,0,9)
    w.ring(0xb7b6ac,u-.149,y-.334,d+.491,.063,0,5)
  }
}
function mfc(g,b,detail){
  const w=venueWall(g,b,detail,art)
  const center=-87.747
  // Only the low porch projects outwards. Upper courses and their windows
  // stop at the main body's alignment.
  for(const [l,r,h,d,t] of [[-126.821,-94.614,18.453,-9.097,0xe1d5ca],[-94.614,-80.811,19.785,-9.191,marble],[-80.811,-53.798,18.472,-9.285,0xe4d8cb]]){
    const x=(l+r)/2
    w.box(t,x,h/2,d-7.559,r-l,h,15.123)
    w.box(cream,x,h-.219,d-7.515,r-l+.139,.217,15.37)
    w.rect(0x826957,x,.376,d+.049,r-l,.819)
    const n=Math.round((r-l)/3.531)
    const rear=flank(w,x,d-15.122,Math.PI)
    for(let i=0;i<n;++i){
      const u=l+(i+.5)*(r-l)/n
      for(let j=0;j<5;j++){
        const y=2.514+3.352*j
        if(j||Math.abs(u-center)>10.314)glassPane(w,u,y,d+.064,1.744,1.872,false)
        rear.rect(glass,x-u,y,.044,1.685,1.839)
      }
    }
    for(const i of [1,2,3]){
      w.rect(cream,x,4.372+i*3.378,d+.044,r-l,.135)
      if(detail)w.rect(0xc8afa0,x,4.179+i*3.378,d+.038,r-l,.161)
    }
  }
  for(const k of [-1,1]){
    const x=center+k*6.607
    w.box(0xd0b7a5,x,11.233,-9.111,.468,16.882,.394)
    w.box(cream,x,19.594,-9.084,.968,.258,.615)
  }
  w.box(0xd0bbac,center,1.821,-7.622,20.429,3.682,3.411)
  w.box(0xe4cdba,center,3.664,-7.392,20.697,.273,3.813)
  for(let i=0;i<55;i++){
    const u=center-10.085+20.17*i/54
    w.rect(0xc2a68e,u,4.081,-5.61,.105,.814)
  }
  w.box(cream,center,4.491,-5.602,20.558,.114,.19)
  for(const k of [-1,1])for(const x of [4.108,6.486,8.802]){
    pane(w,center+k*x,1.013,-5.832,1.971,2.447)
  }
  const d=g.world.sites.publicSquare.mfc
  const p=doorFrame(w,d)
  mainDoor(p,d,4.498,'МОИ ДОКУМЕНТЫ','#a8462a','#ffeda9')
  for(const k of [-1,1]){
    p.box(0x7d492c,k*2.921,2.551,.231,.779,1.083,.113)
    p.rect(gold,k*2.921,2.571,.299,.701,.944)
    if(detail)for(let i=0;i<5;i++)p.rect(0x754727,k*2.921,2.797-.076*i,.313,.451-i*.037,.036)
  }
  flags(w,center,19.781,-11.473)
  flagstones(w)
}
function townHall(g,b,detail){
  const w=venueWall(g,b,detail,art)
  const d=g.world.sites.publicSquare.office,v=doorFrame(w,d)
  for(const [i,p] of b.parts.entries()){
    const H=i===2?b.h:p.h
    w.batch.horizontal(gray,p,H)
    for(let j=0;j<p.p.length/2;j++){
      const a=edge(p.p,j)
      if(a.length<.05)continue
      const u=a.length/2,main=i===2&&a.length>60&&Math.cos(a.angle-v.angle)>.99
      const wall=venueWall(g,b,detail,a)
      const n=main?24:Math.round(a.length/3.37)
      wall.rect(0xedece7,u,H/2,.006,a.length,H)
      wall.rect(0x947d74,u,2.153,.016,a.length,4.307)
      wall.rect(0x7a625d,u,.633,.036,a.length,1.294)
      wall.box(0x988577,u,H-.126,.039,a.length,.238,.163)
      if(i===2)wall.box(0xcebbb0,u,4.183,.04,a.length,.237,.187)
      const floors=i===2?5:i===1?2:3
      for(let k=0;k<n;k++){
        const x=(k+.5)*a.length/n,p=a.point(x)
        const isEntry=Math.hypot(p.x-b.doors[0].x,p.z-b.doors[0].z)<2.091
        for(let l=0;l<floors;l++){
          if(!l&&(isEntry||main&&Math.abs(x-u)<6.31))continue
          const y=i===2?2.611+l*3.15:1.524+l*3.047
          if(main)glassPane(wall,x,y,.048,1.809,1.844,true,l>0&&Math.abs(x-u)>2.832&&(k*5+l*7)%11<6)
          else{
            wall.rect(glass,x,y,.051,1.736,1.553)
            wall.rect(ivory,x,y,.071,.091,1.589)
          }
        }
      }
    }
  }
  const rear=doorFrame(w,b.doors[0])
  mainDoor(rear,b.doors[0],2.667,'СТОЛИЦА','#815641')
  pavement(rear,0,0,0,5.13,3.649)
  for(const u of [-2.808,2.808])v.box(0xa48676,u,11.563,.144,.45,14.578,.349)
  v.box(0xb39684,0,17.716,.121,5.855,4.181,.283)
  v.box(0xf6f1e7,0,19.832,.085,6.576,.278,.491)
  v.ring(0xc29d6a,0,17.681,.284,.894,0,12)
  v.ring(0x2d78a3,0,17.683,.315,.817,0,12)
  v.rect(0xfff7e4,0,17.733,.338,.497,.626)
  flags(v,0,19.817,-.91)
  const h=d.stairs.height
  steps(v,0,d.stairs,true,0xbda597)
  v.rect(iron,0,2.685,.123,11.87,3.894)
  for(const k of [-1,1]){
    v.box(0x725952,k*5.536,2.644,3.774,.807,3.948,.813)
    v.box(0x806459,k*5.536,.91,3.774,.88,.26,.88)
    v.box(0xc1ac9c,k*5.536,4.532,3.774,.962,.197,.949)
    v.box(0xd2c3ad,k*1.391,.919,3.091,.592,.39,.598)
    v.cylinder(0x777878,k*1.391,1.095,3.091,.048,2.215,.041,6)
    v.cylinder(ivory,k*1.391,3.234,3.091,.153,.326,.153,8)
    v.box(0xb88a54,k*4.841,2.511,.367,.907,1.211,.119)
    caption(v,k*4.841,2.787,.449,.86,.216,k<0?'ЙОШКАР-ОЛА':'АДМИНИСТРАЦИЯ','#bfb08c','#532d25')
  }
  doors(v,0,h,.191,8.271,3.791,0x646869,0xacb9bc,8)
  v.box(0x66615b,0,4.844,2.511,13.553,.937,5.184)
  v.box(0xd3c6b7,0,5.073,2.611,13.699,.672,5.138)
  v.box(0x999389,0,5.387,2.618,13.756,.086,5.243)
  caption(v,0,5.06,5.204,10.68,.613,'АДМИНИСТРАЦИЯ ГОРОДА ЙОШКАР-ОЛЫ','#cbbdb3','#574634')
  pavement(v,-33.276,4.897,33.261,4.897,9.757,0xd3c4b8)
  pavement(v,0,5.831,0,12.803,13.256,0xd6c6ba,-.007)
}
export function onSquare(g,b,detail){
  if(b.arcade)arcades(g,b,detail)
  else if(b.publicHall)mfc(g,b,detail)
  else townHall(g,b,detail)
}
