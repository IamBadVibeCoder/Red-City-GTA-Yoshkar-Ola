import {Wall,lathe} from './masonry.js'
import {tileUV} from './district-textures.js'
import {parish,circus} from '../geo/medvedevo.js'

const brick=0xb15b3c,trim=0xcf8762,aluminium=0xb2bdba,slate=0x8c979b,deep=0x533527
const bronze=0xbd9250,red=0x944036

// The upper drums and belfry share the brick atlas with the street side.
function coursed(w,u,y,d,width,h){
  if(!w.g)return
  const scene=w.g.use('district')
  const rows=Math.max(1,Math.round(h/3.361)),cols=Math.max(1,Math.round(width/3.738))
  for(let i=0;i<cols;i++)for(let j=0;j<rows;j++){
    const a=u-width*.5+width*i/cols,b=a+width/cols+.002
    const l=y+h*j/rows,t=l+h/rows+.002
    scene.quad(0xbd6547,w.point(a,l,d),w.point(b,l,d),w.point(b,t,d),w.point(a,t,d),tileUV(0),j?.948:.867)
  }
}

function metalCap(w,x,y,d,r,detail){
  const n=detail?16:9
  lathe(w,aluminium,x,y,d,[[0,r*.855],[r*.24,r],[r*.572,r*.958],[r*.953,r*.772],[r*1.416,r*.284],[r*1.817,.085]],n)
  w.cylinder(slate,x,y,d,r*.91,.091,r*.91,n)
  if(detail){
    for(let i=0;i<8;i++){
      const u=Math.cos(i*Math.PI/4)*r,z=Math.sin(i*Math.PI/4)*r
      w.bar(slate,[x+u,y+.244*r,d+z],[x+u*.955,y+.563*r,d+z*.955],.019,4)
    }
  }
  const h=y+1.844*r
  w.cylinder(bronze,x,h,d,.114,.31,.14,7)
  const arm=.521+r*.114
  w.box(bronze,x,h+1.101,d,.102,2.218,.102)
  const k=w.angle
  w.batch.box(0xdac389,...w.point(x,h+1.276,d),arm*2,.101,.1,k+Math.PI*.5)
  if(detail){
    w.batch.box(0xdac389,...w.point(x,h+1.744,d),arm,.081,.079,k+Math.PI*.5)
    w.bar(bronze,[x,h+.395,d-arm*.78],[x,h+.846,d+arm*.78],.045,5)
  }
}
function gable(w,x,z,y,h,a,length,detail){
  const top=w.point(x,y+h,z),end=w.point(x,y+h,z-length)
  w.box(brick,x,y-.029,z-length*.5,a*1.964,.181,length)
  const c=detail?0x9ca6a8:slate
  for(const k of [-1,1]){
    const p=w.point(x+k*a,y,z),q=w.point(x+k*a,y,z-length)
    w.batch.quad(c,p,q,end,top)
    w.batch.quad(brick,p,w.point(x,y,z),top,top)
    w.batch.quad(brick,q,w.point(x,y,z-length),end,end)
    if(!detail)continue
    for(let d=.189;d<length;d+=.923)
      w.bar(0x899290,[x,y+h+.036,z-d],[x+k*a,y+.036,z-d],.025,4)
    w.bar(0xb7b9b1,[x,y+h+.004,z],[x+k*a,y+.004,z],.081,5)
  }
}

