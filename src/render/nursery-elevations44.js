import {shadeHeight} from '../geo/nursery44.js'
import {Wall} from './masonry.js'

const painted=[0xb83c39,0xd66f32,0x337f99,0xecc552,0x328354]
const brick=0xa04d39,light=0xe1b26d,lime=0xefdeac

function slope(w,p,u,a,b,c,detail){
  const A=shadeHeight(p,a),B=shadeHeight(p,b)
  const point=(k,z,h)=>w.point(k*u,h,z)
  const under=0x594f42
  w.batch.quad(c,point(-1,a,A),point(-1,b,B),point(1,b,B),point(1,a,A))
  w.batch.quad(under,point(-1,a,A-.131),point(1,a,A-.131),point(1,b,B-.131),point(-1,b,B-.131))
  for(const k of [-1,1])w.batch.quad(0x9ca9a2,point(k,a,A),point(k,b,B),point(k,b,B-.131),point(k,a,A-.131))
  if(detail){
    const n=Math.ceil(2*u/.45)
    for(let i=1;i<n;i++){
      const x=u*(i*2/n-1)
      w.bar(c,[x,A+.003,a],[x,B+.003,b],.017,4)
    }
  }
}

function bay(w,p,detail){
  const X=p.width/2,Z=p.depth/2,U=X+p.lip,V=Z+.144
  const side=p.gable?light:painted[p.tint],roof=p.gable?0x337356:side
  const beam=p.gable?0xe7dcbf:0x566361
  if(p.gable){
    slope(w,p,U,-V,0,roof,detail)
    slope(w,p,U,0,V,roof,detail)
    w.box(0x335945,0,3.789,0,2*U,.084,.144)
  }else slope(w,p,U,-V,V,roof,detail)
  w.box(0x877466,0,.052,0,p.width,.105,p.depth)
  w.box(side,0,1.235,Z-.091,p.width,2.368,.173)
  w.box(0x835135,0,.414,Z-.455,p.width-.606,.112,.394)
  if(detail)for(const a of [-.78,-.31,.31,.78])w.box(0x47483c,a*X,.228,Z-.455,.082,.313,.283)
  for(const k of [-1,1]){
    const x=(X-.076)*k,h=shadeHeight(p,-Z+.139)-.131
    w.box(beam,k*p.stanchion,h*.5,-Z+.139,.124,h,.124)
    w.box(beam,0,shadeHeight(p,k*V)-.073,k*V,U*2,.141,.064)
    w.box(side,x,1.214,0,.151,2.348,p.depth-.031)
    if(p.gable){
      const e=(X-.002)*k
      w.batch.quad(lime,w.point(e,2.356,-Z),w.point(e,3.674,-.012),
        w.point(e,3.674,.012),w.point(e,2.356,Z))
      w.box(brick,x,.381,0,.158,.683,p.depth)
      w.box(brick,x,2.261,0,.162,.178,p.depth)
    }else{
      w.batch.quad(side,w.point(x,2.276,-Z),w.point(x,shadeHeight(p,-Z)-.07,-Z),
        w.point(x,shadeHeight(p,Z)-.07,Z),w.point(x,2.276,Z))
    }
    w.box(beam,x,h*.5,-Z+.139,.136,h,.134)
    if(detail){
      w.bar(beam,[k*p.stanchion,h-.586,-Z+.136],[k*(p.stanchion+.491),h-.059,-Z+.136],.042,5)
      w.bar(beam,[x,h-.586,-Z+.136],[x-k*.491,h-.059,-Z+.136],.042,5)
    }
  }
  if(p.gable){
    if(p.house===24667){
      for(const h of [1.029,1.596,2.1])w.rect(brick,0,h,Z-.199,p.width,.086)
      w.box(lime,0,shadeHeight(p,-V)-.059,-V-.018,2*U,.187,.055)
    }
    w.box(brick,0,.381,Z-.091,p.width,.683,.189)
    w.box(brick,0,2.272,Z-.091,p.width,.174,.198)
    if(detail){
      for(const x of [-X*.644,0,X*.644]){
        w.ring(brick,x,1.492,Z+.021,.358,.271,12)
        for(let i=-1;i<=1;i++)w.rect(brick,x+i*.352,1.988,Z+.02,.126,.22)
      }
    }
  }else if(detail){
    for(let x=-X+.124;x<X-.1;x+=.31)w.rect(0x425057,x,1.241,Z+.009,.019,2.351)
  }
}

export function nurseryBay(g,b,detail){
  const batch=g.use('plain')
  for(const p of b.nursery)bay(new Wall(batch,p.x,p.z,p.ang),p,detail)
}

