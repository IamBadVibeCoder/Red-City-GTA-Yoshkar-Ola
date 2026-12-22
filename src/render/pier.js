import {catamaran} from './berths.js'
import {stage,stageAt,rentalSlot} from '../geo/landing-stage.js'
import {Wall} from './masonry.js'
import {random} from './mesh.js'

const {left,right,foot,steps,back,half,high,bottom,floating,angle,spans}=stage
const grey=0x8c8580,face=0x574b46,pale=0xd7d8ca,iron=0x51585a
const timber=[0x724b38,0x684433,0x805444,0x68423a,0x875645,0x76513f]
const frame=b=>new Wall(b,stage.x,stage.z,angle)
const point=(u,y,d)=>{
  const t=stageAt(u,d)
  return [t.x,y,t.z]
}
const quad=(b,col,u,v,d,e,y,h,uv,ao)=>b.quad(col,point(u,y,d),point(v,y,d),point(v,h,e),point(u,h,e),uv,ao)
function panel(b,u,v,d,e,y,h){
  const n=(v-u)/17.64
  quad(b,0xe4dbcd,u,v,d,e,y,h,[0,.385,n,.385,n,.659,0,.659],.71)
}
export function landingGround(g){
  const b=g.use('embankment')
  for(const [u,v] of [[left,-half],[half,right]])panel(b,u,v,foot,high,bottom,.004)
  const t=g.use('stripes')
  const base=frame(t)
  base.box(0x392d29,(left+right)*.5,-2.945,-back-.04,right-left,1.08,.72)
  base.box(0x64473b,(left+right)*.5,-2.744,-back+.331,right-left,.131,.099)
  for(const u of [left+.04,right-.04])
    base.box(0x625756,u,-2.818,.5*(3.92-foot),.277,1.18,foot+3.92)
  // Submerged edge of the wooden landing. It follows the irregular shore
  // where the lower ends of the mapped gangways enter the water.
  const water=g.use('river')
  quad(water,0xffffff,left-.3,right+1,-5.27,-1.7,-3.22,-3.22)

  const rise=-bottom/steps,depth=(high-foot)/steps
  for(let i=0;i<steps;i++){
    const d=foot+i*depth,h=bottom+rise*(i+1)
    quad(t,face,-half,half,d,d,h-rise,h,undefined,.54)
    quad(t,i%2?0x99938c:grey,-half,half,d,d+depth,h,h,undefined,.74)
    quad(t,0xb7b2ab,-half,half,d,d+.072,h+.004,h+.004)
  }
  for(const u of [left,right]){
    const d=u<0?4.7:5.68
    t.quad(face,point(u,-3.3,d),point(u,-3.3,high),point(u,0,high),point(u,0,d))
    t.quad(0x736059,point(u,bottom,foot),point(u,bottom,high),point(u,.009,high),point(u,bottom,d))
  }
}

function dinghy(f,u,detail){
  const white=0xe6e1d8,b=f.batch
  const at=(x,h,d)=>f.point(u+x,-3.2+h,5.984+d)
  if(!detail)return f.box(white,u,-3.095,5.98,1.176,.252,2.716)
  const sheer=[[-1.382,.456,.354],[-.889,.644,.393],[.128,.715,.387],[.879,.489,.432],[1.311,.189,.498],[1.504,.022,.549]]
  let last
  for(const [d,w,h] of sheer){
    const row=[at(-w*.68,-.076,d),at(-w,h-.057,d),at(-w,h,d),at(-w+.043,h+.005,d),at(-w*.646,.081,d),
      at(w*.646,.081,d),at(w-.043,h+.005,d),at(w,h,d),at(w,h-.057,d),at(w*.68,-.076,d)]
    if(last){
      for(let j=0;j<9;j++)b.quad(j===1||j===7?0x3c5962:j===4?0x928982:white,last[j],last[j+1],row[j+1],row[j],undefined,.804)
    }else b.quad(white,row[0],row[9],row[7],row[2])
    last=row
  }
  for(const [d,w] of [[-.913,1.172],[.024,1.243],[.844,.846]]){
    f.box(0xaba9a3,u,-2.889,5.984+d,w,.066,.234)
    f.box(0xdcdad4,u,-2.85,5.984+d,w,.016,.202)
  }
  b.quad(0xccb894,at(0,.524,1.423),at(.021,.52,1.413),at(-.141,.387,1.751),at(-.156,.387,1.74))
}
function fence(f,l,r,d,h){
  const w=r-l,n=Math.ceil(w/1.53)
  for(let i=0;i<=n;i++)f.box(iron,l+w*i/n,h+.48,-d,.051,.966,.051)
  for(const a of [.361,.924])f.box(pale,(l+r)/2,h+a,-d,w+.052,.055,.057)
}

