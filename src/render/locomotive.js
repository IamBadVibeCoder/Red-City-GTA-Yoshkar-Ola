// L-1843, the stationary exhibit in the Railway Workers' Garden. The boiler
// points towards local +u. All bearings share a single axle datum.
import {Wall,lathe,tube,turn} from './masonry.js'

const shell=0x202126,boiler=0x242830,iron=0x121419,mould=0x393e44,steel=0x898581
const red=0xb82620,hubs=0x9c211d,rim=0xf6e9d8,track=.903

function pedestal(w,s,detail){
  const h=s.len/2
  w.box(0x736e69,0,.287,0,s.len-.052,.542,s.width-.047)
  w.box(0xb9afa4,0,.582,0,s.len,.094,s.width)
  w.box(0x484441,0,.641,0,s.len-.187,.051,s.width-.194)
  // Half-round steps, with the risers and treads joined at every ring.
  let p=null
  for(const [r,y] of [[2.107,.018],[2.107,.192],[1.832,.192],[1.832,.347],[1.557,.347],
    [1.557,.506],[1.282,.506],[1.282,.625],[0,.625]]){
    const n=detail?16:6
    const a=Array.from({length:n+1},(_,i)=>w.point(h+Math.sin(Math.PI*i/n)*r,y,-Math.cos(Math.PI*i/n)*r))
    if(p)for(let i=0;i<n;++i)w.batch.quad(a[0][1]===p[0][1]?0xbdb7b3:0x9b9795,p[i],a[i],a[i+1],p[i+1])
    p=a
  }
  if(detail){
    for(let i=0;i<34;i++)w.box(0x443933,(i-16.5)*.711,.688,0,.235,.109,2.52)
    for(const k of [-1,1])for(let i=0;i<12;i++)
      w.rect(0x514b44,(i-5.5)*1.956,.282,k*(s.width*.5-.017),.016,.512)
  }
  for(const k of [-1,1]){
    w.box(iron,-.101,.817,k*.761,s.len-.626,.155,.09)
    w.box(steel,-.101,.894,k*.761,s.len-.642,.018,.104)
  }
}

function wheel(w,u,r,k,driver,detail){
  const y=track+r,z=.839*k,n=detail?(driver?16:10):6
  const col=driver?hubs:iron
  if(detail)w.bar(iron,[u,y,k*.686],[u,y,z],r,n)
  w.ring(col,u,y,z,r,0,n)
  if(!detail)return
  const plane=z+.012*k
  w.ring(driver?rim:mould,u,y,plane,r,.912*r,n)
  if(driver){
    // Cutouts in a disc driver and a raised crankpin boss.
    for(let i=0;i<8;i++){
      const a=i*turn/8
      w.ring(0x3e181b,u+.452*Math.cos(a),y+.452*Math.sin(a),z+.017*k,.098,0,6)
    }
    w.ring(0xc33220,u,y,z+.021*k,.179,0,8)
    w.ring(rim,u,y,z+.029*k,.103,0,8)
    w.bar(red,[u,y,z],[u+.238,y-.19,k*.964],.093,5)
  }else w.ring(steel,u,y,z+.023*k,.089,0,7)
}

