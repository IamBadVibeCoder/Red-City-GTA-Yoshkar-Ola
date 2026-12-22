import {shopAwning70} from '../geo/stroiteley70.js'
import {Wall} from './masonry.js'
import {edge} from '../geo/blocks.js'
import {venueWall,caption,steps,glint,doors} from './venue-parts.js'
import {bays} from './grade-bands52.js'

const ivory=0xefe8d5,white=0xf5f2e8,steel=0xa9aeb0,coal=0x373534,dark=0x222525
const both=[-1,1]
function plate(w,x,y,d,width,height,text,bg,ink='#fff9eb'){
  if(w.detail)caption(w,x,y,d,width,height,text,bg,ink)
}
function window(w,u,y,z,width,height,grid=false){
  w.rect(white,u,y,z,width,height)
  glint(w,u,y,z+.024,width-.116,height-.124,0x59645f)
  w.rect(white,u-.061*width,y,z+.037,.064,height)
  if(!w.detail)return
  w.box(steel,u,y-height*.5-.026,z+.067,width+.104,.048,.158)
  if(grid){
    const l=u-width*.5,r=u+width*.5
    for(const dir of both)for(let k=l-height;k<r;k+=.257){
      const a=Math.max(k,l),b=Math.min(k+height,r)
      w.bar(0x9b9f9e,[a,y+dir*(a-k-height*.5),z+.066],[b,y+dir*(b-k-height*.5),z+.066],.012,4)
    }
  }
}
function steelDoor(w,u,y,d,width,h,color){
  w.rect(dark,u,y+h*.5,d,width+.094,h+.047)
  w.rect(color,u,y+h*.5,d+.017,width,h)
  if(!w.detail)return
  w.box(0x9c978e,u+width*.367,y+1.061,d+.064,.035,.267,.052)
  for(const z of [.297,h-.297])w.box(0x868379,u-width*.485,y+z,d+.039,.042,.149,.054)
}
function gable(w,u,y,d,half,rise,tone,roof){
  const k=w.point(u,y+rise,d)
  const l=w.point(u-half,y,d),r=w.point(u+half,y,d)
  w.batch.quad(tone,l,r,k,k)
  for(const dir of both){
    const a=dir<0?[u-half,y]:[u,y+rise],b=dir<0?[u,y+rise]:[u+half,y]
    w.batch.quad(roof,w.point(...a,d+.082),w.point(...b,d+.082),w.point(...b,-.007),w.point(...a,-.007))
    w.bar(roof,[...a,d+.08],[...b,d+.08],.058,5)
    w.cylinder(steel,u+dir*(half-.195),0,d-.131,.044,y,.044,6)
  }
  if(w.detail)bays(half*2,(x,l)=>{
    const h=(half-Math.abs(x-half))*rise/half
    w.rect(0xc3bba4,u-half+x,y+h*.5,d+.015,.013,h)
  },.118)
}

// The diagonal return of the pickup lobby sits between the south end wall
// of No 48 and the west end of Prokhorova 26. The two brands share one door.
export function pickup70(g,b,detail){
  const d=b.doors[0],s=d.stairs
  for(let i=0;i<4;i++){
    const e=edge(b.p,i),w=venueWall(g,b,detail,e),L=e.length
    w.rect(0xb9baae,L*.5,b.h*.5,.014,L,b.h)
    w.box(0x77766f,L*.5,b.h-.031,.043,L+.066,.074,.164)
    if(detail){
      for(let y=.314;y<b.h;y+=.431)w.rect(0x86837b,L*.5,y,.053,L,.017)
      bays(L,u=>w.rect(0x858681,u,b.h*.5,.054,.016,b.h),.599)
    }
    if(i)continue
    const u=L*.5
    steps(w,u,s,false,0xc0bbae)
    for(const dir of both){
      const x=u+dir*1.689
      w.rect(white,x,2.025,.072,1.271,.421)
      glint(w,x,2.025,.105,1.155,.311,0x5c635f)
    }
    steelDoor(w,u,s.height,.086,1.471,2.019,0x686b70)
    w.rect(0x444441,u,1.321,.122,.027,2.014)
    plate(w,u-.768,2.644,.107,2.689,.432,'wildberries','#9d177e')
    plate(w,u+1.692,2.644,.112,1.879,.46,'OZON','#2461d2')
    for(const sign of both){
      w.ring(sign>0?0x1b53bd:0xb0267c,u+sign*1.076,1.721,.145,.218)
      plate(w,u+sign*1.076,1.721,.153,.351,.161,sign>0?'OZON':'WB',sign>0?'#1b53bd':'#b0267c')
    }
  }
  g.use('plain').horizontal(0x757567,b,b.h+.011)
}

