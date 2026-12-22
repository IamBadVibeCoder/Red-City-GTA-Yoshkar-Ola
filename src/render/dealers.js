import {Wall} from './masonry.js'
import {side,face,sash} from './academic-base.js'
import {venueWall,flank,doors,caption} from './venue-parts.js'
import {panel} from './retail-base.js'
import {displayCar} from './display-cars.js'

const white=0xe6e5dc,ice=0xd5dfe0,silver=0x9ca5a6,steel=0x5b6365
const anthracite=0x333b40,black=0x1b2428,red=0xbc3033,azure=0x205486,orange=0xe77624
const rgb=c=>'#'+c.toString(16).padStart(6,'0')
const lightUV=[.632,.24,.638,.24,.638,.233,.632,.233]

// Street elevations use the same local coordinates as the public entrances.
// Each record sets exterior cladding, frame and brand band, then the curtain
// walls [edge, start, end, lit width, label, style]. A negative end is an
// offset from the far corner. Unlisted walls retain service doors and bays.
const sites={
  1388:[silver,white,anthracite,[
    [0,.342,23.671,6.42,'BELGEE','louvre'],[0,23.671,-.477,8.731,'VOLGA','volga']]],
  2655:[0xc3c6c2,steel,azure,[[10,1.612,-.93,11.418,'АвтоСервисЦентр']]],
  5242:[0xcacccb,anthracite,red,[[3,.353,-.347,8.219,'Твоё Авто']]],
  5744:[0xb6b8b6,steel,0x345572,[[0,.274,-.371,7.618,'DETAIL AUTO','repair'],[3,7.482,31.307,10.278,'Автотрейд']]],
  5759:[0x3e4547,anthracite,red,[[2,.356,-.326,3.717,'MG','graphite']]],
  7903:[ice,steel,0x164376,[[3,.389,-.427,10.278,'Бош Сервис','repair']]],
  7982:[0xcacdc9,white,0x173879,[
    [0,.55,-.33,10.245,'Авто с пробегом'],[1,.12,-.392,7.348,'ГАЗ','gaz']]],
  8566:[ice,white,azure,[[0,.196,-.174,8.547,'Центр диагностики','diagnostics']]],
  8929:[0xe2ddd1,steel,0x206858,[[6,.168,-.265,7.992,'Кондор']]],
  10163:[anthracite,black,0x2d353b,[
    [3,.478,34.495,7.931,'TENET','tenet'],[3,44.218,-.668,6.765,'GEELY','geely']]],
  10186:[silver,ice,0x30465c,[[1,10.249,-2.324,11.793,'CHANGAN','changan']]],
  12759:[white,white,0x105484,[[0,.536,-.877,14.387,'Авто Центр Марий Эл','centre']]],
  12841:[0xd2d8d8,white,0x273b4d,[[1,.56,-.52,6.732,'LIVAN','leon']]],
  13095:[0xafb4b1,anthracite,anthracite,[[7,.667,-.478,8.31,'LADA','parus']]],
  13550:[ice,anthracite,0x31434c,[
    [2,.486,-.49,11.647,'Альянс Select'],[1,22.172,-.649,12.784,'Альянс Авто'],
    [5,.42,31.79,11.135,'JAECOO','pearl'],[5,32.01,-.446,9.572,'OMODA','pearl']]],
  28930:[0x60686a,silver,anthracite,[[0,4.237,-2.166,9.218,'LADA','lada'],[3,.461,-.443,8.248,'LADA','parus']]],
  28931:[0x282e33,black,0x21272e,[[3,.127,-8.984,10.115,'HAVAL CITY','haval'],[2,33.648,-.122,0,'','return']]],
  28938:[white,anthracite,0x302f2c,[[3,.418,-.617,10.372,'RENAULT','renault']]],
  28939:[0x4b5357,anthracite,0x172b32,[[1,.244,-.233,11.104,'TENET PLUS','graphite']]],
  29902:[0xc4b59d,steel,0x563325,[[0,.312,-.354,6.642,'Второй хозяин','compact']]],
  30059:[0x979e9f,0x4a3834,white,[[3,3.884,-.206,5.183,'ИНКАР','incar']]]
}

