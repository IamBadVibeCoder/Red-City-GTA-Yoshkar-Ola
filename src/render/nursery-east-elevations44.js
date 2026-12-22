import {archedHeight} from '../geo/nursery-east44.js'
import {Wall} from './masonry.js'

const trim=0xefe7d3,blue=0x3e84ad,metal=0x3c5355
const board=[0x4ba7cf,0xd66a46,0xecc45f,0x6bb886]

export function archedShelter(w,p,detail){
  const X=p.width/2,Z=p.depth/2,U=X+.124,V=Z+.123
  const n=detail?12:6
  const point=(k,d,f=0)=>w.point(k*U,archedHeight(p,d)-f,d)
  const hue=[0x3c78a7,0x398bb6,0x526fa9,0x3384a3][p.style]
  w.box(0x756653,0,.07,0,p.width,.144,p.depth)
  w.box(0x674433,0,.426,Z-.47,p.width-.46,.112,.398)
  for(let i=0;i<n;i++){
    const a=V*(2*i/n-1),b=V*(2*(i+1)/n-1)
    w.batch.quad(hue,point(-1,a),point(-1,b),point(1,b),point(1,a))
    w.batch.quad(0x236085,point(-1,a,.084),point(1,a,.084),point(1,b,.084),point(-1,b,.084))
    for(const k of [-1,1])w.batch.quad(blue,point(k,a),point(k,b),point(k,b,.084),point(k,a,.084))
    if(detail)for(const u of [-X+.089,-X*.391,X*.391,X-.089])
      w.bar(0x476c7d,[u,archedHeight(p,a)+.005,a],[u,archedHeight(p,b)+.005,b],.025,4)
  }
  for(const k of [-1,1]){
    const x=k*(X-.09)
    w.box(blue,0,2.345,V*k,2*U,.09,.078)
    for(const d of [-Z+.102,0,Z-.111]){
      const h=archedHeight(p,d)-.061
      w.box(metal,x,h*.5,d,.092,h,.083)
    }
    w.box(metal,k*X*.4,1.237,-Z+.102,.086,2.477,.093)
    for(let j=0;j<4;j++){
      const d=(j-1.5)*Z*.5
      w.box(board[(j+p.style)%4],x,.752,d,.114,1.268,.5*Z-.023)
    }
    w.box(blue,x,1.423,0,.161,.098,p.depth)
    if(detail)w.box(metal,k*X*.661,.218,Z-.468,.094,.423,.271)
  }
  for(let j=0;j<5;j++){
    const x=(j-2)*p.width*.2
    w.box(board[(j+p.style)%4],x,1.207,Z-.096,p.width*.2-.014,2.259,.14)
  }
}

export function steppedShelters(g,b,detail){
  const batch=g.use('plain')
  for(const p of b.eastBays){
    const w=new Wall(batch,p.x,p.z,p.ang)
    const X=p.width/2,Z=p.depth/2,k=p.end,near=k*(X-1.383),far=-k*X
    const l=Math.min(near,far),r=Math.max(near,far),mid=(l+r)/2
    const roof=0x535e66,paint=0x5ca4b9
    w.box(0x746e64,0,.061,0,p.width,.128,p.depth)
    w.box(0x7d5536,mid,.421,Z-.49,r-l-.491,.116,.371)
    w.box(paint,0,.227,Z-.098,p.width,.454,.191)
    w.box(paint,near+k*.688,.261,-Z+.041,1.391,.522,.08)
    w.box(0x84a8ac,k*(X-.106),.288,0,.201,.578,p.depth)
    w.box(0xb4a77b,0,.141,Z-.098,p.width+.018,.196,.211)
    w.box(paint,mid,1.087,Z-.098,r-l,1.52,.184)
    for(const x of [near,far+.1*k])w.box(paint,x,1.304,0,.201,2.287,p.depth)
    w.box(roof,mid,2.492,0,r-l,.141,p.depth+.229)
    const H=Z+.116
    for(const h of [0,.121])batch.quad(h?metal:roof,w.point(near,2.563-h,-H),w.point(near,2.563-h,H),
      w.point(near+k*1.443,.693-h,H),w.point(near+k*1.443,.693-h,-H))
    for(const a of [-1,1])batch.quad(paint,w.point(near,.519,a*Z),w.point(near,2.487,a*Z),
      w.point(near+k*1.372,.621,a*Z),w.point(near+k*1.372,.519,a*Z))
    w.box(metal,-k*.664,1.231,-Z+.107,.12,2.463,.123)
    const n=5
    for(let i=0;i<n;i++){
      const x=l+(i+.5)*(r-l)/n
      w.box(paint,x,2.121,Z-.098,(r-l)/n*.317,.627,.184)
    }
    if(!detail)continue
    const motif=[0xe75638,0xeeb844,0x40a679,0x5079b4]
    for(let i=0;i<motif.length;i++){
      const R=1.36-i*.145
      w.ring(motif[i],mid,.372,Z+.017+i*.002,R,R-.144,16,0,Math.PI)
    }
    for(let i=0;i<11;i++){
      const d=(i/5.5-1)*Z
      w.bar(0x818993,[near,2.563,d],[near+k*1.443,.693,d],.027,4)
    }
  }
}

