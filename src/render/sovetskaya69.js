import {caption,doors,flank} from './venue-parts.js'
import {panel} from './retail-base.js'
import {cafeCorner69,flags69} from '../geo/sovetskaya69.js'
const milk=0xf5eddb,flour=0xf8e2c6,iron=0x352f2d,cocoa=0x4a3733,pink=0xbf164b

function signal(w,u){
  w.cylinder(milk,u,.011,.86,.206,.094,.169,8)
  w.cylinder(0x776853,u,.089,.86,.016,2.104,.017,5)
  for(const angle of [0,Math.PI]){
    const f=flank(w,u,.86,angle+.265)
    f.rect(pink,0,1.023,.025,.413,1.633)
    f.ring(pink,0,1.833,.029,.207,0,10,0,Math.PI,.957)
    for(const [j,c]of Array.from('ЯБЛОКО').entries())
      caption(f,0,1.755-.262*j,.038,.27,.249,c,'#bf164b','#fff5dc')
  }
}
function leafColumn(w,x){
  w.box(0x46602d,x,1.217,.239,.526,2.431,.284)
  for(let i=0;i<34;i++){
    const u=x+Math.sin(4.127*i)*.212,y=.095+.068*i
    w.ring([0x608238,0x758542,0x40662d,0x839d55][i%4],u,y,.411+.004*(i%3),.119,0,6)
    if(i%4===0)w.ring(i%3?0xffdda3:0xf8809e,u,y,.442,.059,0,7)
  }
}
function apple(w){
  const u=cafeCorner69[2][3]
  w.rect(0xe4ddca,u,1.251,.071,2.984,2.571)
  w.box(milk,u,2.387,.098,2.194,.126,.25)
  w.rect(0xede8d3,u,2.74,.117,2.99,.577)
  doors(w,u,.018,.137,1.197,2.246,milk,0x9ca49a,1)
  for(const s of [-1,1]){
    w.box(0xb6b8ae,u+1.558*s,1.564,.089,.093,3.126,.149)
    w.bar(milk,[u,3.592,.15],[u+s*1.567,3.086,.15],.063,5)
  }
  if(!w.detail)return
  caption(w,u,2.764,.161,2.64,.497,'ЯБЛОКО','#ede8d3','#211f21')
  caption(w,u,.569,.204,.727,.43,'СЕРВИС','#eae9d9','#3a2f33')
  leafColumn(w,u+.977)
  for(const x of flags69)signal(w,x)
  w.box(0x81796a,u-.816,.224,.36,.282,.451,.359)
  w.box(0xdbcdb0,u-1.153,2.009,.231,.587,.479,.445)
  w.ring(0x95816f,u-1.17,2,.471,.173,0,13)
}
function bakery(w,glazing){
  const u=cafeCorner69[0][3]
  w.rect(0xc9c3aa,6.795,1.512,.024,13.58,3.024)
  w.rect(0x9f9e91,6.793,.24,.065,13.59,.523)
  for(const [a,b] of [[.08,u-1.012],[u+1.012,10.64],[12.271,13.524]])glazing(w,a,b,2.464,0xbeaf9c,.658,15)
  doors(w,u,.023,.129,1.774,2.334,milk,0xb4a690)
  w.rect(0xeee7d6,11.418,1.205,.122,1.251,2.388)
  w.rect(0xa6a090,11.418,1.54,.148,1.111,1.394)
  w.box(cocoa,6.795,2.788,.225,13.644,.532,.414)
  w.box(flour,6.795,2.515,.428,13.687,.104,.863)
  if(!w.detail)return
  for(let j=0;j<48;j++){
    const c=j%2===0?0xd4ad7e:flour,x=.076+j*.285
    w.rect(c,x,2.423,.884,.289,.214)
    w.ring(c,x,2.326,.888,.143,0,6,Math.PI,2*Math.PI,.469)
  }
  caption(w,5.732,2.793,.476,6.223,.479,'пекарня  Хлебница','#493833','#fff8e4')
  caption(w,11.88,2.799,.479,2.889,.305,'КОФЕ И ПИРОГИ','#493833','#ede2c9')
}
function shop(w){
  const u=cafeCorner69[1][3]
  w.rect(0xc3b29a,16.452,1.559,.052,5.723,3.118)
  w.rect(0x995d50,16.48,.243,.071,5.727,.518)
  for(const [x,width]of [[14.728,1.917],[17.182,1.188]]){
    w.rect(milk,x,1.49,.083,width+.146,1.831)
    panel(w,10,x,1.49,.108,width,1.692,0xaba591)
    w.rect(milk,x,2.002,.145,width,.062)
    w.box(milk,x,.586,.172,width+.178,.071,.247)
  }
  doors(w,u,.041,.123,1.026,2.253,milk,0x887e66,1)
  w.box(iron,17.713,2.743,.161,2.751,.494,.237)
  if(!w.detail)return
  caption(w,17.708,2.738,.319,2.551,.427,'Smoking Shop','#352f2d','#ffeccf')
  caption(w,u,1.318,.181,.659,.263,'10–22','#392e25','#fff1d2')
  w.box(0xa7947a,16.18,1.507,.131,.054,3.021,.067)
}
export function sovetskayaRow69(w,glazing){
  bakery(w,glazing)
  shop(w)
  apple(w)
}