function glow(w,colour,x,y,z,width,height){
  const u=x-width/2,v=x+width/2,a=y-height/2,b=y+height/2
  w.retail.quad(colour,w.point(u,a,z),w.point(v,a,z),w.point(v,b,z),w.point(u,b,z),lightUV)
}
function sign(w,x,y,d,width,h,text,bg,ink='#fffdf0'){
  w.box(bg,x,y,d-.084,width+.048,h+.042,.156)
  caption(w,x,y,d+.011,width,h,text,rgb(bg),ink)
}
function curb(g,b,detail){
  // The vehicle aisle and all marked stalls have real game coordinates.
  // Keep the decorative paving beneath parking stripes, above the soil.
  for(const {a,z,depth} of b.carLot){
    g.use('tar').strip(0xe4e1df,a.x,a.z,z.x,z.z,depth,-.032,5.27)
  }
  for(const d of b.doors){
    const c=d.nz,s=-d.nx
    const width=d.id===1196?1.48:1.858
    const l=2.752
    g.use('paving').strip(0xcdceca,d.x,d.z,d.x+d.nx*l,d.z+d.nz*l,2*width,-.008,3.471)
    if(!detail)continue
    for(const k of [-1,1]){
      const x=d.x+k*c*width,z=d.z+k*s*width
      g.use('plain').box(0xb4aea3,x+d.nx*1.117,.027,z+d.nz*1.117,.149,.143,2.34,Math.atan2(s,c))
    }
  }
}

function shutters(w,u,width,h){
  w.rect(black,u,h*.5,.027,width+.197,h+.103)
  face(w,silver,u,h*.5,.073,width,h,5)
  if(!w.detail)return
  w.box(steel,u,h+.047,.178,width+.233,.216,.278)
  for(const k of [-1,1]){
    panel(w,11,u+k*width*.182,h*.561,.094,width*.294,.362)
    w.rect(black,u+k*width*.491,h*.5,.109,.114,h)
  }
  w.rect(black,u,.477,.094,.531,.088)
}

function backing(w,lo,hi,h,s,windows){
  const width=hi-lo
  if(width<.003)return
  const n=Math.max(1,Math.ceil(width/4.891)),step=width/n
  const doors=onWall(w)
  const plain=w.b.id===30059
  const sills=windows&&step>2.376&&h>4.91
  for(let i=0;i<n;i++){
    const u=lo+(i+.5)*step
    face(w,plain&&lo<3.86?0xe1b496:s[0],u,h*.5-.043,0,step+.003,h+.124,plain&&lo<3.86?0:12)
    if(w.detail&&i)w.rect(0x697071,u-step*.5,h*.5,.023,.023,h)
    if(doors.some(d=>Math.abs(u-d.u)<step*.5+1.61))continue
    if(!sills)continue
    if(i%5===1&&step>4.016){
      shutters(w,u,step-.462,Math.min(h-.481,3.766))
      continue
    }
    const sw=Math.min(2.859,step*.697)
    const high=h>6.94
    if(high||i%3!==2)sash(w,u,high?h-2.091:h-.996,.058,sw,high?1.516:1.271,i,ice,true)
    if(high&&i%2===0)sash(w,u,1.822,.058,sw,1.548,i+3,ice,true)
  }
  w.rect(steel,(lo+hi)*.5,.269,.032,width,.567)
  if(w.detail)w.rect(black,(lo+hi)*.5,.081,.039,width,.206)
}

function onWall(w){
  const a=[]
  for(const d of w.b.doors){
    const u=(d.x-w.x)*w.cos+(d.z-w.z)*w.sin
    if(u<-.016||u>w.len+.016)continue
    if(Math.abs((d.x-w.x)*w.sin-(d.z-w.z)*w.cos)<.11)a.push({u,d})
  }
  return a
}

