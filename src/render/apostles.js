import {Wall,stone,ivory,dark,green,turn,spire,radial,lathe} from './masonry.js'
import {gallery,turret,shutters,ballroom} from '../geo/clock.js'
import {vault} from './gate.js'
import {procession} from './procession.js'

const brick=0xd86741,shadow=0xa1432b,sand=0xf0b77d,clay=0xe3aa73,cream=0xffeed9,
  grey=0xc9bbab,sill=0xceb598,pane=0x302a2b,brown=0x56352a
const quarter=Math.PI/2

// The large rear part from OSM continues to the north and west of the clock.
// Move only the return behind the gallery so the two new openings stay clear.
export function behindGallery(part){
  if(part.p[4]!==1005.6||part.p[46]!==1025.4)return part
  const p=new Wall(null,gallery.x,gallery.z,gallery.angle).point(-10.74,0,-4.88)
  return {...part,p:[...part.p.slice(0,6),p[0],p[2],...part.p.slice(46)]}
}

function narrow(w,x,y,d,width,h){
  const r=width*.5
  w.box(0x7d4631,x,y+h*.347,d-.021,width*.742,h*.674,.112)
  w.arch(0x4c3021,x,y,d+.02,width*.778,h-.09)
  w.arch(pane,x,y+.017,d+.045,width*.561,h-.205)
  w.rect(0x56545a,x-.048,y+h*.473,d+.064,width*.381,h*.552)
  w.ring(cream,x,y+h-r,d+.065,r+.069,r-.149,8,0,Math.PI)
  w.rect(0x493733,x,y+h*.49,d+.084,width*.595,.045)
  w.box(cream,x,y+.04,d+.075,width*.809,.158,.237)
}
function belt(w,y,d,len){
  w.box(sill,0,y-.078,d,len,.124,.333)
  w.box(cream,0,y,d+.012,len+.126,.093,.427)
  w.box(clay,0,y+.115,d-.017,len,.132,.368)
}
function bolsters(w,y,d,width,n){
  for(let j=0;j<n;j++){
    const u=((j+.5)/n-.5)*width
    w.batch.quad(0xe4ccab,w.point(u-.076,y,d),w.point(u+.076,y,d),
      w.point(u+.076,y-.307,d-.131),w.point(u-.076,y-.307,d-.131))
    w.rect(0xb67549,u,y-.342,d-.139,.161,.114)
  }
}
function glassBay(w,u,y,d,width,h,c=ivory){
  const R=width*.5
  w.arch(c,u,y,d,width,h)
  w.arch(0x5b4534,u,y+.057,d+.019,width-.212,h-.169)
  w.arch(0x271f1a,u,y+.087,d+.031,width-.292,h-.231)
  w.arch(0x4b4945,u,y+.125,d+.039,width-.381,h-.323,R-.19,7)
  const h1=h-R
  w.rect(0x201e1b,u,y+h1,d+.064,width-.27,.061)
  w.rect(0x181a1b,u,y+h1*.44,d+.064,width-.26,.051)
  w.rect(0x63544a,u-R*.57,y+h1*.7,d+.048,.023,h1*1.17)
  w.box(c,u,y,d+.048,width+.086,.137,.182)
}
function pinnacle(w,x,z,base,r,height,twist){
  lathe(w,clay,x,base,z,[[0,.045],[r*.452,r*.421],[r*1.249,r*.865],[r*1.407,r]],8)
  const y=base+r*1.403,H=height-r*1.403
  w.cylinder(brick,x,y,z,r*.953,H*.757,r*.97)
  if(twist){
    for(let i=0;i<8;i++){
      const point=(k,t)=>w.point(x+Math.cos(turn*k/8)*r*.975,y+H*(k*.024+t),z+Math.sin(turn*k/8)*r*.975)
      const j=i
      for(const m of [.021,.249,.477])w.batch.quad(sand,point(j,m),point(j+1,m),point(j+1,m+.085),point(j,m+.085))
    }
  }else{
    for(const k of [.116,.404,.623])w.cylinder(sand,x,y+k*H,z,r*.98,H*.086,r*.98,8)
    for(const k of [-1,1])w.box(sand,x+k*r*.446,y+H*.389,z+r*.834,r*.145,H*.608,r*.15)
  }
  w.cylinder(clay,x,y+H*.705,z,r,H*.089,r*1.189)
  w.cylinder(sand,x,y+H*.792,z,r*1.185,H*.106,r*1.314)
  w.cylinder(ivory,x,y+H*.89,z,r*1.338,H*.064,r*1.339)
  w.cylinder(green,x,y+H*.947,z,r*1.31,H*.107,.034)
  for(let j=0;j<7;j++){
    const a=turn*j/7
    w.box(cream,x+Math.cos(a)*r*1.24,y+H*.987,z+Math.sin(a)*r*1.24,r*.549,H*.094,r*.47)
  }
}
function tower(b,clock){
  const angle=Math.atan2(5,3.7),x=1006.2,z=-371.4
  b.box(brick,x,10.74,z,6.34,21.48,6.34,angle)
  radial(b,x,z,3.186,4,angle,(f,i)=>{
    const start=i===0?.34:9.636
    for(let y=start;y<18.54;y+=.707)f.rect(sand,0,y,0,6.347,.347)
    for(const y of [.48,3.455,6.435,9.412]){
      if(i!==0&&y<9)continue
      for(const u of [-1.52,0,1.52])narrow(f,u,y+u*.181,.031,1.058,2.074)
    }
    belt(f,18.436,.042,6.532)
    bolsters(f,18.276,.161,6.05,16)
    f.box(clay,0,19.997,.059,6.485,2.733,.196)
    for(const u of [-1.372,0,1.372]){
      glassBay(f,u,18.997,.179,1.332,2.108,sand)
      f.box(0x7a3419,u,18.918,.223,.384,.267,.441)
      f.rect(0x64371d,u,18.752,.323,.199,.204)
    }
    for(let j=-5;j<=5;j++){
      f.box(sand,j*.521,21.331,.174,.198,.457,.313)
      f.rect(shadow,j*.521+.259,21.348,.186,.296,.459)
    }
    f.crenels(0,21.846,.111,6.693,10,.315,ivory)
    belt(f,21.649,.171,6.645)
    pinnacle(f,-3.124,-.031,17.503,.356,5.291,true)
  })
  spire(b,x,21.845,z,4.521,1.303,angle+Math.PI/4,4,false)
  clock.ring(0x9c7951,0,15.6,.02,1.837,0,40)
  clock.ring(cream,0,15.6,.05,1.797,0,40)
  clock.ring(grey,0,15.6,.074,1.722,0,40)
}

