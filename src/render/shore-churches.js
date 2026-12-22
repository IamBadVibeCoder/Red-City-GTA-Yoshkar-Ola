import {Wall,stone,ivory,turn,radial,lathe} from './masonry.js'
import {litLandmark} from './lit-landmark.js'
import {resurrection,trinity,belfry,westPortal,bellPortal,tints} from '../geo/shore-churches.js'
import {edge} from '../geo/blocks.js'
import {vault} from './gate.js'

const {red,white}=tints
const copper=0x337047,slate=0x294938,shadow=0x4c433c,glass=0x374051,iron=0x262525
const metal=0x987139,brass=0xe8a843,cream=0xe6d6c6,granite=0x877466,clay=0x9e422c
const pi=Math.PI
const wall=(b,f)=>new Wall(b,f.x,f.z,f.angle)
function ring(b,c,x,z,y,r,t=.199,angle=0,n=8){
  b.cylinder(c,x,y,z,r,t,r,n,angle+pi/n)
}
function gable(f,c,x,y,d,w,h){
  const u=w*.5,tip=f.point(x,y+h,d)
  f.batch.quad(c,f.point(x-u,y,d),f.point(x+u,y,d),tip,tip)
}
// A longitude profile with baked gold highlights. Keep the very same
// outline in the eight-sided skyline mesh and the higher-detail shell.
function onion(b,x,z,y,r,angle,near){
  const f=new Wall(b,x,z,angle),n=near?16:8
  const bands=near?[[0,.698],[.137,.911],[.46,1.016],[.762,.962],[1.046,.699],[1.387,.25],[1.683,.072]]:
    [[0,.733],[.469,1],[.89,.811],[1.353,.256],[1.682,.047]]
  const hue=[0x9f6828,0xd18c2d,0xf3b84d,0xffdb72,0xffedb5,0xf7cb6d,0xe29d3e,0xb57731]
  const at=(k,H,R)=>f.point(Math.cos(k*turn/n)*r*R,y+r*H,Math.sin(k*turn/n)*r*R)
  for(let k=0;k<n;k++){
    for(let i=1;i<bands.length;i++){
      const a=bands[i-1],d=bands[i]
      b.quad(hue[(k+Math.floor(i*.477))%8],at(k+1,...a),at(k,...a),at(k,...d),at(k+1,...d),undefined,i===1?.37:.815)
    }
  }
  f.cylinder(metal,0,y-r*.113,0,r*.816,r*.142,r*.839,n)
  f.box(brass,0,y+2.343*r,0,r*.068,r*1.632,r*.074)
  f.box(brass,0,y+2.638*r,0,r*.877,r*.061,r*.074)
  if(near){
    f.box(brass,0,y+2.977*r,0,r*.426,r*.048,r*.07)
    f.bar(metal,[-r*.29,y+2.329*r,0],[r*.29,y+2.12*r,0],.035*r,4)
    f.cylinder(brass,0,y+r*1.64,0,r*.113,.158*r,.082*r,6)
  }
}
function dome(b,x,z,r,y,h,angle,near,n=8){
  const f=new Wall(b,x,z,angle+pi/n)
  lathe(f,copper,0,y,0,[[0,r],[h*.269,r*.929],[h*.731,r*.658],[h,r*.243]],n)
  if(!near)return
  for(let j=0;j<n;j++){
    const a=turn*j/n
    const p=(u,v)=>f.point(Math.cos(a)*r*u,y+h*v,Math.sin(a)*r*u)
    const points=[p(1,0),p(.929,.269),p(.658,.731),p(.243,1)]
    for(let i=0;i<3;i++){
      const t=points[i],k=points[i+1]
      b.quad(0x356042,t,[t[0],t[1]+.067,t[2]],[k[0],k[1]+.067,k[2]],k)
    }
  }
}
function bay(w,x,y,d,width,h,near,frame=ivory,tint=glass){
  if(!near){
    w.rect(frame,x,y+h*.491,d,width,h*.968)
    w.rect(tint,x,y+h*.472,d+.089,width*.726,h*.801)
    return
  }
  const r=Math.min(width*.486,h*.443)
  w.arch(frame,x,y,d,width,h,r,5)
  w.arch(tint,x,y+.122,d+.047,width*.731,h-.294,r*.739,5)
  w.rect(frame,x,y+h*.456,d+.063,.053,h*.788)
  for(const z of [.391,.719])w.rect(frame,x,y+h*z,d+.066,width*.7,.056)
  w.rect(frame,x,y-.038,d+.078,width+.194,.116)
}
function drum(b,x,z,y,h,r,angle,near,tone,n,small=false){
  const rot=angle+pi/n,s=r*Math.cos(pi/n)
  b.cylinder(tone,x,y,z,r,h,r,n,rot)
  ring(b,cream,x,z,y,r*1.078,.119,angle,n)
  ring(b,ivory,x,z,y+h-.172,r*1.107,.197,angle,n)
  radial(b,x,z,s,n,angle,(v,j)=>{
    if(!near&&small&&j%2)return
    const pitch=r*Math.sin(pi/n)*2
    bay(v,0,y+h*.146,.049,pitch*.68,h*.691,near&&!small,tone===white?cream:ivory)
    if(near&&!small)v.rect(cream,pitch*.442,y+h*.469,.083,pitch*.137,h*.849)
  })
}
function door(b,e,near,bright){
  const w=new Wall(b,e.x,e.z,Math.atan2(-e.nx,e.nz))
  w.arch(cream,0,.065,.121,2.822,3.911,1.164,7)
  w.arch(0x5e3d2c,0,.022,.171,2.373,3.579,.949,7)
  w.arch(glass,0,2.398,.211,1.846,.953,.884,7)
  w.rect(iron,0,1.284,.207,2.211,2.588)
  for(const k of [-1,1]){
    w.rect(0x885940,k*.519,1.299,.226,.986,2.504)
    if(!near)continue
    for(const [y,h] of [[.441,.554],[1.392,.987],[2.256,.349]]){
      w.rect(0x4d3025,k*.519,y,.241,.782,h)
      w.rect(0x76462c,k*.519,y,.263,.69,h-.084)
    }
    w.box(brass,k*.159,1.131,.326,.047,.438,.057)
    w.box(bright,k*1.419,1.452,.171,.236,2.848,.341)
    w.box(stone,k*1.419,2.846,.166,.35,.187,.439)
  }
  w.box(granite,0,.048,.215,2.715,.091,.528)
  if(near){
    w.box(0x49352c,1.813,1.733,.119,.497,.381,.142)
    w.rect(0xb7924c,1.813,1.733,.203,.454,.346)
    for(let i=0;i<4;i++)w.rect(0x664c2e,1.812,1.809-.045*i,.217,.354,.012)
  }
}
function body(b,site,H,tone,near){
  const redWall=tone===red
  b.horizontal(slate,site,H)
  const {p,entry}=site
  for(let i=0;i<p.length/2;i++){
    const e=edge(p,i),w=new Wall(b,e.x,e.z,e.angle),u=e.length*.5,L=e.length
    const dark=redWall?0x8c5341:0x9a9587
    b.quad(tone,w.point(0,0),w.point(L,0),w.point(L,H),w.point(0,H),undefined,.642)
    if(L<.657)continue
    w.rect(dark,u,.364,.02,L+.007,.739)
    w.rect(cream,u,H-.347,.026,L,.381)
    w.rect(ivory,u,H-.111,.056,L+.117,.155)
    if(near)w.rect(cream,u,.853,.031,L,.237)
    const apse=redWall?i>=13&&i<25:i>=2&&i<8
    if(apse&&redWall&&i%2===0)continue
    if(!apse&&L<1.938)continue
    const n=apse?1:Math.max(1,Math.round(L/(redWall?3.29:3.102)))
    const width=Math.min(1.882,apse&&redWall?L*1.159:L/n*.653)
    const ornate=near&&(L>2.116||apse)
    for(let j=0;j<n;j++){
      const x=apse&&redWall?.031:(j+.5)*L/n
      const pt=e.point(x)
      const access=Math.hypot(entry.x-pt.x,entry.z-pt.z)<2.477
      if(!access)bay(w,x,1.27,.063,width,redWall?2.894:3.416,ornate,redWall?ivory:cream)
      if(!redWall&&near&&!access){
        w.ring(0xaca89e,x,3.694,.079,width*.482,width*.411,6,0,pi)
        w.rect(white,x,3.618,.163,width+.102,.118)
      }
      if(redWall){
        bay(w,x,5.511,.067,width,3.591,ornate)
        if(near)gable(w,stone,x,9.034,.095,width+.441,.421)
      }
      if((!near||L<2.25)&&!apse)continue
      const a=apse?x+L*.501:(j+.033)*L/n
      w.rect(cream,a,H*.512,.057,.168,H*.907)
      if(near)w.rect(ivory,a,H*.511,.069,.086,H*.904)
    }
    if(redWall)w.rect(cream,u,4.855,.128,L+.11,.259)
    if(near&&L>1.977){
      w.box(cream,u,H-.125,.078,L+.214,.219,.268)
      w.box(ivory,u,1.009,.068,L+.038,.112,.156)
      for(let j=0;j<Math.ceil(L/.746);j++)w.rect(cream,(j+.46)*L/Math.ceil(L/.746),H-.641,.047,.203,.163)
    }
  }
  door(b,entry,near,redWall?ivory:white)
}
function redMain(b,near){
  const f=resurrection,a=f.angle,{x,z}=f.at(6.412,.067),A=a+pi/8
  b.box(red,x,11.46,z,14.189,2.108,14.716,a)
  b.box(ivory,x,12.432,z,14.384,.281,14.919,a)
  b.cylinder(red,x,12.493,z,7.303,8.678,7.303,8,A)
  for(const [y,r,h,c] of [[12.57,7.432,.263,stone],[18.467,7.404,.281,cream],[19.025,7.431,.138,ivory],
    [20.54,7.584,.292,stone],[20.86,7.779,.302,ivory]])ring(b,c,x,z,y,r,h,a)
  radial(b,x,z,6.759,8,a,(w,i)=>{
    const pitch=5.61
    bay(w,0,13.053,.052,2.209,5.112,near)
    for(const k of [-1,1]){
      w.rect(ivory,k*1.927,15.546,.067,.201,5.542)
      if(near){
        w.box(cream,k*2.293,15.536,.113,.238,5.586,.24)
        w.box(cream,k*2.069,18.182,.126,1.049,.239,.361)
        w.rect(ivory,k*.414,15.341,.14,.037,4.139)
        for(let l=0;l<5;l++)w.rect(ivory,k*.365,13.679+.591*l,.154,.745,.049)
      }
    }
    if(!(i%2)){
      gable(w,cream,0,19.196,.069,pitch,1.199)
      gable(w,clay,0,19.287,.107,pitch*.797,.879)
      if(near)gable(w,ivory,0,19.371,.119,pitch*.614,.591)
    }
    if(!near)return
    for(let j=-5;j<=5;j++)w.rect(cream,j*.488,20.296,.074,.186,.266)
  })
  dome(b,x,z,7.558,21.142,3.674,a,near)
  radial(b,x,z,6.781,4,a,w=>{
    w.box(cream,0,22.058,-.553,2.185,1.884,1.444)
    gable(w,ivory,0,22.955,.218,2.763,.671)
    w.ring(white,0,22.093,.204,.871,0,near?10:6)
    w.ring(glass,0,22.085,.223,.702,0,near?10:6)
    if(near)for(const j of [-.374,0,.374]){
      w.rect(white,j,22.093,.249,.048,1.289)
      w.rect(white,0,22.093+j,.251,1.256,.047)
    }
  })
  drum(b,x,z,24.731,3.008,1.859,a,near,red,8)
  onion(b,x,z,27.792,2.113,a,near)
  const q=f.at(16.237,.103)
  dome(b,q.x,q.z,5.948,10.367,3.219,a,near,12)
  drum(b,q.x,q.z,13.531,1.898,.874,a,near,red,8,true)
  onion(b,q.x,q.z,15.429,.984,a,near)
  const w=wall(b,f)
  for(const s of [-1,1]){
    const D=s>0?12.629:-12.398
    const v=f.at(6.375,D),g=new Wall(b,v.x,v.z,s>0?a:a+pi)
    gable(g,white,0,10.279,.044,5.224,1.579)
    gable(g,red,0,10.359,.085,4.571,1.339)
    g.ring(ivory,0,10.848,.106,.337,0,8)
    g.ring(glass,0,10.85,.137,.231,0,8)
    const P=w.point(6.368,11.973,D)
    for(const k of [-1,1])w.batch.quad(copper,w.point(6.368+2.717*k,10.373,D),P,w.point(6.368,11.973,s*7.363),w.point(6.368+2.717*k,10.373,s*7.363))
  }
}
function redBell(b,near){
  const f=resurrection,{x,z}=f.at(-14.654,.376),a=f.angle
  b.box(red,x,12.34,z,7.849,4.547,8.842,a)
  radial(b,x,z,3.926,4,a,w=>{
    for(const k of [-1,1]){
      w.box(cream,k*3.377,12.562,.277,.493,4.661,.549)
      bay(w,k*1.463,10.654,.518,1.816,3.504,near)
    }
  })
  b.box(cream,x,14.694,z,8.319,.389,9.091,a)
  for(const [y,h,r] of [[14.643,6.514,3.767],[21.158,3.784,3.164],[24.914,3.319,1.913]]){
    drum(b,x,z,y,h,r,a,near,red,8)
    ring(b,copper,x,z,y+h-.024,r+.267,.203,a)
  }
  onion(b,x,z,28.281,1.427,a,near)
}
function westGate(b,near){
  const w=wall(b,westPortal.frame),r=westPortal.r,H=6
  for(const k of [-1,1]){
    w.box(red,1.422*k,H*.5,0,.563,H,3.11)
    w.box(rock,1.422*k,.264,0,.574,.537,3.119)
    const p=westPortal.frame.at(0,k*1.559)
    const s=new Wall(b,p.x,p.z,westPortal.frame.angle+(k>0?0:pi))
    s.ring(cream,0,westPortal.sill,.064,r+.214,r,near?12:5,0,pi)
    for(const j of [-1,1])s.rect(cream,(r+.096)*j,westPortal.sill*.5,.056,.182,westPortal.sill)
    if(near)for(let i=-1;i<=1;i++)s.bay(i*.943,4.274,.026,.577,1.112)
  }
  vault(w,0,r,westPortal.sill,0,1.555,H,red,clay,near?11:5)
  w.box(brickCap,0,6.049,0,3.682,.249,3.471)
  w.batch.cylinder(copper,w.x,6.151,w.z,2.711,3.882,0,4,w.angle+pi*.25)
  const e=new Wall(b,822.846,-349.597,0)
  e.box(red,0,3.007,0,6.309,6.014,6.916)
  e.box(clay,0,5.938,0,6.535,.197,7.159)
  e.batch.cylinder(copper,e.x,6.039,e.z,5.232,3.979,0,4,pi*.25)
  radial(b,e.x,e.z,3.397,4,0,w=>{
    for(const k of [-1,1])w.rect(clay,k*1.674,3.547,.084,.093,1.438)
    if(near)for(let i=-5;i<=5;i++)w.rect(clay,.543*i,5.714,.191,.171,.313)
  })
}
const rock=0x794c41,brickCap=0xbd653c
export function resurrectionChurch(b,w){
  body(b,w.sites.resurrection,10.408,red,true)
  redMain(b,true)
  redBell(b,true)
  westGate(b,true)
}
export function farResurrection(b,w,group){
  body(b,w.sites.resurrection,10.408,red,false)
  redMain(b,false)
  redBell(b,false)
  westGate(b,false)
  if(group)return resurrectionChurch.lights(group)
}