function portal(g,b,d,s,detail){
  const w=venueWall(g,b,detail,{...d,angle:Math.atan2(-d.nx,d.nz)})
  const compact=b.h<4.693
  const frame=b.id===28931?white:s[1]
  const wide=compact?1.955:2.494
  const height=compact?2.395:2.733
  w.box(black,0,height*.5,.027,wide+.421,height+.088,.195)
  doors(w,0,.056,.158,wide,height,black,ice)
  const thick=compact?.212:.331
  for(const k of [-1,1])w.box(frame,k*(wide+thick)*.5,height*.5,.286,thick,height+.103,.793)
  w.box(frame,0,height+.179,.286,wide+2*thick+.035,.345,.793)
  const logo=d.id===1481?'ПАТРИК':d.id===1506?'ЛЕОН':d.id===1228?'ТЕХОСМОТР':
    d.id===1229?'КОНДОР':d.id===1529?'ПАРУС':d.id===1196?'БОШ СЕРВИС':'ВХОД'
  caption(w,0,height+.182,.693,1.683,.229,logo,rgb(frame),frame===white||frame===ice?'#2a3841':'#fff7ec')
  if(!detail)return
  glow(w,0xfff0d7,0,height-.014,.672,wide-.173,.087)
  w.box(steel,0,.041,.354,wide+.55,.158,1.021)
  w.rect(white,-.471,1.635,.251,.42,.49)
  w.rect(s[2],-.471,1.781,.272,.391,.101)
  for(let i=0;i<3;i++)w.rect(steel,-.471,1.639-.069*i,.273,.285,.022)
  const number=b.addr?.split(', ').at(-1)
  if(number)sign(w,-wide*.5-.199,1.978,.718,.581,.281,number,0x234770)
}

