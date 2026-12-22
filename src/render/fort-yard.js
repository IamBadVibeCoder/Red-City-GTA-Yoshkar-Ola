import {court,rows,lamps,paths,lawns,exhibits} from '../geo/fort.js'
import {Wall,lathe,oval,tube,turn} from './masonry.js'
import {venueWall,caption} from './venue-parts.js'
import {random} from './mesh.js'

const metal=0x333434,iron=0x302d28,seat=0x855133,copper=0x7d673d,post=0x39352d,stone=0xb3a99b
const q=(w,x,z,a)=>{
  const p=court.at(x,z)
  return new Wall(w.batch,p.x,p.z,court.angle+a)
}
function paving(w){
  const g=w.g,p=g.use('paving'),a=w.point.bind(w)
  p.quad(0xd7d0c4,a(-46.86,.004,40.69),a(47.78,.004,40.69),a(38.85,.004,-47.91),a(-46.86,.004,-47.91),
    [0,0,24,0,22,22,0,22])
  const strip=(x1,z1,x2,z2,width,tint,h,batch=p)=>{
    const a=court.at(x1,z1),b=court.at(x2,z2)
    batch.strip(tint,a.x,a.z,b.x,b.z,width,h,3.825)
  }
  for(const z of [-44.82,-41.41,-6.774,-5.22,5.07,6.12,35.371])
    strip(-46.79,z,43.56+z*.098,z,.373,0xca9977,.012)
  for(const x of [-35.78,-34.29,-10.117,-8.613,12.363,13.858,35.95])
    strip(x,-47.812,x,40.369,.388,0xc9987a,.0139)
  for(const [x,z,width,depth] of lawns){
    strip(x,z-depth/2,x,z+depth/2,width,0xc0c684,.038,g.use('lawn'))
    for(const k of [-1,1]){
      w.box(stone,x+k*width/2,.045,z,.118,.123,depth+.13)
      w.box(stone,x,.045,z+k*depth/2,width,.123,.119)
    }
  }
  for(const [x,z] of paths){
    strip(x,z-12.146,x,z+12.146,5.928,0xe4ddca,.0159,g.use('paving'))
    for(const k of [-1,1])for(const d of [-7.55,0,7.55]){
      const u=x+k*2.574
      bench(w,u,z+d,k)
    }
  }
}
function bench(w,x,z,k){
  const v=q(w,x,z,k*Math.PI/2)
  v.box(seat,0,.444,0,1.976,.095,.504)
  v.box(0x865232,0,.731,-.249,1.976,.281,.076)
  for(const i of [-1,1]){
    v.box(iron,i*.735,.255,-.035,.112,.467,.446)
    if(w.detail){
      v.box(iron,i*.764,.519,-.289,.063,.758,.082)
      v.box(iron,i*.779,.622,.017,.041,.045,.582)
      v.box(iron,i*.779,.526,.231,.046,.263,.052)
    }
  }
}
function crownShrub(w,x,z,j){
  const color=[0xb59a46,0x959b44,0xaab03e,0x789244][j%4]
  if(!w.detail){
    w.cylinder(color,x,1.201,z,.584,.87,.527,5)
    w.cylinder(seat,x,0,z,.06,1.283,.048,4)
    return
  }
  for(const k of [-1,1])w.bar(seat,[x-k*.065,.04,z-.068],[x+k*.184,1.469,z+.073],.043,4)
  lathe(w,color,x,1.316,z,[[0,.589],[.266,.774],[.756,.591],[.896,.228],[.919,0]],6)
  const p=w.g.use('shrubs')
  for(let i=0;i<2;i++){
    const u=i?.961:0,v=i?0:.944
    p.quad(0xe4dd9e,w.point(x-u,1.131,z-v),w.point(x+u,1.131,z+v),
      w.point(x+u,2.346,z+v),w.point(x-u,2.346,z-v),[.756,.078,.998,.078,.998,1,.756,1],.68)
  }
}
function booth(w,x,z,k,j){
  const f=q(w,x,z,k<0?Math.PI:0)
  const tint=[0xe9c690,0xd4a468,0xd5a769,0xe1b982][j%4]
  f.box(tint,0,.981,0,2.738,1.965,2.118)
  f.box(0x6a462d,0,.162,0,2.76,.324,2.143)
  for(const a of [-1,1]){
    const u=a*1.479,b=0x573936
    f.batch.quad(b,f.point(u,1.942,1.224),f.point(u,1.942,-1.16),
      f.point(0,2.634,-1.16),f.point(0,2.634,1.224))
    f.batch.quad(tint,f.point(u,1.91,a*1.046),f.point(-u,1.91,a*1.046),
      f.point(0,2.608,a*1.046),f.point(0,2.608,a*1.046))
    if(w.detail){
      f.box(seat,0,1.254,a*1.067,2.246,1.258,.068)
      f.rect(0xe4bd7c,0,1.246,a*1.112,2.139,1.169)
      for(const m of [-1,1]){
        f.box(0x815134,1.289*a,1.027,1.046*m,.12,2.071,.153)
        f.bar(0x8e613d,[a*.749,1.819,1.134*m],[a*1.064,1.502,1.134*m],.057,4)
      }
    }
  }
}
function wishTree(w){
  const n=w.detail?12:5,rand=random(936861)
  w.cylinder(stone,0,0,0,1.397,.171,1.397,12)
  w.cylinder(iron,0,.156,0,.569,.821,.541,9)
  w.cylinder(0x8b693b,0,.421,0,1.248,.092,1.256,12)
  w.cylinder(0x69583a,0,.871,0,.406,2.131,.176,8)
  const c=[0xc23839,0xd46739,0x3c8b83,0x814068,0xcdb32a,0x5c88c9,0xf2deb1,0x8e3943]
  // Every strip starts on a branch or one of its wire loops.
  for(let i=0;i<n;i++){
    const a=turn*i/n,X=Math.sin(a),Z=Math.cos(a),r=.987+rand()*.612
    const high=2.61+rand()*1.476
    const root=t=>[r*X*t,1.45+(high-1.45)*t,r*Z*t]
    w.bar(iron,root(0),root(1),.027,4)
    if(i%2===0&&w.detail)w.cylinder(iron,X*1.116,.138,Z*1.116,.034,.331,.034,4)
    const ring=t=>{
      const s=Math.sin(t),c=Math.cos(t),u=r*.386*s,d=r,h=high+r*.53*(1-c)
      return [X*d+Z*u,h,Z*d-X*u]
    }
    const point=t=>w.point(...ring(t))
    const count=w.detail?10:4
    for(let j=0;j<count;j++){
      const t=turn*j/count,T=turn*(j+1)/count
      const u=ring(t),v=ring(T)
      w.batch.quad(iron,point(t),point(T),w.point(v[0]+X*.038,v[1]+.027,v[2]+Z*.038),
        w.point(u[0]+X*.038,u[1]+.027,u[2]+Z*.038))
    }
    for(let j=0;j<(w.detail?30:6);j++){
      const [u,y,d]=j%3===0?root(.339+rand()*.665):ring((rand()-.5)*4.878)
      const width=.041+rand()*.071,k=rand()-.5,l=.136+rand()*.337
      w.batch.quad(c[(j+i)%c.length],w.point(u,y,d),w.point(u+width,y+.019,d+width*.62),
        w.point(u+width+k*.295,y-l,d-k*.178),w.point(u+k*.295,y-l-.068,d-k*.178-width*.63))
    }
  }
  if(w.detail)caption(w,0,.831,.571,.639,.198,'ДЕРЕВО ЖЕЛАНИЙ','#b1894c','#332113')
}
function lamp(w,x,z){
  const v=q(w,x,z,0)
  if(!w.detail){
    v.box(iron,0,1.719,0,.122,3.53,.122)
    v.box(0xd8c59d,0,3.742,0,.323,.431,.323)
    return
  }
  v.cylinder(iron,0,0,0,.151,.407,.106,6)
  v.cylinder(post,0,.377,0,.068,3.169,.048,6)
  for(const k of [-1,0,1]){
    const y=k?3.194:3.458,u=k*.389
    if(k){
      v.bar(iron,[0,2.918,0],[u,3.172,0],.024,4)
    }
    v.cylinder(iron,u,y-.073,0,.093,.132,.157,4)
    v.cylinder(0xf9dda0,u,y+.059,0,.108,.352,.189,4)
    v.cylinder(iron,u,y+.403,0,.223,.171,.039,4)
  }
}
function fieldPiece(w,x,z,i){
  const v=q(w,x,z,0)
  v.box(0x765040,0,.489,0,.746,.48,1.491)
  if(!w.detail){
    v.box(0x84633e,0,.946,.311,.376,.341,2.444)
    return
  }
  for(const k of [-1,1]){
    const p=(u,y=.421,d=.361)=>v.point(u*k,y,d)
    tube(v.batch,i%2?0x766252:0x735443,p(.368),p(.517),.449,.45,10)
    if(w.detail){
      tube(v.batch,0x4e3a32,p(.518),p(.523),.361,.364,10)
      tube(v.batch,copper,p(.513),p(.561),.132,.135,6)
      for(let j=0;j<4;j++){
        const d=.363*Math.cos(j*Math.PI/4),h=.363*Math.sin(j*Math.PI/4)
        tube(v.batch,0x947656,p(.527,.421-h,.361-d),p(.527,.421+h,.361+d),.032,.032,4)
      }
    }
  }
  const at=t=>v.point(0,.873+.137*t,t)
  tube(v.batch,0x857149,at(-1.013),at(1.476),.263,.187,9)
  tube(v.batch,0x443329,at(1.477),at(1.482),.138,.134,9)
  for(const h of [-.786,-.234,.289,1.313])tube(v.batch,copper,at(h),at(h+.095),.274,.278,9)
  for(let i=0;i<3;i++)oval(v,metal,.807,.168,i*.323,.157,.157,.157,5)
}
export function fortYard(g,b,detail){
  const w=venueWall(g,b,detail,court)
  // Split masonry, trees and small props across independent terrain tiles.
  if(b.id===19578){
    paving(w)
    for(const [x,z] of paths)for(const d of [-1,1])for(let i=-1;i<=2;i++)
      crownShrub(w,x+d*3.67,z-3.85+i*7.52,i+1)
    return
  }
  if(b.id===19576){
    for(const [x,z] of lamps)lamp(w,x,z)
    wishTree(w)
    return
  }
  let i=0
  for(const [x,z] of exhibits)fieldPiece(w,x,z,i++)
  for(const t of rows)for(let i=0;i<t.count;i++)booth(w,t.x+2.831*(i-(t.count-1)*.5),t.z,t.sign,i)
}