function whiteNave(b,near){
  const f=trinity,rot=f.angle,p=wall(b,f),C=7.372,Y=15.9
  const rim=0xc6cab9
  // The octagonal bells stand over their own footway. The longitudinal
  // wing and the high square nave have separate cornices and roofs.
  p.box(white,-7.707,10.223,-.043,15.945,5.275,13.469)
  p.box(white,C,11.601,-.025,14.528,8.617,13.558)
  p.box(cream,C,Y-.387,-.024,14.762,.563,13.901)
  p.box(rim,C,Y-.117,-.024,15.157,.266,14.178)
  for(const k of [-1,1]){
    const a=rot+(k===1?0:pi)
    const v=f.at(-7.71,k*6.777-.042),s=new Wall(b,v.x,v.z,a)
    s.box(cream,0,12.681,.018,16.046,.224,.341)
    for(let i=-2;i<=2;i++)bay(s,2.978*i,8.459,.056,1.52,3.396,near,cream)
    const q=f.at(C,k*6.796-.025),w=new Wall(b,q.x,q.z,a)
    for(const i of [-5.713,-1.933,0,1.933,5.713]){
      bay(w,i,8.616,.128,1.44,4.994,near,cream)
      if(!near)continue
      w.ring(rim,i,12.767,.239,.767,.703,8,0,pi)
      w.box(copper,i,8.572,.201,1.586,.124,.373)
      w.rect(white,i,11.123,.268,.044,4.194)
    }
    for(const i of [-6.953,-4.267,-3.547,3.547,4.267,6.953]){
      w.box(rim,i,8.276,.053,.491,14.298,.287)
      w.box(white,i,8.319,.148,.326,14.375,.341)
      if(near){
        w.box(cream,i,8.301,.178,.628,.306,.411)
        w.box(white,i,14.989,.246,.766,.282,.543)
      }
    }
    w.rect(rim,0,7.919,.174,14.684,.293)
    w.box(copper,0,8.091,.262,14.719,.133,.436)
    w.box(white,0,14.849,.168,14.721,.162,.425)
    w.box(rim,0,15.458,.211,14.979,.219,.443)
    // Blind lunettes over the central row and corner pilasters.
    for(const j of [-1,0,1]){
      const x=j*5.456,R=j?1.451:3.379,base=15.648
      w.ring(copper,x,base,.036,R+.195,0,near?10:6,0,pi)
      w.ring(white,x,base,.104,R+.056,0,near?10:6,0,pi)
      w.ring(rim,x,base,.142,R-.132,R-.216,near?10:6,0,pi)
      if(!near)continue
      if(!j){
        w.ring(0x9d7642,x,base,.162,R-.378,0,11,0,pi)
        w.ring(0x496b8c,x,base,.182,R-.573,0,12,0,pi)
        // The small coloured tesserae merely suggest a mosaic at distance.
        for(let l=-4;l<=4;l++){
          const h=1.583-Math.abs(l)*.244
          w.rect([0x942d25,0xbb702c,0x1e4758][(l+6)%3],l*.538,base+h*.5,.204,.494,h)
          w.ring(brass,l*.538,base+h+.129,.234,.231,.144,8)
        }
      }else w.ring(brass,x,base+.486,.193,.426,.321,9)
    }
    const l=p.point(-15.879,12.792,k*6.96),r=p.point(.326,12.792,k*6.96)
    const d=p.point(-15.879,15.618,0),e=p.point(.326,15.618,0)
    b.quad(copper,l,r,e,d)
    b.quad(white,l,d,p.point(-15.879,12.792,0),p.point(-15.879,12.792,0))
    p.box(slate,-7.813,12.826,k*6.924,16.206,.165,.22)
  }
  const main=f.at(C,-.029)
  dome(b,main.x,main.z,6.886,Y-.079,3.826,rot,near,12)
  drum(b,main.x,main.z,19.572,3.205,1.832,rot,near,white,8)
  onion(b,main.x,main.z,22.764,2.129,rot,near)
  for(const i of [-1,1])for(const j of [-1,1]){
    const {x,z}=f.at(C+i*5.167,j*4.991)
    ring(b,copper,x,z,15.872,1.627,.369,rot,8)
    drum(b,x,z,16.243,2.943,1.283,rot,near,white,8,true)
    onion(b,x,z,19.166,1.489,rot,near)
  }
  const {x,z}=f.at(21.442,.037)
  dome(b,x,z,5.902,7.513,2.936,rot,near,12)
  ring(b,white,x,z,10.355,.617,.594,rot)
  onion(b,x,z,10.962,.738,rot,near)
  p.box(white,17.392,9.785,-.054,5.848,4.418,13.526)
  for(const k of [-1,1]){
    const q=f.at(17.392,6.777*k-.054),w=new Wall(b,q.x,q.z,rot+(k===1?0:pi))
    for(const i of [-1,1])bay(w,i*1.291,8.053,.043,1.24,2.832,near,cream)
    p.batch.quad(copper,p.point(14.448,11.982,k*6.946),p.point(20.441,11.982,k*6.946),p.point(20.441,13.896,0),p.point(14.448,13.896,0))
    p.box(copper,17.394,12.011,k*6.829,6.156,.136,.343)
  }
  const E=f.at(20.417,0),g=new Wall(b,E.x,E.z,rot-pi*.5)
  gable(g,white,0,11.945,0,13.797,2.024)
  for(const i of [-1,0,1])bay(g,2.012*i,8.139,.037,1.133,3.833,near,cream)
}
function whiteBell(b,near){
  const {x,z,angle:a}=belfry,r=bellPortal.r,sill=bellPortal.sill,A=a+pi/8
  const f=wall(b,bellPortal.frame),d=3.459
  for(const k of [-1,1]){
    const w=2.431
    f.box(white,k*(r+w*.5),4.286,0,w,8.581,2*d)
    f.box(cream,k*(r+w*.5),.649,0,w+.022,1.327,2*d+.112)
    const q=bellPortal.frame.at(0,k*(d+.034)),v=new Wall(b,q.x,q.z,bellPortal.frame.angle+(k>0?0:pi))
    v.ring(cream,0,sill,.049,r+.256,r,near?11:6,0,pi)
    for(const j of [-1,1]){
      v.rect(cream,j*(r+.138),sill*.5,.041,.242,sill)
      v.bay(j*2.381,1.881,.048,1.171,2.634,cream)
    }
    v.box(slate,0,4.889,.109,7.061,.132,.271)
    for(const j of [-1,0,1])bay(v,j*1.918,5.513,.091,1.229,2.361,near,cream)
  }
  vault(f,0,r,sill,0,d,8.581,white,0xc0b29d,near?11:5)
  b.box(cream,x,8.503,z,7.324,.313,7.352,a)
  b.box(copper,x,8.727,z,7.591,.176,7.519,a)
  drum(b,x,z,8.748,4.239,3.779,a,near,white,8)
  ring(b,cream,x,z,13.037,4.058,.362,a)
  ring(b,white,x,z,13.392,4.259,.262,a)
  b.cylinder(shadow,x,13.503,z,1.31,5.729,1.31,8,A)
  radial(b,x,z,3.396,8,a,w=>{
    w.box(cream,-1.4,16.988,-.115,.763,6.684,.758)
    w.box(white,-1.398,17.342,.133,.579,5.592,.475)
    w.box(cream,-1.389,18.909,.157,.858,.219,.673)
    vault(w,0,1.073,18.841,-.03,.333,20.592,white,cream,near?7:4)
    w.ring(cream,0,18.873,.391,1.376,1.103,near?7:5,0,pi)
    if(near){
      w.cylinder(0x66523a,0,17.573,-.998,.479,.812,.251,7)
      w.cylinder(0x39312d,0,18.359,-.997,.048,.908,.047,5)
      w.rect(iron,0,14.494,.052,2.163,.086)
      for(let j=-4;j<=4;j++)w.rect(iron,.216*j,14.024,.059,.028,.893)
    }
    w.ring(white,0,20.254,.075,1.369,0,near?8:4,0,pi,1.165)
    w.ring(cream,0,20.254,.146,1.227,1.05,near?8:4,0,pi,1.163)
  })
  b.cylinder(slate,x,20.492,z,3.94,8.084,.58,8,A)
  for(const [h,r] of [[22.021,3.048],[24.137,2.215],[26.194,1.493]]){
    radial(b,x,z,r,8,a,w=>{
      w.box(white,0,h+.574,-.184,.71,1.144,.746)
      w.rect(glass,0,h+.549,.214,.382,.784)
      gable(w,cream,0,h+1.105,.223,.812,.383)
    })
  }
  ring(b,white,x,z,28.383,.812,1.243,a)
  onion(b,x,z,29.683,1.073,a,near)
}
export function trinityChurch(b,w){
  body(b,w.sites.trinity,7.633,white,true)
  whiteNave(b,true)
  whiteBell(b,true)
}
export function farTrinity(b,w,group){
  body(b,w.sites.trinity,7.633,white,false)
  whiteNave(b,false)
  whiteBell(b,false)
  if(group)return trinityChurch.lights(group)
}
resurrectionChurch.lights=group=>litLandmark(group,b=>{
  const {x,z}=resurrection.at(6.412,.067)
  radial(b,x,z,6.819,8,resurrection.angle,(w,i)=>{
    w.arch(i%2?0xa26838:0xdc9259,0,13.249,.137,1.542,4.718)
    w.rect(0xe4ac76,0,20.872,.412,5.884,.123)
    for(const k of [-1,1])w.rect(0xdda174,1.964*k,15.594,.181,.164,5.319)
  })
})
trinityChurch.lights=group=>litLandmark(group,b=>{
  const f=trinity
  for(const k of [-1,1]){
    const p=f.at(7.372,k*6.796-.025),w=new Wall(b,p.x,p.z,f.angle+(k>0?0:pi))
    for(const i of [-5.713,-1.933,0,1.933,5.713])w.arch(0xba864f,i,8.879,.287,1.02,4.486)
    w.rect(0xc69b69,0,15.418,.487,15,.171)
  }
  radial(b,belfry.x,belfry.z,3.517,8,belfry.angle,w=>{
    for(const k of [-1,1])w.rect(0xc7ad83,k*1.327,16.973,.391,.181,5.906)
  })
})
export function templeCourt(g,b){
  const p=g.use('paving')
  const stripe=(f,u,d,x,z,width,y)=>{
    const a=f.at(u,d),c=f.at(x,z)
    p.strip(0xe8cdb5,a.x,a.z,c.x,c.z,width,y,3.177,.234)
  }
  if(b.shoreTemple==='resurrection'){
    stripe(resurrection,-1.718,6.134,-1.718,15.557,3.833,-.019)
    stripe(resurrection,-24.68,6.851,-1.695,8.231,3.864,-.016)
    stripe(westPortal.frame,0,-3.19,0,3.193,2.167,-.012)
  }else if(b.shoreTemple==='trinity'){
    stripe(trinity,-4.128,-8.302,17.022,-8.486,3.517,-.017)
    stripe(bellPortal.frame,0,-5.184,0,5.168,2.219,-.018)
  }
}