// A recessed floor, rear wall and ceiling provide real parallax through
// glass. The visible display cars are low-poly models, not flat photographs.
function alcove(w,lo,hi,h,s,style){
  const width=hi-lo,mid=(lo+hi)/2
  const deep=!['compact','diagnostics','incar','return','repair','centre'].includes(style)
  const depth=deep?5.931:style==='return'?3.621:2.893
  const corners=onWall(w)
  const ceiling=h-.041
  const n=Math.max(1,Math.round(width/5.657))
  const step=width/n
  for(const k of [-1,1]){
    const f=flank(w,k>0?hi:lo,-depth*.5,k*Math.PI*.5)
    face(f,silver,0,h*.5,.004,depth,h+.021,12)
  }
  w.box(0xaaa89f,mid,.062,-depth*.5,width,.176,depth+.024)
  w.box(0xb2b1aa,mid,ceiling+.017,-depth*.5,width,.071,depth+.014)
  const glowColour=style==='haval'?0xffe6a8:0xe9f3f5
  for(let i=0;i<n;i++){
    const x=lo+(i+.5)*step
    const colour=style==='haval'?0xeac88e:i%3===0?0xb5c6c2:0xbdb9ad
    glow(w,colour,x,h*.5,-depth,step+.009,h)
    w.rect(s[1],x,.56,-depth+.017,step,1.02)
    if(h>4.136)w.rect(s[2],x,h-.839,-depth+.02,step+.005,.293)
    if(i%3===1&&deep){
      panel(w,19,x,1.854,-depth+.096,step-.436,2.217,0xc3bfab)
    }
    if(!w.detail)continue
    if(i===n-1||i%4===0){
      const width=step*.753
      w.rect(0x394244,x,1.732,-depth+.139,width,2.079)
      panel(w,10+i%5,x,2.128,-depth+.156,width-.182,.941,0xe3e9e9)
      w.box(s[0],x,.691,-depth+.684,width,1.114,.883)
      w.box(silver,x,1.281,-depth+.754,width+.083,.113,1.121)
      w.box(black,x+.231,1.484,-depth+.726,.092,.331,.122)
      w.box(steel,x+.231,1.795,-depth+.737,.737,.446,.113)
      w.rect(0x87a5a4,x+.231,1.795,-depth+.661,.653,.356)
    }
    // Warm downward strips, a suspended light over the consult desk and
    // floor joints give the bays depth at pedestrian eye level.
    const tip=Math.min(3.017,h-.274)
    w.rect(steel,x,tip,-depth*.695,step-.021,.131)
    glow(w,glowColour,x,tip-.034,-depth*.681,step-.157,.063)
    w.box(steel,x-step*.5,h*.5,-depth+.387,.154,h,.216)
    if(i%2===1){
      w.cylinder(steel,x,tip-.513,-depth+.733,.014,h-tip+.492,.014,4)
      w.box(steel,x,tip-.52,-depth+.753,1.087,.154,.484)
      glow(w,0xffe6bc,x,tip-.578,-depth+.494,1.047,.063)
    }
    for(let j=0;j<3;j++){
      w.box(0x88877b,x-step*.5+step*j/3,.155,-depth*.5,.028,.021,depth)
      w.box(0x8e8d81,x,.155,-depth*(j+1)/4,step,.021,.027)
    }
    for(const dist of [-1.028,-depth+.964]){
      const a=x-step*.336,b=x+step*.336,y=ceiling-.023
      w.retail.quad(glowColour,w.point(a,y,dist),w.point(b,y,dist),
        w.point(b,y,dist+.286),w.point(a,y,dist+.286),lightUV)
    }
    if(!deep||step<4.12||corners.some(q=>Math.abs(q.u-x)<3.385))continue
    if(i%5===2&&!['haval','geely'].includes(style))continue
    const j=i+w.b.id
    displayCar(w,x,-3.026,.523+Math.sin(j)*.589,j)
    w.cylinder(silver,x+step*.371,.167,-1.14,.043,.953,.044,4)
    w.box(white,x+step*.371,1.141,-1.14,.558,.462,.073)
    w.rect(s[2],x+step*.371,1.268,-1.087,.519,.102)
  }
  const glass=new Wall(w.g.use('displayGlass'),w.x,w.z,w.angle)
  glass.rect(0x91abb6,mid,h*.5,.081,width,h-.203)
  // Reflected upper panes keep the public street visible above eye level.
  const nGlass=Math.max(2,Math.round(width/(style==='haval'?1.86:2.256)))
  const col=s[1],t=width/nGlass
  const upper=style==='haval'?3.637:Math.min(3.393,h*.646)
  for(let i=0;i<nGlass;i++){
    const x=lo+(i+.5)*t
    if(h-upper>.18){
      panel(w,8+i%6,x,(h+upper)*.5,.039,t-.023,h-upper,style==='haval'?0xa2c8ce:0xbfcacc)
      if(style==='haval'||style==='volga')glow(w,0x93aeb3,x,(h+upper)*.5,.056,t-.139,h-upper-.046)
    }
    if(w.detail){
      w.box(col,x-t*.5,h*.5,.062,.073,h,.143)
      if(i%3===0)w.rect(silver,x-t*.5-.012,h*.5,.141,.023,h)
    }else w.rect(col,x-t*.5,h*.5,.064,.082,h)
  }
  w.rect(col,hi,h*.5,.124,.131,h)
  w.rect(col,mid,upper,.125,width,.077)
  if(h>4.64)w.rect(col,mid,upper-.94,.118,width,.052)
  if(h>5.89)w.rect(col,mid,(h+upper)*.5,.12,width,.06)
  w.rect(col,mid,.194,.121,width,.304)
  if(w.detail)w.box(silver,mid,.117,.124,width,.146,.271)
}

