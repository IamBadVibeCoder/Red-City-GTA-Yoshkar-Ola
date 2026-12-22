import {yard,railRiver,overpasses,footBridge,railPiers,pierOffsets} from '../geo/rail-heights.js'
import {Wall,tube} from './masonry.js'
import {railPanels} from './rail-panels.js'

// Sample the same vertical curves used by the running gear. Place each
// slice into one terrain tile and leave its neighbour the shared edge.
const lengths=(b,more)=>{
  const ts=[b.start,b.end,...more]
  for(let t=b.start;t<b.end;t+=3.8)ts.push(t)
  const sorted=[...new Set(ts)].sort((a,b)=>a-b)
  return sorted.slice(1).map((u,i)=>{
    const t=sorted[i],m=(t+u)*.5
    return {t,u,m,...b.at(m,b.offset?.(m)||0)}
  })
}
const aprons=[
  [yard,lengths(yard,[-19.35,-10.35,10.35,19.35])],
  [railRiver,lengths(railRiver,[-10,1,14.1,31.45,171,174.36])]
]
const roads=overpasses.map(b=>[b,lengths(b,[...b.under,...b.knots.map(k=>k[0])])])
const plain=0x9b9587,cap=0xc9c7bc,steel=0x858f92,shade=0x56595d,paint=0xeee7d0
const point=(b,t,v,y)=>{
  const q=b.at(t,v)
  return [q.x,y,q.z]
}
const drop=(p,y)=>[p[0],y,p[2]]
const up=(p,dy)=>[p[0],p[1]+dy,p[2]]
const beam=(batch,c,a,b,r)=>tube(batch,c,a,b,r,r,4)
function railings(batch,a,b,sign,detail,high=1.117){
  beam(batch,steel,up(a,high),up(b,high),.054)
  beam(batch,shade,up(a,.423),up(b,.423),.033)
  if(detail)beam(batch,steel,up(a,.789),up(b,.789),.023)
  const n=1+(detail&&Math.hypot(a[0]-b[0],a[2]-b[2])>2.546)
  for(let i=0;i<n;i++){
    const t=i/n
    batch.box(sign>0?0x778383:0x899093,a[0]+(b[0]-a[0])*t,a[1]+(b[1]-a[1])*t+high*.5,a[2]+(b[2]-a[2])*t,.068,high,.068)
  }
}
function returnWall(batch,sign,l,r,dy,c=plain){
  if(sign===1)batch.quad(c,l,up(l,-dy),up(r,-dy),r)
  else batch.quad(c,l,r,up(r,-dy),up(l,-dy))
}
// Precast retaining slabs use continuous, metre-scaled coordinates. A
// compression strip, drainage ledge and recessed joints break up the bare
// sides of a long embankment without adding individual brick meshes.
function retaining(g,t,u,k,a,b,detail,gray=false){
  const outer=p=>[p[0],-.077,p[2]]
  const panel=g.use('promenade'),length=u-t
  const low=Math.min(a[1],b[1])
  const color=gray?0x998e7f:0xada99f
  const q=k===1?[a,outer(a),outer(b),b]:[a,b,outer(b),outer(a)]
  panel.quad(color,...q,k===1?[t*.21,a[1]*.19,t*.21,0,u*.21,0,u*.21,b[1]*.19]:
    [t*.21,a[1]*.19,u*.21,b[1]*.19,u*.21,0,t*.21,0],.89)
  if(length<.21||low<.41||!detail)return
  const plain=g.use('details'),angle=Math.atan2(b[2]-a[2],b[0]-a[0])
  beam(plain,gray?0x6a6259:0x858174,a,b,.149)
  plain.box(0x777266,a[0],a[1]*.5,a[2],.067,a[1]+.085,.103,angle)
  if(low>.808){
    beam(plain,0x645d56,drop(a,.386),drop(b,.386),.08)
    beam(plain,0x62615e,up(a,-.485),up(b,-.485),.054)
  }
}