function redBrick(w,brick,L,h,face,end){
  const H=8.036
  bays(L,(u,l)=>{
    for(let i=0;i<3;i++)face(brick,0,0xb05d43,u,(i+.5)*H/3,.013,l,H/3)
    w.rect(0x776b59,u,.351,.024,l,.692)
    if(!end)return
    w.rect(0xe1d0aa,u,(H+h)*.5,.018,l,h-H)
    if(w.detail)for(let y=H+.109;y<h;y+=.138)w.rect(0xa89876,u,y,.075,l,.021)
  })
  if(end){
    const W=.604
    for(const dir of both){
      const x=dir>0?L:0,X=x+dir*W
      w.batch.quad(0xdac6a0,w.point(x,H,.012),w.point(X,H,.012),w.point(x,h,.012),w.point(x,h,.012))
      w.bar(0x7d848a,[X,H,.072],[x,h,.072],.081,6)
    }
    w.box(0x71777c,L*.5,H+.191,.112,L+W*2,.461,.317)
    return
  }
  // The lower pitch of the sheet-metal roof has recessed dormer windows.
  // It meets the gable roof along the continuous break at the top wall.
  const top=.054,bottom=.637,K=(bottom-top)/(h-H)
  const sheet=(l,r,b,t,c)=>{
    const p=(u,y)=>w.point(u,y,bottom-(y-H)*K)
    w.batch.quad(c,p(l,b),p(r,b),p(r,t),p(l,t))
  }
  const metal=0x9ca3a6,frame=0x827467
  w.box(0x5c5b56,L*.5,H,.308,L+.054,.156,.651)
  const y0=H+.591,y1=h-.281
  let prev=0
  for(let j=1;j<=4;j++){
    const x=L*j/5,a=x-.708,b=x+.708
    sheet(prev,a,H,h,metal)
    sheet(a,b,H,y0,metal)
    sheet(a,b,y1,h,metal)
    const d0=bottom-K*(y0-H),d1=bottom-K*(y1-H)
    for(const u of [a,b])w.batch.quad(0x7b7064,w.point(u,y0,.032),w.point(u,y1,.032),w.point(u,y1,d1),w.point(u,y0,d0))
    w.box(frame,x,y0,d0*.5,b-a,.125,d0+.038)
    w.box(frame,x,y1,d1*.5,b-a,.087,d1+.012)
    w.rect(frame,x,.5*(y0+y1),.027,1.42,y1-y0)
    glint(w,x,.5*(y0+y1),.043,1.257,y1-y0-.115,0x6a6e69)
    w.rect(frame,x,.5*(y0+y1),.063,.059,y1-y0)
    prev=b
  }
  sheet(prev,L,H,h,metal)
  if(w.detail)for(let u=.134;u<L;u+=.238){
    if(Math.abs(Math.round(u*5/L)*L/5-u)<.749&&u>1&&u<L-1)continue
    w.bar(0x868f93,[u,H,bottom],[u,h,top],.015,4)
  }
}

