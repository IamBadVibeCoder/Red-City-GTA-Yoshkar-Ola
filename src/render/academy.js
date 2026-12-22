import {edge} from '../geo/blocks.js'
import {Wall} from './masonry.js'
import {brick,windowBay} from './cheese.js'
import {venueWall,steps,glint,caption,doors,pavement} from './venue-parts.js'
import {entryFrame} from './arrival-parts.js'
import {residenceSeed} from './home-lights.js'
import {civicWing} from './civic-wing.js'

const charcoal=0x303338,roof=0x414244,dark=0x452a24,scarlet=0xa4492c,cream=0xeee5d5,ivory=0xfff8ec,
  ochre=0xc8995e,peach=0xe5ccab,sand=0xdaae73,grey=0x958681,trim=0xacc5ca
const towerWidth=7.804
const phone=0x2d3e48

// Unlike the handedness of the upper clock, the public entrance and roof
// portal are symmetrical about the same survey axis.
export function campusClock(batch,world,group,dials){
  const d=world.doors[7530]
  if(d?.b.academy!=='lyceum')return
  const w=new Wall(batch,d.x,d.z,Math.atan2(-d.nx,d.nz))
  return dials([[w,0,17.713,1.249,1.422]])
}

function pitch(v,a,b,col=roof,height=2.686){
  const h=v.b.h,t=h+height,c=(a+b)*.5
  v.batch.quad(col,v.point(a,h,.104),v.point(b,h,.104),v.point(b,t,-7.844),v.point(a,t,-7.844))
  v.box(cream,c,h-.112,.103,b-a+.011,.353,.331)
  if(v.detail){
    v.box(0xbeb4a3,c,h-.414,.075,b-a+.032,.151,.277)
    v.rect(grey,c,h-.548,.051,b-a,.115)
    for(let i=0;i<Math.floor((b-a)/.748);i++)v.rect(ivory,a+.426+i*.748,h-.524,.078,.304,.294)
  }
}
function tower(v,x,width,y,h,n=4){
  v.box(cream,x,y-.061,.036,width+.145,.243,width*.339)
  v.cylinder(roof,x,y+.064,-width*.345,width*.774,h,0,n)
  if(v.detail)v.cylinder(0x413535,x,y+h,-width*.345,.03,.858,.021,5)
}
function ochreTower(v,x,w){
  const h=v.b.h
  v.box(ochre,x,h*.5,.191,w,h,.569)
  for(const k of [-1,1])v.box(cream,x+k*w*.486,h*.5,.493,.152,h,.21)
  for(const y of [.37,h*.5,h-.34])v.box(cream,x,y,.438,w+.313,.236,.387)
  for(let f=0;f<4;f++){
    const y=1.923+3.478*f
    v.rect(cream,x,y,.506,1.323,2.214)
    v.rect(dark,x,y,.529,1.084,1.962)
    glint(v,x,y,.562,.898,1.733,trim)
    if(v.detail)v.rect(charcoal,x,y+.441,.595,.979,.072)
  }
  tower(v,x,w*.812,h,.859+w*.421)
}
function side(v,l,r,tone,n,busy=false){
  const top=v.b.h,w=r-l,x=(l+r)/2
  if(tone===scarlet)brick(v,l,r,-.147,top,false)
  else v.rect(tone,x,top*.5-.056,-.012,w,top+.139)
  v.rect(grey,x,.211,.018,w,.461)
  pitch(v,l,r)
  for(const k of [l+.107,r-.107])v.box(cream,k,top*.5,.04,.173,top,.218)
  for(let j=0;j<n;j++){
    const u=l+w*(j+.5)/n
    const width=Math.min(w/n*.568,1.497)
    const p=v.point(u,0,0)
    const occupied=v.b.doors.some(q=>Math.hypot(p[0]-q.x,p[2]-q.z)<2.028)
    for(let i=0;i<4;i++){
      if(!i&&occupied)continue
      const y=1.931+i*3.481
      windowBay(v,u,y,width,1.926,residenceSeed(v.b.id,Math.floor(l),j,i))
      if(busy&&i>0){
        v.rect(cream,u,y-1.727,.141,.493,.448)
        v.rect(0x406286,u,y-1.727,.178,.296,.278)
      }
    }
  }
}
function roofSteps(v,x,width,tone,y){
  for(let i=0;i<5;i++){
    const w=width*(1-.171*i)
    v.box(tone,x,y+.476+i*1.022,-.282,w,1.027,1.085)
    v.box(0x7d422d,x,y+.978+i*1.022,-.23,w+.202,.179,1.274)
  }
}
function clockFront(v){
  const width=2*towerWidth
  v.box(scarlet,0,15.557,.369,width,1.83,1.496)
  v.box(0x804331,0,16.506,.393,width+.289,.211,1.692)
  roofSteps(v,0,8.361,scarlet,15.202)
  v.box(scarlet,0,17.268,.566,4.578,3.966,1.121)
  v.ring(0x543b32,0,17.713,1.158,1.647,0,24)
  v.ring(0xdcdad4,0,17.713,1.177,1.418,0,24)
  v.box(charcoal,0,3.368,.406,width,.231,1.212)
  for(let i=0;i<4;i++){
    const low=i?3.429+(i-1)*3.746:.232
    const hi=i?3.429+i*3.746:3.298
    const h=hi-low,y=(low+hi)*.5
    for(let j=0;j<10;j++){
      if(!i&&j>=3&&j<=6)continue
      const x=width*((j+.5)/10-.5)
      glint(v,x,y,1.017,width/10-.031,h-.056,i===3?0xb5e0e8:i===2?0xa9d2d7:0x91b3be)
      v.rect(phone,x-width/20,y,1.048,.079,h)
    }
    for(const k of [-1,1]){
      const x=k*towerWidth
      v.box(phone,x,y,1.019,.194,h,.192)
      v.box(0x668894,x,y,.47,.123,h,1.051)
      if(!i)v.box(phone,k*3.128,y,1,.194,h,.192)
    }
    v.box(phone,0,hi,1.02,width+.119,.198,.104)
    if(i)v.rect(0x41616e,0,hi-.361,1.054,width,.491)
  }
  steps(v,0,v.b.doors[0].stairs,true,0xae9380)
  doors(v,0,.456,.177,2.88,2.651,0x3e4646,0xc4d2d4)
  v.box(grey,0,3.216,.472,6.057,.154,1.129)
  for(const k of [-1,1]){
    v.box(cream,k*2.61,1.606,.563,.257,3.256,1.155)
    if(v.detail)v.box(sand,k*2.609,.367,.574,.361,.741,1.203)
  }
  if(v.detail){
    caption(v,-2.61,1.708,1.166,.366,.497,'8А','#154c77','#ffffff')
    caption(v,0,3.241,1.109,3.714,.323,'Лицей Инфотех  •  iSpring','#203f49','#fff7df')
  }
}
function lyceum(v){
  const l=v.width
  side(v,0,14.858,scarlet,4,true)
  v.box(cream,7.429,v.b.h+.397,-.078,9.52,.872,.689)
  for(const k of [-1,1])v.bar(scarlet,[7.429+3.38*k,v.b.h+.646,.159],[7.429,v.b.h+4.021,.159],.392,5)
  v.batch.quad(cream,v.point(3.979,v.b.h),v.point(10.799,v.b.h),v.point(7.429,v.b.h+4.049),v.point(7.429,v.b.h+4.049))
  side(v,14.858,24.493,ochre,3)
  ochreTower(v,19.679,3.216)
  side(v,40.101,49.644,ochre,3)
  ochreTower(v,44.871,3.184)
  side(v,49.644,55.915,cream,2)
  side(v,55.915,66.722,scarlet,4,true)
  roofSteps(v,61.319,10.744,scarlet,v.b.h)
  side(v,66.722,l,cream,4)
  const d=v.b.doors[0]
  clockFront(entryFrame(v.g,d,v.detail))
}
function institute(v){
  const x=8.376,h=v.b.h
  side(v,0,16.736,scarlet,5)
  for(const k of [-1,1]){
    const u=x+k*4.4
    v.box(scarlet,u,8.14,.278,3.899,16.39,.739)
    for(const e of [-1,1])v.box(cream,u+e*1.943,8.183,.562,.158,16.421,.238)
    for(let i=0;i<4;i++){
      const y=2.358+i*3.805
      v.rect(ivory,u,y,.696,1.496,2.554)
      glint(v,u,y,.734,1.144,2.216,0x849ca0)
    }
    tower(v,u,3.957,h+1.49,3.561)
  }
  v.arch(ivory,x,.17,.126,4.271,4.496)
  v.arch(0x352f2d,x,.183,.182,3.861,4.245)
  doors(v,x,.022,.268,3.156,2.799)
  caption(v,x,3.368,.294,2.531,.421,'Институт iSpring','#17433d','#fff8e0')
  side(v,16.736,23.114,ochre,2)
  side(v,23.114,33.128,cream,3)
  side(v,33.128,v.width,scarlet,5)
  v.box(cream,33.128,h+.77,-1.593,19.03,1.874,3.438)
  const arch=(i,d)=>v.point(33.128+9.54*Math.cos(i*Math.PI/14),h+1.721+4.315*Math.sin(i*Math.PI/14),d)
  for(let i=0;i<14;i++){
    v.batch.quad(roof,arch(i,.02),arch(i+1,.02),arch(i+1,-9.327),arch(i,-9.327))
    v.batch.quad(ochre,arch(i,.018),arch(i+1,.018),v.point(33.128,h+1.593,.018),v.point(33.128,h+1.593,.018))
  }
  v.cylinder(cream,33.128,h+5.849,-4.191,1.137,1.514,1.137,8)
  v.cylinder(roof,33.128,h+7.343,-4.191,1.221,.926,.194,8)
}
export function schoolFacade(g,b,detail){
  if(b.academy!=='lyceum'&&b.academy!=='institute')return civicWing(g,b,detail)
  const faces=b.academy==='lyceum'?[1,3]:[3,1,4,0,5]
  for(let i=0;i<b.p.length/2;i++){
    const e=edge(b.p,i),v=venueWall(g,b,detail,e)
    v.width=e.length
    if(i===faces[0]){
      if(b.academy==='lyceum')lyceum(v)
      else institute(v)
    }else if(faces.includes(i))side(v,0,e.length,peach,Math.floor(e.length/3.472))
    else v.rect(cream,e.length*.5,b.h*.5,0,e.length,b.h)
    if(i!==faces[0]&&faces.includes(i))pavement(v,0,1.941,e.length,1.941,3.918,0xcabaaa,.007)
  }
  g.use('venue').horizontal(roof,b,b.h)
}
