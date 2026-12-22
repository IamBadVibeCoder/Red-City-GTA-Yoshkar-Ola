import {label,panel} from './retail-base.js'
import {white,iron,coal,faced,cladding,transom,header,lobby} from './shop-signs.js'

const band=0x32383f,orange=0xe6a640,red=0xb0382d,rubber=0x202126,alloy=0xc0c4c8
const turn=Math.PI*2

function rim(w,u,y,z,r,style){
  const n=w.detail?16:9
  w.ring(rubber,u,y,z,r,r*.658,n)
  w.ring(0x12161a,u,y,z+.016,r*.741,0,n)
  if(!w.detail)return
  w.ring(0x45464a,u,y,z+.025,r*.885,r*.855,n)
  w.ring(style?alloy:0x5b5e5e,u,y,z+.027,r*.707,r*.635,n)
  w.ring(0xada692,u,y,z+.04,r*.184,0,8)
  const count=style?6:5
  const p=(a,R)=>w.point(u+Math.cos(a)*r*R,y+Math.sin(a)*r*R,z+.033)
  for(let i=0;i<count;i++){
    const a=turn*i/count
    w.batch.quad(style?alloy:0x7d848a,p(a-.284,.143),p(a-.086,.652),p(a+.114,.652),p(a+.283,.138))
  }
}

function shutter(w,u,W,H,c){
  w.box(coal,u,H*.5,.204,W+.293,H+.143,.286)
  faced(w,0x939897,14,u,H*.5,.363,W,H)
  w.rect(c,u,H-.115,.397,W,.151)
  for(const s of [-1,1]){
    w.box(c,u+s*W*.5,H*.456,.393,.114,H*.91,.133)
    if(w.detail){
      w.box(iron,u+s*(W*.5+.028),.664,.452,.185,1.311,.181)
      for(let j=0;j<4;j++)w.rect(0xebab4a,u+s*(W*.5+.028),.158+.314*j,.553,.179,.116)
    }
  }
  if(!w.detail)return
  for(let i=0;i<5;i++){
    const x=u+(i-2)*W*.174
    w.rect(coal,x,H*.533,.389,W*.126,.368)
    panel(w,8+i,x,H*.533,.401,W*.11,.296)
  }
  for(let i=0;i<9;i++)w.rect(0x575958,u,.278+.401*i,.384,W-.082,.023)
}

function lamp(w,u,y,d){
  if(!w.detail)return
  w.box(iron,u,y+.063,d*.5,.094,.084,d)
  w.box(coal,u,y+.027,d,.289,.173,.217)
  w.rect(0xffedcc,u,y,d+.111,.213,.063)
}

export function wheels(w,s){
  const {lo,hi}=s,W=hi-lo,u=(hi+lo)/2
  cladding(w,lo,hi,0,6.724,0x9ca3a7,5)
  w.rect(0x37496b,u,1.677,.142,W,1.386)
  w.box(band,u,.274,.149,W,.547,.189)
  w.box(0x3e454f,u,6.697,.195,W+.148,.181,.393)
  w.box(coal,u,5.531,.236,W-.289,1.669,.174)
  w.rect(orange,u,4.79,.333,W-.214,.083)
  header(w,-4.367,5.596,.365,5.724,1.114,'63 КОЛЕСА','#2e333c',band)
  for(const [x,name] of [[-11.94,'ШИНЫ'],[-8.754,'ДИСКИ'],[.047,'СЕРВИС'],[2.795,'ХРАНЕНИЕ']]){
    label(w,x,5.534,.349,2.4,.375,name,'#2e333c',true)
    w.rect(0xc97431,x-1.42,5.525,.342,.052,.77)
  }
  for(let i=0;i<6;i++)lamp(w,lo+1.732+i*2.965,6.518,.868)
  shutter(w,lo+2.873,4.658,4.272,orange)
  shutter(w,lo+7.932,4.643,4.272,orange)
  lobby(w,7,1.78,2.478,0xc0c7ca)
  w.box(0x293443,0,2.686,.88,2.68,.183,1.749)
  w.rect(orange,0,2.678,1.757,2.699,.069)
  label(w,0,3.217,.226,2.22,.413,'Шинный центр','#214172')
  transom(w,2.704,.197,2.778,.471,3.563,7,steel)
  transom(w,-2.16,.197,1.754,.471,3.563,7,steel)
  for(const [start,count] of [[1.771,3],[-2.588,2]]){
    for(let i=0;i<2;i++){
      const y=1.139+i*.866
      w.box(0x415777,start+(count-1)*.434,y-.427,.303,count*.857,.077,.106)
      for(let j=0;j<count;j++)rim(w,start+.859*j,y,.358,.407,(j+i)%2)
    }
  }
  if(w.detail){
    for(const k of [-1,1]){
      w.box(steel,k*1.168,.168,.825,.088,.354,1.615)
      w.box(0xf1ad37,k*1.168,.344,.825,.091,.086,1.63)
    }
  }
}
const steel=0x7d8383

