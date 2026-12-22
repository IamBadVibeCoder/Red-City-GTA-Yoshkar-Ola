import {Wall} from './masonry.js'
import {venueWall,caption,doors,steps} from './venue-parts.js'
import {panel} from './retail-base.js'
import {faced} from './shop-signs.js'
import {residenceSeed} from './home-lights.js'
import {edge} from '../geo/blocks.js'
import {bays} from './grade-bands52.js'
import {entryWalk} from './entry-walk45.js'

const white=0xefece2,pale=0xe6d4a9,steel=0x85837d,iron=0x403936,black=0x211e21,
  glass=0x84959a,brick=0x965340,red=0xc3262c,ash=0xd4cdbc,cream=0xeedfbf

function sign(w,x,y,d,a,h,c,ink,text){
  w.box(c,x,y,d-.065,a,h,.131)
  caption(w,x,y,d+.013,a-.042,h-.024,text,'#'+c.toString(16).padStart(6,'0'),ink)
}
function window(w,u,y,d,a,h,n=2,tile=0){
  w.rect(white,u,y,d,a,h)
  for(let i=0;i<n;i++)panel(w,tile||8+i%6,u+a*((i+.5)/n-.5),y,d+.012,a/n-.056,h-.12,tile?0xc1bcb6:glass)
  if(!w.detail)return
  w.box(white,u,y-h/2,d+.07,a+.087,.037,.179)
  w.rect(white,u,y+h*.246,d+.028,a,.043)
}
function air(w,u,y,d){
  if(!w.detail)return
  w.box(ash,u,y,d+.129,.821,.59,.312)
  w.ring(0x5c5b54,u-.108,y,d+.299,.233,0,9)
  w.ring(0x9b988e,u-.108,y,d+.306,.201,.165,9)
  for(let k=0;k<5;k++)w.rect(0x726f67,u+.253,y-.129+k*.062,d+.298,.199,.019)
}
function plainDoor(w,x,h,d,c,wide=1.09){
  w.rect(iron,x,h+1.126,d,wide,2.25)
  w.rect(c,x,h+1.115,d+.019,wide-.098,2.153)
  if(!w.detail)return
  w.box(0xdacdb9,x+wide*.31,h+1.074,d+.065,.041,.417,.093)
  w.rect(0xb38d71,x-.139,h+1.66,d+.034,.263,.187)
  w.rect(0xeee4d7,x-.139,h+1.665,d+.04,.229,.148)
}

// Loggias here are pairs on the short ends, with individual balcony
// additions above shops on the long side. Only the ends start on level 2.
function loggia(w,s,face,u,h,a,seed,side,shade){
  const c=[0xbba580,0xc3b88a,0xb4bbb6,0x806454,0xbac8b1,0x8e7c6f,0xe3e0d9]
  const rim=shade??c[seed%c.length],frame=(seed%3===0)?0x604e40:0xdddcd4
  const dep=side?1.137:1.04
  s.box(0x89857a,u,h+.031,dep*.5,a+.061,.166,dep+.105)
  s.box(rim,u,h+.554,dep*.5,a,1.015,dep)
  s.box(0x7d7771,u,h+1.76,dep*.5,a-.076,1.524,dep-.056)
  for(const k of [-1,1])face(w,20+(seed+k+10)%10,0xced1ca,u+a*.243*k,h+1.767,dep+.012,a*.483,1.47,1,seed)
  s.box(frame,u,h+2.538,dep*.5,a+.029,.102,dep+.045)
  if(!s.detail)return
  for(const k of [-1,0,1])s.rect(frame,u+k*a*.488,h+1.724,dep+.039,.044,1.535)
  if(seed%3===1)for(let k=1;k<7;k++)s.rect(0x97907e,u,h+.126+k*.124,dep+.021,a,.01)
}