function frieze(w,a,b,y,h,label,width,s,style){
  const u=(a+b)*.5,L=b-a
  const y0=y+h*.5
  const bg=style==='volga'?silver:style==='geely'?0x56595d:style==='centre'?white:s[2]
  w.box(bg,u,y0,.126,L+.006,h,.383)
  if(style==='return'){
    glow(w,0xfffcf3,u,y+h-.109,.346,L,.084)
    return
  }
  let x=u,col=bg,ink='#fffdf2'
  if(style==='haval'){
    x=b-width*.5-1.42
    sign(w,a+6.056,y+.724,.521,8.107,.523,'ТрансТехСервис',bg)
    for(const z of [y+.09,y+h-.066])glow(w,0xfffcf1,u,z,.349,L,.109)
    glow(w,0xfffcf1,b-.109,y0,.349,.096,h)
  }else if(style==='tenet'){
    x=a+7.128
    sign(w,x+10.713,y0,.462,8.166,.829,'CHERY',bg,'#cb3a36')
    const stripe=b-3.661
    panel(w,2,stripe,w.b.h*.5,.357,2.38,w.b.h,silver)
    if(w.detail)for(let i=-1;i<=1;i++)w.rect(steel,stripe+i*.616,w.b.h*.5,.369,.073,w.b.h)
  }else if(style==='geely'){
    x=a+width*.5+3.341
    sign(w,b-4.483,y0,.469,6.136,.773,'Маг Моторс',ice,'#292d31')
  }else if(style==='changan'){
    x=a+7.092
    sign(w,b-2.583,y0,.478,3.682,.711,'UNI',bg)
    w.box(ice,a+5.372,y*.51,.548,11.154,.712,.948)
  }else if(style==='volga'){
    x=b-width*.5-.714
    col=anthracite
    sign(w,a+4.91,y0,.418,6.718,.728,'Маг Моторс',silver,'#272e37')
  }else if(style==='louvre'){
    x=a+6.762
    sign(w,b-3.697,y0,.459,5.121,.694,'Маг Моторс',white,'#222d32')
    if(w.detail){
      for(let j=0;j<7;j++)w.rect(steel,u,y+(j+.5)*h/7,.341,L,.062)
      w.ring(white,a+1.619,y0,.433,1.128,.998,14,0,Math.PI*2,.498)
    }
  }else if(style==='gaz'){
    x=a+5.12
    w.rect(red,u,y+.066,.347,L,.118)
    sign(w,b-4.711,y0,.491,7.734,.61,'Маг Моторс',bg)
    sign(w,u,y+h+.894,.338,L-1.2,1.321,'Официальный дилер ГАЗ',white,'#1b3857')
    if(w.detail)for(let i=0;i<5;i++)w.box(steel,a+2.2+i*(L-4.4)*.25,y+h+.665,.187,.134,1.378,.121)
  }else if(style==='incar'){
    x=b-width*.5-.76
    ink='#02805c'
    sign(w,a+1.584,y0,.437,2.763,.521,'Авто с пробегом',white,'#252629')
    for(const k of [-1,1])w.box(white,k>0?b-.369:a+.369,y*.5,.304,.726,y+.053,.912)
    w.box(white,u,y0,.294,L,h,.62)
    sign(w,x,y0,.739,width,h*.631,label,bg,ink)
    return
  }else if(style==='centre'){
    width=7.487
    label='СЕРВИС'
    x=a+25.129
    ink='#d35143'
    sign(w,b-7.374,y0,.47,8.573,.553,'Автоцентр',azure)
  }else if(style==='leon'){
    x=a+6.95
    sign(w,b-4.919,y0,.468,5.256,.727,'Леон',bg)
  }else if(style==='parus'||style==='lada'){
    x=a+width*.5+2.677
    if(style==='lada'){
      sign(w,b-10.739,y0,.482,13.073,.817,'ТрансТехСервис',bg)
      for(const k of [-1,1])w.box(orange,u+k*2.186,1.814,.36,.204,3.611,.687)
      w.box(orange,u,3.613,.36,4.573,.204,.687)
    }else if(w.b.id===13095)sign(w,b-5.585,y0,.483,7.271,.683,'Парус',bg)
  }else if(style==='pearl'){
    x=a+width*.5+1.817
    sign(w,b-5.408,y0,.47,8.365,.627,'Альянс Авто',bg)
  }else if(style==='renault'){
    w.rect(0xf1c735,u,y+.158,.336,L,.286)
  }else if(style==='diagnostics'){
    x=a+5.537
    sign(w,b-3.626,y0,.446,5.298,.403,'MAHA',bg)
  }
  sign(w,x,y0,.475,width,Math.min(1.043,h*.697),label,col,ink)
}

