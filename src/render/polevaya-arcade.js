import {Wall} from './masonry.js'
import {residenceSeed} from './home-lights.js'

// Полевая, 19А. The four risers and rounded gables are visible above the
// trees from the main road. Keep them in the coarse street mesh as well.
export function polevayaArcade(g,b,e,detail,face){
  const w=new Wall(g.use('district'),e.x,e.z,e.angle)
  const s=new Wall(g.use(detail?'details':'plain'),e.x,e.z,e.angle)
  const base=3.82,top=b.h,step=e.length/4,h=(top-base)/6
  const brick=0xab4c34,light=0xe6b266,red=0x773428,trim=0xdddbcf
  for(let i=0;i<4;i++){
    const u=(i+.5)*step
    face(w,1,0x806454,u,base/2,0,step,base,.78)
    const wing=(step-5.22)/2
    for(const dir of [-1,1]){
      const x=u+dir*(2.61+wing/2)
      if(detail){
        s.box(red,u+dir*2.7,(top+base)*.5,.32,.263,top-base+.45,.719)
        s.rect(light,u+dir*2.7,(top+base)*.5,.686,.108,top-base+.42)
        s.box(0x875341,x,(top+base)*.5,.246,wing,top-base,.503)
        s.rect(trim,x+dir*(wing*.5-.062),.5*(base+top),.691,.137,top-base)
      }
      for(let j=0;j<6;j++){
        const a=base+j*h,variant=(13*i+7*j+(dir===1?2:5))%10
        const hue=j%2?light:brick
        const k=dir===1?1:0
        face(w,0,hue,x,a+h*.5,.512,wing,h)
        const y=a+.626*h
        const tint=variant%3?0xe1e0dd:0xc2cbce
        if(detail){
          s.rect(0x735242,x,y,.533,wing-.149,1.947)
          s.rect(trim,x,y,.545,wing-.225,1.865)
          s.rect(0xdac9b4,x,a+.094,.541,wing,.087)
        }
        for(const half of [-1,1]){
          const ax=x+half*(wing-.304)*.25
          face(w,30+(variant+(half+1))%10,tint,ax,y,.558,wing*.5-.19,1.739,.983,
            residenceSeed(b.id,2,4*i+2*k+(half+1)/2,j+1))
        }
        const t=u+dir*1.322
        face(w,0,dir>0?brick:light,t,a+.5*h,.018,2.644,h)
        if(detail)s.rect(0x723e31,t,a+.607*h,.049,1.86,1.746)
        face(w,20+variant,0xfffcf6,t,a+.607*h,.065,1.734,1.629,.942,residenceSeed(b.id,2,16+i+k,j))
        if(detail)s.rect(dir===-1?brick:light,t,a+.171*h,.068,1.786,.865)
      }
    }
    s.box(red,u,top+.033,.24,step,.161,.574)
    for(const sign of [-1,1]){
      s.arch(red,u+sign*3.494,top-.106,.248,3.478,2.334,1.866,9)
      s.arch(light,u+sign*3.473,top-.124,.279,3.059,2.119,1.609,9)
      s.box(brick,u+sign*3.532,top+2.271,.191,.287,.568,.225)
    }
    s.arch(red,u,top-.083,.315,7.166,2.98,.271,6)
    s.arch(light,u,top-.096,.363,6.835,2.796,.264,6)
    s.arch(red,u,top+2.523,.397,4.632,1.594,1.481,16)
    s.arch(light,u,top+2.478,.434,4.105,1.433,1.37,16)
    s.arch(red,u,top-.343,.458,4.711,2.303,2.067,14)
    s.arch(light,u,top-.338,.48,4.235,2.108,1.924,14)
    if(detail){
      s.ring(brick,u,top+3.066,.478,.488,.313,12)
      s.rect(brick,u,top+.722,.494,.132,1.946)
      for(const sign of [-1,1])s.rect(brick,u+sign*.807,top+.587,.494,.152,1.632)
    }
  }
  s.box(0x705349,e.length*.5,base-.027,.272,e.length,.107,.731)
}