// The brick front has one small barred window and two large business
// boards. The paired gable porches lead to different levels of the house.
export function officeWall70(g,b,e,i,detail,face){
  const w=venueWall(g,b,detail,e),L=e.length,h=b.h
  const brick=new Wall(g.use('district'),e.x,e.z,e.angle)
  redBrick(w,brick,L,h,face,i%2===0)
  if(i===2||i===0){
    if(i===2){
      // Low, wide ventilation stack just behind the ridge.
      w.box(0xb7af93,4.691,h+.634,-4.203,1.305,2.284,1.753)
      w.box(0x958975,4.691,h+1.794,-4.203,1.384,.088,1.813)
      if(detail)for(let k=0;k<4;k++)w.box(0x433f37,4.169+.346*k,h+1.868,-4.203,.239,.138,.414)
    }
    window(w,L*.43,9.314,.106,.773,1.209)
    w.rect(0x634f36,L*.43,9.314,.162,.055,1.209)
    if(i===0){
      for(let j=0;j<3;j++)for(const y of [2.148,5.222])window(w,(j+.5)*L/3,y,.061,1.411,1.638,y<3)
      return
    }
    window(w,4.118,2.086,.059,1.643,.922,true)
    w.rect(0x292426,3.019,6.37,.063,3.672,1.621)
    w.rect(0x29252a,6.723,6.37,.063,3.39,1.621)
    plate(w,3.019,6.742,.074,2.976,.552,'С И Я Й','#292426','#e6cb99')
    plate(w,3.019,6.039,.074,3.239,.264,'СТУДИЯ ЗАГАРА','#292426','#e6cb99')
    plate(w,6.723,6.666,.074,3.124,.515,'МИРБЕЗДТП','#29252a')
    plate(w,6.723,6.136,.074,2.995,.249,'ЮРИСТ  ·  ОСАГО','#29252a')
    plate(w,6.723,5.732,.075,3.39,.31,'3 ЭТАЖ','#953434')
    plate(w,1.43,4.231,.085,1.136,.562,'WB','#972669')
    plate(w,3.793,4.344,.085,2.298,.873,'СТУДИЯ ЗАГАРА','#f2d5cb','#683d3c')
    plate(w,.953,3.84,.086,1.581,.269,'СТРОИТЕЛЕЙ 36Б','#253752')
    const d=b.doors.find(d=>d.stroiteley70.key==='assessor'),u=d.stroiteley70.u
    steps(w,u,d.stairs,true,0x867560)
    steelDoor(w,u,d.stairs.height,.072,1.275,2.312,0x34362f)
    gable(w,u,3.588,1.428,1.752,.798,ivory,0xbab9af)
    utility70(w)
    return
  }
  for(const d of b.doors)if(d.stroiteley70.i===i){
    const {key,u}=d.stroiteley70,wild=key==='wild'
    steelDoor(w,u,.06,.082,1.144,2.155,0x353934)
    if(wild){
      gable(w,u,2.595,1.134,1.331,.576,white,0x74706b)
      plate(w,u+.857,1.346,.091,.487,.426,'WB','#ad1b80')
      w.ring(0x9c1b67,u+1.277,3.29,.073,.261)
      plate(w,u+1.277,3.29,.095,.43,.237,'WB','#9c1b67')
    }
  }
  if(i===3){
    w.rect(0x983733,4.157,5.977,.043,8.314,3.911)
    if(detail)for(let x=.113;x<8.231;x+=.133)w.rect(0x832920,x,5.977,.055,.018,3.911)
  }
  for(let j=0;j<7;j++){
    const u=(j+.5)*L/7
    for(const y of [2.274,5.313]){
      if(y<3&&b.doors.some(d=>d.stroiteley70.i===i&&Math.abs(u-d.stroiteley70.u)<2.132))continue
      if(i===3&&u<7.8){
        if(y>3)window(w,u,6.818,.096,2.079,1.024)
      }else window(w,u,y,.066,1.354,1.561,y<3)
    }
  }
  if(detail)w.box(0xc89b62,L*.5,3.18,.098,L,.044,.069)
}