function flats(w,s,face,b,i,L){
  const short=i%2,shop=b.id===359,slots=short?4:20,dx=L/slots
  const stacks=[3,7,12,16],pitch=(b.h-3.579)*.25
  for(let k=0;k<4;k++){
    const y=3.579+k*pitch
    for(let n=0;n<slots;n++){
      const u=(n+.5)*dx,seed=residenceSeed(b.id,i,n,k+1)
      face(w,1,shop?0xe7e1d4:0xe9e6d9,u,y+pitch*.5,0,dx,pitch+.009)
      if(short){
        if(n===1||n===2){
          const c=shop&&i===3&&k===1&&n===1?0x4f708e:shop&&i===1&&!k?0xbbc5af:undefined
          loggia(w,s,face,u,y,dx-.055,seed,true,c)
        }
        continue
      }
      if(k>0&&stacks.includes(n)){
        loggia(w,s,face,u,y,3.187,seed,false,shop&&n===16?0xdde1d6:undefined)
        continue
      }
      const wide=n%5===1
      face(w,(wide?30:20)+seed%10,0xfefdfb,u,y+1.569,.041,wide?2.16:1.414,1.587,1,seed)
      if(!s.detail)continue
      s.box(steel,u,y+.797,.068,wide?2.242:1.541,.057,.153)
      if(k===0&&(n===3||n===11||n===16))air(s,u+1.104,y+.387,.033)
    }
  }
  s.box(steel,L*.5,b.h-.199,.054,L+.021,.148,.166)
  if(!short&&s.detail)for(const u of [1.01,L*.495,L-.467]){
    s.cylinder(steel,u,3.449,.062,.059,b.h-3.529,.068,6)
    for(let n=0;n<4;n++)s.cylinder(0x65655f,u,4.667+pitch*n,.062,.084,.085,.081,6)
  }
}

function yellowRow(s,L){
  // The grocery hall, the six separate units and the beer shop share a
  // light yellow projecting skirt and a continuous sheet metal flashing.
  bays(L,(u,l)=>{
    s.box(pale,u,1.68,.016,l,3.376,.093)
    s.box(0x807460,u,.137,.049,l,.301,.083)
    s.box(steel,u,3.477,.121,l,.207,.396)
  })
  for(const x of [3.77,8.739,13.43])window(s,x,1.598,.095,3.667,1.829,3)
  for(const x of [61.28,68.48])window(s,x,1.623,.091,1.922,1.644,2)
  air(s,13.419,2.796,.118)
  air(s,22.303,2.456,.213)
  if(!s.detail)return
  for(const x of [2.242,5.286,11.929,15.151]){
    s.rect(0xb4a882,x,1.633,.131,.026,1.753)
  }
  for(const x of [.157,16.158,24.49,32.499,39.656,43.72,47.942,53.339,59.929]){
    s.box(cream,x,1.695,.084,.244,3.377,.129)
  }
}
function magnit(s,L){
  bays(L,(u,l)=>{
    s.box(ash,u,1.731,.017,l,3.52,.092)
    s.box(0x98948d,u,.264,.055,l,.535,.131)
  })
  for(let i=0;i<10;i++)window(s,1.785+3.173*i,1.519,.156,3.182,2.183,2,i%4===0?17:0)
  window(s,37.924,1.519,.154,3.951,2.184,2)
  if(s.detail)for(let i=0;i<9;i++){
    s.box(steel,1.107+i*4.238,3.709,.258,.047,.165,.029)
  }
  const split=37.984
  s.box(red,split*.5,2.987,.162,split,.534,.369)
  s.box(0xbdb7a5,L*.5,3.44,.162,L,.424,.469)
  s.box(0x65635d,L*.5,3.661,.189,L,.049,.551)
  sign(s,17.963,2.985,.366,5.457,.522,red,'#fff9ef','МАГНИТ')
  for(const u of [31.813,35.676])s.box(red,u,1.507,.194,.405,3.079,.407)
  s.box(0x7d6593,(L+split)/2,2.971,.118,L-split,.548,.238)
  for(let n=0;n<10;n++){
    const u=44+n*3.129
    window(s,u,1.527,.113,3.141,2.084,1)
    if(!s.detail)continue
    for(let k=-2;k<=2;k++)for(let j=0;j<3;j++){
      const a=u+k*.606,y=.817+j*.686
      s.ring(0xb6b8ad,a,y,.156,.305,.282,8)
    }
    if(n%2===0)s.ring(0xc3963e,u,2.353,.15,.174,.071,7)
  }
  if(s.detail)caption(s,51.118,2.968,.244,7.355,.5,'С праздником, любимый город!','#c5c6b8','#a03a40')
}