function pointed(w,x,y,d,wid,h,center=false){
  const r=wid*.5
  w.rect(cream,x,y+h*.376,d,wid,h*.756)
  w.rect(pane,x,y+h*.367,d+.026,wid-.29,h*.524)
  w.rect(center?0x2e2119:0x55514f,x,y+h*.374,d+.048,wid-.443,h*.44)
  w.rect(0x37302a,x,y+h*.417,d+.056,wid-.363,.046)
  for(const k of [-1,1]){
    w.bar(ivory,[x+k*r,y+h*.747,d],[x,y+h*1.026,d],.122,4)
    w.batch.quad(0x6a4836,w.point(x-r*.83,y+h*.674,d+.027),w.point(x+r*.83,y+h*.674,d+.027),
      w.point(x,y+h*.959,d+.031),w.point(x,y+h*.959,d+.031))
  }
}
function arcade(f){
  // The mapped ground-floor glass door at u=-8.59 remains usable.
  f.box(brick,0,3.132,-.117,21.513,6.284,.336)
  for(let y=.315;y<6.17;y+=.711)f.rect(sand,0,y,.07,21.512,.348)
  for(const x of [-5.71,2.76]){
    for(const k of [-1,0,1]){
      const u=x+k*1.194
      glassBay(f,u,.47,.093,1.177,2.057)
      if(k)f.rect(0x30251d,u,1.22,.147,.036,1.394)
    }
  }
  for(const x of [-7.118,-5.69,-4.26,.738,2.153,3.57,5.005]){
    if(x===-5.69||x===3.57)pointed(f,x,3.725,.119,1.391,1.889)
    else if(x===.738)narrow(f,x,3.702,.106,1.073,1.594)
    else{
      f.rect(cream,x,4.448,.097,1.329,1.352)
      f.rect(pane,x,4.443,.126,.896,.926)
      f.rect(0x585457,x,4.443,.137,.767,.791)
      f.rect(0x211c12,x,4.442,.148,.87,.054)
    }
  }
  const mid=-2.033
  f.bay(mid,.041,.105,2.714,2.765,cream,0x563728,true)
  for(const k of [-1,1]){
    f.box(0x3e261c,mid+k*.476,1.266,.173,.929,2.423,.04)
    f.box(0x725440,mid+k*.492,1.357,.21,.813,1.626,.047)
    f.box(0x2b221f,mid+k*.465,1.419,.242,.679,1.391,.037)
    f.box(0xc79748,mid+k*.126,1.155,.259,.032,.272,.059)
  }
  for(const k of [-1,0,1])pointed(f,mid+k*1.151,3.286,.152,1.021,k===0?2.45:2.101,true)
  f.box(ivory,mid,3.151,.68,4.14,.239,1.38)
  f.box(cream,mid,3.799,1.293,4.102,.139,.264)
  for(let i=-6;i<=6;i++){
    const x=mid+i*.318
    f.cylinder(grey,x,3.246,1.268,.079,.173,.051,5)
    f.cylinder(cream,x,3.412,1.268,.052,.341,.085,5)
  }
  belt(f,3.086,.143,21.479)
  bolsters(f,3.011,.299,21.417,64)
}