// Galvanized pipes, a concrete plinth and the open brick return. Keep
// the centre of the passage clear to the rear aisle.
function utility70(w){
  for(const u of [9.476,12.331]){
    w.box(0xc8bfa7,u,2.455,-1.258,.304,4.91,5.639)
    w.box(0x895244,u,.408,-1.258,.307,.817,5.66)
  }
  const x=10.903
  w.box(0xd0cbb6,x,3.981,-1.258,2.896,1.866,5.639)
  w.box(0x79716c,x,4.931,-1.258,3.334,.096,5.758)
  if(w.detail){
    for(let y=.914;y<4.9;y+=.107)for(const u of [9.476,12.331])w.rect(0x988b76,u,y,1.578,.304,.011)
    for(let j=0;j<17;j++){
      w.rect(0x9c947f,x,3.117+.103*j,1.569,2.723,.009)
      for(let t=0;t<7;t++)w.rect(0x978e7e,x-1.304+.408*t+j%2*.203,3.17+.103*j,1.572,.01,.095)
    }
  }
  w.box(0x726760,2.139,.084,1.562,1.414,.165,1.314)
  const steel=0x9eaaa9
  for(const u of [-19.67,-13.801,-6.49,-.306]){
    w.cylinder(0x5a5750,u,0,1.562,.074,3.077,.074,6)
    w.box(0x76685a,u,2.997,1.562,.124,.082,1.348)
  }
  for(const [j,u]of [1.71,2.139,2.568].entries()){
    const z=1.106+j*.456,r=.129
    const end=-21.32-j*.456
    w.bar(steel,[end,3.171,-3.438],[end,3.171,z-.167],r,8)
    w.bar(steel,[end,3.171,z-.167],[end+.167,3.171,z],r,8)
    w.bar(steel,[end+.167,3.171,z],[u-.243,3.171,z],r,8)
    w.bar(steel,[u-.243,3.171,z],[u,2.938,z],r,8)
    w.bar(steel,[u,2.938,z],[u,.109,z],r,8)
    if(w.detail)for(let k=-21;k<u;k+=1.844)
      w.bar(0x707c7e,[k,3.171,z],[k+.046,3.171,z],r+.014,8)
  }
}

const blue=0x284785,sand=0xd9b379,siding=0xe5ddd1
function stripe(w,a,b,y,h,c,d=.043){
  bays(b-a,(u,l)=>w.rect(c,u+a,y,d,l,h))
}
function frame(w,u,y,h){
  w.rect(white,u,y,.112,1.81,h)
  glint(w,u,y,.124,1.678,h-.153,0x646964)
  w.rect(white,u,y,.142,.054,h)
  w.rect(white,u,y+h*.234,.153,1.747,.067)
}
function board(w,x,y,d,a,h,text,bg,ink){
  w.box(Number.parseInt(bg.slice(1),16),x,y,d-.049,a,h,.104)
  plate(w,x,y,d+.046,a*.97,h*.929,text,bg,ink)
}
function canopy(w,x,y,width,reach,tone,posts=false){
  w.box(tone,x,y,reach*.5,width,.132,reach)
  if(posts)for(const dir of both)w.cylinder(tone,x+dir*(width*.5-.096),0,reach-.094,.043,y,.045,7)
  if(w.detail){
    w.box(white,x,y-.078,reach*.731,.776,.045,.271)
    for(const dir of both)w.bar(0x515354,[x+dir*(width*.5-.135),y,.081],
      [x+dir*(width*.5-.135),y-.062,reach-.071],.038,5)
  }
}
function vent(w,x,y){
  w.box(0xd0cec4,x,y,.245,.762,.58,.464)
  if(w.detail){
    w.ring(0x676863,x-.132,y,.487,.208)
    w.ring(steel,x-.132,y,.498,.177,.155)
    for(let i=0;i<5;i++)w.rect(0x484644,x+.225,y-.092+i*.046,.491,.198,.024)
  }
}

