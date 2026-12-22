import {venueWall,caption,doors,steps} from './venue-parts.js'
import {panel} from './retail-base.js'

const sides=[-1,1],white=0xf0eee4,ink=0x343338,cream=0xe6d4bb,steel=0x878b8c
const blue=0x235c93,brick=0x874329

function name(w,s,x,y,z,width,height,bg='#155594',font='#fff'){
  w.box(ink,x,y,z-.051,width+.021,height+.029,.093)
  caption(w,x,y,z,width,height,s,bg,font)
}
function board(w,x,title){
  // Two painted panels flank the entrance at Pervomayskaya 124.
  const y=1.937
  w.box(steel,x,y,.177,1.758,2.053,.052)
  w.rect(white,x,y,.207,1.705,2.014)
  w.rect(blue,x,y+.918,.213,1.706,.169)
  caption(w,x,y+.681,.216,1.639,.262,title,'#f1efe4','#1f4471')
  w.ring(0xefaa55,x+.317,y-.573,.215,.218)
  w.rect(0x5b7366,x,y-.769,.221,1.691,.457)
  for(let i=0;i<16;i++){
    const u=x-.79+i*.105,h=.16+.18*(.5+.5*Math.sin(1.71*i))
    w.rect(i%2?0x2d4d45:0x544235,u,y-.61+h/2,.224,.114,h)
  }
  w.rect(0xcb9153,x+.24,y-.701,.226,.389,.036)
  if(x<0){
    const tri=(a,b,c,color,z)=>w.batch.quad(color,w.point(x+a[0],y+a[1],z),
      w.point(x+b[0],y+b[1],z),w.point(x+c[0],y+c[1],z),w.point(x+c[0],y+c[1],z))
    tri([-.652,-.346],[.67,-.346],[-.077,.452],0x367390,.235)
    tri([-.37,-.346],[.21,-.346],[-.077,.359],0x243849,.238)
    for(const s of sides)w.bar(0x68707a,[x-.077,y+.468,.243],[x+s*.689,y-.374,.243],.015)
  }else{
    for(const s of sides){
      w.bar(ink,[x-.623,y+s*.333,.241],[x+.61,y-s*.333,.241],.018)
      w.bar(0xa8794c,[x-.623,y+s*.333,.241],[x-.294,y+s*.149,.241],.046)
      w.ring(ink,x-.263,y+s*.246,.243,.107,.041)
    }
  }
}

function vetluga(w){
  w.box(0x824b3b,0,.331,.077,7.672,.662,.135)
  w.box(0xe4ddcd,0,1.928,.077,7.672,2.559,.136)
  for(const s of sides)board(w,s*2.491,s<0?'ТУРИЗМ И ОТДЫХ':'ОХОТА И РЫБАЛКА')
  const h=2.153
  w.box(ink,0,h*.5+.261,.163,1.699,h+.047,.072)
  w.rect(0x838682,-.461,h*.5+.26,.216,.728,h-.036)
  for(const z of [.716,1.717]){
    w.rect(0x616668,-.46,z,.219,.565,.867)
    w.rect(0x8e928d,-.46,z,.225,.487,.796)
  }
  doors(w,.367,.266,.202,.861,h,white,0x939c9e,1)
  name(w,'9 — 19',-.46,1.778,.257,.541,.226)
  name(w,'ВЕТЛУГА',0,2.785,.344,2.824,.773,'#144e82')
  w.ring(0xce3d33,-1.303,3.126,.367,.246)
  w.ring(white,-1.303,3.126,.37,.209)
  caption(w,-1.303,3.122,.38,.311,.237,'24','#efece6','#154e84')
}