function openFrame(w,r,depth){
  const spring=gallery.floor+1.437
  vault(w,0,r,spring,-depth/2,depth/2,9.475,brick,0x482519,12)
  w.ring(cream,0,spring,.023,r+.212,r,14,0,Math.PI)
  w.ring(0x854d27,0,spring,.047,r+.038,r-.011,14,0,Math.PI)
  for(const k of [-1,1]){
    w.rect(cream,k*(r+.099),gallery.floor+.726,.034,.199,1.456)
    w.rect(brown,k*(r+.014),gallery.floor+.726,.054,.037,1.456)
    w.box(0x4c2b21,k*(r+.029),gallery.floor+.717,-.942,.07,1.474,1.875)
  }
  w.rect(0x1d1b19,0,7.916,-2.179,r*2.166,2.86)
  w.rect(0x312521,0,8.243,-2.131,r*1.726,1.971)
  w.box(0x24201d,0,gallery.floor-.088,-1.132,r*2.076,.164,2.452)
}
function stage(f){
  const [a,p]=shutters
  const depth=2.224
  for(const [l,r] of [[-10.857,a.u-a.r],[a.u+a.r,10.726]]){
    f.box(brick,(l+r)/2,7.958,a.d-depth*.5,r-l,3.043,depth)
  }
  for(const x of [-3.35,.034,3.431,6.83,9.936]){
    f.box(0x90472c,x,7.965,a.d+.029,.179,.987,.091)
    f.rect(0xe5ccae,x,7.949,a.d+.083,.123,.943)
  }
  const [x,,z]=f.point(a.u,0,a.d)
  openFrame(new Wall(f.batch,x,z,f.angle),a.r,depth)
  const [X,,Z]=f.point(p.u,0,p.d)
  openFrame(new Wall(f.batch,X,Z,f.angle+p.angle),p.r,depth)
  // Two limestone cornices, their copper caps and underside spotlights.
  for(const y of [6.399,9.552]){
    f.box(0x9f7756,1.324,y,-.624,24.38,.407,4.963)
    f.box(ivory,1.324,y-.128,1.809,24.432,.157,.206)
    f.box(0xdac5ac,1.324,y+.039,1.827,24.427,.184,.236)
    f.box(cream,1.324,y+.163,1.801,24.481,.097,.325)
    f.box(0x8c8077,1.324,y+.23,1.813,24.577,.044,.326)
    for(const u of [-8.42,-.297,4.683,10.21]){
      f.box(brown,u,y-.229,1.479,.097,.242,.113)
      f.box(0xa1866b,u,y-.384,1.479,.271,.123,.206)
      f.rect(cream,u,y-.389,1.589,.249,.097)
    }
  }
}