export function spares(w,s){
  const {lo,hi}=s,W=hi-lo,u=(hi+lo)/2
  cladding(w,lo,hi,0,3.297,0xcac6b9,8)
  w.box(0x464c52,u,.269,.132,W,.528,.163)
  w.box(0x213a5a,u,2.862,.188,W,.792,.19)
  w.rect(orange,u,2.527,.287,W,.118)
  header(w,0,2.927,.313,6.624,.481,'АВТОЗАПЧАСТИ','#233e5d',band)
  label(w,-6.736,2.937,.306,5.206,.339,'Фильтры и масла','#243e5c',true)
  label(w,7.387,2.937,.306,5.723,.339,'Оптика · Электрика','#243e5c',true)
  lobby(w,7,1.803,2.314,0xabc4d6)
  w.box(coal,0,2.457,.581,2.648,.111,1.183)
  for(const x of [-9.367,-6.672,-3.839,2.728,5.549,8.52]){
    transom(w,x,.165,2.424,.708,2.154,7,0xbec5ce)
    w.rect(0x2c5987,x,.826,.236,2.361,.162)
    if(w.detail){
      for(let i=0;i<4;i++){
        const c=[0xc4b296,red,orange,0x446482][(i+Math.round(x+12))%4]
        const a=x+(i-1.5)*.443
        w.rect(c,a,1.123,.266,.302,.357)
        w.rect(coal,a+.068,1.343,.268,.116,.089)
        w.rect(ivory,a,1.121,.273,.242,.117)
      }
    }
  }
  const ivoryStripe=0xeae5d1
  for(const q of [-1.579,1.362]){
    w.box(0x33465a,q,1.237,.149,.222,2.474,.167)
    lamp(w,q,2.373,.455)
  }
  w.box(iron,-2.055,1.419,.263,.756,1.989,.182)
  for(let j=0;j<2;j++)rim(w,-2.055,.928+j*.819,.377,.34,j)
  w.rect(ivoryStripe,hi-.48,1.987,.213,.469,.443)
  label(w,hi-.48,1.982,.219,.432,.404,'20','#1c4868')
}
const ivory=0xe8dbc4

export function service(w,s){
  const {lo,hi}=s,W=hi-lo,u=(hi+lo)/2
  cladding(w,lo,hi,0,6.432,0xaa745e,0)
  w.rect(0x594c44,u,.439,.132,W,.878)
  shutter(w,-2.679,3.667,3.607,0x8c3324)
  w.box(coal,u,4.177,.172,W-.087,.974,.326)
  header(w,u,4.159,.371,6.598,.639,'ШИНОМОНТАЖ','#883529',0x94371d)
  w.rect(orange,u,3.753,.349,W-.066,.059)
  w.rect(orange,u,4.607,.351,W-.066,.059)
  lobby(w,7,1.124,2.337,0xc6c7bb)
  transom(w,2.501,.224,2.722,.921,2.47,7,white)
  for(let i=0;i<3;i++)rim(w,1.563+i*.894,1.59,.396,.421,i%2)
  w.box(iron,2.454,1.081,.37,2.694,.084,.162)
  w.box(0x594039,0,2.49,.742,1.416,.149,1.458)
  if(w.detail){
    for(const x of [-3.627,0,3.627])lamp(w,x,4.916,.846)
    for(const x of [-2.947,0,2.827]){
      faced(w,0xd5cfbc,25,x,5.641,.181,1.953,1.396)
      w.box(steel,x,4.917,.273,2.076,.089,.256)
    }
    label(w,2.462,2.951,.161,3.094,.405,'Балансировка','#484342')
    label(w,.583,2.992,.172,.403,.322,'37','#244267')
  }
}