function lower19(w,L){
  stripe(w,0,L,.422,.861,0x514b44)
  stripe(w,0,36.191,2.127,2.59,siding)
  stripe(w,0,36.191,1.089,.723,blue,.057)
  stripe(w,0,13.71,3.124,.642,blue,.057)
  stripe(w,36.191,49.015,2.08,2.708,0xe9c9a1)
  stripe(w,49.015,L,2.049,2.761,sand)
  w.box(0x746258,L*.5,3.433,.312,L,.128,.704)
  if(w.detail){
    for(let h=.954;h<3.41;h+=.146)
      stripe(w,0,36.191,h,.024,h<1.46?0x28416b:0xc2bdb2,.085)
    for(let h=.979;h<3.356;h+=.163)
      stripe(w,49.015,65.6,h,.02,0xae905b,.078)
  }
  window(w,9.992,1.942,.106,2.092,1.509,true)
  for(const x of [51.871,53.151,54.431])window(w,x,2.597,.119,1.017,.539)
  for(const x of [51.464,53.232,54.581])vent(w,x,3.226)
  window(w,67.821,1.91,.132,1.727,1.599,true)
  board(w,L-3.18,3.015,.145,6.418,.779,'Миллион Друзей','#a22c34','#ffe187')
  frame(w,36.953,1.928,1.693)
  frame(w,42.491,1.855,1.689)
  frame(w,48.364,1.855,1.689)
  // Recessed ATM and the blue fascia immediately next to the opaque door.
  w.rect(0xe4c852,2.939,1.681,.132,1.341,1.526)
  w.rect(dark,2.939,1.692,.153,1.159,1.401)
  w.rect(0x6a8583,2.939,1.855,.17,.592,.402)
  w.box(0xa6a7a4,2.939,1.481,.226,.575,.094,.185)
  plate(w,2.939,2.584,.157,1.646,.292,'БАНКОМАТ','#305483')
  board(w,24.812,2.245,.203,4.089,1.055,'ПОСУДА И ТЕКСТИЛЬ','#783622')
  board(w,34.997,2.625,.205,1.916,.597,'КЛЮЧИ','#fad451','#a12c27')
  board(w,34.997,1.817,.211,1.915,.987,'РЫБОЛОВ','#2077b8')
  board(w,28.453,2.192,.21,2.397,.827,'ПОСУДНАЯ ЛАВКА','#d7cdb5','#2a2320')
}

function shop19(w,d){
  const {key,u}=d.stroiteley70,s=d.stairs,y=s.height
  steps(w,u,s,s.hasRails,key==='meat'?0x615347:0xab9e8e)
  const [offset,height,width,depth,posts]=shopAwning70[key]
  const tone=key==='meat'?0x684d3f:key==='beer'?dark:key==='fish'||key==='ples'?steel:blue
  canopy(w,u+offset,height,width,depth,tone,posts)
  if(key==='bank'){
    steelDoor(w,u,y,.138,1.234,2.201,0x223758)
    board(w,u-1.228,3.062,1.968,5.145,.668,'БАНК «ЙОШКАР-ОЛА»','#224890','#ffe870')
    return
  }
  if(key==='candy'||key==='bar'){
    const bar=key==='bar',tone=bar?0xb22d2a:blue
    doors(w,u,y,.128,1.176,2.163,bar?0x555452:white,0x585852,1)
    w.box(tone,u,2.987,1.789,bar?2.379:3.56,.441,.112)
    if(bar)board(w,u,3.023,1.924,2.283,.731,'БАР','#bb2929')
    else board(w,u,3.412,1.681,3.31,.53,'Акконд','#652e2a','#f7d593')
    return
  }
  if(key==='table'){
    doors(w,u,y,.133,1.793,2.124,white,0x576777)
    board(w,u,3.153,1.974,3.572,.714,'ЛИДИЯ','#c1232c')
    return
  }
  if(key==='ples'||key==='fish'){
    const fish=key==='fish'
    doors(w,u,y,.173,1.636,2.105,white,0x60615d)
    if(fish){
      board(w,u-1.111,3.114,1.927,4.484,.729,'ПРОДУКТЫ','#b33634')
      board(w,u+2.227,3.114,1.927,2.233,.73,'РЫБА','#214d99')
    }else board(w,u,3.114,1.927,6.799,.729,'ПЛЁС','#bcc2c4','#23376e')
    return
  }
  const beer=key==='beer'
  if(beer)w.rect(0xce8e40,u,1.559,.132,2.583,2.489)
  doors(w,u,y,.178,1.222,2.109,white,0x59645b,1)
  if(beer){
    board(w,u,3.054,1.734,2.944,.727,'БИРЛИН','#24282a','#f2ca46')
    plate(w,u-.965,2.184,.21,.458,.351,'18+','#231f22')
  }else{
    board(w,u,2.972,1.734,2.977,.708,'АКАШЕВО','#914529')
    if(w.detail)for(const k of both)w.ring(0x28694b,u+k*1.163,2.962,1.809,.241)
  }
}