function display(w,lo,hi,h,s,width,label,style){
  const hat=h*(style==='haval'||style==='return'?.264:style==='tenet'?.304:.216)
  const glass=h-hat
  const span=hi-lo
  if(style==='incar'){
    // The local Inkar building keeps a narrow brick wing beside a taller
    // white surround. The upper window spans both levels of the showroom.
    for(const [a,b] of [[lo,lo+1.931],[hi-2.774,hi]])backing(w,a,b,h,s,false)
    alcove(w,lo+1.931,hi-2.774,glass,s,style)
  }else alcove(w,lo,hi,glass,s,style)
  frieze(w,lo,hi,glass,hat,label,width,s,style)
  if(style==='geely'){
    for(let i=1;i<4;i++)w.box(anthracite,lo+span*i*.25,glass*.5,.231,.741,glass,.348)
  }else if(style==='diagnostics'){
    // Bowed profile of the independent test lane by the water tower.
    const n=19
    for(let j=0;j<n;j++){
      const u=lo+span*(j+.5)/n
      const rise=.185+1.093*Math.sin((j+.5)*Math.PI/n)
      w.rect(white,u,h+rise*.5,.056,span/n+.01,rise+.047)
      w.box(silver,u,h+rise,.041,span/n+.019,.171,.35)
    }
  }else if(style==='centre'){
    // Round corner over the shared entry of the auto centre and pub.
    for(let j=0;j<8;j++){
      const a=lo+13.533*(j+.5)/8,t=(j-3.5)/4
      const z=1.169-.986*t*t
      const f=flank(w,a,z,-.288*t)
      panel(f,10+j%5,0,h-2.028,.116,1.843,3.122,0x77a4bb)
      f.rect(white,-.859,h-2.017,.159,.079,3.286)
      f.rect(white,0,h-1.986,.16,1.843,.086)
      f.box(white,0,h-.351,.167,1.891,.685,.652)
      f.box(white,0,h-3.807,.067,1.897,.544,.836)
    }
    sign(w,lo+6.763,h-3.864,1.869,11.514,.653,'Авто Центр Марий Эл',white,'#c52e2d')
  }
}

function elevation(g,b,detail,s,i){
  const w=side(g,b,detail,b.p,i),L=w.len
  const panels=s[3].filter(t=>t[0]===i)
  let start=0
  for(const [,a,v,width,name,style] of panels){
    const end=v<=0?L+v:v
    backing(w,start,a,b.h,s,true)
    display(w,a,end,b.h,s,width,name,style)
    start=end
  }
  backing(w,start,L,b.h,s,true)
  w.box(steel,L*.5,b.h,.011,L+.074,.163,.241)
  if(!panels.length){
    w.rect(s[2],L*.5,b.h-.349,.042,L,.379)
    if(L>9.6&&i%2===0&&b.name)sign(w,L*.5,b.h-.574,.19,Math.min(L-.61,Math.max(3.229,b.name.length*.537)),.698,b.name,s[2])
  }
  if(b.id===28931){
    glow(w,0xfffce4,L*.5,b.h-.061,.432,L,.099)
    for(const y of [.229,.529])w.rect(steel,L*.5,b.h+y,-.087,L,.054)
    const n=Math.ceil(L/2.597)
    for(let j=0;j<n;j++)w.rect(steel,j*L/n,b.h+.263,-.087,.053,.541)
  }
  if(!detail)return
  if(!panels.length&&L>4.6){
    w.box(0x768388,.241,b.h*.5,.102,.127,b.h,.144)
    w.box(0x444c4c,.241,.598,.102,.154,1.319,.166)
  }
}

export function dealerBuilding(g,b,detail){
  const s=sites[b.id]
  if(!s)return false
  curb(g,b,detail)
  for(let i=0;i<b.p.length/2;i++)elevation(g,b,detail,s,i)
  g.use('plain').horizontal(steel,b,b.h+.012)
  for(const d of b.doors)portal(g,b,d,s,detail)
  return true
}