function ends(s,i,L,shop){
  const beige=i===1&&shop
  s.box(beige?0xb7a28d:0xcac1b2,L*.5,1.796,.013,L,3.609,.094)
  s.box(beige?0x4e5053:steel,L*.5,.194,.081,L,.392,.11)
  if(s.detail){
    for(let j=1;j<6;j++)s.rect(steel,L*.5,j*.59,.071,L,.019)
    for(let x=1.16;x<L;x+=1.17)s.rect(steel,x,1.782,.074,.016,3.55)
    if(!shop)plainDoor(s,L/2,.016,.121,iron)
    if(shop&&i===1){
      s.box(steel,L-.892,2.974,.446,.719,.528,.837)
      s.box(0xbdb6a9,L-2.283,3.205,.34,2.933,.23,.316)
      s.bar(0xa6a09a,[L-3.758,3.21,.338],[L-4.204,2.974,.338],.139)
      s.box(0xc8beac,L-6.969,2.974,.338,5.641,.238,.297)
      for(let j=0;j<12;j++)s.rect(0x978c83,L-4.26-j*.485,2.972,.496,.021,.236)
    }
    if(i===3&&shop){
      plainDoor(s,L*.5+1.481,.144,.139,0x8a8886,1.144)
      sign(s,L-2.11,2.41,.138,1.543,.376,0x1d4980,'#ffffff','80А')
    }
    if(beige){
      air(s,L-1.11,2.83,.086)
      s.cylinder(0xa68b5c,L-.268,3.49,.163,.063,12.519,.071,6)
      s.bar(iron,[0,3.401,.211],[L,3.401,.211],.056)
    }
  }
}
export function remFacade65(g,b,e,i,detail,face){
  if(i===2||b.id!==359&&b.id!==360)return false
  const wall=new Wall(g.use('district'),e.x,e.z,e.angle)
  const s=venueWall(g,b,detail,e),L=e.length
  flats(wall,s,face,b,i,L)
  if(i===0){
    if(b.id===359)yellowRow(s,L)
    else magnit(s,L)
  }else ends(s,i,L,b.id===359)
  return true
}

function marketHall(w,h){
  doors(w,0,h,.27,2.528,2.332,steel,glass)
  window(w,2.371,1.496,.153,2.064,1.868,2)
  sign(w,-1.114,3.012,.313,2.154,.812,0xb6382b,'#fff5cd','СЛАДКИЙ МИР')
  sign(w,1.174,3.012,.259,2.401,.812,0x235087,'#fff8cd','СЕМОЛ')
  sign(w,3.574,3.012,.259,2.371,.812,white,'#af2939','ЙОЛА')
  if(!w.detail)return
  w.box(0x958870,0,2.507,.475,2.855,.086,.813)
  w.rect(0x3c5992,1.309,1.981,.277,.236,.512)
  for(let i=0;i<6;i++)w.rect(0xbfb8ab,1.592+(i%3)*.258,1.618-.316*Math.floor(i/3),.241,.209,.266)
  caption(w,.787,1.72,.298,.631,.297,'1000 МЕЛОЧЕЙ','#4c573e','#f3efe0')
  for(const x of [-1.766,1.71])w.box(cream,x,1.392,.138,.152,2.213,.173)
}