function may(w){
  // The door is recessed between the two brick piers of the shop row.
  const salmon=0xc99786,cap=0xb9a19a,ash=0x4b4343
  w.box(salmon,0,.468,.084,11.081,.961,.162)
  w.box(0xa96040,0,2.097,.089,10.971,2.355,.166)
  w.box(blue,0,1.986,.183,2.641,2.258,.112)
  for(const s of sides){
    const x=s*2.992
    w.rect(white,x,1.941,.204,2.81,1.966)
    if(s>0){
      w.rect(0xa1a3a0,x,1.941,.214,2.689,1.849)
      for(let j=0;j<32;j++)w.rect(0x818b88,x-1.31+j*.084,1.941,.218,.019,1.836)
    }else panel(w,24,x,1.939,.22,2.694,1.856,0xd1c2a8)
    for(let i=-1;i<=1;i++)w.rect(white,x+i*.677,1.94,.229,.046,1.826)
    w.box(ash,x,2.987,.333,2.977,.141,.608)
    w.box(brick,s*1.41,1.947,.253,.367,2.164,.42)
    for(let i=0;i<21;i++)w.rect(0x9b694d,s*1.406,.954+.096*i,.467,.351,.012)
    const u=s*1.508
    for(let j=0;j<=6;j++){
      const depth=j?1.044+.297*(j-.5):.522,height=1.132-.144*j
      w.box(salmon,u,height*.5,depth,.176,height,j?.301:1.074)
      w.box(cap,u,height,depth,.194,.041,j?.306:1.083)
    }
  }
  doors(w,.094,.889,.257,1.401,2.114,white,0x748385,2)
  name(w,'РЫБОЛОВ',0,3.382,.613,3.636,.861,'#19579e')
  w.box(0x184d87,0,2.892,.331,3.677,.111,.641)
  name(w,'9 — 18',-.981,2.311,.313,.379,.219)
  name(w,'OZON',-3.177,3.248,.332,1.657,.44,'#1b57c7')
  name(w,'СЕРЕБРЯНЫЙ ЛИС',3.371,3.244,.333,2.234,.458,'#344563')
  name(w,'102',1.398,2.343,.497,.339,.251)
}

function tour(w){
  const tone=0x605447,copper=0x988474
  w.box(cream,0,1.387,.081,2.473,2.739,.103)
  w.box(blue,0,1.308,.159,1.827,2.421,.064)
  w.rect(0x86523a,0,1.213,.199,.967,2.188)
  w.rect(0x643a2c,.024,1.385,.216,.74,1.554)
  w.box(0xdec991,.292,1.113,.239,.032,.306,.045)
  name(w,'РЫБАЛКА • ОТДЫХ • ТУРИЗМ',0,2.451,.217,1.977,.267,'#24789d')
  name(w,'8 — 19',.004,1.65,.264,.384,.219,'#ebdfce','#314966')
  w.rect(0x981e17,.748,.78,.203,.398,.246)
  for(const s of sides)w.rect(0xd0ece9,s*.728,1.913,.207,.421,.139)
  const at=(i,d)=>w.point((i-6)*.226,3.118-.022*(i-6)**2,d)
  // Narrow bent canopy, rolled steel ribs and two wall brackets.
  for(let i=0;i<12;i++){
    w.batch.quad(copper,at(i,.114),at(i,1.511),at(i+1,1.511),at(i+1,.114))
    w.batch.quad(0xd3c2a9,at(i,.114),at(i+1,.114),at(i+1,1.511),at(i,1.511))
    for(const v of [.17,.837,1.51]){
      const x=(i-6)*.226,y=3.118-.022*(i-6)**2
      w.bar(tone,[x,y,v],[x+.226,3.118-.022*(i-5)**2,v],.021)
    }
    if(i%3===0)w.bar(tone,[(i-6)*.226,3.118-.022*(i-6)**2,.134],
      [(i-6)*.226,3.118-.022*(i-6)**2,1.53],.023)
  }
  for(const s of sides){
    const x=s*1.357
    w.bar(tone,[x,2.332,.077],[x,2.332,1.543],.034)
    w.bar(tone,[x,1.988,.091],[x,2.332,.856],.036)
  }
}

function sudachok(w){
  w.box(0x8e7861,0,.302,.084,3.925,.58,.135)
  w.box(0xe4d9ac,0,1.817,.084,3.925,2.493,.126)
  for(let i=0;i<19;i++)w.rect(0xb9a878,0,.649+i*.129,.151,3.91,.013)
  doors(w,0,.012,.172,1.113,2.27,white,0xb6b8ad,1)
  w.box(0x66563e,0,2.432,.551,1.791,.111,1.204)
  for(const s of sides)w.bar(0x644d34,[.731*s,2.417,.941],[.731*s,2.008,.144],.031)
  name(w,'СУДАЧОК',0,2.73,.227,1.911,.439,'#295644')
  name(w,'10А',-1.159,2.231,.248,.516,.26)
}

export function anglingEntry53(g,d){
  const w=venueWall(g,d.b,true,{x:d.x,z:d.z,angle:Math.atan2(-d.nx,d.nz)})
  if(d.stairs)steps(w,0,d.stairs,false,d.id===2221?0xab9b8e:0xa29581)
  switch(d.angling53.key){
    case 'vetluga':return vetluga(w)
    case 'may':return may(w)
    case 'tour':return tour(w)
    case 'sudachok':return sudachok(w)
  }
}