function valveGear(w,k,detail){
  wheel(w,10.422,.45,k,false,detail)
  for(let i=0;i<5;i++)wheel(w,1.212+i*1.632,.75,k,true,detail)
  for(const u of [-10.884,-9.108,-4.41,-2.634])wheel(w,u,.449,k,false,detail)
  w.box(iron,-6.719,1.627,k*.941,8.886,.151,.118)
  w.box(0xae9c84,4.717,1.463,k*.99,6.732,.124,.091)
  w.box(boiler,9.663,1.94,k*.992,1.519,.833,.882)
  if(!detail)return
  for(let i=0;i<5;i++)w.ring(steel,1.45+i*1.632,1.463,k*1.054,.129,0,9)
  w.bar(0xa6a7a5,[4.741,1.468,k*1.109],[8.741,1.779,k*1.109],.071,5)
  w.bar(mould,[4.741,1.468,k*1.158],[5.121,2.154,k*1.158],.061,4)
  w.bar(steel,[5.121,2.154,k*1.158],[7.231,2.165,k*1.158],.049,4)
  w.bar(steel,[7.231,2.165,k*1.158],[7.754,2.789,k*1.134],.057,4)
  w.box(mould,8.711,1.771,k*1.138,1.724,.147,.106)
  w.bar(iron,[9.194,1.859,k*1.122],[10.61,1.859,k*1.122],.357,10)
  w.bar(0x302d2e,[9.309,2.229,k*1.112],[10.507,2.229,k*1.112],.197,8)
  for(const u of [-9.996,-3.522]){
    w.box(iron,u,1.438,k*.961,2.679,.144,.186)
    for(const i of [-1,1]){
      w.box(mould,u+i*.873,1.348,k*1.061,.312,.312,.114)
      for(const d of [-.11,0,.11])w.box(mould,u+d,1.448,k*1.104,.097,.244,.122)
    }
  }
}
function cab(w,k,g,detail){
  const [x,y,z]=w.point(-.642,3.208,k*1.593)
  g.sign('Л-1843',x,y,z,-k*w.sin,k*w.cos,1.251,.33,'#831c16')
  w.rect(0x6d8592,-.726,4.249,k*1.562,1.649,.886)
  if(!detail)return
  for(const u of [-1.57,-1.03,-.378,.103])w.box(shell,u,4.269,k*1.574,.052,1.012,.063)
  w.box(mould,-.737,3.742,k*1.578,1.923,.094,.084)
  w.rect(0x934626,-.642,3.208,k*1.576,1.316,.381)
  for(let i=0;i<4;i++)w.box(mould,-1.1,2.3-i*.304,k*1.533,.786,.057,.168)
  for(const u of [-1.5,-.707])w.bar(mould,[u,1.361,k*1.635],[u,2.598,k*1.635],.032)
}
function pilot(w,detail){
  const [x,,z]=w.point(10.941,0)
  const f=new Wall(w.batch,x,z,w.angle-Math.PI/2)
  f.ring(iron,0,3.944,.015,1.147,0,detail?18:10)
  f.ring(mould,0,3.944,.062,1.021,.975,detail?18:10)
  f.ring(shell,0,3.944,.089,.942,0,detail?18:10)
  const p=f.point(0,3.921,.268)
  const ray=i=>{
    const a=turn*i/10,r=i%2?.198:.512
    return f.point(r*Math.sin(a),3.921+r*Math.cos(a),.141)
  }
  for(let i=0;i<10;i++)w.batch.quad(i%2?0xb7150c:0xed3823,p,ray(i+1),ray(i),p)
  f.box(0xbf1f1b,0,1.733,.583,3.013,.346,.391)
  f.bar(mould,[0,5.117,-.159],[0,5.117,.391],.293,12)
  f.ring(steel,0,5.117,.401,.296,0,12)
  f.ring(0xdee3d5,0,5.117,.414,.226,0,12)
  if(!detail)return
  for(let i=-6;i<=6;i++){
    const u=i*.217
    f.bar(i%3?red:iron,[u,1.544,.683],[u,.994,1.016-Math.abs(i)*.047],.051,4)
  }
  for(const k of [-1,1]){
    f.bar(shell,[0,.994,1.016],[k*1.379,.994,.729],.069,4)
    f.box(rim,k*1.189,1.734,.797,.551,.344,.024)
    f.bar(mould,[k*1.318,2.027,.399],[k*1.318,2.027,.754],.134,8)
    f.ring(rim,k*1.318,2.027,.769,.127,0,9)
    f.bar(mould,[k*1.268,1.994,.317],[k*.679,3.018,-.203],.046)
    f.bar(shell,[k*1.432,2.835,-.437],[k*1.432,1.949,.37],.044)
    f.ring(mould,k*1.116,1.868,-.315,.338,0,9)
    for(let i=0;i<5;i++){
      const a=(i-.76)*.561
      f.ring(0x535154,Math.cos(a)*k*.935,3.944+Math.sin(a)*.935,.098,.035,0,5)
    }
  }
  f.box(iron,0,1.566,.969,.397,.38,.45)
  f.box(0x463c36,0,1.606,1.217,.426,.329,.173)
}