function upperBell(w,detail){
  const x=.34,d=-10.27
  const p=(c,u,y,z,r,h,l)=>w.box(c,x+u,y,d+z,r,h,l)
  p(brick,0,9.23,0,6.771,6.824,6.771)
  p(trim,0,12.473,0,6.96,.415,6.96)
  p(brick,0,19.215,0,6.771,1.336,6.771)
  p(trim,0,19.786,0,6.997,.326,6.997)
  p(slate,0,19.995,0,7.17,.102,7.17)
  for(const k of [-1,1])for(const l of [-1,1])p(brick,k*2.761,15.59,l*2.761,1.249,5.971,1.249)
  const [a,,b]=w.point(x,0,d)
  const n=detail?10:4
  for(let i=0;i<4;i++){
    const f=new Wall(w.batch,a,b,w.angle+Math.PI/2*i)
    if(detail){f.g=w.g;coursed(f,0,6.982,3.389,6.733,5.255)}
    // An open arch, including the reveal. Rays through the bell chamber
    // see daylight and the underside of the metal clapper.
    const v=(j,o)=>f.point(Math.cos(j*Math.PI/n)*2.141,16.474+Math.sin(j*Math.PI/n)*2.102,o)
    const z=3.393
    for(let j=0;j<n;j++){
      const p=v(j,z),q=v(j+1,z)
      f.batch.quad(brick,p,q,[q[0],18.617,q[2]],[p[0],18.617,p[2]])
      f.batch.quad(deep,p,q,v(j+1,2.169),v(j,2.169))
    }
    f.ring(trim,0,16.47,z+.05,2.381,2.104,n,0,Math.PI,.983)
    if(detail){
      for(const k of [-1,1]){
        f.box(trim,k*2.291,14.538,z+.035,.236,3.911,.128)
        f.box(0xd69b76,k*2.362,16.377,z+.093,.563,.176,.223)
        f.box(deep,0,19.267,z,6.782,.054,.084)
      }
      f.rect(0x674238,0,10.837,z+.048,3.698,1.853)
      for(let j=-1;j<2;j++)f.arch(0x242023,j*1.155,10.02,z+.091,.986,1.579,.412,5)
      for(let j=0;j<=10;j++)f.rect(0x484441,(j-5)*.406,13.118,z-.314,.044,1.012)
      f.box(0x544d46,0,13.559,z-.314,4.411,.076,.086)
    }
  }
  const bellColor=0x64584d
  lathe(w,bellColor,x,14.066,d,[[0,1.17],[.178,1.172],[.574,.837],[1.633,.551],[1.823,.312],[1.871,0]],n)
  w.cylinder(deep,x,13.245,d,.107,5.446,.112,7)
  w.cylinder(slate,x,19.993,d,3.099,.214,3.18,8)
  w.cylinder(brick,x,20.003,d,2.771,4.069,2.771,8)
  if(detail)for(let i=0;i<8;i++){
    const f=new Wall(w.batch,a,b,w.angle+(i+.5)*Math.PI/4)
    f.arch(0xce8462,0,20.215,2.575,1.606,3.188,.745)
    f.arch(deep,0,20.321,2.588,1.394,2.951,.713)
    f.arch(0x2d2626,0,20.397,2.607,1.217,2.73,.611)
    f.rect(0xe4c3a6,0,20.783,2.63,1.45,.108)
  }
  lathe(w,aluminium,x,24.033,d,[[0,2.796],[.172,3.036],[.697,2.831],[1.908,1.295]],8)
  w.cylinder(brick,x,25.909,d,1.297,1.203,1.217,10)
  metalCap(w,x,27.084,d,1.264,detail)
}
function presbytery(w,detail){
  const x=.37,d=-31.815
  w.box(brick,x,8.953,d,15.284,5.827,15.711)
  const [a,,b]=w.point(x,0,d)
  for(let i=0;i<4;i++){
    const f=new Wall(w.batch,a,b,w.angle+i*Math.PI*.5)
    // The four outer faces finish with three offset rounded pediments.
    const z=i%2?7.664:7.874
    if(detail){f.g=w.g;coursed(f,0,6.221,z-.008,i%2?15.705:15.28,5.128)}
    for(const j of [-1,0,1]){
      const u=j*5.076
      f.arch(trim,u,11.353,z,5.024,2.73,2.377,detail?9:4)
      f.arch(brick,u,11.299,z+.041,4.626,2.543,2.306,detail?9:4)
      if(!detail)continue
      f.ring(0x843d2b,u,11.617,z+.104,2.197,2.094,9,0,Math.PI,.948)
      f.rect(0xbd6846,u+2.441,9.113,z+.122,.242,5.133)
    }
  }
  lathe(new Wall(w.batch,a,b,w.angle+Math.PI*.25),slate,0,11.591,0,[[0,10.876],[2.65,4.229]],4)
  w.cylinder(brick,x,11.971,d,4.724,5.481,4.67,10)
  if(detail)for(let j=0;j<10;j++){
    const f=new Wall(w.batch,a,b,w.angle+(j+.5)*Math.PI/5)
    f.arch(0xd89370,0,13.918,4.504,1.603,3.144,.757)
    f.arch(0x363438,0,14.031,4.522,1.253,2.861,.576)
    f.rect(aluminium,0,15.214,4.551,.067,2.274)
    f.rect(aluminium,0,16.307,4.551,1.32,.074)
  }
  w.cylinder(trim,x,17.223,d,4.945,.437,4.972,10)
  metalCap(w,x,17.588,d,4.631,detail)
}

export function parishRoof(w,detail){
  gable(w,0,.333,6.285,2.728,3.715,6.691,detail)
  gable(w,.299,-5.274,6.282,2.316,8.179,35.853,detail)
  upperBell(w,detail)
  presbytery(w,detail)
}

export function constructionDome(w,detail){
  const x=-.2,d=-23.32,n=detail?20:11
  const shell=[[0,14.553],[1.042,14.298],[2.319,13.748],[4.32,12.527],[6.753,10.189],[8.156,7.254],[9.246,3.053],[9.279,0]]
  lathe(w,red,x,4.245,d,shell,n)
  if(detail){
    // Scaffolding and battens on the unfinished lower half of the dome.
    lathe(w,0xb7a58d,x,4.288,d,[[0,14.612],[1.085,14.361],[2.382,13.821],[3.231,13.301]],n)
    for(let j=0;j<6;j++){
      const t=j/6
      const r=t<=.36?14.684-.691*t:14.966-1.566*t
      lathe(w,0xab8764,x,4.627+2.813*t,d,[[0,r],[.119,r-.03]],n)
    }
    for(let i=0;i<n;i++){
      const q=2*Math.PI*i/n,u=Math.cos(q),v=Math.sin(q)
      w.bar(0x7d695b,[x+14.629*u,4.681,d+14.629*v],[x+13.201*u,7.644,d+13.201*v],.055,4)
    }
  }
  w.cylinder(0x362b2e,x,13.276,d,2.909,1.136,2.949,n)
  lathe(w,red,x,14.293,d,[[0,3.129],[.738,2.586],[1.42,1.521],[1.711,.083]],n)
  if(detail)for(let i=0;i<14;i++){
    const q=2*Math.PI*i/14
    w.box(0xcebbb1,x+2.987*Math.cos(q),13.859,d+2.987*Math.sin(q),.143,1.105,.171)
  }
}

export function medvedevoCrown(batch,b){
  const f=b.medvedevo==='church'?parish:circus,w=new Wall(batch,f.x,f.z,f.angle)
  if(f===parish)parishRoof(w,false)
  else constructionDome(w,false)
}