const strip={
  titan:['ТИТАН',black,'#fff8eb',4.051],cloud:['Tasty Cloud',0x292a2f,'#fdfdff',3.341],
  bread:['НАСТОЯЩАЯ ПЕКАРНЯ',0x47372d,'#f9f0e2',4.063],king:['King Smoke',0x211e21,'#eee8df',3.964],
  texas:['ТЕХАС',white,'#bd3a29',4.029],vita:['ВИТА',0xec5b15,'#fff8e9',5.417],
  april:['АПТЕКА   АПРЕЛЬ',0x324470,'#fffdf3',5.641]
}
function bay(w,key,h){
  const [name,c,ink,a]=strip[key]
  const x=key==='titan'?-.478:key==='bread'?-.581:key==='texas'?-.344:key==='april'?-.287:0
  if(key==='cloud'||key==='king')w.rect(key==='king'?black:iron,0,1.46,.154,2.626,2.729)
  if(key==='titan')window(w,-1.629,1.529,.177,1.922,1.588)
  if(key==='bread'){
    window(w,1.719,1.524,.182,1.788,1.766)
    sign(w,2.492,3.012,.298,2.056,.749,red,'#fff7e2','ФЕРМЕРСКОЕ')
    if(w.detail){
      for(let n=0;n<11;n++){
        const y=.747+n*.147
        w.ring(0xffe6b2,2.46,y,.246,.024,0,6)
        w.ring(0xffe6b2,2.389-.138*n,2.217,.246,.024,0,6)
      }
    }
  }
  if(key==='april'||key==='vita')window(w,-1.521,1.482,.143,1.282,1.676,1)
  if(key==='texas')window(w,-1.481,1.482,.158,1.073,1.803,1)
  doors(w,0,h,.218,key==='titan'?1.31:1.689,2.282,key==='king'||key==='cloud'?white:0xb8b4a6,glass,key==='titan'?1:2)
  if(key==='vita'){
    w.box(c,0,3.012,.247,a,.739,.146)
    caption(w,-1.228,3.026,.336,2.81,.531,'АПТЕКА','#ec5b15',ink)
    caption(w,1.67,3.027,.336,1.698,.498,name,'#ec5b15',ink)
  }else if(key==='titan'){
    w.box(c,x,3.012,.244,a,.739,.146)
    caption(w,-.678,3.026,.33,1.762,.48,name,'#211e21',ink)
    caption(w,.887,3.027,.331,1.17,.348,'КОМИССИЯ','#211e21',ink)
  }else sign(w,x,3.012,.315,a,.739,c,ink,name)
  if(!w.detail)return
  if(key==='titan'){
    w.ring(0xeee7d6,-1.868,3.015,.351,.287,.262,12)
    w.ring(red,-1.868,3.015,.359,.127,0,8)
    for(let i=0;i<3;i++)for(let j=0;j<2;j++){
      w.rect(white,-2.163+i*.52,1.568+j*.396,.254,.379,.311)
      w.rect(0x383435,-2.163+i*.52,1.568+j*.396,.263,.33,.278)
      w.ring(white,-2.163+i*.52,1.566+j*.396,.268,.089,.073,7)
    }
  }
  if(key==='texas')w.rect(0xce4528,-1.463,1.594,.202,.384,.891)
  if(key==='vita'){
    for(const side of [-1,1])w.rect(0xfa6b1a,1.024*side,1.327,.17,.168,2.533)
    w.ring(0x257374,.423,3.03,.348,.277,0)
    w.rect(white,.423,3.033,.357,.313,.081)
    w.rect(white,.423,3.033,.357,.081,.313)
  }
  if(key==='april'){
    w.box(steel,2.418,3.139,.547,.067,.102,.976)
    const p=0x663586
    w.box(p,2.418,3.281,1.048,.181,.984,.303)
    w.box(p,2.418,3.281,1.048,.182,.316,.981)
  }
  if(key==='bread')air(w,.12,3.963,.054)
}
function endDoor(w,key,h){
  const court=key==='rear',ozon=key==='ozon',c=ozon?0x4c3538:court?0x473633:0xd7c9bd
  plainDoor(w,0,h,.164,c,ozon?1.408:1.171)
  w.box(0x5b5c5b,0,h+2.408,.623,court?2.287:2.584,.108,1.37)
  if(ozon){
    sign(w,0,h+2.584,1.308,1.715,.404,0x243b80,'#f9f3fa','OZON')
    w.rect(0x1678cb,-.58,h+2.393,1.327,.56,.035)
    w.rect(0xd13758,.256,h+2.393,1.327,1.124,.035)
  }else if(court){
    sign(w,.369,h+2.741,.473,2.207,.363,0x84236c,'#ffe9fc','Wildberries')
    w.rect(0xb8ab99,.647,h+2.556,.292,1.03,.024)
    w.box(0x395d49,0,h+.016,.473,.864,.024,.512)
    sign(w,-.759,h+1.673,.228,.273,.302,0x9c2987,'#ffffff','WB')
  }else{
    sign(w,2.024,h+1.873,.253,2.291,.353,0x96306a,'#ffe9fc','Wildberries')
    sign(w,4.353,h+1.873,.252,2.232,.351,black,'#ffb937','Яндекс Маркет')
    if(w.detail){
      w.ring(0x8c3277,-.237,h+1.237,.236,.085)
      w.ring(0xd32635,.174,h+1.24,.236,.078)
      w.rect(0x65554d,.327,h+1.103,.252,.038,.368)
    }
    sign(w,-.934,h+1.553,.219,.329,.32,0xda3f80,'#ffffff','WB')
  }
}

