import {edge} from '../geo/blocks.js'
import {venueWall,steps,caption} from './venue-parts.js'
import {panes} from './arrival-parts.js'
import {texture} from './suburb-venues41.js'
import {shade} from './mesh.js'

const brick=0xa44932,dark=0x663023,roof=0x695248,white=0xe6e1d6
const maroon=0x743029,iron=0x49332b,slate=0x948982

// Hipped roof with a separately supported gable above the glazed balcony.
function houseRoof(w,L,D,h,mid){
  const pt=(x,y,d)=>w.point(x,y,d)
  const a=pt(-.37,h,.372),b=pt(L+.37,h,.372),c=pt(L+.37,h,-D-.372),e=pt(-.37,h,-D-.372)
  const p=pt(.42*D,h+1.891,-D/2),q=pt(L-.42*D,h+1.891,-D/2)
  w.batch.quad(roof,a,b,q,p)
  w.batch.quad(roof,b,c,q,q)
  w.batch.quad(roof,c,e,p,q)
  w.batch.quad(roof,e,a,p,p)
  w.bar(iron,[.42*D,h+1.891,-D/2],[L-.42*D,h+1.891,-D/2],.067)
  w.box(roof,L/2,h-.061,-D/2,L+.752,.128,D+.737)
  w.box(iron,L-3.676,h+1.379,-D*.412,.468,1.846,.536)
  w.box(0x453731,L-3.676,h+2.298,-D*.412,.575,.134,.648)
  const apex=h+1.489
  for(const k of [-1,1]){
    const x=mid+2.735*k,u=mid+2.462*k
    const a=pt(x,h,1.522),b=pt(mid,apex,1.522),c=pt(mid,apex,-4.315),e=pt(x,h,-4.315)
    if(k<0)w.batch.quad(roof,a,b,c,e)
    else w.batch.quad(roof,a,e,c,b)
    w.bar(0x58372d,[x,h,1.531],[mid,apex,1.531],.109)
    const p=pt(u,h,1.281),q=pt(mid,apex-.1,1.281),r=pt(mid,h,1.281)
    if(k<0)w.batch.quad(0xd0cec6,p,r,q,q)
    else w.batch.quad(0xd0cec6,p,q,r,r)
    w.box(dark,u,h-.114,1.15,.152,.232,.331)
  }
  if(w.detail)for(let i=0;i<11;i++){
    const y=h+i*.117
    w.rect(0xb7b8b2,mid,y,1.307,4.811*(1-(y-h)/1.393),.023)
  }
}

// The translucent arched cover runs out over the gate apron. These six
// bays have matching ceiling strips, with posts outside the central drive.
function carport(w){
  const pt=(j,d)=>[9.539+j*.716,2.525+Math.sin(j*Math.PI/6)*.546,d]
  for(let j=0;j<6;j++){
    const a=pt(j,.031),b=pt(j+1,.031),c=pt(j+1,6.127),e=pt(j,6.127)
    const tone=j<2?0x842f2a:j>4?0x5c2522:maroon
    w.batch.quad(tone,...[e,c,b,a].map(p=>w.point(...p)))
    w.batch.quad(shade(tone,.71),...[a,b,c,e].map(p=>w.point(...p)))
    for(const d of w.detail?[.213,2.76,5.75,6.127]:[6.127])
      w.bar(iron,pt(j,d),pt(j+1,d),.048,5)
    if(w.detail)w.bar(0x5f3229,a,e,.028)
  }
  for(const u of [9.702,13.681]){
    for(const d of [.29,5.75]){
      w.box(iron,u,1.262,d,.124,2.524,.124)
      w.box(0x756660,u,.094,d,.231,.188,.212)
    }
    w.box(iron,u,2.469,3.073,.117,.141,6.134)
    if(w.detail)w.bar(iron,[u,1.822,5.75],[u,2.442,4.793],.037)
  }
  w.rect(iron,11.69,1.291,.08,3.341,2.584)
  w.rect(0x604537,11.69,1.232,.105,3.059,2.437)
  if(w.detail)for(let i=1;i<13;i++)w.rect(0x473431,11.69,i*.188,.113,3.074,.028)
}

export function houseWalls71(g,b,detail){
  const h=b.h
  for(let i=0;i<4;i++){
    const e=edge(b.p,i),w=venueWall(g,b,detail,e),L=e.length
    texture(w,L,h,brick)
    w.rect(0x604032,L/2,.378,.037,L,.781)
    w.rect(dark,L/2,4.11,.044,L,.123)
    if(i===2){
      for(const x of [2.41,6.86,11.62])for(const y of [2.741,5.983])panes(w,x,y,.081,1.763,1.495,white,0xaab5b9,false)
    }
    if(i)continue
    const u=7.08
    houseRoof(w,L,edge(b.p,1).length,h,u)
    const side=(mid,y,d,width)=>{
      panes(w,mid,y,d,width,1.626,white,0xb7c0c6,false)
      if(detail)w.rect(white,mid-.434,y,d+.079,.053,1.621)
    }
    side(2.081,2.759,.093,1.867)
    side(2.081,5.988,.093,1.901)
    side(11.624,5.988,.093,1.923)
    // Project the centre bay and return its masonry to the two flanks.
    w.box(brick,u,5.673,.607,4.774,3.456,1.241)
    w.rect(0x9d4432,u,2.38,.054,4.731,3.23)
    for(const k of [-1,1]){
      w.box(dark,u+2.307*k,5.69,1.204,.143,3.45,.151)
      w.box(slate,u+2.418*k,3.749,1.253,.085,7.534,.091)
    }
    w.rect(0xdfd5c1,u,6.224,1.239,4.252,1.959)
    for(const k of [-1,0,1])panes(w,u+k*1.381,6.177,1.271,1.349,1.771,white,0xc0c3c4,false)
    w.rect(0x7d3524,u,4.929,1.246,4.244,.065)
    w.box(0x6a392a,u,4.022,1.226,4.584,.151,.22)
    const stair=b.lesnayaSix.porch.stairs
    steps(w,u,stair,true,0xb9afa1)
    w.rect(0x4d3025,u,2.244,.107,1.773,2.398)
    w.rect(0x5f3d31,u,2.185,.144,1.526,2.271)
    for(const k of [-1,1]){
      panes(w,u+1.331*k,2.639,.137,.854,1.457,white,0x939698,false)
      w.box(0xefe9db,u+k*1.065,2.458,1.043,.085,2.856,.085)
    }
    w.box(0xcdc6b8,u+.526,2.151,.202,.051,.254,.103)
    w.box(dark,u,3.864,1.175,2.621,.124,2.211)
    w.ring(maroon,u,3.736,2.242,1.314,1.204,12,0,Math.PI,.402)
    if(detail)for(let k=1;k<12;k++){
      const x=u+Math.cos(k*Math.PI/12)*1.25
      w.rect(iron,x,3.762+.238*Math.sin(k*Math.PI/12),2.235,.035,.471*Math.sin(k*Math.PI/12))
    }
    if(detail)caption(w,3.5,2.739,.099,.512,.314,'6','#405377','#e2e2da')
    carport(w)
  }
}