export function eastNurseryStyle(b,profile){
  const brick=b.id===1427
  return {...profile,cap:brick||b.id===1434?0x934740:0x66696a,peak:brick?1.046:0,hip:brick,
    tint:b.id===68?0xdfdace:0xe5e2d7,tile:b.id===68?2:1,ornament:false,
    garage:false,factory:false,home:false,industrial:false,civic:true}
}

function stair(w,s,detail){
  const {u,d,half,height:H,start:A,depth:L,count:n}=s
  const run=(L-A)/n
  const rail=0x5e493d,steel=0x433e38,D=d+half
  w.rect(steel,u+A*.49,H+1.052,.044,1.1,2.11)
  w.rect(0x756454,u+A*.49,H+1.062,.056,.932,2.007)
  w.box(steel,u+A*.5,H-.083,d,A,.166,half*2)
  for(const z of [D,d-half]){
    w.bar(steel,[u+A,H-.094,z],[u+L,.037,z],.085,4)
    for(const v of [.082,A-.066])w.box(rail,u+v,H*.5,z,.093,H,.089)
  }
  if(detail)for(let i=0;i<n;i++){
    w.box(steel,u+L-(i+.5)*run,(i+1)*H/n-.034,d,run+.036,.068,half*2)
  }else w.batch.quad(steel,w.point(u+A,H,d-half),w.point(u+A,H,D),w.point(u+L,0,D),w.point(u+L,0,d-half))
  for(const rise of detail?[.49,.931]:[.931]){
    w.bar(rail,[u,H+rise,d-half],[u,H+rise,D],.046,4)
    w.bar(rail,[u,H+rise,D],[u+A,H+rise,D],.046,4)
    w.bar(rail,[u+A,H+rise,D],[u+L,rise,D],.046,4)
  }
  for(const z of [D,d-half])w.box(rail,u,H+.463,z,.067,.932,.066)
  for(let i=0;i<=n;i+=detail?1:n){
    w.box(rail,u+A+i*run,H*(1-i/n)+.463,D,.043,1.071,.043)
  }
}

function greenHood(s){
  const u=15.1
  s.rect(0x6a472d,u,1.123,.042,2.021,2.242)
  for(const k of [-1,1]){
    s.rect(0x392925,u+.442*k,1.092,.05,.816,2.129)
    s.rect(0x47535d,u+.442*k,1.77,.061,.639,.494)
    s.batch.quad(0x367863,s.point(u,2.623,0),s.point(u,2.623,1.551),
      s.point(u+1.512*k,2.387,1.551),s.point(u+1.512*k,2.387,0))
    s.bar(0x2d5947,[u,2.605,1.537],[u+1.513*k,2.377,1.537],.081,4)
    s.bar(0x374136,[u+1.295*k,1.844,.034],[u+1.295*k,2.348,1.37],.053,4)
  }
}

// The middle ridge is perpendicular to the two outer school wings. A single
// ridge down the full irregular footprint left a blank triangular end wall.
function hippedRoofs(s,h,detail){
  function hip(left,right,back,front,lift,rise,cross=false){
    const y=h+lift
    const point=(u,d,r=0)=>cross?s.point(d,y+r,u):s.point(u,y+r,d)
    const a=point(left,back),b=point(right,back),c=point(right,front),d=point(left,front)
    const mid=(back+front)*.5,v=Math.min((front-back)*.473,(right-left)*.352)
    const p=point(left+v,mid,rise),q=point(right-v,mid,rise)
    const cap=0x9a4438,crest=0x712e27
    s.batch.quad(cap,a,b,q,p)
    s.batch.quad(cap,c,d,p,q)
    s.batch.quad(cap,a,d,p,p)
    s.batch.quad(cap,b,c,q,q)
    for(const [a0,b0] of [[a,b],[b,c],[c,d],[d,a]]){
      const base=([x,y,z])=>[x,h-.088,z]
      s.batch.quad(0x7d5343,a0,base(a0),base(b0),b0)
    }
    if(!detail)return
    if(cross)s.bar(crest,[mid,y+rise,left+v],[mid,y+rise,right-v],.068,5)
    else s.bar(crest,[left+v,y+rise,mid],[right-v,y+rise,mid],.068,5)
  }
  hip(-.19,31.23,-10.51,.21,.062,1.431)
  hip(-1.95,33.71,-56.76,-48.12,.069,1.428)
  hip(-52.5,-4.95,6.51,24.49,.044,1.918,true)
  hip(21.75,28.17,-34.01,-25.34,.073,1.024)
}

