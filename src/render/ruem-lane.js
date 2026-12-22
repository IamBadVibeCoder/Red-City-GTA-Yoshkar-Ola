import {victory,cranes,pondPath,shrubRails,frames} from '../geo/ruem.js'
import {Wall} from './masonry.js'
import {venueWall,pavement,caption} from './venue-parts.js'

const edge=0xdedacc,beam=0x343936,pole=0x305447
const stone=0x302d2c,silver=0xb3b6b5,tile=0xf6e8d2
function flight(w,x,y,d,size,pose){
  const k=size
  const p=(u,v,t)=>[x+u*k,y+v*k,d+t*k]
  const point=(...args)=>w.point(...p(...args))
  const bar=(a,b,r)=>w.bar(0xa6a39b,p(...a),p(...b),r*k,5)
  const neck=[-.056,.134,-.293]
  bar([0,.021,.207],neck,.063)
  bar(neck,[-.325,.241,-.58],.026)
  bar([-.325,.241,-.58],[-.572,.219,-.73],.021)
  for(const sign of [-1,1]){
    const a=point(0,.108,-.229),b=point(.507*sign,.44+pose,.034)
    const c=point(1.054*sign,.511+pose*2,.124)
    const e=point(.519*sign,.307+pose,.342),f=point(0,0,.191)
    w.batch.quad(silver,a,b,e,f)
    w.batch.quad(0xd0cbc1,b,c,c,e)
    for(let i=0;i<5;i++){
      const m=.526+i*.092
      const t=point((m+.184)*sign,.351+pose*(1+.2*i)-.067+i*.046,.41-.042*i)
      w.batch.quad(0x92918a,t,t,b,c)
    }
    bar([0,.073,.118],[.201*sign,.008,.587],.017)
  }
}
function memorial(w){
  for(let i=0;i<3;i++){
    const width=4.702-i*.584
    w.box(0x413b37,0,.087+i*.154,0,width,.19,width-.568)
    w.box(0x242220,0,.167+i*.154,0,width+.042,.043,width-.498)
  }
  for(const x of [-2.112,2.112])for(const d of [-1.868,1.868]){
    w.box(stone,x,.244,d,.624,.475,.616)
    w.cylinder(silver,x,.491,d,.063,.096,.153,6)
    w.cylinder(0xffedc4,x,.587,d,.151,.031,.149,6)
  }
  w.box(0x3e3b39,0,.579,0,2.302,.237,2.119)
  w.box(stone,0,1.156,0,1.258,.928,1.233)
  w.box(0x43403d,0,1.619,0,1.201,.098,1.214)
  w.box(0x302f2f,0,3.55,0,1.021,3.85,1.034)
  w.box(stone,0,5.509,0,1.036,.14,1.053)
  w.bar(silver,[.16,5.521,0],[-.327,6.42,.022],.066)
  w.bar(silver,[.081,5.529,0],[.433,6.073,-.16],.042)
  flight(w,-.26,6.076,.234,.85,-.129)
  flight(w,.34,6.294,-.18,.633,.128)
  flight(w,-.31,6.389,.05,.837,.086)
  if(!w.detail)return
  for(const y of [2.713,3.788,4.84])w.rect(0x161512,0,y,.533,1.019,.013)
  const ring=(i,r)=>w.point(r*Math.sin(Math.PI*.2*i),2.536+r*Math.cos(Math.PI*.2*i),.569)
  for(let i=0;i<10;i+=2)w.batch.quad(0xb03527,ring(i-1,.16),ring(i,.319),ring(i+1,.16),ring(0,0))
  w.ring(0xffca65,0,2.536,.582,.104,0,11)
  w.ring(0xb33e28,0,2.536,.601,.08,0,10)
  caption(w,0,3.483,.552,.873,.143,'1941 — 1945','#302f2f','#ddd6be')
  for(const d of [-.658,.658])w.box(0x423e37,0,1.138,d,1.34,.944,.057)
}
function seats(batch,a){
  const w=new Wall(batch,a.x,a.z,a.angle)
  for(const sign of [-1,1]){
    const u=.794*sign
    w.bar(0xcdcec4,[u,.03,.203],[u,.53,.127],.047)
    w.bar(0xcdcec4,[u,.03,-.198],[u,.876,-.272],.049)
    w.bar(0xdad7c8,[u,.466,.233],[u,.466,-.229],.055)
    w.bar(0xe4ddcb,[u,.638,-.273],[u,.623,.173],.033)
  }
  for(let i=0;i<4;i++)w.box(0x926448,0,.476,i*.116-.17,1.974,.049,.097)
  for(let i=0;i<3;i++)w.box(0xc8beaa,0,.628+i*.117,-.229-.02*i,1.969,.091,.053)
}
function lamp(batch,p,detail){
  const tone=p.kind==='research'?0x339369:p.kind==='plaza'?beam:pole
  const w=new Wall(batch,p.x,p.z,0),y=p.y
  w.cylinder(tone,0,0,0,.093,y,.051,detail?8:5)
  w.cylinder(0xffeecb,0,y-.136,0,.108,.272,.224,8)
  w.cylinder(tone,0,y+.142,0,.317,.083,.073,8)
  if(detail){
    w.cylinder(0x354349,0,.03,0,.136,.477,.121,7)
    w.cylinder(tone,0,y-.224,0,.075,.11,.159,7)
  }
}
function pondWalk(w){
  const tar=w.g.use('tar')
  for(let i=1;i<pondPath.length;i++){
    const [x,z]=pondPath[i-1],[u,v]=pondPath[i]
    const len=Math.hypot(u-x,v-z)
    const b=new Wall(w.batch,x,z,Math.atan2(v-z,u-x))
    tar.strip(0xd4cdd0,x,z,u,v,1.425,-.003,2.33,.306)
    for(const k of [-1,1])b.box(edge,len*.5,.014,.716*k,len+.144,.079,.102)
  }
  // Fit the painted base to the lower rings of the same three shared
  // Blender trunk meshes. A straight cylinder cut through leaning birches.
  for(const t of w.b.ruemGreen.trees)if(t.z>121&&t.z<197){
    const c=Math.cos(t.angle),s=Math.sin(t.angle),k=t.h*.1
    const sx=k*(1+.085*Math.cos(t.x)),sz=k*(1+.096*Math.sin(t.z))
    const trunk=t.kind===2?[[0,.326,.0,.0],[.21,.224,-.003,-.009],[.92,.201,.026,.008],[1.281,.193,.018,-.003]]:
      [[0,.234,0,0],[.212,.177,-.007,-.009],[.92,.153,-.029,-.014],[1.274,.149,-.033,-.027]]
    const p=(j,i)=>{
      const [y,r,x,z]=trunk[j],a=Math.PI*i*.25
      const u=(x+r*Math.cos(a))*sx,v=(z+r*Math.sin(a))*sz
      return [t.x+c*u+s*v,y*k-.037+Math.sin(i*3.294)*.027,t.z+c*v-s*u]
    }
    for(let i=0;i<8;i++)for(let j=0;j<3;j++)
      w.batch.quad(j?i%3?0xd7d1bc:0xbdb7a1:0x9e967b,p(j,i),p(j,i+1),p(j+1,i+1),p(j+1,i))
  }
}
function frameLine(w){
  // The raised pair crosses the boulevard, clear of the pedestrian path.
  const a=201.62,b=0xa8aaa3
  for(const d of frames){
    const tall=d===frames[1]||d===frames[2]
    w.cylinder(0x838981,a,0,d,.109,tall?5.024:2.46,.096,6)
    w.cylinder(0x807961,a,0,d,.195,.267,.185,7)
    w.box(b,a,tall?4.93:2.391,d,.797,.098,.144)
  }
  for(const step of [-.199,.199]){
    const u=a+step
    for(let i=1;i<frames.length;i++){
      const high=i===2?5.056:2.514
      const a=frames[i-1],z=frames[i]
      w.bar(b,[u,high,a],[u,high,z],.081)
      if(i===2)for(const d of [a,z])w.bar(b,[u,2.514,d],[u,high,d],.081)
    }
  }
}
function roundel(w,u){
  const at=(i,r)=>w.point(u+Math.cos(i*Math.PI/12)*r,.014,15.78+Math.sin(i*Math.PI/12)*r)
  for(let i=0;i<24;i++)for(const [r,s] of [[.512,0],[1.618,1.396]])
    w.batch.quad(0x995947,at(i,r),at(i+1,r),at(i+1,s),at(i,s))
}
export function ruemLane(g,b,detail){
  // Three anchors avoid a 340 m mesh appearing beneath the player when
  // the terrain manager drops the next 128 m tile on smaller devices.
  const w=venueWall(g,b,detail,victory),site=b.ruemGreen
  const line=(a,v,c,t,width,tone,y)=>pavement(w,a,v,c,t,width,tone,y)
  const pond=b.ruem==='institute',square=b.ruem==='block'
  for(const item of site.lamps){
    const same=item.z<215?pond:item.z<350?square:!pond&&!square
    if(same)lamp(w.batch,item,detail)
  }
  if(pond){
    pondWalk(w)
    if(detail)for(const item of site.seats)seats(w.batch,item)
    return
  }
  const start=square?1.931:96.58,end=square?96.58:207.2
  line(start,15.78,end,15.78,4.62,tile,.002)
  for(const d of [13.862,17.69])line(start,d,end,d,.214,0xc17b65,.008)
  if(detail)roundel(w,square?6.358:187.33)
  if(square){
    line(25.43,9.52,39.46,9.52,8.219,tile,-.002)
    line(25.47,6.15,39.48,6.15,.236,0xc4856c,.007)
    for(const x of [25.925,38.886])line(x,6.249,x,13.745,.165,0xa27061,.005)
    return memorial(venueWall(g,b,detail,cranes))
  }
  for(const [a,b] of shrubRails){
    const n=Math.ceil((b-a)/2.462)
    for(const y of [.241,.844])w.box(beam,(a+b)*.5,y,5.46,b-a,.043,.039)
    for(let i=0;i<=n;i++){
      const u=a+(b-a)*i/n
      w.box(beam,u,.469,5.46,.067,.932,.067)
      if(detail&&i<n){
        w.bar(beam,[u,.232,5.46],[u+(b-a)/n,.821,5.46],.014,4)
        w.bar(beam,[u,.821,5.46],[u+(b-a)/n,.232,5.46],.014,4)
      }
    }
  }
  frameLine(w)
}