function turretWall(f){
  const {u,d,r}=turret
  const [x,,z]=f.point(u,0,d)
  const b=f.batch,exit=shutters[1],delta=Math.asin(exit.r/r)
  // Leave the arc between the two door jambs out of the brick cylinder.
  const A=exit.angle+delta,B=exit.angle-delta+turn
  const at=(a,y)=>f.point(u-Math.sin(a)*r,y,d+Math.cos(a)*r)
  for(let j=0;j<30;j++){
    const a=A+j*(B-A)/30,q=a+(B-A)/30
    b.quad(brick,at(a,6.346),at(q,6.346),at(q,9.528),at(a,9.528),undefined,.782)
  }
  b.cylinder(brick,x,.037,z,r+.039,6.319,r+.039,30)
  b.cylinder(brick,x,9.517,z,r,5.801,r,30)
  for(const y of [3.066,6.315,9.57,11.331,14.895]){
    const wide=y===6.315||y===9.57
    b.cylinder(grey,x,y-.129,z,r+.143,wide?.337:.197,r+.173,30)
    b.cylinder(cream,x,y+.064,z,r+.157,wide?.135:.065,r+.189,30)
  }
  radial(b,x,z,r+.067,9,f.angle-.273,(w,i)=>{
    if(i===0||i>4)for(const y of [.492,3.65,7.014])narrow(w,0,y,.004,1.147,2.13)
    glassBay(w,0,11.615,.023,1.693,2.341,sand)
    w.rect(0x312723,0,12.715,.103,.071,2.061)
    w.box(shadow,0,11.396,.042,.268,.252,.316)
  })
  b.cylinder(sand,x,14.711,z,r+.134,.647,r+.347,32)
  b.cylinder(sill,x,15.349,z,r+.328,.136,r+.42,32)
  b.cylinder(cream,x,15.477,z,r+.391,.149,r+.384,32)
  radial(b,x,z,r+.208,22,f.angle,w=>{
    w.arch(brick,0,14.311,0,.626,.743)
    w.box(cream,0,15.846,.155,.61,.504,.349)
  })
  spire(b,x,15.603,z,3.77,1.373,f.angle,12,false)
}

function roof(f){
  f.box(brick,1.103,10.028,-2.117,23.787,.647,4.292)
  const gable=x=>{
    f.box(brick,x,10.963,-.322,2.022,1.694,.843)
    f.box(sand,x,11.787,-.318,2.135,.268,.897)
    f.crenels(x,12.023,-.22,2.193,3,.261,cream)
    f.arch(dark,x,10.533,.127,.208,.893)
    f.box(sand,x,10.541,.121,.207,1.056,.096)
    for(const k of [-1,1]){
      f.arch(clay,x+.593*k,11.255,.151,.529,.527)
      f.arch(shadow,x+.593*k,11.238,.17,.361,.407)
    }
  }
  gable(-8.8)
  gable(-5.207)
  f.box(brick,-7.008,10.784,-.587,1.739,1.194,.88)
  f.crenels(-7.008,11.347,-.168,1.784,4,.223,sand)
  f.box(cream,-7.008,11.214,-.099,1.729,.121,.308)
  f.box(brick,9.106,10.466,-.533,2.912,1.237,.812)
  f.crenels(9.106,11.154,-.148,2.91,6,.265,cream)
  bolsters(new Wall(f.batch,f.point(9.106,0,.087)[0],f.point(9.106,0,.087)[2],f.angle),11,.041,2.873,7)
  for(const [x,k] of [[-8.8,-1],[-5.207,1]]){
    const a=f.point(x+k,11.87,-.264),b=f.point(x+k*2.514,10.28,-.264),c=f.point(x+k,10.28,-.264)
    f.batch.quad(brick,a,b,c,c)
    f.bar(sand,[x+k,11.93,-.271],[x+k*2.522,10.342,-.271],.087,4)
  }
  f.box(brick,2.41,11.193,-5.372,10.212,2.911,10.707)
  f.box(0xd28a57,2.41,10.628,-.023,10.237,.704,.587)
  f.box(sand,2.41,10.507,.251,10.312,.182,.123)
  f.box(sand,2.41,10.778,.257,10.336,.178,.124)
  f.box(cream,2.41,10.943,.299,10.424,.17,.217)
  for(let i=0;i<4;i++){
    const u=-1.195+i*2.413
    narrow(f,u,11.382,.085,.723,1.015)
    f.box(0xe29569,u,12.779,-.066,1.345,.733,.524)
    f.box(sand,u,13.164,-.062,1.477,.293,.577)
    f.box(cream,u,13.392,-.051,1.583,.188,.603)
    for(const k of [-1,1])f.box(cream,u+k*.461,13.543,-.051,.647,.269,.569)
    bolsters(new Wall(f.batch,f.point(u,0,.163)[0],f.point(u,0,.163)[2],f.angle),12.69,.062,1.33,4)
  }
  for(const x of [-2.274,7.181])for(const z of [-.092,-10.337])pinnacle(f,x,z,10.406,.635,3.696,false)
  for(const x of [-1.825,-.016,1.893,3.614,5.449,7.29]){
    f.box(sand,x,9.998,.137,1.265,.279,.124)
    f.box(clay,x,10.218,.123,.911,.211,.096)
  }
  const [x,,z]=f.point(2.427,0,-5.281)
  spire(f.batch,x,12.63,z,6.958,1.327,f.angle+Math.PI/4,4,false)
}