function nurseryGable(w,x,top,width,round,detail){
  const half=width*.5
  const ridge=top+(round?1.56:2.158)
  const colour=round?0xd89a50:brick
  if(round){
    for(let i=0;i<5;i++){
      const W=width*(1-.132*i)
      w.box(colour,x,top+.087+i*.289,.139,W,.302,.317)
      w.box(brick,x,top+.222+i*.289,.153,W+.14,.077,.402)
    }
    w.ring(colour,x,top+1.328,.261,half*.331,0,15,0,Math.PI,.466)
    w.ring(brick,x,top+1.328,.315,half*.349,half*.307,15,0,Math.PI,.466)
  }else{
    w.batch.quad(colour,w.point(x-half,top-.124,.141),w.point(x+half,top-.124,.141),
      w.point(x+.001,ridge,.141),w.point(x-.001,ridge,.141))
    for(const k of [-1,1]){
      const a=x+k*half
      w.batch.quad(0x36604d,w.point(x,ridge,.32),w.point(x,ridge,-2.843),
        w.point(a,top-.045,-2.843),w.point(a,top-.045,.32))
      w.bar(0x355d48,[a,top-.045,.32],[x,ridge,.32],.092,5)
    }
  }
  w.ring(0x5c3424,x,top+.586,.399,.44)
  w.ring(light,x,top+.586,.421,.382,.285)
  if(detail)w.ring(0x3e4843,x,top+.586,.43,.282)
}

export function nurseryElevation(g,b,e,i,detail,face){
  const mira=b.id===12630
  const {x,z,angle,nx,nz,length:L}=e
  const w=new Wall(g.use('district'),x,z,angle),s=new Wall(g.use('plain'),x,z,angle)
  const bright=mira?0xeabc72:0xd9a75e,dark=mira?0xa64c36:0xad5337
  const step=(b.h-.462)/3,n=Math.max(1,Math.round(L/3.594)),span=L/n
  const gable=mira?[3,8,13,17,21].includes(i):[2,6,12,16,20].includes(i)
  // The door mesh and its number sign are rendered by the usual facade pass.
  const entries=[]
  for(const d of b.doors){
    const u=d.x-x,v=d.z-z
    if(Math.abs(u*nx+v*nz)<.38&&d.nx*nx+d.nz*nz>.93)entries.push(u*nz-v*nx)
  }
  face(w,7,0x76513d,L*.5,.231,0,L,.462,.744)
  for(let j=0;j<n;j++){
    const u=(j+.5)*span
    const jamb=gable&&(j===0||j===n-1)
    for(let f=0;f<3;f++){
      const y=.462+(f+.5)*step
      const color=mira?(jamb||f<2?dark:bright):jamb||!f?dark:bright
      face(w,0,color,u,y,0,span,step)
      if(!f&&entries.some(q=>Math.abs(u-q)<1.956))continue
      if(mira&&gable&&n===4&&(j===1||j===3))continue
      const grouped=mira&&gable&&n===4
      const centre=grouped?u+span*.5:u
      const height=step*.556,width=grouped?3.21:Math.min(2.342,span*.728)
      const seed=i*17+j*3+f
      face(w,20+seed%10,0xf6f1e7,centre,y,.057,width,height,1,seed)
      if(detail){
        s.rect(0xf0e3c9,centre,y-height*.5-.043,.106,width+.137,.087)
        if(grouped)for(const sign of [-1,1])s.rect(0xe4ddca,centre+sign*.512,y,.091,.068,height)
      }
    }
  }
  for(const y of [.491,.46+step,.46+step*2,b.h-.468]){
    s.rect(mira?bright:dark,L*.5,y,.068,L,.154)
    if(detail)s.rect(0xf1cf88,L*.5,y+.117,.076,L,.071)
  }
  if(gable){
    for(const sign of [-1,1]){
      const x=L*.5+sign*L*(mira?.366:.333)
      s.rect(dark,x,b.h/2,.016,.488,b.h)
      if(detail)s.rect(light,x-.142,b.h/2,.029,.075,b.h)
    }
    nurseryGable(s,L*.5,b.h,Math.min(L-.15,mira?7.1:8.33),mira,detail)
  }
  if(!mira||!gable)s.box(0x355948,L*.5,b.h-.128,.117,L,.193,.279)
  if(detail&&L>5.5){
    for(const v of [.217,L-.217])s.cylinder(0x736047,v,.117,.11,.056,b.h-.251,.056,6)
  }
}
