import {Wall,lathe,oval,tube,turn} from './masonry.js'
import {galleryMonuments} from '../geo/civic-square.js'

const bronze=0x5c513f,patina=0x414844,dark=0x332f2c,brass=0xb48e52,
  coat=0x544d40,highlight=0x796647,brown=0x684d4a,rose=0x8e6e60,stone=0xb7ac9f

function chain(w,c,r,profile,n=7){
  for(let i=1;i<profile.length;i++){
    const [x,y,z,a=r]=profile[i-1],[u,v,d,b=r]=profile[i]
    tube(w.batch,c,w.point(x,y,z),w.point(u,v,d),a,b,n)
  }
}
function pedestal(w){
  for(let i=0;i<3;i++)w.box(i===2?0xa69282:0x9c9088,0,.079+i*.173,0,6.897-i*.391,.179,3.825-i*.345)
  const p=(x,z)=>[x*.5+.167,3.332,z*1.11]
  for(const k of [-1,1]){
    w.batch.quad(brown,w.point(-2.828,.543,k*1.308),w.point(2.829,.543,k*1.308),w.point(...p(4.713,k)),w.point(...p(-3.894,k)))
    w.batch.quad(0x775650,w.point(k*2.83,.527,-1.309),w.point(k*2.83,.527,1.309),w.point(...p(k>0?4.713:-3.894,1)),w.point(...p(k>0?4.713:-3.894,-1)))
    for(let i=1;i<5;i++){
      const v=i/5,sy=.532+2.803*v,sz=k*(1.315-.193*v)
      w.bar(0xa38879,[-2.83+1.049*v,sy,sz],[2.83-.283*v,sy,sz],.011,4)
      w.bar(0x92725c,[-2.832+1.127*i,.54,k*1.319],[-1.794+i*.871,3.335,k*1.121],.008,4)
    }
  }
  w.box(0x997d6b,.317,3.338,0,4.333,.248,2.214)
  lathe(w,0x927b68,.403,0,0,[[2.958,1.897,.82,.326],[3.327,2.131,1.088,.157],
    [3.483,2.264,1.132,.033],[3.654,2.026,.944]],9)
  w.box(0x705543,.331,3.608,0,3.989,.096,1.699)
  w.box(bronze,2.777,1.924,0,.18,.914,1.453)
  for(const h of [1.737,1.883,2.012])w.box(brass,2.878,h,0,.022,.042,h>1.91?.958:1.209)
  for(const k of [-1,1])w.bar(highlight,[2.888,1.928+k*.49,-.812],[2.888,1.928+k*.49,.812],.069)
}
function rider(w,detail){
  // The horse has three load-bearing feet. The carpus of the fourth is
  // higher and reaches forward. Each section follows a separate leg profile.
  const h=3.651
  const p=(x,y,z,r)=>[x,h+y,z,r]
  const ball=(c,x,y,z,a,b,d,n=9)=>oval(w,c,x,h+y,z,a,b,d,detail?n:5)
  const line=(c,r,...v)=>chain(w,c,r,v,detail?8:5)
  const core=0x544936
  ball(bronze,-.063,1.828,0,1.365,.627,.509,13)
  ball(core,-.896,1.981,0,.714,.649,.546,10)
  ball(bronze,.777,2.028,0,.719,.765,.543,11)
  const bend=0x67573d
  line(bronze,.324,p(.845,2.139,0,.53),p(1.089,2.743,0,.412),p(1.079,3.18,0,.281),p(1.227,3.394,0,.214))
  ball(bronze,1.352,3.316,.012,.345,.359,.271)
  line(coat,.242,p(1.431,3.374,.012,.241),p(1.668,3.171,.051,.182),p(1.764,2.898,.087,.149))
  ball(0x594a35,1.789,2.926,.086,.173,.151,.207)
  for(const k of [-1,1]){
    const z=k*.305
    const front=k>0
    const knee=front?p(1.538,.954,z,.126):p(1.638,1.706,z,.154)
    const hoof=front?p(1.878,.16,z,.082):p(2.205,1.242,z,.104)
    ball(0x62563b,.851,1.961,z,.445,.561,.297)
    line(bronze,.137,p(.977,1.967,z,.3),p(front?1.132:1.279,front?1.51:1.568,z,.231),knee,hoof)
    ball(patina,knee[0],knee[1]-h,z,.162,.148,.136,7)
    line(dark,.141,hoof,p(hoof[0]+.094,hoof[1]-h-.131,z,.157))
    const dx=k>0?.089:-.345
    ball(0x5f5137,-.874,1.803,z,.526,.617,.342)
    line(bronze,.147,p(-1.047,1.728,z,.332),p(-.735+dx,1.154,z,.205),p(-1.228+dx,.739,z,.121),p(-1.249+dx,.227,z,.088),p(-1.189+dx,.139,z,.107))
    line(dark,.113,p(-1.189+dx,.143,z),p(-1.104+dx,.021,z,.154))
    line(bronze,.032,p(1.224,3.495,.146*k,.093),p(1.22,3.64,.177*k,.075),p(1.307,3.832,.207*k,.004))
    if(!detail)continue
    ball(dark,1.528,3.312,.219*k+.052,.055,.043,.033,6)
    ball(dark,1.898,2.945,.106+.134*k,.042,.032,.024,6)
    line(highlight,.032,p(1.205,3.576,k*.146),p(1.316,3.163,k*.251),p(1.723,2.897,.061+.179*k))
    line(highlight,.029,p(1.351,3.317,k*.264),p(1.613,3.122,k*.191+.053),p(1.782,3.042,.059+.179*k))
    line(dark,.021,p(1.748,2.945,.064+k*.174),p(1.163,2.832,k*.419),p(.777,2.834,k*.291),p(.318,2.945,k*.205))
  }
  line(dark,.213,p(-1.313,2.173,0),p(-1.72,2.153,-.086),p(-1.891,1.891,-.154),p(-1.944,1.467,-.084,.147),p(-2.321,1.16,.003,.026))
  if(detail){
    for(let i=0;i<10;i++){
      const y=2.483+.118*i,x=.548+y*.029+Math.max(0,y-3.176)
      ball(patina,x,y,.012,.163,.167,.279,7)
      for(const k of [-1,1])line(coat,.039,p(x,y,.063),p(x-.096,y-.122,k*.236),p(x-.123,y-.212,k*.308,.012))
    }
    for(let j=0;j<4;j++)line(0x6a5434,.046,p(-1.498,2.224,.033*j),p(-1.704,2.04,.059*j),p(-1.963,1.489,.051*j),p(-2.316-.086*j,1.148+.044*j,.01,.004))
  }
  // Saddle blanket, coat, boots and sabre.
  ball(dark,-.148,2.37,0,.718,.223,.521)
  for(const k of [-1,1]){
    ball(coat,-.242,2.208,.489*k,.728,.451,.114)
    line(bronze,.189,p(-.156,2.535,k*.158),p(.225,2.17,k*.574,.167),p(.202,2.031,k*.567,.124))
    line(dark,.136,p(.225,2.217,k*.557,.181),p(.104,1.728,k*.609,.124),p(.089,1.512,k*.607,.092),p(.272,1.503,k*.634,.096))
    if(detail){
      line(0x7d673d,.022,p(.352,1.913,.679*k),p(.211,1.395,.708*k),p(.012,1.385,.703*k),p(-.077,1.924,.681*k))
      line(highlight,.019,p(.265,1.96,.679*k),p(.104,1.676,.697*k))
    }
  }
  lathe(w,bronze,-.127,h,0,[[2.21,.426,.48,-.107],[2.467,.309,.402],[2.842,.247,.291],[3.204,.277,.373,.046],[3.373,.181,.235,.074]],detail?12:7)
  lathe(w,dark,-.174,h,0,[[2.29,.34,.498,-.317],[2.71,.283,.317,-.119],[3.291,.164,.403],[3.399,.119,.217,.037]],detail?9:5)
  lathe(w,bend,-.115,h,0,[[2.726,.271,.328],[2.811,.269,.328]],8)
  line(coat,.136,p(-.076,3.144,-.304),p(.233,2.904,-.387),p(.439,2.927,-.097,.098))
  line(coat,.123,p(-.096,3.194,.318),p(-.128,2.848,.479),p(-.302,2.498,.566,.091))
  ball(0x6d5737,.453,2.93,-.079,.097,.097,.119)
  ball(0x735e39,-.317,2.484,.574,.091,.114,.087)
  line(dark,.053,p(-.207,2.581,.579),p(-.661,2.232,.721),p(-1.285,2.105,.789,.021))
  ball(0x715b3d,.007,3.541,0,.191,.273,.173,detail?11:6)
  ball(coat,.117,3.424,0,.136,.171,.144)
  ball(dark,-.102,3.617,0,.162,.161,.191)
  lathe(w,core,0,h,0,[[3.669,.241],[3.764,.242],[3.813,.215],[3.934,.147],[3.954,.003]],9)
  if(detail){
    line(highlight,.052,p(.149,3.598,0),p(.224,3.511,0,.033))
    for(const k of [-1,1]){
      ball(dark,.179,3.562,.066*k,.022,.02,.025)
      line(highlight,.017,p(.017,3.275,k*.221),p(-.021,3.096,k*.303),p(.038,2.855,k*.246))
      line(0x927544,.019,p(-.268,3.695,k*.028),p(-.027,3.713,k*.242),p(.22,3.711,k*.094))
    }
    for(let i=0;i<6;i++)ball(brass,.17-i*.011,3.197-i*.073,.11,.016,.018,.02,6)
  }
}
function bishop(w,detail){
  const n=detail?13:7
  lathe(w,0x9f8275,0,0,0,[[0,1.11],[.161,1.103],[.204,.951],[1.038,.819],[1.123,.891],[1.264,.78]],n)
  lathe(w,bronze,0,0,0,[[1.249,.833],[1.346,.816],[1.378,.683],[2.374,.621],[3.293,.54],[3.817,.573],[3.951,.333]],n)
  lathe(w,patina,0,0,0,[[3.637,.479,.278,0,-.196],[4.093,.335,.23,0,-.053],[4.531,.258]],n)
  oval(w,highlight,0,4.231,.046,.202,.292,.235,n)
  lathe(w,bronze,0,0,0,[[4.331,.238],[4.609,.274],[4.734,.118],[4.781,.001]],n)
  chain(w,coat,.153,[[.379,3.712,0],[.567,3.127,.158],[.654,3.162,.527,.095]],7)
  chain(w,bronze,.172,[[-.399,3.721,.162],[-.561,3.349,.318],[-.412,3.817,.557,.102]],7)
  w.cylinder(highlight,-.415,1.351,.633,.032,2.828,.031,7)
  oval(w,bronze,-.41,3.817,.593,.118,.168,.126)
  w.box(0x7a664a,.668,3.682,.524,.614,.961,.076)
  w.rect(0x584638,.668,3.681,.571,.579,.907)
  w.ring(highlight,.61,3.853,.584,.194,.143,12)
  w.arch(highlight,.599,3.272,.589,.253,.54)
  w.ring(highlight,.8,3.753,.593,.131,.082,11)
  w.arch(patina,.796,3.375,.609,.17,.367)
  if(!detail)return
  for(let i=0;i<11;i++){
    const a=turn*i/11
    chain(w,i%3?bronze:highlight,.032,[[.519*Math.cos(a),3.716,.517*Math.sin(a),.018],
      [.574*Math.cos(a),2.735,.581*Math.sin(a)],[.671*Math.cos(a),1.413,.661*Math.sin(a),.04]],5)
  }
  for(const k of [-1,1]){
    oval(w,dark,k*.092,4.237,.24,.046,.033,.031,6)
    chain(w,coat,.077,[[k*.143,4.173,.187],[k*.104,3.916,.302],[k*.043,3.849,.431,.027]],6)
  }
  oval(w,highlight,0,4.166,.259,.041,.093,.052)
  for(const y of [.561,.627,.703,.773])w.rect(0x78605d,0,y,.914,.607,.029)
}
function gun(w,detail){
  // Decorative half-scale cast monument, on a granite plinth.
  w.box(0x9e9387,0,.244,0,4.605,.491,1.874)
  w.box(stone,0,.478,0,4.612,.064,1.879)
  w.box(patina,-.569,.768,0,1.757,.421,1.082)
  w.box(0x474e4b,-.531,1.092,0,1.29,.319,.914)
  for(const k of [-1,1]){
    const x=-.451,z=k*.612
    w.ring(dark,x,.972,z,.481,.328,14)
    w.ring(0x5a5a54,x,.972,z+.066*k,.449,.397,14)
    w.ring(dark,x,.972,z+.073*k,.126,0,10)
    oval(w,bronze,x,.972,z+.088*k,.094,.093,.073,7)
    if(detail)for(let i=0;i<8;i++){
      const a=i*turn/8
      w.bar(patina,[x,.97,z],[x+.409*Math.cos(a),.97+.409*Math.sin(a),z],.052,5)
    }
  }
  const p=(x,r)=>[x,1.565+.073*x,0,r]
  chain(w,0x5e5746,.284,[p(-1.729,.147),p(-1.562,.393),p(-.57,.356),p(.593,.309),p(1.159,.318)],14)
  for(const x of [-1.48,-1.01,-.517,.554,1.011]){
    const r=.394-.026*x
    chain(w,highlight,r,[p(x-.039,r),p(x+.027,r)],13)
  }
  const a=w.point(1.155,1.653,0)
  const face=new Wall(w.batch,a[0],a[2],w.angle-Math.PI/2)
  face.ring(highlight,0,a[1],0,.356,.24,16)
  face.ring(0x291e1a,0,a[1],-.007,.249,0,16)
  for(const [x,z,y] of [[1.89,-.224,.773],[1.89,.224,.773],[1.53,0,.773],[1.805,0,1.159]])
    oval(w,0x343737,x,y,z,.242,.241,.242,detail?9:6)
}
function monuments(batch,detail){
  for(const [id,p] of Object.entries(galleryMonuments)){
    const w=new Wall(batch,p.x,p.z,p.angle)
    if(id==='governor'){
      pedestal(w)
      rider(w,detail)
    }else if(id==='leonid')bishop(w,detail)
    else gun(w,detail)
  }
}
export function civicSculpture(batch){monuments(batch,true)}
civicSculpture.bronze=true
export function farSculpture(batch){
  for(const [id,p] of Object.entries(galleryMonuments)){
    const w=new Wall(batch,p.x,p.z,p.angle)
    if(id==='governor'){
      w.box(rose,0,.225,0,6.214,.453,3.713)
      w.box(brown,.177,1.942,0,4.823,3.294,2.38)
      oval(w,bronze,0,5.686,0,1.545,.697,.589,6)
      w.bar(coat,[.77,5.523,0],[1.257,7.049,0],.402,5)
      w.bar(coat,[1.145,7.077,0],[1.793,6.599,0],.241,5)
      w.bar(bronze,[-1.126,5.624,0],[-2.228,4.745,0],.164,4)
      w.cylinder(coat,-.109,5.965,0,.452,1.013,.292,6)
      w.cylinder(bronze,0,6.883,0,.183,.635,.174,6)
      for(const k of [-1,1]){
        w.bar(bronze,[-.924,5.561,k*.338],[-1.35,3.547,k*.338],.167,4)
        w.bar(bronze,[.901,5.695,k*.317],[2.074,k>0?3.553:4.83,k*.317],.148,4)
      }
    }else if(id==='leonid'){
      w.cylinder(0x73645b,0,0,0,.946,1.447,.741,7)
      w.cylinder(patina,0,1.445,0,.533,2.666,.434,6)
      w.cylinder(bronze,0,3.982,0,.239,.748,.17,6)
    }else{
      w.box(brown,0,.419,0,4.091,.845,1.741)
      w.bar(bronze,[-1.701,1.488,0],[1.177,1.661,0],.354,6)
    }
  }
}