export function lowerShops70(g,b,e,i,detail){
  const w=venueWall(g,b,detail,e),L=e.length
  if(b.id===1088&&i===3)lower19(w,L)
  if(b.id===1088&&i===0){
    steelDoor(w,6.738,.453,.052,1.243,2.004,0x484955)
    w.box(steel,6.738,2.71,.518,2.013,.115,1.133)
    steps(w,6.738,{start:1.04,depth:1.913,height:.453,count:3,half:1.422},false,0x83796b)
    board(w,12.656,2.33,.16,1.293,1.976,'ВЕТАПТЕКА','#b34433')
    window(w,9.12,1.949,.091,1.261,1.948,true)
    board(w,2.976,3.036,.189,5.729,.723,'МИЛЛИОН ДРУЗЕЙ','#a4292f','#f4e188')
  }
  for(const d of b.doors){
    if(d.stroiteley70?.i!==i)continue
    if(b.id===1088&&i===3){shop19(w,d);continue}
    const {key,u}=d.stroiteley70,s=d.stairs
    if(s)steps(w,u,s,s.hasRails)
    if(key==='vet'){
      vetBasement(w,u)
    }else if(key==='dent'){
      steelDoor(w,u,s.height,.156,1.131,2.018,0x725542)
      canopy(w,u,2.694,2.518,1.382,0x997853)
      board(w,u+2.612,2.648,.229,2.796,.413,'МЕГА-ДЕНТ','#2a407e')
    }else if(key==='office'){
      steelDoor(w,u,s.height,.151,1.137,2.079,0x362b26)
      plate(w,u-.944,1.885,.203,.412,.523,'ЖКХ','#254680')
    }
  }
}


// The white-tiled end has a raised maintenance entrance. The public route
// turns the corner under a canopy to the left of the basement railing.
function vetBasement(w,u){
  const oxide=0x5b3933,copper=0x9b614a,cream=0xe0b886
  w.rect(cream,2.64,1.549,.035,5.208,3.094)
  w.rect(oxide,2.646,.3,.054,5.211,.604)
  steelDoor(w,u,.024,.094,1.291,2.034,0x492c29)
  window(w,3.961,1.702,.106,1.423,1.319,true)
  w.box(0xae8b68,2.646,2.65,.932,5.21,.171,1.876)
  w.box(copper,3.974,.318,1.687,2.448,.691,.143)
  w.box(copper,5.125,.318,.879,.137,.691,1.628)
  for(const x of [.167,2.78,5.124])w.cylinder(oxide,x,0,1.687,.036,2.718,.036,6)
  w.box(0x714338,3.956,1.331,1.687,2.465,.056,.067)
  if(w.detail)for(let k=1;k<15;k++){
    const x=2.78+.1563*k
    w.cylinder(oxide,x,.609,1.687,.012,1.991,.012,4)
    if(k%2===1)for(const dir of both)w.bar(oxide,[x-.156,1.331,1.687],[x,1.331+dir*.326,1.687],.012,4)
  }
  board(w,2.646,2.595,1.936,5.212,.68,'МИЛЛИОН ДРУЗЕЙ','#a4292f','#f4e188')
}
