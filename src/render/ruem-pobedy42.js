import {panes,white,steel} from './arrival-parts.js'
import {caption,steps} from './venue-parts.js'
import {texture} from './suburb-venues41.js'
import {tileUV} from './district-textures.js'

const sides=[-1,1]
const pale=0xdfdbd1,brick=0xd2c7b9,iron=0x5e5552
function infill(w,u,y,width,h){
  const half=width/2
  w.g.use('district').quad(0xefeeea,w.point(u-half,y-h/2,.055),w.point(u+half,y-h/2,.055),
    w.point(u+half,y+h/2,.055),w.point(u-half,y+h/2,.055),tileUV(1),.967)
  w.rect(iron,u,y+h/2+.033,.066,width+.242,.066)
}

// Pobedy 3 in Ruem. The long wall towards the street has unevenly spaced
// windows and several former openings closed with much lighter brickwork.
export function healthWall(w,e,h,i){
  const L=e.length,front=i===1,mail=i===2
  texture(w,L,h,brick)
  w.box(iron,L*.5,h-.027,.088,L+.146,.143,.247)
  w.rect(0x9c8578,L*.5,.252,.041,L,.511)
  const d=w.b.doors[mail?1:0]
  const centre=front||mail?(d.x-e.x)*e.nz-(d.z-e.z)*e.nx:L*.5
  const n=Math.floor(L/3.2)
  for(let j=-n;j<=n;j++){
    const u=centre+j*3.13
    if(u<1.17||u>L-1.17)continue
    for(let k=0;k<2;k++){
      if((front||mail)&&!k&&!j)continue
      const slim=front&&(j%2===0&&k||j===-2)
      const width=slim?1.079:1.689
      const y=k?4.407:1.716
      if(front&&!k&&(j===1||j===2)){
        infill(w,u,y,width,1.861)
        continue
      }
      const x=u+(front&&!j?.307:0)
      const small=front&&j===-2&&!k
      panes(w,x,small?2.287:y,.071,width,small?.585:1.794,white,0x939fa1)
      if(!w.detail)continue
      w.rect(0x917f73,x,y+.976,.104,width+.283,.115)
      if(!slim)w.rect(white,x-.424,y,.159,.058,1.77)
      if(front&&!k&&(j===-1||j===3)){
        for(let v=-3;v<=3;v++)w.rect(steel,x+.206*v,y,.171,.02,1.796)
        for(let v=-1;v<=1;v++)w.rect(steel,x,y+.482*v,.172,width,.021)
      }
    }
    if(front&&j%2===0)infill(w,u,5.984,j?.975:.682,.671)
  }
}

export function healthPorch(w,d){
  const h=d.stairs.height,ridge=3.79,edge=3.026
  steps(w,0,d.stairs)
  w.rect(0xe4c6b6,0,1.461,.097,3.319,2.921)
  w.rect(0x413731,0,h+1.153,.127,1.337,2.312)
  for(const s of sides){
    const u=s*.306
    w.rect(0x302a2a,u,h+1.139,.148,.595,2.274)
    w.rect(0x25292e,u,h+1.849,.158,.425,.423)
    w.box(0x999389,u-s*.183,h+.922,.191,.038,.251,.049)
    w.rect(0x683328,s*1.122,2.231,.154,.788,.553)
    w.cylinder(pale,s*d.stairs.half,h,1.589,.055,2.554,.05,7)
    w.bar(iron,[0,ridge,2.113],[s*1.958,edge,2.113],.063)
    w.bar(white,[0,ridge-.046,2.141],[s*1.938,edge-.05,2.141],.053)
    w.batch.quad(0x898d8b,w.point(0,ridge,2.102),w.point(0,ridge,0),
      w.point(s*1.957,edge,0),w.point(s*1.957,edge,2.102))
  }
  w.box(pale,0,2.879,1.012,3.539,.333,2.078)
  const top=w.point(0,ridge-.059,2.064)
  w.batch.quad(pale,w.point(-1.861,edge,2.064),w.point(1.861,edge,2.064),top,top)
  if(!w.detail)return
  caption(w,-1.122,2.259,.167,.764,.267,'Амбулатория','#6b342c','#fbe4cd')
  caption(w,1.122,2.344,.167,.764,.22,'Мои документы','#6b342c','#fbe4cd')
  caption(w,1.122,2.093,.167,.764,.194,'Участковый','#6b342c','#fbe4cd')
  caption(w,-1.911,1.493,.154,.317,.291,'3','#2e4a77')
  w.bar(iron,[-1.056,3.753,.134],[-1.521,4.939,1.126],.026)
  for(let j=0;j<3;j++){
    const p=(u,v)=>w.point(-1.522-.457*u+.035*v,4.94-.299*u-v*.151,1.126+.285*u-.123*v)
    w.batch.quad([white,0x374585,0xa53837][j],p(0,j),p(1,j),p(1,j+1),p(0,j+1))
  }
  w.rect(0xc1bcb1,1.895,1.811,.097,.356,1.219)
  for(let i=0;i<8;i++)w.rect(0x8e8d88,1.897,1.428+.078*i,.113,.276,.016)
}