export function locomotive(g,s,detail){
  const w=new Wall(g.use('plain'),s.x,s.z,s.angle)
  const paving=g.use('plaza'),a=s.at(-s.len*.5-.66,0),b=s.at(s.len*.5+4.608,0)
  paving.strip(0xe4ddce,a.x,a.z,b.x,b.z,8.546,.007,4.997)
  for(const k of [-1,1])paving.strip(0xb7afac,a.x,a.z,b.x,b.z,.253,.010,4.997,0,k*3.723)
  pedestal(w,s,detail)
  w.box(0x16181d,4.625,2.214,0,11.938,1.128,1.355)
  w.box(0x15191d,-6.993,1.835,0,9.428,.367,2.65)
  w.box(iron,-.323,1.932,0,22.657,.412,1.428)
  w.box(shell,-6.994,3.086,0,9.213,2.073,3.19)
  w.box(iron,-5.918,4.339,0,7.143,.744,2.723)
  w.box(shell,-.649,3.512,0,2.456,2.931,3.109)
  w.box(iron,-.627,5.036,0,2.732,.228,3.278)
  w.box(mould,-.63,5.199,0,1.873,.23,2.274)
  w.box(iron,4.564,2.811,0,12.284,.131,3.078)
  w.bar(boiler,[.383,3.944,0],[10.95,3.944,0],1.143,detail?18:10)
  w.bar(0x181b1e,[8.452,3.944,0],[10.935,3.944,0],1.159,detail?18:10)
  for(const u of [3.939,6.749]){
    lathe(w,shell,u,4.936,0,[[0,.451],[.433,.443],[.547,.308],[.571,0]],detail?10:6)
  }
  lathe(w,iron,9.588,4.991,0,[[0,.393],[.149,.293],[.619,.354],[.646,.424],[.729,.391],[.729,0]],detail?10:6)
  for(const k of [-1,1]){
    valveGear(w,k,detail)
    cab(w,k,g,detail)
    w.box(red,4.413,2.827,k*1.549,12.583,.065,.044)
    w.box(red,-6.893,2.031,k*1.604,9.413,.078,.051)
    if(!detail)continue
    for(let i=0;i<11;i++)w.box(mould,-11.392+i*.877,3.116,k*1.612,.042,1.919,.038)
    w.box(mould,-6.992,4.134,k*1.599,9.31,.069,.056)
    for(const x of [1.328,2.14,3.349,4.611,5.864,7.901,8.549]){
      w.box(mould,x,2.519,k*.73,.071,.42,.142)
      w.box(iron,x,2.58,k*1.14,.056,.197,.789)
    }
    w.bar(iron,[.469,3.726,k*1.223],[10.731,3.726,k*1.223],.041)
    w.bar(steel,[.566,4.252,k*1.142],[8.707,4.252,k*1.142],.028)
    w.bar(iron,[.546,3.061,k*1.117],[7.933,3.061,k*1.117],.119)
    for(const u of [1.82,4.733,7.131,9.544])
      w.bar(mould,[u,3.742,k*1.212],[u,2.884,k*1.477],.031,5)
    w.bar(iron,[8.391,3.108,k*1.106],[9.461,2.087,k*1.081],.161)
  }
  if(detail){
    for(const u of [1.161,3.117,5.157,7.827,8.688,10.861])
      tube(w.batch,mould,w.point(u-.036,3.944),w.point(u+.036,3.944),1.174,1.174,18)
    for(let i=0;i<7;i++)w.box(mould,-11.694,2.116+i*.321,.821,.17,.052,.598)
    for(const t of [.487,1.166])w.bar(iron,[-11.814,1.868,t],[-11.814,4.516,t],.036)
    w.box(iron,-11.778,1.887,0,.318,.316,2.985)
  }
  pilot(w,detail)
}