function fiveMarket(g,b,detail){
  const wall=g.use('plain')
  wall.horizontal(0x6d6762,b,b.h)
  for(let i=0;i<b.p.length/2;i++){
    const e=edge(b.p,i),w=venueWall(g,b,detail,e)
    const L=e.length,front=i===2
    bays(L,(u,l)=>{
      faced(w,brick,0,u,b.h/2,0,l,b.h+.026)
      w.box(0x716c68,u,.217,.024,l,.449,.094)
      w.box(front?0x90392f:0x65443c,u,b.h-.089,.047,l,.216,.176)
      if(front)w.rect(0x66544c,u,3.247,.054,l,.086)
    })
    if(front){
      for(const [u,a]of [[10.867,4.659],[15.418,2.772],[19.042,2.867],[22.701,2.792],[26.419,2.778],[31.833,2.532],[35.264,1.828]]){
        window(w,u,1.778,.073,a,2.237,a>3?3:2,u===15.418?17:u===19.042?16:0)
        if(detail&&u<26)for(let n=0;n<5;n++){
          const x=u-a*.42+n*a*.19
          w.bar(0xd8d4c7,[x,.736,.131],[x+.377,.931,.131],.027,3)
          w.bar(0xd8d4c7,[x+.398,.736,.131],[x+.021,.931,.131],.027,3)
        }
        w.box(0xd1bb93,u,2.937,.074,a+.116,.203,.157)
      }
      for(const x of [3.043,7.601])w.box(brick,x,1.518,.287,.506,3.107,.583)
      w.box(0x6d463c,5.324,3.022,.236,5.163,.262,.824)
      sign(w,6.712,4.301,.129,5.991,.938,0xf5ebdf,'#b52e25','Пятёрочка')
      for(const x of [4.582,8.33])w.box(iron,x,3.807,.062,.105,.367,.094)
      w.ring(0xc12920,4.253,4.311,.198,.421,0)
      caption(w,4.249,4.331,.211,.528,.621,'5','#c12920','#fffdf4')
      if(detail)for(let x=0;x<L;x+=.64)w.rect(0x715048,x,3.247,.062,.015,.087)
    }
  }
}

export function remLandings65(g,b,detail){
  const five=b.id===13276
  if(five)fiveMarket(g,b,detail)
  for(const d of b.doors){
    if(!d.remzavod65)continue
    const {key}=d.remzavod65,w=venueWall(g,b,detail,{...d,angle:Math.atan2(-d.nx,d.nz)})
    const h=d.stairs.height
    if(detail&&(five||b.id===11014))entryWalk(g,d,b,false)
    steps(w,0,d.stairs,key!=='rear'&&key!=='ozon',key==='pickup'?0x75615c:0xb8b0a7)
    if(key==='hall')marketHall(w,h)
    else if(strip[key])bay(w,key,h)
    else if(['ozon','pickup','rear'].includes(key))endDoor(w,key,h)
    else if(key==='magnit'){
      doors(w,0,h,.238,3.375,2.365,white,glass,4)
      w.box(white,0,2.727,.619,3.561,.138,1.411)
      sign(w,0,3.077,.423,3.589,.681,red,'#fff9f9','МАГНИТ')
    }else if(key==='service'){
      doors(w,0,h,.178,1.911,2.161,0xbeb9b1,0x858280,2)
      w.rect(0xc7c0b9,0,h+1.06,.228,1.816,1.918)
      w.rect(iron,0,h+1.06,.244,.034,1.911)
      sign(w,0,2.951,.349,2.179,.48,0x362438,'#f7f2ef','Домоуправление №18')
    }else if(key==='five'){
      doors(w,0,h,.136,3.124,2.32,0x827973,glass,3)
      if(detail){
        caption(w,.984,1.86,.222,.514,.264,'9–22','#404a48','#fffef2')
        w.rect(0xdfded5,-.946,1.611,.231,.327,.4)
        w.ring(0xc62d25,-.946,1.67,.24,.122)
        for(let i=0;i<5;i++)w.rect(0xf0f0d7,-.933,1.48-i*.064,.248,.322,.032)
      }
    }else if(key==='pawn'||key==='stylist'){
      const pawn=key==='pawn'
      plainDoor(w,0,h,.185,pawn?0xda761e:0x2d2726)
      w.box(pawn?0xf0cd91:0xa8a299,0,h+2.451,.677,2.414,.237,1.47)
      if(pawn)sign(w,-.177,3.052,1.443,1.871,.364,0xdfb754,'#574728','ЛОМБАРД')
    }
  }
}