function tunnel(g,b,t,a,d,y,depth,detail){
  const k=t<0?-1:1,wall=new Wall(g.use('plain'),b.x,b.z,Math.atan2(b.s,b.c))
  const len=d-a,v=(a+d)*.5
  wall.box(0x77736a,t,.5*y-.206,v,.613,y+.095,len+.03)
  wall.box(0xaaa593,t,y-depth-.23,v,.793,.49,len+.236)
  for(const z of [a-.127,d+.127]){
    wall.box(0x938775,t,.5*y-.23,z,.895,y+.074,.41)
    const n=Math.max(2,Math.floor(y/1.056))
    for(let i=0;i<n;i++){
      wall.box(i%2?0x3e4140:0xe1e1d8,t-k*.455,.66+i*.8,z,.074,.79,.42)
    }
  }
  if(!detail)return
  const steel=new Wall(g.use('details'),b.x,b.z,wall.angle)
  const concrete=new Wall(g.use('promenade'),b.x,b.z,wall.angle)
  const n=Math.ceil(len/3.193)
  for(let i=0;i<n;i++){
    const l=a+i*len/n,r=l+len/n-.034,m=(l+r)*.5
    const pt=(z,h)=>concrete.point(t-k*.312,h,z)
    const top=y-depth-.493
    concrete.batch.quad(i%3?0x8e887e:0x908779,pt(l,0),pt(r,0),pt(r,top),pt(l,top),[0,0,.611,0,.611,top*.178,0,top*.178],.71)
    steel.box(0x514b46,t-k*.322,top*.5,l,.051,top,.048)
    steel.box(0x645c57,t-k*.333,.378,m,.105,.737,r-l)
    steel.box(0xb8a797,t-k*.365,.812,m,.128,.103,r-l)
    if(i%3===0)steel.box(0x6a655b,t-k*.397,top*.5,l,.232,top,.303)
    if(i%3===2&&b.id!==879){
      steel.box(0x383d3a,t-k*.474,2.008,l,.086,.416,.192)
      steel.box(0xda9847,t-k*.514,2.042,l,.051,.157,.128)
    }
  }
  for(const h of [1.046,y-depth-.733])steel.box(0x534d48,t-k*.409,h,v,.089,.092,len-.096)
}
function tunnelLights(g,within,detail){
  const w=new Wall(g.use('details'),yard.x,yard.z,Math.atan2(yard.s,yard.c))
  const y=yard.top-.987
  for(const k of [-1,1]){
    for(const d of [-17,-10,-3,4,11,18]){
      const x=k*6.86,p=yard.at(x,d)
      if(!within(p.x,p.z))continue
      w.box(0x3a3835,x,y,d,.446,.14,1.58)
      w.box(0xede0b9,x,y-.102,d,.36,.076,1.371)
      if(detail){
        w.box(0x514b46,x,y+.05,d,.097,.083,7.011)
        for(const z of [-.54,.54])w.box(0x3a3734,x,y+.121,d+z,.096,.179,.062)
      }
    }
  }
}
function apron(g,b,s,detail){
  const {t,u,m}=s,river=b===railRiver
  const batch=g.use('plain'),rails=g.use('details')
  const aerial=river?m>14.1&&m<174.36:Math.abs(m)<10.35
  const p=(a,k,h=0)=>point(b,a,k,b.profile(a)-.052+h)
  const low=a=>river?b.axis(a)-(m>=-10&&m<=171?4.537:2.399):b.low(a)
  const high=b.high
  const A=p(t,low(t)),B=p(t,high(t)),C=p(u,high(u)),D=p(u,low(u))
  g.use('paving').quad(river?0x777678:0x69696a,A,B,C,D,[low(t)/4,t/4,high(t)/4,t/4,high(u)/4,u/4,low(u)/4,u/4])
  if(aerial)batch.quad(0x5b5754,up(A,-.745),up(D,-.745),up(C,-.745),up(B,-.745))
  for(const k of [-1,1]){
    const a=k<0?A:B,c=k<0?D:C
    if(aerial){
      returnWall(batch,k,a,c,.745,0x697478)
      returnWall(batch,k,up(a,.052),up(c,.052),.189,0xa9a897)
      if(detail){
        beam(rails,0x4c4947,up(a,-.632),up(c,-.632),.101)
        batch.box(0x535e5e,a[0],a[1]-.433,a[2],.122,.558,.122)
      }
    }else retaining(g,t,u,k,a,c,detail,true)
    if(river){
      if(k>0&&m>.5&&m<168)railings(rails,a,c,k,detail,1.396)
    }else if(Math.abs(m)<14.37)railings(rails,a,c,k,detail)
  }
  if(!river&&Math.abs(t)===10.35)tunnel(g,b,t,low(t),high(t),b.top,.794,detail)
  if(!river&&aerial&&detail){
    for(let v=-7.342;v<23;v+=2.976)batch.box(0x57534f,...p(m,v,-.798),.094,.121,3.54,Math.atan2(b.s,b.c))
  }
}
function pier(g,b,t,detail){
  const w=new Wall(g.use('plain'),b.x,b.z,Math.atan2(b.s,b.c))
  for(const v of pierOffsets){
    w.cylinder(0x988e7b,t,-3.692,v,1.364,7.88,.965,detail?10:6)
    w.cylinder(0x6a685a,t,-3.692,v,1.387,1.343,1.26,detail?10:6)
  }
  w.box(0x9c988b,t,4.413,-1.121,2.638,.801,6.389)
  w.box(0x6c645a,t,4.86,-1.121,2.797,.101,6.498)
  for(const v of [-3.261,1.188])w.box(0x5b544d,t,5,v,.735,.269,.84)
}
function road(g,b,s,detail){
  const {t,u,m}=s,batch=g.use('plain'),rails=g.use('details')
  const p=(d,v,h=0)=>point(b,d,b.offset(d)+v,b.skin(d,v)+.016+h)
  const lane=(mat,c,l,r,h=0)=>{
    const a=l(t),d=l(u),z=r(t),f=r(u)
    g.use(mat).quad(c,p(t,a,h),p(t,z,h),p(u,f,h),p(u,d,h),[a/4.7,t/4.7,z/4.7,t/4.7,f/4.7,u/4.7,d/4.7,u/4.7])
  }
  const w=b.roadHalf
  lane('tar',0xd9dfe5,d=>-w(d),w)
  const portal=m>b.under[0]&&m<b.under[1]
  const strip=(center,h,c)=>lane('stripes',c,d=>center(d)-h,d=>center(d)+h,.012)
  const four=b.id===891
  if(!four&&Math.floor(m/3.8)%2===0)strip(()=>0,.069,paint)
  for(const k of [-1,1]){
    if(four){
      strip(()=>.139*k,.064,0xeed8aa)
      if(Math.floor(m/3.8)%2===0)strip(d=>k*w(d)*.5,.071,paint)
    }
    strip(d=>k*(w(d)-.18),.063,paint)
    const outer=d=>k<0?-b.left(d):b.half,inner=d=>w(d)*k
    const curb=d=>inner(d)+.239*k
    if(k<0){
      lane('paving',0xc4bcad,outer,curb)
      lane('plain',cap,curb,inner)
    }else{
      lane('paving',0xc4bcad,curb,outer)
      lane('plain',cap,inner,curb)
    }
    const a=p(t,outer(t)),c=p(u,outer(u))
    if(portal){
      returnWall(batch,k,a,c,.94,0x736c62)
      returnWall(batch,k,up(a,.063),up(c,.063),.177,cap)
    }else retaining(g,t,u,k,a,c,detail)
    if(b.span(m)>.574&&!opening(b,m,k))railings(rails,a,c,k,detail)
    if(b.span(m)>1.11&&b.id!==18649){
      const o=p(t,curb(t)),q=p(u,curb(u))
      returnWall(rails,-k,up(o,.622),up(q,.622),.307,steel)
      if(detail){
        beam(rails,0xc3bfb2,up(o,.636),up(q,.636),.047)
        rails.box(shade,o[0],o[1]+.349,o[2],.125,.699,.125)
      }
    }
  }
  if(portal)batch.quad(0x514f4c,p(t,-b.left(t),-.941),p(u,-b.left(u),-.941),p(u,b.half,-.941),p(t,b.half,-.941))
  if(b.under.includes(t))tunnel(g,b,t,b.offset(t)-b.left(t),b.offset(t)+b.half,b.span(t),.824,detail)
}
function opening(b,m,k){
  if(b.id===18649)return k<0&&m>6&&m<31||k>0&&m>15&&m<23
  if(b.id===879)return k<0&&m>29&&m<37
  return k<0?m>51&&m<64:m>47&&m<60
}
function stairs(g,b,s,within,detail){
  if(s.row===3&&!s.count)return // The timber crossing spans this part.
  const a=s.point(0),d=s.point(s.len),m=s.point(s.len/2)
  const batch=g.use('plain')
  if(!s.side&&!within(m.x,m.z))return
  const n=s.count||Math.ceil(s.len/2.917)
  const pt=(t,v,y)=>{
    const q=s.point(t*s.len,v)
    return [q.x,y,q.z]
  }
  for(let i=0;i<n;i++){
    const left=i/n,right=(i+1)/n
    const M=s.point(.5*(left+right)*s.len)
    if(s.side&&!within(M.x,M.z))continue
    const h=s.side?b.profile(b.t(M.x,M.z)):s.h+(s.y-s.h)*(i+.5)/n
    const y=h+.038,f=s.h+(s.y-s.h)*(i-.5)/n+.038
    const rise=s.count||s.side?0:(s.y-s.h)/n*.5
    const y0=s.side?b.profile(s.u+left*s.len)+.038:y-rise
    const y1=s.side?b.profile(s.u+right*s.len)+.038:y+rise
    const A=pt(left,-s.half,y0),B=pt(left,s.half,y0),C=pt(right,s.half,y1),D=pt(right,-s.half,y1)
    g.use('paving').quad(0xc3bcaa,A,B,C,D,[0,left*s.len/3,1,left*s.len/3,1,right*s.len/3,0,right*s.len/3])
    if(s.count){
      batch.quad(0x908774,A,drop(A,f),drop(B,f),B)
      for(const [k,l,r] of [[-1,A,D],[1,B,C]])returnWall(batch,k,l,r,.386)
    }
    if(!s.count||i%4===0){
      const z=Math.min(n,i+(s.count?4:1))/n
      for(const k of [-1,1]){
        const end=t=>pt(t,k*(s.half-.046),s.side?b.profile(s.u+t*s.len)+.047:s.h+(s.y-s.h)*t+.038)
        // There are two ways off the east end. Leave the corner open
        // instead of extending each handrail across the other branch.
        const from=s.row===2&&s.u===170.74&&k===1?Math.max(left,1.912/s.len):left
        const to=s.side?Math.min(z,1-1.228/s.len):z
        if((s.side||s.count)&&to>from)railings(g.use('details'),end(from),end(to),k,detail,1.232)
      }
    }
  }
  if(!s.count)return
  const w=new Wall(batch,a.x,a.z,Math.atan2(d.z-a.z,d.x-a.x))
  for(const k of [-1,1])w.bar(0x695f53,[0,s.h-.218,s.half*k],[s.len,s.y-.218,s.half*k],.104,4)
  for(let t=2.513;t<s.len;t+=4.171){
    const y=s.h+(s.y-s.h)*t/s.len
    if(y<.33)continue
    for(const k of [-.745,.745])w.box(plain,t,y*.5,k,.23,y,.23)
  }
}
function crossing(g,s){
  const {x,z,ground:h,width,len,dx,dz}=s
  const batch=g.use('plain'),angle=Math.atan2(dz,dx)
  const w=new Wall(batch,x,z,angle)
  w.box(0x5c564e,len*.5,h-.009,0,len,.067,width)
  for(let t=.31;t<len-.17;t+=.589)w.box(0x766758,t,h+.027,0,.54,.016,width-.06)
  railPanels(g,s,false)
  for(const t of [.581,len-.677])w.box(0xf4cb54,t,h+.054,0,.182,.071,width-.08)
  for(const p of s.posts){
    const u=new Wall(batch,p.x,p.z,angle)
    u.cylinder(0x565554,0,h-.035,0,.045,1.571,.037,6)
    u.box(0x383538,0,h+1.452,0,.19,.28,.18)
    u.box(0x601f1e,-.103*p.dir,h+1.462,0,.031,.153,.143)
    u.box(0xf1dfbe,0,h+.883,0,.096,.313,.096)
  }
}
export function drawViaducts(g,x,z,within,detail){
  if(!g.world.sites.viaducts)return
  if(Math.abs(x-yard.x)<125&&Math.abs(z-yard.z)<125)tunnelLights(g,within,detail)
  for(const s of g.world.sites.footCrossings)
    if(within(s.x+s.dx*s.len*.5,s.z+s.dz*s.len*.5))crossing(g,s)
  if(x> -1450&&x<40&&z>500&&z<1950||x>4450&&x<4880&&z>5600&&z<6030)
    for(const s of g.world.sites.railFlights)stairs(g,null,s,within,detail)
  for(const [b,slices] of roads){
    if(Math.abs(x-b.x)>269||Math.abs(z-b.z)>269)continue
    for(const s of slices)if(within(s.x,s.z))road(g,b,s,detail)
  }
  for(const [b,slices] of aprons){
    if(Math.abs(x-b.x)>436||Math.abs(z-b.z)>436)continue
    for(const s of slices)if(within(s.x,s.z))apron(g,b,s,detail)
  }
  if(x>2100&&x<2545&&z>2895&&z<3289){
    for(const t of railPiers){
      const p=railRiver.at(t,-1.11)
      if(within(p.x,p.z))pier(g,railRiver,t,detail)
    }
    for(const s of footBridge)stairs(g,railRiver,s,within,detail)
  }
}