export function pierObjects(b,detail){
  const f=frame(b),rng=random(19371)
  const timberDeck=(l,r,d,e,h,planks)=>{
    const u=(l+r)/2,t=(d+e)/2
    f.box(0x463733,u,h-.22,-t,r-l,.43,e-d)
    if(!detail)return
    const gap=(e-d)/planks
    for(let i=0;i<planks;i++){
      const v=d+(i+.5)*gap
      const divisions=r-l>20?7:2
      for(let j=0;j<divisions;j++){
        const w=(r-l)/divisions
        const a=l+j*w
        quad(b,timber[Math.floor(rng()*timber.length)],a,a+w-.021,v-gap*.466,v+gap*.466,h,h,undefined,.826)
      }
    }
  }
  timberDeck(left,right,back,foot,bottom,41)
  timberDeck(-21.4,22.1,-9.69,-7.56,floating,12)
  for(const u of spans){
    quad(b,0xa87555,u-1.05,u+1.05,-7.56,back,floating,bottom,undefined,.63)
    if(detail)for(const k of [-1,1]){
      const x=u+1.02*k
      b.quad(iron,point(x,bottom,back),point(x,floating,-7.56),point(x,floating-.19,-7.56),point(x,bottom-.19,back))
      for(let i=1;i<15;i++){
        const t=i/15,d=-7.56+3.63*t,h=floating+(bottom-floating)*t
        if(k===1)quad(b,0x664334,u-1.05,u+1.05,d,d+.025,h+.012,h+.017)
      }
    }
  }
  for(let i=0;i<6;i++)dinghy(f,-18.96+1.904*i,detail)
  for(let i=0;i<20;i++)if(i!==rentalSlot)catamaran(f,-19.973+i*2.114,i<7,detail)
  f.box(0x614133,20.5,bottom+.971,-1.52,3.54,1.94,2.77)
  f.box(0x253537,20.5,bottom+1.677,-1.52,3.59,.795,2.84)
  f.box(0x4d565b,20.5,bottom+2.18,-1.52,4.104,.22,3.21)
  if(!detail)return
  for(let i=0;i<15;i++){
    const u=-20.51+i*3.149
    const d=-back+.406
    f.cylinder(0x302a23,u,-3.402,d,.112,1.414,.105,7)
    f.cylinder(0x806447,u,-2.399,d,.132,.093,.132,7)
    f.cylinder(0x806447,u,-2.061,d,.135,.089,.133,7)
  }
  for(let i=0;i<20;i++){
    if(i===rentalSlot)continue
    const u=-19.973+i*2.114
    f.cylinder(0x473e37,u-.8,floating,9.428,.039,.127,.067,6)
    b.quad(0xd0c3ad,point(u-.8,floating+.098,-9.43),point(u-.79,floating+.11,-9.43),
      point(u-.528,-2.833,-10.117),point(u-.544,-2.844,-10.117))
  }
  for(const k of [-1,1]){
    f.box(0x795240,20.5,bottom+1.265,-1.52+k*1.526,3.93,.11,.41)
    for(let i=0;i<=4;i++)f.box(0xb1946e,18.75+i*.884,bottom+1.679,-1.52+k*1.427,.053,.817,.063)
  }
  for(let i=0;i<14;i++)f.box(0xa6a7a3,18.73,bottom+.092+i*.086,-1.52,.045,.02,2.68)
  fence(f,left,-7.044,back,bottom)
  fence(f,-4.657,4.91,back,bottom)
  fence(f,7.3,right,back,bottom)
  for(const u of [-16.3,-12.3]){
    for(const j of [-1,1])f.box(iron,u+j*1.06,bottom+.247,-3.24,.098,.496,.48)
    for(let i=0;i<5;i++){
      f.box(0xb5865b,u,bottom+.484,-3.016-i*.119,2.77,.066,.094)
      f.box(0xa27756,u,bottom+.589+i*.108,-3.487,2.77,.094,.056)
    }
  }
  for(const k of [-1,1]){
    const u=k*half
    for(let i=0;i<=9;i++){
      const d=foot+(high-foot)*i/9,y=bottom*(1-i/9)
      f.box(0x736758,u,y+.429,-d,.054,1.088,.077)
    }
    for(const height of [.256,.986])b.quad(iron,point(u,height+bottom,foot),point(u,height,high),
      point(u,height-.068,high),point(u,height+bottom-.068,foot))
    const edge=k===1?right:left
    f.box(0x8e7c66,edge,bottom+.063,-.5*(foot+back),.131,.134,foot-back)
    for(let i=0;i<=6;i++){
      const d=back+i*(foot-back)/6
      f.box(iron,edge,bottom+.491,-d,.066,.991,.066)
    }
    for(const y of [.29,.951])f.box(pale,edge,bottom+y,-.5*(foot+back),.055,.052,foot-back)
  }
}