export function eastNurseryElevation(g,b,e,i,detail,face){
  const {x,z,angle,nx,nz,length:L}=e
  const w=new Wall(g.use('district'),x,z,angle),s=new Wall(g.use('plain'),x,z,angle)
  const id=b.id,school=id===471,panel=id===68,wing=id===1427,fire=id===1434&&i===15
  const hood=id===447&&i===2,utility=b.levels===1
  const service=[11025,11028,11029,11037,2293].includes(id)
  const paint=wing?0xeedbb3:school?0xe3e4df:panel?0xd4d3cd:id===446?0xd0e3de:0xe7e4dc
  const base=id===564?0x815545:id===446?0x529294:0x797373
  const foot=school?.717:.488,H=(b.h-foot)/b.levels
  const n=panel&&i===18?6:Math.max(1,Math.round(L/(utility?3.7:panel?3.46:school?3.19:3.122)))
  const span=L/n,entries=[]
  for(const d of b.doors){
    const u=d.x-x,v=d.z-z
    if(Math.abs(u*nx+v*nz)<.38&&d.nx*nx+d.nz*nz>.93)entries.push(u*nz-v*nx)
  }
  face(w,7,base,L*.5,foot*.5,0,L,foot,.791)
  for(let j=0;j<n;j++){
    const u=(j+.5)*span
    const stairwell=panel&&i===18&&j===5||school&&[0,6,24,31,36].includes(i)&&j===0
    const bare=service||span<1.53||L<3.19||fire&&u>=19.62||utility&&j%2
    for(let f=0;f<b.levels;f++){
      const y=foot+(f+.5)*H
      const color=wing&&j%2===0?0xc99c70:paint
      face(w,panel?2:1,color,u,y,0,span,H)
      if(!f&&entries.some(q=>Math.abs(u-q)<1.956)||hood&&Math.abs(u-15.1)<1.74&&!f)continue
      if(bare){
        if(fire&&f&&j===7)s.rect(0x6e7478,u,b.h-.647,.031,1.054,.302)
        continue
      }
      const height=H*(utility?.386:stairwell?.72:school?.506:.554)
      const width=Math.min(stairwell?1.033:school?2.336:2.536,span*(school?.754:.786))
      const seed=i*17+j*3+f
      face(w,20+seed%10,0xf6f1e7,u,y,.052,width,height,1,seed)
      if(school&&!f&&!stairwell)face(w,0,0xb35e44,u,foot+H*.119,.017,width,H*.238)
      if(detail){
        s.rect(0xe4e1d4,u,y-height*.5-.037,.094,width+.127,.079)
        if(width>1.91)for(const k of [-1,1])s.rect(0xe2dfd8,u+width*.163*k,y,.071,.047,height)
        if(width>1.91)s.rect(0xe8e5de,u,y+.241*height,.07,width,.052)
      }
    }
    if(panel&&j&&detail)s.rect(0x8c8a83,j*span,(b.h+foot)*.5,.025,.048,b.h-foot)
    if(wing&&j%2===0)s.rect(0xc89367,u-span*.46,b.h*.5,.048,.207,b.h)
  }
  if(panel||id===1434)for(let f=1;f<b.levels;f++){
    s.rect(panel?0x7d7a74:0xd9d3c4,L*.5,foot+f*H,.041,L,panel?.054:.241)
  }
  s.box(id===1434?0x865347:0x7f7e79,L*.5,b.h-.104,.088,L,.156,.223)
  if(detail&&L>10)for(const v of [.206,L-.209])s.cylinder(0x8e8879,v,.113,.123,.051,b.h-.274,.051,6)
  if(service&&i===0){
    s.rect(0x5b594d,L*.5,1.27,.064,1.916,2.543)
    for(const k of [-1,1])s.rect(0x758680,L*.5+.473*k,1.257,.082,.871,2.454)
    if(detail)for(let j=0;j<7;j++)s.rect(0x595c5b,L*.5,2.31-j*.061,.099,1.494,.031)
  }
  if(hood)greenHood(s)
  if(fire){
    hippedRoofs(s,b.h,detail)
    stair(s,b.fireStair,detail)
  }
}