function chateau(batch){
  const w=new Wall(batch,ballroom.x,ballroom.z,ballroom.angle)
  const m=ballroom.u
  w.box(brick,11.816,4.632,-.298,23.652,9.297,.713)
  for(let y=1.362;y<9.337;y+=.724)w.rect(sand,11.816,y,.076,23.647,.349)
  w.box(0x875648,11.816,.547,.038,23.697,1.237,.186)
  w.box(grey,11.816,1.152,.049,23.769,.086,.221)
  w.box(cream,11.816,4.623,.122,23.718,.083,.237)
  w.box(sand,11.816,9.282,.104,23.749,.382,.364)
  w.crenels(11.816,9.441,.127,23.588,41,.37,cream)
  // Two round-headed windows in the shorter wing and three tall
  // three-light bays with a common central entrance on the ground floor.
  for(const u of [2.148,5.812])w.bay(u,5.321,.159,2.911,3.39,cream,0x293443,true)
  for(const i of [-1,0,1]){
    const x=m+i*4.912
    w.rect(brown,x,6.886,.151,3.133,3.996)
    w.rect(0x39464d,x,6.886,.171,3.004,3.897)
    for(const k of [-1,1])w.box(0x412e22,x+.497*k,6.884,.198,.071,3.927,.079)
    for(const y of [6.179,7.569])w.rect(0x372b24,x,y,.223,3.077,.087)
  }
  for(const u of [1.451,3.758,6.046,8.845,11.196,13.55,18.108,20.461,22.728]){
    w.rect(brown,u,2.958,.113,1.44,2.109)
    w.rect(0x393e3d,u,2.959,.146,1.302,1.994)
    w.rect(0x342824,u,2.944,.191,.064,1.977)
    for(const y of [2.437,3.575])w.rect(0x392c22,u,y,.192,1.396,.061)
  }
  for(const x of [7.825,23.334]){
    w.box(brick,x,9.487,.073,.796,1.138,.777)
    w.box(cream,x,10.053,.145,.97,.113,.956)
    w.crenels(x,10.048,.178,.951,3,.342,cream)
  }
  w.box(cream,m,9.991,.135,14.495,.521,.586)
  w.box(sand,m,10.303,.165,14.951,.177,.697)
  w.crenels(m,10.448,.097,14.896,31,.298)
}

export function apostles(batch,world,group,clocks){
  const dial=new Wall(batch,1003.75,-369.6,Math.atan2(5,3.7),.184)
  if(batch){
    const f=new Wall(batch,gallery.x,gallery.z,gallery.angle)
    tower(batch,dial)
    arcade(f)
    stage(f)
    turretWall(f)
    roof(f)
    chateau(batch)
  }
  const tick=clocks([[dial,0,15.6,.102,1.672]])
  const show=procession(group)
  return (minutes,seconds,player)=>{
    tick?.(minutes)
    show(minutes,player)
  }
}
